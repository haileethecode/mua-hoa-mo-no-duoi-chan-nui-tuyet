// Danh sách trang ĐÃ DUYỆT để phát hành (HAYTOUR_ENV=production).
// Bản production chỉ build và đưa vào sitemap những slug có ở đây; bản demo vẫn hiện tất cả.
// Hiện chưa có trang nào được duyệt phát hành (theo rà của Dot, phiếu #3, 17/12/2026).
// Khi chị/Dot duyệt trang nào thì thêm slug của trang đó vào đúng nhóm.
export const duyet = {
  tour: [],      // ví dụ: 'tay-an-lac-duong'
  visa: [],      // ví dụ: 'trung-quoc'
  story: [],     // ví dụ: 'hanh-trinh-nam-cuc-dao-livingston'
  bocTach: [],
};
