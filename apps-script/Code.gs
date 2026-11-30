/**
 * Lassmann & Co — website inquiry receiver.
 * Saves each inquiry to the "Inquiries" sheet and emails you a summary.
 * Setup steps: see README.md in this folder.
 */
const NOTIFY_EMAIL = ''; // leave empty to email the Google account that owns this script
const SHEET_NAME = 'Inquiries';
const FIELDS = ['name', 'email', 'phone', 'business', 'industry', 'website', 'services',
  'budget', 'timeline', 'additional', 'referral_source', 'submitted_from'];

const SUBSCRIBER_SHEET = 'Subscribers';

function doPost(e) {
  const p = (e && e.parameter) || {};
  if (p.company_url_hp) return ok_(); // spam trap filled in: ignore quietly
  if (p.form_type === 'newsletter') return saveSubscriber_(p);
  if (!p.name || !p.email) return ok_();

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const sheet = getSheet_();
    sheet.appendRow([new Date()].concat(FIELDS.map(f => clean_(p[f]))));
  } finally {
    lock.releaseLock();
  }

  const to = NOTIFY_EMAIL || Session.getEffectiveUser().getEmail();
  // Blank fields (like budget and timeline, which the form no longer asks for) are left out of the email.
  // The sheet keeps every column so your existing rows stay lined up.
  const lines = FIELDS.filter(f => clean_(p[f]) !== '')
    .map(f => f.replace(/_/g, ' ').toUpperCase() + ': ' + clean_(p[f]));
  MailApp.sendEmail({
    to: to,
    replyTo: clean_(p.email),
    subject: 'New inquiry: ' + clean_(p.name) + (p.business ? ' (' + clean_(p.business) + ')' : ''),
    body: 'A new inquiry just came in from your website.\n\n' + lines.join('\n\n') +
      '\n\nReply to this email to respond directly.'
  });
  return ok_();
}

// Email list signups go to their own sheet. No email is sent, so your inbox stays quiet.
function saveSubscriber_(p) {
  if (!p.email) return ok_();
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    let sheet = ss.getSheetByName(SUBSCRIBER_SHEET);
    if (!sheet) {
      sheet = ss.insertSheet(SUBSCRIBER_SHEET);
      sheet.appendRow(['Signed up', 'first_name', 'email', 'source', 'submitted_from']);
      sheet.setFrozenRows(1);
    }
    sheet.appendRow([new Date(), clean_(p.first_name), clean_(p.email), clean_(p.source), clean_(p.submitted_from)]);
  } finally {
    lock.releaseLock();
  }
  return ok_();
}

function doGet() {
  return ContentService.createTextOutput('Lassmann & Co inquiry endpoint is running.');
}

function getSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
    sheet.appendRow(['Received'].concat(FIELDS));
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function clean_(v) {
  v = String(v || '').slice(0, 5000);
  return /^[=+\-@]/.test(v) ? "'" + v : v; // stop spreadsheet formula injection
}

function ok_() {
  return ContentService.createTextOutput(JSON.stringify({ ok: true }))
    .setMimeType(ContentService.MimeType.JSON);
}
