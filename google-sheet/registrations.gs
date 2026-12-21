/**
 * KUPPET Mombasa Branch: new-member registrations → Google Sheet
 *
 * Paste this whole file into Extensions → Apps Script of the branch's
 * registrations spreadsheet, then follow google-sheet/SETUP.md.
 *
 * The website posts each registration here; this script checks it
 * again (never trust the browser alone), refuses a TSC number that is
 * already registered, and adds one row to the "Registrations" tab.
 */

// ---- Settings -------------------------------------------------------
const SHEET_NAME = "Registrations";

// Optional: an address that gets an email for each new registration.
// Leave "" for none. Use a branch account, not a personal one.
const NOTIFY_EMAIL = "";

const SUB_COUNTIES = ["Changamwe", "Jomvu", "Kisauni", "Likoni", "Mvita", "Nyali"];

const HEADERS = [
  "Received", "Full name", "TSC number", "Phone", "School",
  "Sub-county", "Email", "Status", "Notes"
];
// ---------------------------------------------------------------------

/** Run once from the editor: creates the tab and its header row. */
function setup() {
  const sheet = getSheet_();
  SpreadsheetApp.getActive().toast("Registrations sheet is ready.");
  return sheet.getName();
}

/** Opening the web app address in a browser shows this. */
function doGet(e) {
  const params = (e && e.parameter) || {};
  if (params.kind === "news") {
    return typeof handleNews_ === "function"
      ? handleNews_(params)
      : json_({ ok: false, error: "not_configured" });
  }
  return json_({ ok: true, service: "KUPPET Mombasa registrations" });
}

/** The website sends registrations here. */
function doPost(e) {
  let data;
  try {
    data = JSON.parse((e && e.postData && e.postData.contents) || "{}");
  } catch (err) {
    return json_({ ok: false, error: "bad_request" });
  }

  // Chat messages from the website's AI assistant (assistant.gs)
  if (data.kind === "chat") {
    return typeof handleChat_ === "function"
      ? handleChat_(data)
      : json_({ ok: false, error: "not_configured" });
  }

  // "Get help" forms from the website (forms.gs)
  if (data.kind === "form") {
    return typeof handleForm_ === "function"
      ? handleForm_(data)
      : json_({ ok: false, error: "not_configured" });
  }

  // Hidden "website" field: people never fill it, spam bots do.
  // Answer as if it worked so the bot learns nothing.
  if (str_(data.website)) return json_({ ok: true });

  const rec = {
    fullName: str_(data.fullName).replace(/\s+/g, " "),
    tscNo: str_(data.tscNo).replace(/\D/g, ""),
    phone: str_(data.phone).replace(/[\s-]/g, ""),
    school: str_(data.school).replace(/\s+/g, " "),
    subCounty: str_(data.subCounty),
    email: str_(data.email).toLowerCase(),
    consent: data.consent === true
  };

  const errors = validate_(rec);
  if (errors.length) return json_({ ok: false, error: "invalid", fields: errors });

  // Store phone numbers one way: 07XXXXXXXX / 01XXXXXXXX
  rec.phone = rec.phone.replace(/^\+?254/, "0");

  const lock = LockService.getScriptLock();
  if (!lock.tryLock(15000)) return json_({ ok: false, error: "busy" });
  try {
    const sheet = getSheet_();
    const last = sheet.getLastRow();
    if (last > 1) {
      const tscCol = HEADERS.indexOf("TSC number") + 1;
      const existing = sheet.getRange(2, tscCol, last - 1, 1).getValues()
        .map(function (r) { return String(r[0]).replace(/\D/g, ""); });
      if (existing.indexOf(rec.tscNo) !== -1) {
        return json_({ ok: false, error: "duplicate" });
      }
    }
    sheet.appendRow([
      new Date(),
      safe_(rec.fullName),
      "'" + rec.tscNo,          // keep as text so leading zeros survive
      "'" + rec.phone,
      safe_(rec.school),
      rec.subCounty,
      safe_(rec.email),
      "New",
      ""
    ]);
  } finally {
    lock.releaseLock();
  }

  if (NOTIFY_EMAIL) {
    try {
      MailApp.sendEmail(NOTIFY_EMAIL, "New KUPPET Mombasa registration",
        "A new member has registered.\n\n" +
        "Name: " + rec.fullName + "\nSchool: " + rec.school +
        "\nSub-county: " + rec.subCounty +
        "\n\nFull details are in the registrations sheet.");
    } catch (err) { /* the row is saved even if the email fails */ }
  }

  return json_({ ok: true });
}

// ---- Helpers --------------------------------------------------------

function validate_(r) {
  const bad = [];
  if (r.fullName.length < 3 || r.fullName.length > 100 || r.fullName.indexOf(" ") === -1) bad.push("fullName");
  if (!/^\d{5,8}$/.test(r.tscNo)) bad.push("tscNo");
  if (!/^(?:\+?254|0)(?:7|1)\d{8}$/.test(r.phone)) bad.push("phone");
  if (r.school.length < 3 || r.school.length > 120) bad.push("school");
  if (SUB_COUNTIES.indexOf(r.subCounty) === -1) bad.push("subCounty");
  if (r.email && (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(r.email) || r.email.length > 120)) bad.push("email");
  if (!r.consent) bad.push("consent");
  return bad;
}

function getSheet_() {
  const ss = SpreadsheetApp.getActive();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) sheet = ss.insertSheet(SHEET_NAME);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    sheet.setFrozenRows(1);
    sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight("bold").setBackground("#009a4e").setFontColor("#ffffff");
  }
  return sheet;
}

function str_(v) {
  return v === undefined || v === null ? "" : String(v).trim();
}

// Stop text such as "=HYPERLINK(...)" being run as a spreadsheet formula.
function safe_(v) {
  return /^[=+\-@]/.test(v) ? "'" + v : v;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
