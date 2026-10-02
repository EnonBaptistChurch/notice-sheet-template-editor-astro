import ICAL from "ical.js";
import fs from "fs";

const ICS_URL =
  "https://calendar.google.com/calendar/ical/enonbcwebsite%40gmail.com/public/basic.ics";

const OUTPUT_FILE = "./public/events.json";


/**
 * Fetch ICS feed
 */
async function loadIcs() {
  const res = await fetch(ICS_URL);

  if (!res.ok) {
    throw new Error(`Failed to load ICS: ${res.status}`);
  }

  return await res.text();
}


/**
 * Parse ICS into events
 */
function parseIcs(icsText) {
  const jcal = ICAL.parse(icsText);
  const comp = new ICAL.Component(jcal);

  return comp
    .getAllSubcomponents("vevent")
    .map(component => {
      const event = new ICAL.Event(component);

      return {
        component,

        id: event.uid,
        summary: event.summary ?? "",
        description: event.description ?? "",
        location: event.location ?? "",

        start: event.startDate,
        end: event.endDate,

        isRecurring: event.isRecurring()
      };
    });
}


/**
 * Expand recurring events
 */
function expandEvent(event, rangeStart, rangeEnd) {
  const vevent = new ICAL.Event(event.component);

  // Non-recurring event
  if (!vevent.isRecurring()) {
    return [
      formatEvent(
        event,
        vevent.startDate,
        vevent.endDate,
        false
      )
    ];
  }


  const iterator = vevent.iterator(
    ICAL.Time.fromJSDate(rangeStart)
  );


  const results = [];

  let next;

  while ((next = iterator.next())) {
    const start = next;

    if (start.toJSDate() > rangeEnd) {
      break;
    }


    const duration =
      vevent.endDate.toJSDate() -
      vevent.startDate.toJSDate();


    const end = new ICAL.Time(
      ICAL.Time.fromJSDate(
        new Date(
          start.toJSDate().getTime() + duration
        )
      )
    );


    results.push(
      formatEvent(
        event,
        start,
        end,
        true
      )
    );
  }


  return results;
}


/**
 * Format event for JSON
 */
function formatEvent(event, start, end, recurring) {
  return {
    id: event.id,

    summary: event.summary,
    description: event.description,
    location: event.location,

    start: start.toJSDate(),
    end: end.toJSDate(),

    recurring,

    masterId: recurring ? event.id : null
  };
}


/**
 * Main build task
 */
async function main() {
  console.log("Fetching calendar...");

  const ics = await loadIcs();

  const events = parseIcs(ics);


  const now = new Date();

  const future = new Date();
  future.setFullYear(
    now.getFullYear() + 1
  );


  const expanded = events.flatMap(event =>
    expandEvent(
      event,
      now,
      future
    )
  );


  fs.writeFileSync(
    OUTPUT_FILE,
    JSON.stringify(
      expanded,
      null,
      2
    )
  );


  console.log(
    `Generated ${expanded.length} events`
  );
}


main()
  .catch(error => {
    console.error(error);
    process.exit(1);
  });