export const getNextSunday = (): Date => {
  const nextSunday = new Date();
  const daysUntilSunday = 7 - nextSunday.getDay(); // Sunday = 0
  nextSunday.setDate(nextSunday.getDate() + daysUntilSunday);
  nextSunday.setHours(23, 59, 59, 999);
  return nextSunday;
};