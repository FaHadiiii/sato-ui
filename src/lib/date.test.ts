import { afterEach, beforeEach, expect, it } from "vitest";
import { changeMonth, day, monthStart } from "./date";

const timeZone = process.env.TZ;
beforeEach(() => { process.env.TZ = "America/Santiago"; });
afterEach(() => {
  if (timeZone === undefined) delete process.env.TZ;
  else process.env.TZ = timeZone;
});

// Chile's clocks skip midnight on Sunday, September 6, 2026.
it("returns to midnight after a day that has none", () => {
  const skipped = day(new Date(2026, 8, 6, 12));
  expect(skipped.getHours()).toBe(1);
  expect(day(skipped, 1)).toEqual(new Date(2026, 8, 7));
  expect(day(skipped, 1).getHours()).toBe(0);
  expect(monthStart(skipped)).toEqual(new Date(2026, 8, 1));
  expect(changeMonth(skipped, 1)).toEqual(new Date(2026, 9, 6));
});
