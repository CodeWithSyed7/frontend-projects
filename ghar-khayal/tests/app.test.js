const test = require("node:test");
const assert = require("node:assert");
const { todayKey, doseStatus, daysUntil, billStatus, buildReport } = require("../app.js");

const now = new Date(2026, 11, 23, 8, 10); // 23 Dec 2026, subah 8:10

test("todayKey sahi tareekh deta hai", () => {
  assert.strictEqual(todayKey(now), "2026-12-23");
});

test("le li hui dawai done hai", () => {
  const med = { id: "m1", name: "BP ki goli", time: "08:00" };
  assert.strictEqual(doseStatus(med, { "2026-12-23": { m1: true } }, now), "done");
});

test("waqt ke qareeb dawai due hai", () => {
  const med = { id: "m1", name: "BP ki goli", time: "08:00" };
  assert.strictEqual(doseStatus(med, {}, now), "due");
});

test("bohat dair ho jaye to missed hai", () => {
  const med = { id: "m1", name: "BP ki goli", time: "06:00" };
  assert.strictEqual(doseStatus(med, {}, now), "missed");
});

test("baad wali dawai upcoming hai", () => {
  const med = { id: "m1", name: "Raat ki goli", time: "21:00" };
  assert.strictEqual(doseStatus(med, {}, now), "upcoming");
});

test("bill ke din sahi ginay jate hain", () => {
  assert.strictEqual(daysUntil("2026-12-25", now), 2);
  assert.strictEqual(daysUntil("2026-12-20", now), -3);
});

test("bill status: overdue, soon, paid", () => {
  assert.strictEqual(billStatus({ date: "2026-12-20" }, now), "overdue");
  assert.strictEqual(billStatus({ date: "2026-12-25" }, now), "soon");
  assert.strictEqual(billStatus({ date: "2026-12-20", paid: true }, now), "paid");
});

test("report mein miss aur le li saaf likha aata hai", () => {
  const state = {
    meds: [
      { id: "m1", name: "BP ki goli", person: "Abbu", time: "06:00" },
      { id: "m2", name: "Sugar ki goli", person: "Ammi", time: "08:00" }
    ],
    bills: [{ id: "b1", name: "Bijli ka bill", date: "2026-12-20" }],
    taken: { "2026-12-23": { m2: true } }
  };
  const report = buildReport(state, now);
  assert.match(report, /MISS ho gayi/);
  assert.match(report, /le li/);
  assert.match(report, /Bijli ka bill/);
});
