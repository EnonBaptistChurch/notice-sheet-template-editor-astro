const monthNames: Record<string, number> = {
  january: 0, february: 1, march: 2, april: 3, may: 4, june: 5,
  july: 6, august: 7, september: 8, october: 9, november: 10, december: 11,
};

export function formatAdvanceNoticeDate(dateStr: string) {
  let date: Date;
  const isoDate = dateStr.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (isoDate) {
    date = new Date(Number(isoDate[1]), Number(isoDate[2]) - 1, Number(isoDate[3]));
  } else {
    const textDate = dateStr.match(/(\d{1,2})\s+([A-Za-z]+)/);
    if (!textDate) return dateStr;
    const monthIndex = monthNames[textDate[2].toLowerCase()];
    if (monthIndex === undefined) return dateStr;
    date = new Date(new Date().getFullYear(), monthIndex, Number(textDate[1]));
  }

  if (Number.isNaN(date.getTime())) return dateStr;
  return date.toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}
