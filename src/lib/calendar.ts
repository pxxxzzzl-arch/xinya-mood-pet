export interface CalendarMonth {
  year: number;
  month: number;
}

export function buildCalendar(year: number, month: number): Array<number | null> {
  const firstDay = new Date(year, month, 1).getDay();
  const leading = firstDay === 0 ? 6 : firstDay - 1;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells: Array<number | null> = Array.from({ length: leading }, () => null);
  for (let day = 1; day <= daysInMonth; day += 1) cells.push(day);
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}

export function shiftCalendarMonth(year: number, month: number, amount: number): CalendarMonth {
  const shifted = new Date(year, month + amount, 1);
  return { year: shifted.getFullYear(), month: shifted.getMonth() };
}
