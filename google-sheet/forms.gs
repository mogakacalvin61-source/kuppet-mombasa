/**
 * KUPPET Mombasa Branch: "Get help" forms → Google Sheets
 *
 * Add as another file in the same Apps Script project (File → + →
 * Script, name it "forms"). registrations.gs passes every website
 * post with kind "form" here. See Part D of SETUP.md.
 *
 * Each form saves to its own tab. Confidential forms (grievances,
 * welfare) go to a SEPARATE spreadsheet that only the officials who
 * handle them can open: its ID is the script property
 * CONFIDENTIAL_SHEET_ID. Until that is set, those forms are refused,
 * so a report can never land in the shared registrations sheet.
 *
 * Keep formSpecs_() in step with HELP_FORMS in the website's data.js.
 */

const BBF_LABELS = ["Loss of member", "Loss of spouse", "Loss of child", "Loss of parent", "Retirement"];

// A function, not a constant: Apps Script may load this file before
// registrations.gs, where SUB_COUNTIES is defined.
function formSpecs_() {
  return {
  grievance: {
    tab: "Grievances", prefix: "GRV", confidential: true,
    title: "grievance or harassment report",
    fields: [
      { name: "fullName", label: "Full name", type: "name", required: true },
      { name: "phone", label: "Phone", type: "tel", required: true },
      { name: "tscNo", label: "TSC number", type: "tsc" },
      { name: "school", label: "School", type: "text", required: true },
      { name: "subCounty", label: "Sub-county", type: "select", options: SUB_COUNTIES, required: true },
      { name: "category", label: "About", type: "select", required: true,
        options: ["Transfer or posting", "Promotion", "Disciplinary case", "Salary or allowances", "Sexual harassment", "Bullying or intimidation", "Discrimination", "Other"] },
      { name: "details", label: "What happened", type: "textarea", required: true }
    ]
  },
  bbf: {
    tab: "BBF claims", prefix: "BBF", confidential: false,
    title: "BBF claim notice",
    fields: [
      { name: "fullName", label: "Claimant", type: "name", required: true },
      { name: "phone", label: "Phone", type: "tel", required: true },
      { name: "relation", label: "Claimant is", type: "select", required: true, options: ["The member", "Next of kin of the member", "Other (explain below)"] },
      { name: "memberName", label: "Member", type: "name", required: true },
      { name: "tscNo", label: "Member's TSC number", type: "tsc", required: true },
      { name: "school", label: "Member's school", type: "text", required: true },
      { name: "category", label: "Claim for", type: "select", options: BBF_LABELS, required: true },
      { name: "deceasedName", label: "Deceased", type: "text" },
      { name: "eventDate", label: "Date of death or retirement", type: "date", required: true },
      { name: "details", label: "Notes from claimant", type: "textarea" }
    ]
  },
  welfare: {
    tab: "Welfare requests", prefix: "WEL", confidential: true,
    title: "counselling or welfare request",
    fields: [
      { name: "fullName", label: "Full name", type: "name", required: true },
      { name: "phone", label: "Phone", type: "tel", required: true },
      { name: "subCounty", label: "Sub-county", type: "select", options: SUB_COUNTIES, required: true },
      { name: "category", label: "Support needed", type: "select", required: true,
        options: ["Counselling or mental health", "Serious illness", "Financial difficulty", "Stress at work", "Family matter", "Other"] },
      { name: "contactBy", label: "Contact by", type: "select", required: true, options: ["Phone call", "WhatsApp", "Meet at the branch office"] },
      { name: "details", label: "Details", type: "textarea" }
    ]
  }
  };
}

// Who gets an email when a form arrives ("" for nobody). The email
// says only that something arrived and its reference, never the details.
const FORM_NOTIFY = { grievance: "", bbf: "", welfare: "" };

// Most forms of one kind accepted per day (stops a flood of junk).
const FORM_DAILY_LIMIT = 100;

