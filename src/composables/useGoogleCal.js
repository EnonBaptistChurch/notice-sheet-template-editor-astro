import ICAL from "ical.js";
import * as RRulePkg from "rrule";
const { RRule } = RRulePkg;
import fs from "fs";

/**
 * CONFIG
 */
const ICS_URL = "https://calendar.google.com/calendar/ical/enonbcwebsite%40gmail.com/public/basic.ics";
const OUTPUT_FILE = "./public/events.json";
const TIMEZONE = "Europe/London";

/**
 * Fetch ICS file
 */
async function loadIcs() {
  const res = await fetch("https://localhost:7239/calendar/range?from=2026-07-20&to=2026-07-31");
  
  if (!res.ok) throw new Error("Failed to load ICS");
  const result =  await res.text();
    
    const parsedResult = parseIcs(result);
    console.log(parsedResult);
  return result;
}

/**
 * Parse ICS → structured events
 */
function parseIcs(icsText) {
  const jcal = ICAL.parse(icsText);
  const comp = new ICAL.Component(jcal);
  const vevents = comp.getAllSubcomponents("vevent");

  return vevents.map(v => {
    const ev = new ICAL.Event(v);

    const rruleProp = v.getFirstPropertyValue("rrule");

    return {
      id: ev.uid,
      summary: ev.summary,
      description: ev.description,
      location: ev.location,

      start: ev.startDate.toJSDate(),
      end: ev.endDate.toJSDate(),

      rrule: rruleProp ? rruleProp.toString() : null,

      exdates: v
        .getAllProperties("exdate")
        .flatMap(p => p.getValues())
        .map(d => d.toJSDate()),
    };
  });
}

/**
 * Expand recurring events
 */
function expandEvent(event, rangeStart, rangeEnd) {
  if (!event.rrule) return [event];

  const rule = RRule.fromString(event.rrule);

  const dates = rule.between(rangeStart, rangeEnd, true);

  return dates
    .filter(d => !isExcluded(d, event.exdates))
    .map(date => ({
      ...event,
      start: shift(event.start, date),
      end: shift(event.end, date),
      isInstance: true,
      masterId: event.id,
    }));
}

/**
 * Exdate filter
 */
function isExcluded(date, exdates) {
  return exdates.some(ex =>
    ex.toDateString() === date.toDateString()
  );
}

/**
 * Preserve time-of-day when shifting recurrence
 */
function shift(original, newDate) {
  const d = new Date(newDate);

  d.setHours(original.getHours());
  d.setMinutes(original.getMinutes());
  d.setSeconds(original.getSeconds());

  return d;
}

/**
 * MAIN BUILD
 */
export async function build() {
  const ics = await loadIcs();
  const parsed = parseIcs(ics);

  const now = new Date();
  const future = new Date();
  future.setFullYear(now.getFullYear() + 1);

  const expanded = parsed.flatMap(e =>
    expandEvent(e, now, future)
  );

  const output = expanded.map(e => ({
    id: e.id,
    summary: e.summary,
    description: e.description,
    location: e.location,

    start: e.start,
    end: e.end,
    
    isRecurringInstance: Boolean(e.isInstance),
    masterId: e.masterId ?? null
  }));
  fs.writeFileSync(
    OUTPUT_FILE,
    JSON.stringify(output, null, 2)
  );
  console.log(expanded);
}

