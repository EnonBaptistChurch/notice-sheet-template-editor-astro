/**
 * useGoogleCalendar.js
 *
 * Client-side composable for fetching and processing Google Calendar events.
 * Designed for use in Astro components with client:load / client:idle.
 *
 * SETUP REQUIREMENTS
 * ------------------
 * 1. Create a Google Cloud project and enable the Google Calendar API.
 * 2. Create an API key (restrict it to the Calendar API + your domain).
 * 3. Make the calendar public: Calendar Settings → "Make available to public".
 * 4. Store the key in your .env:
 *      PUBLIC_GOOGLE_CALENDAR_API_KEY=AIza...
 *    Astro exposes PUBLIC_ vars to the client automatically.
 *
 * USAGE
 * -----
 *   import { createCalendarStore } from './useGoogleCalendar.js';
 *
 *   const store = createCalendarStore({
 *     calendarId: 'your-calendar-id@group.calendar.google.com',
 *     apiKey: import.meta.env.PUBLIC_GOOGLE_CALENDAR_API_KEY,
 *   });
 *
 *   await store.fetch();
 *   console.log(store.events);
 */

// ---------------------------------------------------------------------------
// CONSTANTS
// ---------------------------------------------------------------------------

const CALENDAR_API_BASE = 'https://www.googleapis.com/calendar/v3/calendars';

// ---------------------------------------------------------------------------
// RECURRENCE HELPERS
// ---------------------------------------------------------------------------

/**
 * Returns recurrence metadata from a raw API event object.
 * - isMaster   → this object IS the series definition (has RRULE)
 * - isInstance → this is one occurrence of a recurring series
 */
function getRecurrenceInfo(event) {
  const isMaster   = Array.isArray(event.recurrence) && event.recurrence.length > 0;
  const isInstance = Boolean(event.recurringEventId);
  return {
    isRecurring:      isMaster || isInstance,
    isMaster,
    isInstance,
    recurringEventId: event.recurringEventId ?? null,
    rrule:            isMaster ? event.recurrence : null,
  };
}

// ---------------------------------------------------------------------------
// TIMEZONE / DATE HELPERS
// ---------------------------------------------------------------------------

/**
 * Returns the UTC offset in minutes for a given timezone at a given instant.
 * e.g. Europe/London in summer → +60 (BST), in winter → 0 (GMT).
 */
function getUtcOffsetMinutes(date, timezone) {
  const fmt = tz => date.toLocaleString('en-GB', { timeZone: tz });
  return (parseLocaleGB(fmt(timezone)) - parseLocaleGB(fmt('UTC'))) / 60_000;
}

/** Parses a "dd/mm/yyyy, hh:mm:ss" string (en-GB locale) → ms since epoch. */
function parseLocaleGB(str) {
  const [datePart, timePart] = str.split(', ');
  const [d, m, y]   = datePart.split('/').map(Number);
  const [hh, mm, ss] = timePart.split(':').map(Number);
  return Date.UTC(y, m - 1, d, hh, mm, ss);
}

/**
 * Formats a Date in a given IANA timezone as "YYYY-MM-DDTHH:MM:SS".
 */
function formatInTimezone(date, timezone) {
  const p = new Intl.DateTimeFormat('en-GB', {
    timeZone: timezone,
    year: 'numeric', month:  '2-digit', day:    '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit',
    hour12: false,
  }).formatToParts(date);
  const get = t => p.find(x => x.type === t)?.value ?? '00';
  return `${get('year')}-${get('month')}-${get('day')}T${get('hour')}:${get('minute')}:${get('second')}`;
}

/**
 * Returns a label like "BST (+01:00)" or "GMT (+00:00)" for a timezone
 * at a specific instant in time.
 */
function describeTimezone(date, timezone) {
  const shortName = new Intl.DateTimeFormat('en-GB', {
    timeZone: timezone, timeZoneName: 'short',
  }).formatToParts(date).find(p => p.type === 'timeZoneName')?.value ?? timezone;

  const off  = getUtcOffsetMinutes(date, timezone);
  const sign = off >= 0 ? '+' : '-';
  const abs  = Math.abs(off);
  const hh   = String(Math.floor(abs / 60)).padStart(2, '0');
  const mm   = String(abs % 60).padStart(2, '0');
  return `${shortName} (${sign}${hh}:${mm})`;
}

