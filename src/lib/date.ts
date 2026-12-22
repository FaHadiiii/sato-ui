// Set the hour last: where clocks skip midnight, an earlier reset would carry 1 AM into other days.
export function day(date: Date, offset = 0) {
  const result = new Date(date);
  result.setDate(result.getDate() + offset);
  result.setHours(0, 0, 0, 0);
  return result;
}

export function monthStart(date: Date) {
  const result = new Date(date);
  result.setDate(1);
  return day(result);
}

export function changeMonth(date: Date, offset: number) {
  const result = monthStart(date);
  result.setMonth(result.getMonth() + offset);
  const end = new Date(result);
  end.setMonth(end.getMonth() + 1, 0);
  result.setDate(Math.min(date.getDate(), end.getDate()));
  return day(result);
}

export function sameDay(a: Date | undefined, b: Date) {
  return a != null && +day(a) === +b;
}
