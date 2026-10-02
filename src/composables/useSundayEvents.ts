// Helper to calculate target Sunday
import { getNextSunday } from "./useSunday";

const formatIntoDateString = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

function get12HourTime(isoString: string): string {
  // Extract time portion "09:45:00" -> ["09", "45"]
  const [hoursStr, minutesStr] = isoString.split(':');
  
  let hours = parseInt(hoursStr, 10);
  const period = hours >= 12 ? 'pm' : 'am';
  
  // Convert 0 -> 12, 13 -> 1, etc.
  hours = hours % 12 || 12;

  return `${hours}:${minutesStr}${period}`;
}

export const getSundayEvents = async () => {
  const nextSunday = getNextSunday();
  console.log(nextSunday, "nextSunday")
  const nextSundayString = formatIntoDateString(nextSunday);

  try {
    const response = await fetch(
      `https://localhost:7239/calendar/nextSunday?sunday=${nextSundayString}`
    );

    if (!response.ok) {
      throw new Error(`HTTP error: ${response.status}`);
    }

    const apiEventData = await response.json();
    
    const filteredEvents = apiEventData.map((event : any) => ({
        startTime: event.startTime,
        title: event.title
    }));
    
    const afterMorningService = filteredEvents.filter((event: any) => event.startTime >= "14:16")
    .map((item: any) => {
        const title= item.title.split(' - ')[0]|| item.title;
        const hour12Time = get12HourTime(item.startTime)
        return `${title} ${hour12Time}`}
        
        );
    console.log("This Weeks events", afterMorningService)
    const services = filteredEvents.filter((event: any) => event.title.includes("Service"));
    const distinctSpeakers: string[] = [
  ...new Set<string>(
    services
      .map((item: any) => item.title.split(' - ')[1])
      .filter((speaker: string | undefined): speaker is string => Boolean(speaker))
  )
];
console.log(distinctSpeakers, "dis")
    let speakers;
    if(distinctSpeakers.length > 1) {
        speakers = services.map((item:any) => {
            // Extract hour from "11:15" -> 11
            const hour = parseInt(item.startTime.split(':')[0], 10);
            const period = hour < 12 ? 'am' : 'pm';
            
            // Extract speaker after " - "
            const speaker = item.title.split(' - ')[1] || null;

            return `${speaker} (${period})`;
        });
    }
    else {
        speakers = distinctSpeakers
    }

    return { afterMorningService, speakers };
  } catch (error) {
    console.error("Failed to fetch calendar:", error);
    // Return empty arrays on failure to avoid breaking runtime destructuring
    return { afterMorningService: [], speakers: [] };
  }
};