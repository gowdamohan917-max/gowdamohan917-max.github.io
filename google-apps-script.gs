/**
 * Google Apps Script — Portfolio Contact Form Receiver
 *
 * Setup:
 * 1. Open Google Sheets (https://sheets.new) and name it e.g. "Portfolio Visitor Messages".
 * 2. Go to Extensions -> Apps Script.
 * 3. Replace the default code with this file and Save.
 * 4. Click Deploy -> New deployment -> Select type: Web app.
 *    - Execute as: Me
 *    - Who has access: Anyone
 * 5. Authorize when prompted, copy the Web App URL (https://script.google.com/macros/s/.../exec),
 *    and paste it into SHEET_WEBHOOK_URL inside script.js.
 *
 * You can export the sheet to Microsoft Excel (.xlsx) anytime via File -> Download -> Microsoft Excel (.xlsx).
 */

const SHEET_NAME = 'Messages';
const HEADERS = ['Timestamp', 'Name', 'Email', 'Subject', 'Message', 'Source URL'];

function sanitizeCell(value) {
  const str = String(value == null ? '' : value).trim();
  // Prevent CSV/spreadsheet formula injection when exported to Excel
  if (/^[=+\-@\t\r]/.test(str)) {
    return "'" + str;
  }
  return str;
}

function getOrCreateSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
  }
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    const headerRange = sheet.getRange(1, 1, 1, HEADERS.length);
    headerRange.setFontWeight('bold');
    headerRange.setBackground('#09090b');
    headerRange.setFontColor('#ffffff');
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function jsonResponse(payload) {
  return ContentService
    .createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}

function doGet() {
  return jsonResponse({ status: 'ok', service: 'portfolio-contact-receiver' });
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);

  try {
    let data = {};
    if (e && e.postData && e.postData.contents) {
      try {
        data = JSON.parse(e.postData.contents);
      } catch (err) {
        data = e.parameter || {};
      }
    } else if (e && e.parameter) {
      data = e.parameter;
    }

    const name = sanitizeCell(data.name);
    const email = sanitizeCell(data.email);
    const subject = sanitizeCell(data.subject);
    const message = sanitizeCell(data.message);
    const sourceUrl = sanitizeCell(data.sourceUrl);

    if (!name || !email || !subject || !message) {
      return jsonResponse({ status: 'error', message: 'Missing required fields.' });
    }

    const sheet = getOrCreateSheet();
    const timestamp = Utilities.formatDate(new Date(), 'Asia/Kolkata', 'yyyy-MM-dd HH:mm:ss');
    sheet.appendRow([timestamp, name, email, subject, message, sourceUrl]);

    return jsonResponse({ status: 'success', message: 'Saved to spreadsheet.' });
  } catch (error) {
    return jsonResponse({ status: 'error', message: String(error) });
  } finally {
    lock.releaseLock();
  }
}
