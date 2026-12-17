# Mùa hoa mơ nở dưới chân núi tuyết: website Hay Tour (bản demo)

Tài liệu này để **một người hoặc một AI khác (ChatGPT, Claude…) đọc repo và dựng lại y nguyên** website demo của Hay Tour.
Mọi thứ cần để dựng lại đều nằm trong repo: mã nguồn, chữ, ảnh đã tối ưu, phông chữ, thư viện.

- Xem ngay, không cần cài gì: mở `ban-dung-san/index.html` (bản đã build, đường dẫn tương đối).
- Dựng lại từ mã nguồn: `cd site && npm install && npm run dev`, rồi mở http://localhost:4321.

---

## 1. Website này là gì

Website mới cho **Hay Tour** (haytour.com.vn), công ty du lịch outbound ở TP.HCM, hotline 0917 795 991.
Phong cách: điện ảnh (cinematic), **ít chữ, để ảnh kể chuyện**, giọng văn thơ của CEO Trần Văn Trường.
Xưng hô với khách: luôn là **"quý khách"** (không dùng "anh chị", "bạn").

Phạm vi demo: trang chủ, 2 trang tour mẫu, 1 trang visa, 4 bài câu chuyện, trang đội ngũ, trang 404,
và trang thử `thu-ngo-mau/` (4 mẫu thư ngỏ, chỉ có ở bản demo).

## 2. Công nghệ

- Site tĩnh tự viết bằng Node (không framework). `site/scripts/build.mjs` đọc dữ liệu trong `site/content/*.mjs` và ghi HTML ra `site/dist/`.
- Giao diện: một file `site/src/styles.css`. Chuyển động: `site/src/main.js` dùng GSAP + ScrollTrigger + Lenis (có sẵn trong `site/public/assets/vendor`, không tải từ CDN).
- Phông (tự host, `site/public/assets/fonts`): **Fraunces** (tiêu đề, serif), **Be Vietnam Pro** (chữ thường), **Dancing Script** (chữ ký, chữ "Hay", chú thích viết tay).
- Ảnh: WebP 3 cỡ 720/1280/2000 trong `site/public/media/`. Ảnh gốc không nằm trong repo.
- Đưa lên mạng: hosting PA (cPanel) hoặc Cloudflare Pages. Xem `site/README.md`.

## 3. Màu (bản 4, chị chốt 16/12: nền tối + xanh lá, KHÔNG dùng nền be/vàng)

| Biến | Mã | Dùng cho |
|---|---|---|
| `--paper` | `#111210` | nền chính |
| `--paper-2` / `--paper-3` | `#181a17` / `#20231f` | thẻ, khối phụ |
| `--ink` | `#f2f0ea` | chữ chính |
| `--ink-2` / `--ink-3` | `#b8b5ab` / `#8a877d` | chữ phụ |
| `--cherry` (xanh lá chính) | `#2f8a3a` | nút, tab đang chọn |
| `--green-2` (xanh sáng) | `#5cc96a` | chữ nhấn, số, sao đánh giá |
| `--white` | `#fffdf8` | chữ trên ảnh |

## 4. Trang chủ: thứ tự các phần (chị đã chốt)

1. **Phần mở đầu (ĐÃ DUYỆT, giữ nguyên):** ảnh toàn màn hình chạy lần lượt 5 tour, mỗi ảnh một câu thơ 2 dòng, hơi zoom chậm.
   Dòng thương hiệu phía trên: "Đi tour *Hay*. Không đi lối mòn." Có nút "Xem hành trình", "Nhắn Zalo" và ô tìm (điểm đến + tháng đi).
   | Tour | Ảnh | Câu |
   |---|---|---|
   | Pakistan mùa xuân | `canh-pakistan-hunza-thu` | Mùa hoa mơ nở / dưới chân núi tuyết. **(chốt)** |
   | Hokkaido Tết | `cover-hokkaido-jigokudani-hd` | Tết đến trên núi tuyết, / suối nóng thở thành mây. **(chốt)** |
   | Nam Cực | `fb-doan-nam-cuc-livingston-hd` | Đến tận cùng trái đất, / nghe gió kể chuyện lục địa trắng. (tạm) |
   | Giang Tây – Phúc Kiến | `cover-lang-co-dem-hd` | Đêm xuống, làng ngói cổ / thắp đèn chờ người phương xa. (tạm) |
   | Tây An – Lạc Dương | `doan-tay-an-cong-thieu-lam` | Đi qua bốn kinh đô, / nghe đá kể chuyện ngàn năm. **(chốt)** |
