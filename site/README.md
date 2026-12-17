# HAY TOUR — website tĩnh (bản demo)

Site tĩnh, build ra thư mục `dist/`. Đưa lên **hosting PA** (tải file lên) hay **Cloudflare Pages** đều chạy.

## Chạy thử trên máy

```bash
cd site
npm install
npm run dev        # build rồi mở http://localhost:4321
```

Cần Node 18 trở lên. `npm run media` (tối ưu ảnh) cần thêm ImageMagick.

## Cấu trúc

| Thư mục | Nội dung |
|---|---|
| `content/*.mjs` | Toàn bộ chữ và dữ liệu (trang chủ, tour, visa, câu chuyện, đội ngũ). Sửa chữ ở đây. |
| `scripts/build.mjs` | Bộ dựng trang: khung HTML của từng loại trang. |
| `src/styles.css`, `src/main.js` | Giao diện và chuyển động (GSAP + ScrollTrigger + Lenis, tự tắt khi máy bật "giảm chuyển động"). |
| `public/media/` | Ảnh đã tối ưu (WebP 720/1280/2000, đã xoá EXIF/GPS). `tam/` = ảnh tạm đường đồng mức, cần thay. |
| `art/` | Bộ vẽ ảnh tạm "Đường đồng mức" (algorithmic art). |
| `integrations/google-apps-script/` | Nối form liên hệ vào Google Sheet riêng + email. |
| `sanity/` | Khung schema Sanity CMS (chưa nối). |

## Biến khi build

| Biến | Mặc định | Ý nghĩa |
|---|---|---|
| `HAYTOUR_ENV=production` | demo | Bản thật: cho Google index, có sitemap, ẩn ghi chú demo. Bản demo luôn `noindex`. |
| `HAYTOUR_PIXEL=on` | tắt | Bật Facebook Pixel `1336828777718273` (sự kiện PageView, Contact khi bấm Zalo/Gọi, Lead khi gửi form). |
| `HAYTOUR_FORM_ENDPOINT=…` | trống | URL Web App Apps Script. Để trống thì form báo "chưa nối" và **không gửi** gì. |

Ví dụ build bản thật:

```bash
HAYTOUR_ENV=production HAYTOUR_PIXEL=on HAYTOUR_FORM_ENDPOINT="https://script.google.com/macros/s/XXX/exec" npm run build
```

## Đưa lên mạng

**Cloudflare Pages:** nối repo, *Root directory* `site`, *Build command* `npm run build`, *Output* `dist`,
thêm 3 biến ở trên trong phần Environment variables. File `_headers` đã có sẵn cache và bảo mật cơ bản.

**Hosting PA (cPanel):** build trên máy, tải **toàn bộ nội dung** `dist/` (kể cả `.htaccess`) vào `public_html/`.
`.htaccess` đã có trang 404, nén gzip, cache ảnh/phông.

## Thay ảnh và video

1. Bỏ ảnh gốc vào `../.media-src/` (thư mục này **không** đưa lên git), đặt tên không dấu, ví dụ `nam-cuc-tau-pha-bang.jpg`.
2. `npm run media` → ra `public/media/nam-cuc-tau-pha-bang-720.webp`…
3. Trong `content/*.mjs`, thay `'tam/nam-cuc-ngang'` bằng `'nam-cuc-tau-pha-bang'`.

**Video cho web** (không dùng thẳng file recap 100–380 MB):
- Video nền trang chủ/tour: MP4 H.264, ngang 16:9, 1920px, **không tiếng**, 10–20 giây, ≤ 8 MB.
- Video dọc ở dải "Lên xe là khách…": MP4 H.264, dọc 9:16, 720×1280, không tiếng, 10–20 giây, ≤ 4 MB, kèm 1 ảnh bìa.
- Gợi ý lệnh: `ffmpeg -i in.mp4 -t 15 -an -vf "scale=720:-2" -c:v libx264 -crf 26 -preset slow -movflags +faststart out.mp4`
- Đặt file vào `public/media/video/` rồi điền đường dẫn vào `video:` trong `content/home.mjs`.

## Ghi chú demo

Nút "Ghi chú demo" (góc màn hình) bật/tắt khung đánh dấu: viền đứt đỏ = câu chữ viết tạm, chờ bản hướng dẫn
giọng văn của anh Trường; nhãn xanh chanh = chỗ cần ảnh/video thật hoặc thông tin cần xác nhận.
