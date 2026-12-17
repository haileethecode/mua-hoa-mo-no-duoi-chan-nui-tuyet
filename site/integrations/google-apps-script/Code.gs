/**
 * HAY TOUR — nhận form "Liên hệ" của website.
 *
 * Ghi vào MỘT Google Sheet RIÊNG cho dữ liệu khách (không phải sheet lịch khởi hành chung),
 * rồi gửi email báo cho marketing@haytour.com.vn.
 *
 * Cài đặt: xem README.md cùng thư mục.
 * Script Properties cần có:
 *   SHEET_ID     ID của Google Sheet RIÊNG chứa dữ liệu khách (bắt buộc)
 *   NOTIFY_EMAIL email nhận thông báo (mặc định marketing@haytour.com.vn)
 *   BLOCKED_IDS  (tuỳ chọn) ID các sheet KHÔNG BAO GIỜ được ghi vào, cách nhau bởi dấu phẩy,
 *                ví dụ ID sheet lịch khởi hành chung. Nếu SHEET_ID trùng một ID này, script từ chối ghi.
 */
var TAB_NAME = 'Khach-lien-he-web';
var HEADERS = ['Thời điểm', 'Họ tên', 'Số điện thoại', 'Muốn đi đâu', 'Dự định tháng', 'Lời nhắn', 'Trang gửi'];
var MAX_LEN = 1000;

function doPost(e) {
  try {
    var props = PropertiesService.getScriptProperties();
    var sheetId = (props.getProperty('SHEET_ID') || '').trim();
    if (!sheetId) return json_({ ok: false, error: 'not_configured' });
    var blocked = (props.getProperty('BLOCKED_IDS') || '').split(',').map(function (s) { return s.trim(); });
    if (blocked.indexOf(sheetId) !== -1) return json_({ ok: false, error: 'blocked_sheet' });

    var data = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    if (data.website) return json_({ ok: true }); // bẫy bot: im lặng bỏ qua

    var name = clean_(data.name), phone = clean_(data.phone);
    var digits = phone.replace(/\D/g, '');
    if (!name || digits.length < 9 || digits.length > 15) return json_({ ok: false, error: 'invalid' });

    var lock = LockService.getScriptLock();
    lock.waitLock(10000);
    try {
      var ss = SpreadsheetApp.openById(sheetId);
      var sh = ss.getSheetByName(TAB_NAME) || ss.insertSheet(TAB_NAME);
      if (sh.getLastRow() === 0) sh.appendRow(HEADERS);
      // Dấu ' phía trước để Sheet không hiểu nhầm thành công thức hay số (giữ số 0 đầu).
      sh.appendRow([new Date(), safe_(name), "'" + phone, safe_(clean_(data.destination)), safe_(clean_(data.month)), safe_(clean_(data.message)), safe_(clean_(data.page))]);
    } finally { lock.releaseLock(); }

    var to = props.getProperty('NOTIFY_EMAIL') || 'marketing@haytour.com.vn';
    MailApp.sendEmail({
      to: to,
      subject: 'Khách để lại liên hệ trên web: ' + name + (data.destination ? ' — ' + clean_(data.destination) : ''),
      body: [
        'Họ tên: ' + name,
        'Số điện thoại: ' + phone,
        'Muốn đi đâu: ' + clean_(data.destination),
        'Dự định tháng: ' + (clean_(data.month) || 'Chưa chắc'),
        'Lời nhắn: ' + clean_(data.message),
        'Gửi từ trang: ' + clean_(data.page),
        '',
        'Dữ liệu đã lưu vào sheet riêng, tab "' + TAB_NAME + '".'
      ].join('\n')
    });
    return json_({ ok: true });
  } catch (err) {
    console.error(err);
    return json_({ ok: false, error: 'server' });
  }
}

function doGet() { return json_({ ok: true, service: 'haytour-form' }); }

function clean_(v) { return String(v == null ? '' : v).replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, MAX_LEN); }
// Chặn chèn công thức vào Sheet (=, +, -, @ ở đầu ô).
function safe_(v) { return /^[=+\-@]/.test(v) ? "'" + v : v; }
function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
