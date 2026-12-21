// Dukaan Hisab — daily sales + udhar (credit) tracker for small shopkeepers.
// Plain JavaScript, no libraries. Data stays in this browser (localStorage).
// User text is only ever shown with textContent, never innerHTML, so a name
// like "<script>" cannot inject anything into the page.

"use strict";

var STORAGE_KEY = "dukaan-hisab-v1";

// ---- Pure helpers (also tested in Node, see README) ----

function formatRs(amount) {
  var n = Math.round(Number(amount) || 0);
  return "Rs " + n.toLocaleString("en-PK");
}

function todayKey(date) {
  var d = date || new Date();
  var month = String(d.getMonth() + 1).padStart(2, "0");
  var day = String(d.getDate()).padStart(2, "0");
  return d.getFullYear() + "-" + month + "-" + day;
}

function totalTodaySales(sales, key) {
  return sales
    .filter(function (s) { return s.date === key; })
    .reduce(function (sum, s) { return sum + s.amount; }, 0);
}

function totalPendingUdhar(udhar) {
  return udhar
    .filter(function (u) { return !u.paid; })
    .reduce(function (sum, u) { return sum + u.amount; }, 0);
}

function cleanAmount(value) {
  var n = Math.round(Number(value));
  return Number.isFinite(n) && n > 0 ? n : null;
}

function csvCell(value) {
  var text = String(value == null ? "" : value);
  // Quote cells containing commas, quotes or newlines; double inner quotes.
  return /[",\n\r]/.test(text) ? '"' + text.replace(/"/g, '""') + '"' : text;
}

// One CSV row per entry so the hisab can be opened in Excel/Sheets as a backup.
function buildCsv(state) {
  var lines = ["type,date,title,amount_rs,status"];
  (state.sales || []).forEach(function (s) {
    lines.push(["sale", s.date, s.title, s.amount, ""].map(csvCell).join(","));
  });
  (state.udhar || []).forEach(function (u) {
    lines.push(["udhar", u.date, u.title, u.amount, u.paid ? "paid" : "pending"].map(csvCell).join(","));
  });
  return lines.join("\n") + "\n";
}

// ---- Browser app ----

function loadState() {
  try {
    var raw = localStorage.getItem(STORAGE_KEY);
    var parsed = raw ? JSON.parse(raw) : null;
    if (parsed && Array.isArray(parsed.sales) && Array.isArray(parsed.udhar)) {
      return parsed;
    }
  } catch (e) { /* corrupted storage: start fresh */ }
  return { sales: [], udhar: [] };
}

function saveState(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function makeEntry(title, amount, date) {
  return {
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
    title: title,
    amount: amount,
    date: date
  };
}

function renderList(listEl, emptyEl, entries, actions) {
  listEl.textContent = "";
  emptyEl.hidden = entries.length > 0;
  entries.forEach(function (entry) {
    var li = document.createElement("li");
    if (entry.paid) li.className = "paid";

    var main = document.createElement("div");
    main.className = "entry-main";
    var title = document.createElement("div");
    title.className = "entry-title";
    title.textContent = entry.title;
    var date = document.createElement("div");
    date.className = "entry-date";
    date.textContent = entry.date + (entry.paid ? " · paid" : "");
    main.append(title, date);

    var amount = document.createElement("span");
    amount.className = "entry-amount";
    amount.textContent = formatRs(entry.amount);

    li.append(main, amount);
    actions.forEach(function (action) {
      if (action.show && !action.show(entry)) return;
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "small-btn" + (action.danger ? " delete" : "");
      btn.textContent = action.label;
      btn.addEventListener("click", function () { action.onClick(entry); });
      li.append(btn);
    });
    listEl.append(li);
  });
}

function init() {
  var state = loadState();
  var todaySalesEl = document.getElementById("todaySales");
  var pendingUdharEl = document.getElementById("pendingUdhar");
  var saleList = document.getElementById("saleList");
  var saleEmpty = document.getElementById("saleEmpty");
  var udharList = document.getElementById("udharList");
  var udharEmpty = document.getElementById("udharEmpty");

  function render() {
    todaySalesEl.textContent = formatRs(totalTodaySales(state.sales, todayKey()));
    pendingUdharEl.textContent = formatRs(totalPendingUdhar(state.udhar));

    renderList(saleList, saleEmpty, state.sales.slice().reverse(), [
      {
        label: "Delete",
        danger: true,
        onClick: function (entry) {
          state.sales = state.sales.filter(function (s) { return s.id !== entry.id; });
          saveState(state);
          render();
        }
      }
    ]);

    renderList(udharList, udharEmpty, state.udhar.slice().reverse(), [
      {
        label: "Paid",
        show: function (entry) { return !entry.paid; },
        onClick: function (entry) {
          entry.paid = true;
          saveState(state);
          render();
        }
      },
      {
        label: "Delete",
        danger: true,
        onClick: function (entry) {
          state.udhar = state.udhar.filter(function (u) { return u.id !== entry.id; });
          saveState(state);
          render();
        }
      }
    ]);
  }

  document.getElementById("saleForm").addEventListener("submit", function (event) {
    event.preventDefault();
    var item = document.getElementById("saleItem").value.trim();
    var amount = cleanAmount(document.getElementById("saleAmount").value);
    if (!item || amount === null) return;
    state.sales.push(makeEntry(item, amount, todayKey()));
    saveState(state);
    event.target.reset();
    render();
  });

  document.getElementById("udharForm").addEventListener("submit", function (event) {
    event.preventDefault();
    var name = document.getElementById("udharName").value.trim();
    var amount = cleanAmount(document.getElementById("udharAmount").value);
    if (!name || amount === null) return;
    var entry = makeEntry(name, amount, todayKey());
    entry.paid = false;
    state.udhar.push(entry);
    saveState(state);
    event.target.reset();
    render();
  });

  document.getElementById("exportBtn").addEventListener("click", function () {
    var blob = new Blob([buildCsv(state)], { type: "text/csv;charset=utf-8" });
    var link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "dukaan-hisab-" + todayKey() + ".csv";
    link.click();
    URL.revokeObjectURL(link.href);
  });

  render();
}

if (typeof document !== "undefined") {
  init();
}

// Lets the same helpers be unit-tested with Node (see README).
if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    formatRs: formatRs,
    todayKey: todayKey,
    totalTodaySales: totalTodaySales,
    totalPendingUdhar: totalPendingUdhar,
    cleanAmount: cleanAmount,
    buildCsv: buildCsv
  };
}
