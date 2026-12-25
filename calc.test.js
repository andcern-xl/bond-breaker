import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { calculate, funding, parseAmount, parseDate, timeBetween, workingDays, addMonths, iso } from "./calc.js";
const d = parseDate;
const base = { amount: 100000, start: d("2025-01-01"), end: d("2029-01-01") };

test("halfway through, half is owed", () => {
  const r = calculate({ ...base, leaving: d("2027-01-01") });
  assert.equal(r.daysLeft, 731);
  assert.ok(Math.abs(r.owed - (100000 * 731) / 1461) < 1e-6);
  assert.deepEqual(r.left, { years: 2, months: 0, days: 0 });
  assert.equal(r.status, "serving");
});
test("before the start the full amount is owed, from the end nothing is", () => {
  const b = calculate({ ...base, leaving: d("2024-06-01") });
  assert.equal(b.owed, 100000); assert.equal(b.servedPct, 0); assert.equal(b.status, "before"); assert.deepEqual(b.later, []);
  for (const x of ["2029-01-01", "2030-01-01"]) {
    const r = calculate({ ...base, leaving: d(x) });
    assert.equal(r.owed, 0); assert.equal(r.workingDays, 0); assert.equal(r.status, "done"); assert.equal(r.servedPct, 100);
  }
});
test("working days skip weekends and holidays, including Mondays in lieu", () => {
  assert.equal(workingDays(d("2027-02-05"), d("2027-02-12")), 4); // Mon 8 Feb is off
  assert.equal(workingDays(d("2026-12-24"), d("2027-01-01")), 4); // 25 Dec and 1 Jan are off
});
test("leave never takes working days below zero", () => {
  const r = calculate({ ...base, leaving: d("2028-12-20"), leavePerYear: 20, otherLeave: 500 });
  assert.equal(r.afterLeave, 0);
});
test("month ends", () => {
  assert.equal(iso(addMonths(d("2027-01-31"), 1)), "2027-02-28");
  assert.deepEqual(timeBetween(d("2027-01-31"), d("2027-03-01")), { years: 0, months: 1, days: 1 });
});
test("later dates stop at the end of the bond", () => {
  assert.deepEqual(calculate({ ...base, leaving: d("2028-05-01") }).later.map((x) => x.months), [3, 6]);
});
test("missing holidays are flagged only when the period needs them", () => {
  assert.equal(calculate({ ...base, leaving: d("2027-01-01") }).holidaysMissing, true);
  assert.equal(calculate({ ...base, end: d("2027-12-31"), leaving: d("2027-01-01") }).holidaysMissing, false);
});
test("input parsing", () => {
  assert.equal(parseAmount("$120,000.50"), 120000.5);
  assert.equal(parseAmount("S$50,000"), 50000);
  for (const x of ["", "abc", "-5", "1e9", "1.2.3", "."]) assert.equal(parseAmount(x), null);
  for (const x of ["", "2027-02-30", "0202-01-01"]) assert.equal(parseDate(x), null);
});
test("money raised", () => {
  const f = funding(30246.58, 5000);
  assert.equal(f.left, 25246.58); assert.equal(f.extra, 0); assert.ok(Math.abs(f.pct - 16.53) < 0.01);
  assert.deepEqual(f.people.map((p) => p.count), [505, 253, 51]);
  assert.equal(funding(1000, 999.99).pct, 99.9);
  assert.deepEqual([funding(1000, 1200).left, funding(1000, 1200).extra, funding(1000, 1200).pct], [0, 200, 100]);
  assert.equal(funding(0, 0).pct, 100);
});
test("the file version is the same everywhere", () => {
  const v = (readFileSync("index.html", "utf8") + readFileSync("app.js", "utf8")).match(/\.(?:css|js)\?v=\d+/g).map((x) => x.split("=")[1]);
  assert.equal(v.length, 3); assert.equal(new Set(v).size, 1);
});
