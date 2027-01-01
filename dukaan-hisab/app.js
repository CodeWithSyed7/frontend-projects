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

// Sales total for the last `days` days including `key` itself, so the
// shopkeeper can see "is haftay ki sale" (7) at a glance. Date keys are
// YYYY-MM-DD, so plain string comparison sorts them correctly.
function totalSalesLastDays(sales, key, days) {
  if (!isValidDateKey(key) || !(days > 0)) return 0;
  var parts = key.split("-").map(Number);
  var start = new Date(parts[0], parts[1] - 1, parts[2] - (days - 1));
  var startKey = todayKey(start);
  return sales
    .filter(function (s) { return s.date >= startKey && s.date <= key; })
    .reduce(function (sum, s) { return sum + s.amount; }, 0);
}

// Sales total for the calendar month containing `key`, up to `key` itself,
// so the shopkeeper can see "is mahinay ki sale" for month-end hisab.
// Future-dated rows in the same month (e.g. from an imported file) and
// rows from other months/years are excluded.
function totalSalesInMonth(sales, key) {
  if (!isValidDateKey(key)) return 0;
  var monthPrefix = key.slice(0, 7); // YYYY-MM
  return sales
    .filter(function (s) {
      return isValidDateKey(s.date) &&
        s.date.slice(0, 7) === monthPrefix && s.date <= key;
    })
    .reduce(function (sum, s) { return sum + s.amount; }, 0);
}

// Entries whose title contains the search text (case-insensitive), so a
// shopkeeper with a long udhar list can find one customer by name at once.
// An empty search returns every entry.
function filterEntries(entries, query) {
  var q = String(query || "").trim().toLowerCase();
  if (!q) return entries.slice();
  return entries.filter(function (e) {
    return String(e.title || "").toLowerCase().indexOf(q) !== -1;
  });
}

function totalPendingUdhar(udhar) {
  return udhar
    .filter(function (u) { return !u.paid; })
    .reduce(function (sum, u) { return sum + u.amount; }, 0);
}

// Pending total for just the customers matching a name search, so when a
// customer asks "mera kitna udhar baqi hai?" the shopkeeper sees one number
// instead of adding up the filtered rows by hand. Returns null when the
// search box is empty (the summary card already shows the overall total).
function pendingUdharForSearch(udhar, query) {
  if (!String(query || "").trim()) return null;
  return totalPendingUdhar(filterEntries(udhar, query));
}

// The longest-waiting unpaid udhar, so the shopkeeper knows whom to
// remind first. Returns { entry, daysOld } or null when nothing is
// pending. Paid rows and rows with a bad date are ignored; a future
// date (e.g. from an imported file) counts as 0 days old, never negative.
function oldestPendingUdhar(udhar, key) {
  if (!isValidDateKey(key)) return null;
  var pending = (udhar || []).filter(function (u) {
    return !u.paid && isValidDateKey(u.date);
  });
  if (!pending.length) return null;
  var oldest = pending.reduce(function (a, b) {
    return b.date < a.date ? b : a;
  });
  var toUtc = function (k) {
    var p = k.split("-").map(Number);
    return Date.UTC(p[0], p[1] - 1, p[2]);
  };
  var daysOld = Math.round((toUtc(key) - toUtc(oldest.date)) / 86400000);
  return { entry: oldest, daysOld: Math.max(0, daysOld) };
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

// Split CSV text into rows of cells, honouring quoted cells (commas,
// doubled quotes and newlines inside quotes) — the mirror of buildCsv.
function parseCsvRows(text) {
  var rows = [];
  var row = [];
  var cell = "";
  var inQuotes = false;
  var i;
  var ch;
  for (i = 0; i < text.length; i++) {
    ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') { cell += '"'; i++; }
        else { inQuotes = false; }
      } else { cell += ch; }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      row.push(cell); cell = "";
    } else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && text[i + 1] === "\n") i++;
      row.push(cell); cell = "";
      rows.push(row); row = [];
    } else { cell += ch; }
  }
  if (cell !== "" || row.length > 0) { row.push(cell); rows.push(row); }
  return rows;
}

function isValidDateKey(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  var parts = value.split("-").map(Number);
  var d = new Date(parts[0], parts[1] - 1, parts[2]);
  return d.getFullYear() === parts[0] && d.getMonth() === parts[1] - 1 && d.getDate() === parts[2];
}

// Read a CSV backup made by buildCsv. Bad rows are skipped and counted,
// never guessed at, so a damaged file cannot corrupt the hisab.
function parseCsvImport(text) {
  var result = { sales: [], udhar: [], skipped: 0 };
  var rows = parseCsvRows(String(text || ""));
  rows.forEach(function (cells, index) {
    if (cells.length === 1 && cells[0].trim() === "") return; // blank line
    if (index === 0 && cells[0] === "type") return; // header row
    var type = (cells[0] || "").trim();
    var date = (cells[1] || "").trim();
    var title = (cells[2] || "").trim().slice(0, 60);
    var amount = cleanAmount(cells[3]);
    var status = (cells[4] || "").trim();
    if ((type !== "sale" && type !== "udhar") || !isValidDateKey(date) || !title || amount === null) {
      result.skipped++;
      return;
    }
    var entry = { title: title, amount: amount, date: date };
    if (type === "sale") {
      result.sales.push(entry);
    } else {
      entry.paid = status === "paid";
      result.udhar.push(entry);
    }
  });
  return result;
}

