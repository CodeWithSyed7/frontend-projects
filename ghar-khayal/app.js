// Ghar Khayal — dawai + bill reminder. Plain JavaScript, koi login nahi.
// Saara data isi device ke localStorage mein rehta hai.

const STORE_KEY = "ghar-khayal-v1";

function todayKey(date) {
  const d = date || new Date();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return d.getFullYear() + "-" + m + "-" + day;
}

// Dose ki halat: done (le li), missed (waqt guzar gaya, nahi li),
// due (aglay 30 minute mein), upcoming (baad mein).
function doseStatus(med, taken, now) {
  const key = todayKey(now);
  if (taken && taken[key] && taken[key][med.id]) return "done";
  const parts = med.time.split(":");
  const doseTime = new Date(now);
  doseTime.setHours(Number(parts[0]), Number(parts[1]), 0, 0);
  const diffMin = (doseTime - now) / 60000;
  if (diffMin < -30) return "missed";
  if (diffMin <= 30) return "due";
  return "upcoming";
}

function daysUntil(dateStr, now) {
  const target = new Date(dateStr + "T00:00:00");
  const start = new Date(todayKey(now) + "T00:00:00");
  return Math.round((target - start) / 86400000);
}

function billStatus(bill, now) {
  if (bill.paid) return "paid";
  const d = daysUntil(bill.date, now);
  if (d < 0) return "overdue";
  if (d <= 3) return "soon";
  return "ok";
}

function buildReport(state, now) {
  const lines = ["Ghar Khayal report — " + todayKey(now)];
  if (!state.meds.length) lines.push("Aaj koi dawai nahi likhi.");
  state.meds.forEach(function (med) {
    const s = doseStatus(med, state.taken, now);
    const word = s === "done" ? "le li" : s === "missed" ? "MISS ho gayi" : "abhi baqi hai";
    lines.push(med.time + " " + (med.person ? med.person + " ki " : "") + med.name + ": " + word);
  });
  state.bills.forEach(function (bill) {
    const s = billStatus(bill, now);
    if (s === "overdue") lines.push(bill.name + " ki tareekh guzar gayi (" + bill.date + ")");
    else if (s === "soon") lines.push(bill.name + " ki aakhri tareekh qareeb hai (" + bill.date + ")");
  });
  return lines.join("\n");
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { todayKey, doseStatus, daysUntil, billStatus, buildReport };
}