2. **Thư ngỏ (mẫu C):** ảnh mở đầu đứng yên, tối dần khi cuộn; thư hiện lên ngay trên tấm ảnh đó (không lặp ảnh), từng chữ mờ rồi rõ dần.
   Mở đầu "Gửi quý khách,". Câu đầu đã chốt: "Gần 20 năm dẫn đoàn, tôi đã đi hơn 120 quốc gia và vùng lãnh thổ."
   Câu cuối chị sửa: "Hay Tour không đi lối mòn. Chúng tôi chọn kỹ từng con đường, để quý khách đường xa không mỏi."
   Ký: CEO Hay Tour / *Trần Văn Trường* (chữ viết tay). Các câu giữa là câu tạm.
3. **Tour:** 3 tab "Chắc chắn khởi hành" / "Tour nổi bật" / "Tất cả lịch"; thẻ tour kiểu bản demo cũ (ảnh, nhãn quốc gia, nhãn trạng thái, số ngày, ngày khởi hành, "Giá từ", nút xanh "Xem chương trình").
4. **Bản đồ** các nơi Hay Tour đã đi (nền tối).
5. **Ảnh đoàn** chạy ngang.
6. **Đánh giá Google Maps:** để ô trống, KHÔNG tự bịa đánh giá.
7. **Bài viết** (4 câu chuyện).
8. **Hay Tour hỗ trợ** quý khách những gì.
9. **Những người đi cùng quý khách** (đội ngũ).

Thanh menu: logo + danh mục + nút gọi trên một dòng; rê chuột vào mục nào mở bảng con của mục đó ngay (kiểu fittour.vn).
Trên điện thoại: nút Zalo và Gọi dính ở cuối màn hình.

## 5. Bản demo và bản thật

- `npm run build`: bản demo. Có nút "Ghi chú demo", khung viền xanh đứt nét quanh chữ/ảnh tạm, và các ghi chú nhỏ. Không cho Google index.
- `HAYTOUR_ENV=production npm run build`: bản thật. Ẩn toàn bộ ghi chú và khung, có sitemap, không có trang `thu-ngo-mau/`.

## 6. Quy tắc bắt buộc khi sửa hoặc dựng lại

- Dữ liệu khách từ form chỉ gửi về `marketing@haytour.com.vn` và một **Google Sheet riêng**; **tuyệt đối không ghi vào sheet lịch khởi hành chung**. Không đọc, không ghi sheet "LKH TOUR OUTBOUND".
- Lịch tour (`site/content/lich.mjs`) là bản chụp **chỉ đọc** từ sheet "Hay Tour: Lịch tour trên web". Tour không có giá thì ghi "Liên hệ".
- Ảnh stock/ảnh cảnh **không được ghi là ảnh đoàn Hay Tour**.
- Không ghi tên người thiết kế tour hay hướng dẫn viên trên trang tour.
- Chỉ mở đầu bằng "nỗi lo của khách" cho điểm đến khó (châu Phi, Nam Cực, Trung Á, Iraq…).
- Không bịa đánh giá của khách.
- Không đưa hộ chiếu, visa, biên lai hay dữ liệu khách hàng vào repo.
- Facebook Pixel `1336828777718273` (bật bằng `HAYTOUR_PIXEL=on`).

## 7. Còn chờ chị và anh Trường

Bài viết thật của anh Trường để thay lời thư tạm; ảnh chân dung anh Trường; ảnh đoàn gốc nét hơn (Nam Cực, Giang Tây);
bản lớn của 2 ảnh cover và nguồn ảnh; địa danh ảnh làng cổ; link Google Maps và đánh giá thật; tên, ảnh đội ngũ;
địa chỉ văn phòng; logo lớn; video hồ Brienz (Pixabay) chưa tải được.
