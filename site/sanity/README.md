# Sanity CMS cho HAY TOUR (khung, chưa nối)

Thư mục này chứa **bản phác các loại nội dung** (schema) để sau này nhân viên tự cập nhật tour,
bài viết, visa, đội ngũ, video và thông tin chung trên Sanity Studio.

**Trạng thái thật:** bản demo hiện **chưa đọc dữ liệu từ Sanity**. Nội dung đang nằm trong
`site/content/*.mjs`, đã đặt tên trường giống schema ở đây để chuyển sang dễ.

## Khi chốt dùng Sanity

1. Tạo project: `npm create sanity@latest` (chọn "Clean project", dataset `production`).
2. Chép `schemaTypes/` vào Studio vừa tạo, trong `sanity.config` dùng `schema: {types: schemaTypes}`.
   Nên khai báo `siteSettings` là tài liệu đơn (singleton).
3. `npx sanity deploy` để có Studio online cho nhân viên.
4. Ở web: thêm bước lấy dữ liệu trong `scripts/build.mjs` (dùng `@sanity/client`, GROQ), thay cho
   `content/*.mjs`. Ảnh lấy qua Sanity image CDN (tự đổi cỡ, WebP).
5. Đặt **webhook** của Sanity gọi "deploy hook" (Cloudflare Pages) để web tự build lại khi đăng bài.
   Nếu dùng hosting PA (không có build tự động) thì cần build trên máy/CI rồi tải `dist/` lên.

## Quy tắc đã chốt, đã đưa vào schema

- Không có ô tên người thiết kế / HDV trong tour.
- "Nỗi lo của khách" chỉ bật cho điểm đến khó (`difficult`).
- Ảnh có ô "khách đã đồng ý cho đăng công khai".
- Trang visa bắt buộc ghi ngày phòng visa kiểm tra lại.
- Dữ liệu form khách **không** đi qua Sanity; đi thẳng vào Google Sheet riêng (xem `integrations/`).
