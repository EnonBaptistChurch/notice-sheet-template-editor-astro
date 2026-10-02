// Helper to calculate target Sunday
import { getNextSunday } from "./useSunday";

const formatIntoDateString = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

export const getCal = async () => {
  const oneWeek = 7 * 24 * 60 * 60 * 1000;
  const nextSunday = getNextSunday();
  const nextSundayString = formatIntoDateString(nextSunday);

  // Add 7 days to get the following Sunday
  const week3Sunday = new Date(nextSunday);
  week3Sunday.setDate(week3Sunday.getDate() + 21);
  const week3SundayString = formatIntoDateString(week3Sunday);
  console.log(week3Sunday, nextSunday)

  try {
    const response = await fetch(
      `https://localhost:7239/calendar/range?from=${nextSundayString}&to=${week3SundayString}`
    );

    if (!response.ok) {
      throw new Error(`HTTP error: ${response.status}`);
    }

    const apiEventData = await response.json();
    console.log(apiEventData)
    const thisWeeksEvents = apiEventData.filter((x: any) => {
      const eventDate = new Date(`${x.date}T${x.endTime}`);
      const diff = eventDate.getTime() - getNextSunday().getTime();
      return diff >= 0 && diff <= oneWeek;
    });
    console.log("This Weeks events", thisWeeksEvents)

    const isMoreThanAWeekFromEndOfNextSunday = (eventDateStart: Date) => {
      const nextSunday = getNextSunday();
      const oneWeekAfterNextSunday = new Date(nextSunday);
      oneWeekAfterNextSunday.setDate(nextSunday.getDate() + 7);
      return eventDateStart > oneWeekAfterNextSunday;
    };

    const nonRepeatingEvents = apiEventData.filter((x: any) => {
      const eventDateStart = new Date(`${x.date}T${x.startTime}`);
      return (
        !x.isRecurring &&
        x.status !== "Cancelled" &&
        isMoreThanAWeekFromEndOfNextSunday(eventDateStart)
      );
    });

    return { thisWeeksEvents, advanceNotices: nonRepeatingEvents };
  } catch (error) {
    console.error("Failed to fetch calendar:", error);
    // Return empty arrays on failure to avoid breaking runtime destructuring
    return { thisWeeksEvents: [], advanceNotices: [] };
  }
};