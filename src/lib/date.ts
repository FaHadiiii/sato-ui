export function day(date: Date, offset = 0) {
  const result = new Date(date);
  result.setHours(0, 0, 0, 0);
  result.setDate(result.getDate() + offset);
  return result;
}

export function monthStart(date: Date) {
  const result = day(date);
  result.setDate(1);
  return result;
}

export function changeMonth(date: Date, offset: number) {
  const result = monthStart(date);
  result.setMonth(result.getMonth() + offset);
  const end = new Date(result);
  end.setMonth(end.getMonth() + 1, 0);
  result.setDate(Math.min(date.getDate(), end.getDate()));
  return result;
}

export function sameDay(a: Date | undefined, b: Date) {
  return a != null && +day(a) === +b;
}
