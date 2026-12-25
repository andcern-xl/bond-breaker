import { calculate, funding, parseAmount, parseDate, iso } from "./calc.js?v=5";
const $ = (id) => document.getElementById(id);
const money = (n, dp = 0) => "S$" + n.toLocaleString("en-SG", { minimumFractionDigits: dp, maximumFractionDigits: dp });
const num = (n) => n.toLocaleString("en-SG");
const plural = (n, w) => `${num(n)} ${w}${n === 1 ? "" : "s"}`;
const day = (t) => new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(t).replace(",", "");
const today = () => { const d = new Date(); return iso(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())); };

// Shown when the page opens, and locked. The amount left is worked out for today's date.
const CASPER = { amount: "420,532", start: "2025-06-09", end: "2029-06-09", raised: "0" }; // raised: money from anything other than shirts
const BLANK = { amount: "", start: "", end: "", raised: "" };
let shirts = null; // S$ from shirt sales, once it has loaded
let casper = true; // false once a visitor puts in their own
let followToday = true; // stays true until someone picks another leaving date

const fields = ["amount", "start", "end", "leaving", "salary", "leave", "other", "raised"];

function error(id, msg) {
  $(id + "-err").textContent = msg;
  $(id).setAttribute("aria-invalid", msg ? "true" : "false");
}
// Reads a date. The range error waits until you leave the field, so it does not show while you type the year.
function date(id) {
  const t = parseDate($(id).value);
  const bad = $(id).value !== "" && t === null && document.activeElement !== $(id);
  error(id, bad ? "Enter a date from 1990 to 2100." : "");
  return t;
}
// Reads an optional number: blank is 0, a bad value shows an error and counts as 0.
function optional(id, max, msg) {
  const raw = $(id).value.trim(), n = parseAmount(raw);
  const bad = raw !== "" && (n === null || n > max);
  error(id, bad ? msg : "");
  return bad || n === null ? 0 : n;
}
function rows(el, list) {
  el.replaceChildren(...list.map(([k, v]) => {
    const row = document.createElement("div"), dt = document.createElement("dt"), dd = document.createElement("dd");
    dt.textContent = k; dd.textContent = v; row.append(dt, dd);
    return row;
  }));
}

function render() {
  $("whose").textContent = casper ? "Casper's bond" : "Your bond";
  $("swap").textContent = casper ? "Put in yours" : "Show Casper's";
  $("fund-from").hidden = !casper || shirts === null;
  $("longer").textContent = casper ? "If he stays longer" : "If you stay longer";
  $("today").hidden = $("leaving").value === today();
  const amount = parseAmount($("amount").value), start = date("start"), end = date("end"), leaving = date("leaving");
  const amountOk = amount !== null && amount > 0 && amount <= 1e8;
  error("amount", $("amount").value.trim() && !amountOk ? (amount > 1e8 ? "Enter an amount up to 100,000,000." : "Enter an amount above 0, like 50,000.") : "");
  const order = start !== null && end !== null && end <= start;
  if (order) error("end", "The end date has to be after the start date.");
  const salary = optional("salary", 1e7, "Enter your monthly salary, like 5,000.");
  const leavePerYear = optional("leave", 365, "Enter a number from 0 to 365.");
  const otherLeave = Math.round(optional("other", 5000, "Enter a number of days."));

  const raised = optional("raised", 1e8, "Enter the amount raised so far, like 2,000.");

  const ready = amountOk && start !== null && end !== null && !order && leaving !== null;
  $("empty").hidden = ready;
  $("result").hidden = !ready;
  if (!ready) {
    $("fund-left").textContent = raised ? `${money(raised, 2)} raised` : "S$0 raised";
    $("fund-bar").value = 0;
    $("fund-note").textContent = "Fill in your bond above to set the goal.";
    $("people").hidden = true;
    return;
  }

  const r = calculate({ amount, start, end, leaving, leavePerYear, otherLeave });
  $("owed").textContent = money(r.owed, 2);
  $("owed-label").textContent = `To pay if ${casper ? "Casper leaves" : "you leave"} on ${day(leaving)}`;
  $("bar").value = r.servedPct;
  $("served").textContent = r.status === "done" ? `${casper ? "Casper's" : "Your"} bond is over by this date.`
    : r.status === "before" ? `${casper ? "Casper's" : "Your"} bond starts on ${day(start)}, so the full amount is due.`
    : `${Math.min(99.9, r.servedPct).toFixed(1)}% served`;

  const f = funding(r.owed, raised);
  $("fund-left").textContent = f.left ? `${money(f.left, 2)} to go` : "Nothing left to raise";
  $("fund-bar").value = f.pct;
  $("fund-note").textContent = r.owed === 0 ? "There is nothing to pay on this date."
    : `${money(raised, 2)} raised of ${money(r.owed, 2)} (${f.pct.toFixed(1)}%)` + (f.extra ? `, ${money(f.extra, 2)} more than you need` : "");
  $("people").hidden = !f.left;
  rows($("people-rows"), f.people.map((p) => [`${money(p.each)} each`, plural(p.count, "person").replace("persons", "people")]));

  const list = [];
  if (r.status !== "done") {
    const t = [[r.left.years, "year"], [r.left.months, "month"], [r.left.days, "day"]].filter(([n]) => n).map(([n, w]) => plural(n, w)).join(", ");
    list.push(["Time left", t], ["Total days left", num(r.daysLeft)], ["Drops each day by", money(r.perDay, 2)], ["Working days left (Mon to Fri)", num(r.workingDays)]);
    if (r.leave) list.push(["Working days left after time off", num(r.afterLeave)]);
    if (salary) list.push(["Months of salary", (r.owed / salary).toFixed(1)]);
  }
  rows($("facts"), list);
  $("later").hidden = !r.later.length;
  rows($("later-rows"), r.later.map((x) => [`${x.months} months later, ${day(x.date)}`, money(x.owed, 2)]));
  $("holidays").hidden = r.status === "done" || !r.holidaysMissing;
}