function handleForm_(data) {
  const spec = formSpecs_()[str_(data.form)];
  if (!spec) return json_({ ok: false, error: "bad_request" });
  if (str_(data.website)) return json_({ ok: true, ref: makeRef_(spec.prefix) }); // spam trap

  const input = data.fields || {};
  const rec = {};
  const bad = [];
  spec.fields.forEach(function (f) {
    let v = str_(input[f.name]).replace(f.type === "textarea" ? /[ \t]+/g : /\s+/g, " ");
    if (f.type === "tel") v = v.replace(/[\s-]/g, "");
    if (f.type === "tsc") v = v.replace(/\D/g, "");
    if (!formFieldOk_(f, v)) bad.push(f.name);
    if (f.type === "tel") v = v.replace(/^\+?254/, "0");
    rec[f.name] = v;
  });
  if (data.consent !== true) bad.push("consent");
  if (bad.length) return json_({ ok: false, error: "invalid", fields: bad });

  let ss;
  if (spec.confidential) {
    const id = PropertiesService.getScriptProperties().getProperty("CONFIDENTIAL_SHEET_ID");
    if (!id) return json_({ ok: false, error: "not_configured" });
    ss = SpreadsheetApp.openById(id);
  } else {
    ss = SpreadsheetApp.getActive();
  }

  const lock = LockService.getScriptLock();
  if (!lock.tryLock(15000)) return json_({ ok: false, error: "busy" });
  let ref;
  try {
    if (!takeFormQuota_(spec.prefix)) return json_({ ok: false, error: "busy" });
    const headers = ["Received", "Reference"].concat(spec.fields.map(function (f) { return f.label; }), ["Status", "Handled by", "Notes"]);
    const sheet = formSheet_(ss, spec.tab, headers);
    ref = makeRef_(spec.prefix);
    sheet.appendRow([new Date(), ref].concat(spec.fields.map(function (f) {
      const v = rec[f.name];
      if (f.type === "tel" || f.type === "tsc") return v ? "'" + v : "";
      if (f.type === "date") return v ? "'" + v : "";
      return safe_(v);
    }), ["New", "", ""]));
  } finally {
    lock.releaseLock();
  }

  const to = FORM_NOTIFY[str_(data.form)];
  if (to) {
    try {
      MailApp.sendEmail(to, "KUPPET Mombasa: new " + spec.title + " (" + ref + ")",
        "A new " + spec.title + " has arrived, reference " + ref + ".\n\n" +
        "Open the \"" + spec.tab + "\" tab to read it. Details are not sent by email.");
    } catch (err) { /* the row is saved even if the email fails */ }
  }
  return json_({ ok: true, ref: ref });
}

function formFieldOk_(f, v) {
  if (!v) return !f.required;
  switch (f.type) {
    case "name": return v.length >= 3 && v.length <= 100 && v.indexOf(" ") !== -1;
    case "tel": return /^(?:\+?254|0)(?:7|1)\d{8}$/.test(v);
    case "tsc": return /^\d{5,8}$/.test(v);
    case "select": return f.options.indexOf(v) !== -1;
    case "date": {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) return false;
      const d = new Date(v + "T00:00:00"), now = new Date();
      const min = new Date(now); min.setFullYear(now.getFullYear() - 2);
      const max = new Date(now); max.setFullYear(now.getFullYear() + 1);
      return !isNaN(d) && d >= min && d <= max;
    }
    case "textarea": return v.length <= 3000 && (!f.required || v.length >= 10);
    default: return v.length >= 2 && v.length <= 120;
  }
}

function formSheet_(ss, name, headers) {
  let sheet = ss.getSheetByName(name);
  if (!sheet) sheet = ss.insertSheet(name);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(headers);
    sheet.setFrozenRows(1);
    sheet.getRange(1, 1, 1, headers.length).setFontWeight("bold").setBackground("#05612f").setFontColor("#ffffff");
  }
  return sheet;
}

// e.g. GRV-261221-K7Q2: kind, date, and four characters that are hard to misread
function makeRef_(prefix) {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let tail = "";
  for (let i = 0; i < 4; i++) tail += chars.charAt(Math.floor(Math.random() * chars.length));
  return prefix + "-" + Utilities.formatDate(new Date(), "Africa/Nairobi", "yyMMdd") + "-" + tail;
}

function takeFormQuota_(prefix) {
  const props = PropertiesService.getScriptProperties();
  const key = "FORMS_" + prefix + "_" + Utilities.formatDate(new Date(), "Africa/Nairobi", "yyyyMMdd");
  const used = Number(props.getProperty(key) || 0);
  if (used >= FORM_DAILY_LIMIT) return false;
  props.setProperty(key, String(used + 1));
  return true;
}

/** Run once from the editor after setting CONFIDENTIAL_SHEET_ID: creates every tab. */
function setupForms() {
  const specs = formSpecs_();
  Object.keys(specs).forEach(function (k) {
    const spec = specs[k];
    const id = PropertiesService.getScriptProperties().getProperty("CONFIDENTIAL_SHEET_ID");
    if (spec.confidential && !id) { console.log("Skipped " + spec.tab + ": set CONFIDENTIAL_SHEET_ID first."); return; }
    const ss = spec.confidential ? SpreadsheetApp.openById(id) : SpreadsheetApp.getActive();
    formSheet_(ss, spec.tab, ["Received", "Reference"].concat(spec.fields.map(function (f) { return f.label; }), ["Status", "Handled by", "Notes"]));
    console.log("Ready: " + spec.tab + (spec.confidential ? " (confidential spreadsheet)" : ""));
  });
}