// ---- Browser hissa (Node test mein nahi chalta) ----
if (typeof document !== "undefined") {
  let state = { meds: [], bills: [], taken: {} };
  try {
    const saved = JSON.parse(localStorage.getItem(STORE_KEY) || "null");
    if (saved && Array.isArray(saved.meds)) state = saved;
  } catch (e) { /* kharab data ho to khaali shuru karo */ }

  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s || "").replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  function save() { localStorage.setItem(STORE_KEY, JSON.stringify(state)); }

  function render() {
    const now = new Date();
    $("todayLine").textContent = now.toLocaleDateString("ur-PK", { weekday: "long", day: "numeric", month: "long" });
    const meds = [...state.meds].sort((a, b) => a.time.localeCompare(b.time));
    $("emptyDose").style.display = meds.length ? "none" : "block";
    $("doseList").innerHTML = meds.map((med) => {
      const s = doseStatus(med, state.taken, now);
      const tag = { done: "Le li", missed: "Miss ho gayi", due: "Abhi ka waqt", upcoming: "Baad mein" }[s];
      return `<div class="dose ${s}">
        <div class="time">${esc(med.time)}</div>
        <div class="info"><b>${esc(med.name)}</b> <span class="tag ${s}">${tag}</span>
          <div>${esc(med.person)}${med.note ? " — " + esc(med.note) : ""}</div>
          <div class="actions">
            ${s !== "done" ? `<button class="take" data-take="${med.id}">Dawai le li</button>` : ""}
            <button data-speak="${med.id}">Awaaz sunayein</button>
            <button class="del" data-del-med="${med.id}">Hatayein</button>
          </div>
        </div></div>`;
    }).join("");

    const bills = [...state.bills].sort((a, b) => a.date.localeCompare(b.date));
    $("emptyBill").style.display = bills.length ? "none" : "block";
    $("billList").innerHTML = bills.map((bill) => {
      const s = billStatus(bill, now);
      const d = daysUntil(bill.date, now);
      const when = bill.paid ? "Ada ho gaya" : d < 0 ? Math.abs(d) + " din late" : d === 0 ? "Aaj aakhri din" : d + " din baqi";
      return `<div class="bill ${s}"><div><b>${esc(bill.name)}</b>
        <div>${esc(bill.date)} — ${when}${bill.amount ? " — Rs. " + esc(bill.amount) : ""}</div></div>
        <div class="actions">
          ${!bill.paid ? `<button class="take" data-pay="${bill.id}">Ada kar diya</button>` : ""}
          <button class="del" data-del-bill="${bill.id}">Hatayein</button>
        </div></div>`;
    }).join("");
  }

  function speak(text) {
    if (!("speechSynthesis" in window)) { alert("Is phone mein awaaz wala option nahi hai."); return; }
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "ur-PK";
    u.rate = 0.9;
    speechSynthesis.cancel();
    speechSynthesis.speak(u);
  }

  document.addEventListener("click", (e) => {
    const t = e.target;
    if (t.dataset.take) {
      const key = todayKey();
      state.taken[key] = state.taken[key] || {};
      state.taken[key][t.dataset.take] = true;
      save(); render();
    } else if (t.dataset.delMed) {
      state.meds = state.meds.filter((m) => m.id !== t.dataset.delMed);
      save(); render();
    } else if (t.dataset.pay) {
      state.bills = state.bills.map((b) => b.id === t.dataset.pay ? { ...b, paid: true } : b);
      save(); render();
    } else if (t.dataset.delBill) {
      state.bills = state.bills.filter((b) => b.id !== t.dataset.delBill);
      save(); render();
    } else if (t.dataset.speak) {
      const med = state.meds.find((m) => m.id === t.dataset.speak);
      if (med) speak((med.person ? med.person + ", " : "") + med.name + " ka waqt ho gaya hai. " + (med.note || ""));
    }
  });

  $("medForm").addEventListener("submit", (e) => {
    e.preventDefault();
    state.meds.push({
      id: "m" + Date.now(),
      name: $("medName").value.trim(),
      person: $("medPerson").value.trim(),
      time: $("medTime").value,
      note: $("medNote").value.trim()
    });
    e.target.reset(); $("medTime").value = "08:00";
    save(); render();
  });

  $("billForm").addEventListener("submit", (e) => {
    e.preventDefault();
    state.bills.push({
      id: "b" + Date.now(),
      name: $("billName").value.trim(),
      date: $("billDate").value,
      amount: $("billAmount").value,
      paid: false
    });
    e.target.reset();
    save(); render();
  });

  $("shareBtn").addEventListener("click", () => {
    const text = encodeURIComponent(buildReport(state, new Date()));
    window.open("https://wa.me/?text=" + text, "_blank");
  });

  $("voiceBtn").addEventListener("click", () => speak(buildReport(state, new Date())));

  $("notifyBtn").addEventListener("click", async () => {
    if (!("Notification" in window)) { alert("Is phone mein reminder option nahi hai."); return; }
    const p = await Notification.requestPermission();
    alert(p === "granted"
      ? "Reminder on ho gaya. App khula rakhein, waqt par khabar milegi."
      : "Reminder on nahi hua. Browser ki setting se ijazat dein.");
  });

  // Har minute check: due dawai par ek dafa notification.
  const notified = {};
  setInterval(() => {
    const now = new Date();
    state.meds.forEach((med) => {
      const s = doseStatus(med, state.taken, now);
      const key = todayKey(now) + med.id;
      if (s === "due" && !notified[key] && "Notification" in window && Notification.permission === "granted") {
        notified[key] = true;
        new Notification("Ghar Khayal — dawai ka waqt", { body: med.time + " " + med.name });
      }
    });
    render();
  }, 60000);

  if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
  render();
}
