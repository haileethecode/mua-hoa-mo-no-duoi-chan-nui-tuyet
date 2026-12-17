# Nối form liên hệ với Google Sheet riêng + email

Form trên web gửi về một **Google Apps Script Web App**. Script ghi mỗi lượt liên hệ vào một
**Google Sheet riêng cho dữ liệu khách** và gửi email báo cho `marketing@haytour.com.vn`.

> Tuyệt đối **không** dùng sheet lịch khởi hành chung. Hãy tạo một file Sheet mới, chỉ người phụ
> trách marketing/sale được xem.

## Các bước (khoảng 10 phút, làm bằng tài khoản Google của công ty)

1. Tạo Google Sheet mới, đặt tên ví dụ `HAY TOUR — Khách liên hệ từ web`. Chỉ chia sẻ cho người cần.
   Copy **ID** của sheet (đoạn giữa `/d/` và `/edit` trên thanh địa chỉ).
2. Vào https://script.google.com → **New project**. Xoá nội dung mặc định, dán toàn bộ `Code.gs`.
3. **Project Settings → Script Properties**, thêm:
   - `SHEET_ID` = ID sheet ở bước 1
   - `NOTIFY_EMAIL` = `marketing@haytour.com.vn`
   - `BLOCKED_IDS` = ID của sheet lịch khởi hành chung (để script tự từ chối nếu lỡ điền nhầm)
4. **Deploy → New deployment → Web app**: Execute as **Me**, Who has access **Anyone**.
   Cấp quyền khi Google hỏi. Copy **Web app URL** (dạng `https://script.google.com/macros/s/.../exec`).
5. Build lại web với URL đó:
   ```bash
   HAYTOUR_FORM_ENDPOINT="https://script.google.com/macros/s/XXX/exec" npm run build
   ```
6. Gửi thử một lần trên web, kiểm tra dòng mới trong tab `Khach-lien-he-web` và email về hộp thư.

## Ghi chú

- Web gửi dạng `text/plain` để trình duyệt không phải hỏi trước (CORS preflight); script đọc JSON trong thân.
- Có ô bẫy bot ẩn (`website`); nếu bị spam nhiều, cân nhắc thêm Cloudflare Turnstile.
- Khi sửa `Code.gs`, phải **Deploy → Manage deployments → Edit → New version** thì bản mới mới chạy.
- Hạn mức gửi mail của Apps Script: khoảng 100 mail/ngày với Gmail thường, 1.500 với Google Workspace.