/** Extracts "+01:00" / "+00:00" from an ISO 8601 datetime string. */
function extractOffset(iso) {
  if (!iso) return null;
  if (iso.endsWith('Z')) return '+00:00';
  return iso.match(/([+-]\d{2}:\d{2})$/)?.[1] ?? null;
}

/**
 * Parses a Google Calendar event's start/end into rich date metadata,
 * handling both timed events (dateTime) and all-day events (date).
 */
function parseEventDates(event) {
  const s      = event.start ?? {};
  const e      = event.end   ?? {};
  const isAllDay = Boolean(s.date && !s.dateTime);
  const timezone = s.timeZone ?? e.timeZone ?? 'UTC';

  const parseDate = (obj) => {
    if (obj.dateTime) return new Date(obj.dateTime);
    if (obj.date) {
      const [y, m, d] = obj.date.split('-').map(Number);
      return new Date(Date.UTC(y, m - 1, d));
    }
    return null;
  };

  const start = parseDate(s);
  const end   = parseDate(e);

  return {
    start,
    end,
    isAllDay,
    timezone,
    startLocal:  start && !isAllDay ? formatInTimezone(start, timezone) : null,
    endLocal:    end   && !isAllDay ? formatInTimezone(end,   timezone) : null,
    offsetStart: start && !isAllDay ? extractOffset(s.dateTime) : null,
    offsetEnd:   end   && !isAllDay ? extractOffset(e.dateTime) : null,
    startTZLabel: start && !isAllDay ? describeTimezone(start, timezone) : null,
    endTZLabel:   end   && !isAllDay ? describeTimezone(end,   timezone) : null,
  };
}

/**
 * Detects whether a DST transition (BST ↔ GMT) occurs WITHIN an event's
 * own duration. Steps in 15-minute increments.
 *
 * @returns {null | { crossingAt: Date, before: string, after: string }}
 */
function detectDSTCrossing(event) {
  const { start, end, timezone, isAllDay } = parseEventDates(event);
  if (!start || !end || isAllDay) return null;

  const STEP = 15 * 60 * 1000;
  const startOffset = getUtcOffsetMinutes(start, timezone);
  let cursor = new Date(start.getTime() + STEP);

  while (cursor <= end) {
    const cursorOffset = getUtcOffsetMinutes(cursor, timezone);
    if (cursorOffset !== startOffset) {
      return {
        crossingAt: cursor,
        before: describeTimezone(new Date(cursor.getTime() - STEP), timezone),
        after:  describeTimezone(cursor, timezone),
      };
    }
    cursor = new Date(cursor.getTime() + STEP);
  }
  return null;
}

// ---------------------------------------------------------------------------
// DISPLAY FORMATTING
// ---------------------------------------------------------------------------

/**
 * Formats an event's time range as a human-readable string.
 * Examples:
 *   "All day"
 *   "10:00 – 11:30 BST"
 *   "23:30 – 00:30 BST → GMT"  (DST crossing event)
 */
function formatTimeRange(event) {
  const { start, end, isAllDay, timezone, startTZLabel, endTZLabel } = parseEventDates(event);

  if (isAllDay) return 'All day';

  const timeOpts = { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: timezone };
  const fmt = d => d.toLocaleTimeString('en-GB', timeOpts);

  const startStr = fmt(start);
  const endStr   = end ? fmt(end) : '';

  // Extract just the short name (e.g. "BST") from "BST (+01:00)"
  const startTZ = startTZLabel?.split(' ')[0] ?? '';
  const endTZ   = endTZLabel?.split(' ')[0]   ?? '';

  if (startTZ !== endTZ) {
    return `${startStr} ${startTZ} – ${endStr} ${endTZ}`;
  }
  return `${startStr} – ${endStr} ${startTZ}`.trim();
}

/**
 * Formats a Date into a display-friendly date string.
 * e.g. "Monday 3 March 2025"
 */
function formatDisplayDate(date, timezone = 'Europe/London') {
  return date.toLocaleDateString('en-GB', {
    timeZone: timezone,
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  });
}

// ---------------------------------------------------------------------------
// SORTING
// ---------------------------------------------------------------------------

function getSortKey(event) {
  const { start } = parseEventDates(event);
  return start ? start.getTime() : Infinity;
}

function sortEvents(events, direction = 'asc') {
  const dir = direction === 'desc' ? -1 : 1;
  return [...events].sort((a, b) => (getSortKey(a) - getSortKey(b)) * dir);
}

// ---------------------------------------------------------------------------
// SUMMARISE
// ---------------------------------------------------------------------------