function fill(values) {
  for (const id of ["amount", "start", "end", "raised"]) $(id).value = values[id];
  if (casper) showRaised();
  for (const id of ["salary", "leave", "other"]) $(id).value = "";
  for (const id of fields) $(id).disabled = casper;
  $("extra").hidden = casper;
  $("extra").open = false;
}
function showRaised() {
  $("raised").value = (parseAmount(CASPER.raised) + (shirts ?? 0)).toLocaleString("en-SG", { maximumFractionDigits: 2 });
}
// The only request the page makes. It sends nothing: it asks for one number, the shirt sales total.
async function loadShirts() {
  try {
    const r = await fetch("https://inbox.agentcasper.work/shop/raised", { credentials: "omit", referrerPolicy: "no-referrer" });
    const j = await r.json();
    if (!r.ok || !Number.isFinite(j.sgd) || j.sgd < 0) return;
    shirts = j.sgd;
    if (casper) { showRaised(); render(); }
  } catch { /* the page still works without it */ }
}
function useToday() {
  followToday = true;
  $("leaving").value = today();
  render();
}
$("swap").addEventListener("click", () => {
  casper = !casper;
  fill(casper ? CASPER : BLANK);
  useToday();
  if (!casper) $("amount").focus();
});
$("today").addEventListener("click", () => { useToday(); $("leaving").focus(); });
$("leaving").addEventListener("input", () => { followToday = $("leaving").value === today(); });
// A tab left open overnight moves on to the new day.
const newDay = () => { if (followToday && $("leaving").value !== today() && document.activeElement !== $("leaving")) useToday(); };
document.addEventListener("visibilitychange", newDay);
setInterval(newDay, 60000);
fill(CASPER);
$("leaving").value = today();
for (const id of fields) $(id).addEventListener("input", render);
for (const id of ["start", "end", "leaving"]) $(id).addEventListener("blur", render);
for (const id of ["amount", "salary", "raised"]) {
  $(id).addEventListener("blur", () => {
    const n = parseAmount($(id).value);
    if (n !== null) $(id).value = n.toLocaleString("en-SG", { maximumFractionDigits: 2 });
  });
}
$("form").addEventListener("submit", (e) => e.preventDefault());
render();
loadShirts();