// Pick only the imported rows that are not already in the hisab, so
// importing the same backup twice does not double every entry. Counts
// are compared, not just presence: if the shop really sold the same item
// twice on one day, a backup holding both rows still restores both.
function mergeImport(state, imported) {
  function key(type, entry) {
    return [type, entry.date, entry.title, entry.amount,
      type === "udhar" ? (entry.paid ? "paid" : "pending") : ""].join("|");
  }
  var existing = {};
  (state.sales || []).forEach(function (s) {
    var k = key("sale", s);
    existing[k] = (existing[k] || 0) + 1;
  });
  (state.udhar || []).forEach(function (u) {
    var k = key("udhar", u);
    existing[k] = (existing[k] || 0) + 1;
  });
  var result = { sales: [], udhar: [], duplicates: 0 };
  function take(type, entry, list) {
    var k = key(type, entry);
    if (existing[k] > 0) {
      existing[k]--;
      result.duplicates++;
    } else {
      list.push(entry);
    }
  }
  (imported.sales || []).forEach(function (s) { take("sale", s, result.sales); });
  (imported.udhar || []).forEach(function (u) { take("udhar", u, result.udhar); });
  return result;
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
  var weekSalesEl = document.getElementById("weekSales");
  var monthSalesEl = document.getElementById("monthSales");
  var pendingUdharEl = document.getElementById("pendingUdhar");
  var saleList = document.getElementById("saleList");
  var saleEmpty = document.getElementById("saleEmpty");
  var udharList = document.getElementById("udharList");
  var udharEmpty = document.getElementById("udharEmpty");
  var udharSearch = document.getElementById("udharSearch");
  var udharSearchTotal = document.getElementById("udharSearchTotal");
  var oldestUdharEl = document.getElementById("oldestUdhar");

  function render() {
    todaySalesEl.textContent = formatRs(totalTodaySales(state.sales, todayKey()));
    weekSalesEl.textContent = formatRs(totalSalesLastDays(state.sales, todayKey(), 7));
    monthSalesEl.textContent = formatRs(totalSalesInMonth(state.sales, todayKey()));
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

    var searchTotal = pendingUdharForSearch(state.udhar, udharSearch.value);
    udharSearchTotal.hidden = searchTotal === null;
    if (searchTotal !== null) {
      udharSearchTotal.textContent =
        "Is search ka baqi udhar: " + formatRs(searchTotal);
    }

    var oldest = oldestPendingUdhar(state.udhar, todayKey());
    oldestUdharEl.hidden = !oldest;
    if (oldest) {
      oldestUdharEl.textContent = "Sab se purana baqi udhar: " +
        oldest.entry.title + " — " + formatRs(oldest.entry.amount) +
        " (" + oldest.daysOld + " din purana, " + oldest.entry.date + ")";
    }

    var shownUdhar = filterEntries(state.udhar, udharSearch.value).reverse();
    udharEmpty.textContent = state.udhar.length === 0
      ? "Abhi koi udhar baqi nahi."
      : "Is naam ka koi udhar nahi mila.";
    renderList(udharList, udharEmpty, shownUdhar, [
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

  udharSearch.addEventListener("input", render);

  document.getElementById("importFile").addEventListener("change", function (event) {
    var file = event.target.files[0];
    var status = document.getElementById("importStatus");
    if (!file) return;
    file.text().then(function (text) {
      var imported = parseCsvImport(text);
      var fresh = mergeImport(state, imported);
      fresh.sales.forEach(function (s) {
        state.sales.push(makeEntry(s.title, s.amount, s.date));
      });
      fresh.udhar.forEach(function (u) {
        var entry = makeEntry(u.title, u.amount, u.date);
        entry.paid = u.paid;
        state.udhar.push(entry);
      });
      saveState(state);
      render();
      status.textContent = "Import ho gaya: " + fresh.sales.length + " sale, " +
        fresh.udhar.length + " udhar" +
        (fresh.duplicates ? " (" + fresh.duplicates + " pehle se mojood thi, dobara nahi jori)" : "") +
        (imported.skipped ? " (" + imported.skipped + " kharab row skip)" : "") + ".";
    }).catch(function () {
      status.textContent = "File parhi nahi gayi — sahi CSV backup chunein.";
    });
    event.target.value = "";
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
    totalSalesLastDays: totalSalesLastDays,
    totalSalesInMonth: totalSalesInMonth,
    totalPendingUdhar: totalPendingUdhar,
    pendingUdharForSearch: pendingUdharForSearch,
    oldestPendingUdhar: oldestPendingUdhar,
    filterEntries: filterEntries,
    cleanAmount: cleanAmount,
    buildCsv: buildCsv,
    parseCsvImport: parseCsvImport,
    mergeImport: mergeImport
  };
}