/**
 * Combines all metadata into one clean object per event.
 * This is what the component will use to render each row.
 */
function summariseEvent(event) {
  const dates       = parseEventDates(event);
  const recurrence  = getRecurrenceInfo(event);
  const dstCrossing = detectDSTCrossing(event);
  const timeRange   = formatTimeRange(event);
  const displayDate = dates.start
    ? formatDisplayDate(dates.start, dates.timezone)
    : null;

  return {
    id:          event.id,
    summary:     event.summary ?? '(No title)',
    description: event.description ?? null,
    location:    event.location    ?? null,
    status:      event.status,
    htmlLink:    event.htmlLink,

    // Dates
    ...dates,
    displayDate,
    timeRange,

    // DST
    dstCrossing,

    // Recurrence
    ...recurrence,
  };
}

// ---------------------------------------------------------------------------
// API FETCH
// ---------------------------------------------------------------------------

/**
 * Fetches events from the Google Calendar API for a date window.
 *
 * @param {Object} opts
 * @param {string}  opts.calendarId  - Calendar ID (e.g. primary or group id)
 * @param {string}  opts.apiKey      - Public API key
 * @param {Date}    [opts.timeMin]   - Start of window (default: today)
 * @param {Date}    [opts.timeMax]   - End of window (default: 1 year ahead)
 * @param {number}  [opts.maxResults] - Max events to fetch (default: 50)
 * @param {boolean} [opts.singleEvents] - Expand recurring events (default: true)
 * @param {string}  [opts.orderBy]   - 'startTime' | 'updated' (default: 'startTime')
 * @returns {Promise<Object[]>} Raw API event items
 */
async function fetchCalendarEvents({
  calendarId,
  apiKey,
  timeMin,
  timeMax,
  maxResults   = 50,
  singleEvents = true,
  orderBy      = 'startTime',
}) {
  const now      = new Date();
  const minTime  = (timeMin ?? now).toISOString();
  const maxTime  = (timeMax ?? new Date(now.getFullYear() + 1, now.getMonth(), now.getDate())).toISOString();

  const params = new URLSearchParams({
    key:          apiKey,
    timeMin:      minTime,
    timeMax:      maxTime,
    maxResults:   String(maxResults),
    singleEvents: String(singleEvents),
    orderBy,
  });

  const url = `${CALENDAR_API_BASE}/${encodeURIComponent(calendarId)}/events?${params}`;
  const res  = await fetch(url);

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err?.error?.message ?? `Calendar API error ${res.status}`);
  }

  const data = await res.json();
  return data.items ?? [];
}

// ---------------------------------------------------------------------------
// PUBLIC: createCalendarStore
// ---------------------------------------------------------------------------

/**
 * Creates a lightweight reactive store for Google Calendar events.
 *
 * Returns an object with:
 *   - fetch()        → loads events from the API
 *   - events         → processed & sorted event summaries
 *   - rawEvents      → unprocessed API items
 *   - loading        → boolean
 *   - error          → Error | null
 *   - lastFetched    → Date | null
 *
 * @param {Object} config
 * @param {string}   config.calendarId
 * @param {string}   config.apiKey
 * @param {Date}     [config.timeMin]
 * @param {Date}     [config.timeMax]
 * @param {number}   [config.maxResults]
 * @param {'asc'|'desc'} [config.sortDirection]
 * @param {function} [config.onUpdate]  - called whenever state changes
 */
export function createCalendarStore(config) {
  const {
    calendarId,
    apiKey,
    timeMin,
    timeMax,
    maxResults     = 50,
    sortDirection  = 'asc',
    onUpdate       = () => {},
  } = config;

  const store = {
    events:      [],
    rawEvents:   [],
    loading:     false,
    error:       null,
    lastFetched: null,

    async fetch() {
      store.loading = true;
      store.error   = null;
      onUpdate(store);

      try {
        const raw      = await fetchCalendarEvents({ calendarId, apiKey, timeMin, timeMax, maxResults });
        store.rawEvents  = raw;
        store.events     = sortEvents(raw.map(summariseEvent), sortDirection);
        store.lastFetched = new Date();
      } catch (err) {
        store.error = err;
      } finally {
        store.loading = false;
        onUpdate(store);
      }
    },
  };

  return store;
}

// Also export the individual helpers so they can be used standalone
export {
  summariseEvent,
  sortEvents,
  parseEventDates,
  getRecurrenceInfo,
  detectDSTCrossing,
  describeTimezone,
  formatTimeRange,
  formatDisplayDate,
};