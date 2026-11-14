import { reactive } from 'vue';
import type { Sheet } from '../types';
import { defaultSheet } from '../defaultSheet';
import { getCal } from '../composables/useCal';
import { getSundayEvents } from '../composables/useSundayEvents';
import { getNextSunday } from '../composables/useSunday';

// Create initial reactive state cloned from defaultSheet
export const sheet = reactive<Sheet>({
  ...defaultSheet,
  date: getNextSunday().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }),
  days: defaultSheet.days.map(d => ({ ...d, events: d.events.map(e => ({ ...e })) })),
  notices: defaultSheet.notices.map(n => ({ ...n })),
  advanceNotices: defaultSheet.advanceNotices ? defaultSheet.advanceNotices.map(a => ({ ...a })) : [],
});

// Helper formatters
const formatDateHeading = (dateStr: string): string => {
  return new Date(dateStr).toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });
};

// Async function to hydrate the reactive sheet with live calendar data
export const loadCalendarIntoSheet = async () => {
  const { thisWeeksEvents, advanceNotices } = await getCal();
  const s = await getSundayEvents(); 
  
  // 1. Group raw API weekly events by day heading
  const groupedDays: { [key: string]: { time: string; desc: string, hidden: boolean }[] } = {};

  thisWeeksEvents.forEach((evt: any) => {
    const heading = formatDateHeading(evt.date);
    if (!groupedDays[heading]) {
      groupedDays[heading] = [];
    }
    groupedDays[heading].push({
      time: evt.startTime,
      desc: evt.title || evt.description || '',
      hidden: false,
    });
  });

  // 2. Assign formatted events to reactive sheet
  sheet.days = Object.keys(groupedDays).map(heading => ({
    heading,
    events: groupedDays[heading],
  }));

  // 3. Assign advance notices to reactive sheet
  const manualNotices = sheet.advanceNotices.filter(notice => notice.manual);
  sheet.advanceNotices = advanceNotices.map((evt: any) => {
    const date = formatDateHeading(evt.date);
    const time = evt.startTime;
    const desc = evt.title || evt.description || '';

    const existing = sheet.advanceNotices.find(
      n => n.date === date && n.time === time && n.desc === desc
    );

    return {
      date,
      time,
      desc,
      hidden: existing?.hidden ?? false,
    };
  }).concat(manualNotices);

  sheet.preacher = s.speakers.join(", ");
  sheet.preacherCount = s.speakers.length

  sheet.times = s.afterMorningService.join(", ")
};