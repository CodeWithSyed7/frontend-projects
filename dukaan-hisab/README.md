# Dukaan Hisab — Daily Sales & Udhar Tracker

A small, free tool for shopkeepers: write down today's sales and customer
udhar (credit), see at a glance **aaj ki sale** (today's sales total) and
**udhar baqi** (credit still pending), and mark udhar as paid when the
customer returns the money.

Built with plain HTML, CSS and JavaScript — no libraries, no build step,
easy to read and edit.

## How to use

Open `index.html` in any browser (phone or computer). That's it — no
account, no internet needed after the page loads.

- **Sale likhein** — add an item/note and amount; today's total updates.
- **Is haftay ki sale** — the summary also shows the last 7 days' sales
  total (today included), so the week's progress is visible at a glance.
- **Is mahinay ki sale** — the summary also shows the current calendar
  month's sales total (up to today), for month-end hisab at a glance.
- **Udhar likhein** — add the customer's name and amount.
- **Naam se udhar dhoondein** — type part of a customer's name to filter
  the udhar list instantly (case-insensitive) and see that search's total
  pending udhar ("is search ka baqi udhar") in one number; clear the box
  to see all.
- **Sab se purana baqi udhar** — under the udhar search, the longest-waiting
  unpaid entry is shown with how many days old it is, so you know whom to
  remind first. It disappears when nothing is pending.
- **Paid** button — mark an udhar as returned; it stays visible (crossed
  out) but no longer counts in "udhar baqi".
- **Delete** button — remove a wrong entry.
- **Hisab CSV download karein** — download all sales and udhar as a CSV
  file (opens in Excel / Google Sheets) as a backup.
- **CSV backup import** — pick a CSV made by the download button to restore
  it (e.g. on a new phone). Import *adds* to the current hisab, it does not
  replace it. Rows already in the hisab are recognised and not added again,
  so importing the same file twice is safe; genuinely repeated sales (same
  item, day and amount, sold twice) still restore in full. Rows with a bad
  date, amount or type are skipped and reported, never guessed.

## Data & privacy

Everything is saved only in your own browser (`localStorage`). Nothing is
sent anywhere. Clearing browser/site data will clear the hisab too, so
treat it like a pocket notebook, not a bank record.

## Test the logic

The money/date helpers in `app.js` can be checked with Node:

```bash
node -e "const a=require('./app.js'); console.log(a.formatRs(12500), a.totalPendingUdhar([{amount:500,paid:false},{amount:300,paid:true}]));"
# Rs 12,500 500
```

## Honest limits

- One browser, one device — no sync between phone and computer yet.
- Amounts are whole rupees (no paisa).
- Backup is manual: use the CSV download button now and then.

Part of [frontend-projects](https://github.com/CodeWithSyed7/frontend-projects)
by [CodeWithSyed786](https://github.com/CodeWithSyed7) · Emanflow Digital.
