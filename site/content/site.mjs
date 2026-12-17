// Thông tin chung của site. Sau này: tài liệu "siteSettings" trong Sanity.
// Quy ước: trường có hậu tố `Tam` hoặc chuỗi trong mảng TAM là câu chữ viết tạm,
// chờ bản hướng dẫn giọng văn của anh Trường Trần.
export const site = {
  name: 'Hay Tour',
  slogan: 'Đi tour hay!', // chữ in trên dù đoàn
  domain: 'https://haytour.com.vn',
  hotline: '0917 795 991',
  hotlineTel: '+84917795991',
  zalo: 'https://zalo.me/3474899108372296019', // Zalo OA công ty, lấy từ web cũ của chị (bản duyệt nội bộ)
  email: 'marketing@haytour.com.vn',
  // CHỜ CHỊ: hai bản PDF ghi 432–434, ảnh đoàn trên Facebook ghi 434. Tên công ty cũng khác (TNHH / Cổ phần).
  // Khi chưa chốt, trang hiện ô trống có ghi chú.
  company: 'Công ty TNHH Thương mại Dịch vụ Du lịch HAY TOUR',
  // HAY TOUR chốt 17/12 (phiếu #3): 434 Nguyễn Đình Chiểu. Phường/quận chưa ghi để tránh sai.
  address: '434 Nguyễn Đình Chiểu, TP.HCM', addressNote: '',
  facebook: 'https://www.facebook.com/dulichhaytour',
  pixelId: '1336828777718273',
  description: 'HAY TOUR — những hành trình được chọn kỹ, đi cùng người dẫn đường tận tâm. Tour Trung Quốc, Pakistan, Trung Á, châu Phi, Nam Cực và visa.',
};

export const nav = [
  { href: '/#sap-khoi-hanh', label: 'Hành trình' },
  { href: '/visa/trung-quoc/', label: 'Visa' },
  { href: '/cau-chuyen/', label: 'Câu chuyện' },
  { href: '/doi-ngu/', label: 'Đội ngũ' },
  { href: '#lien-he', label: 'Liên hệ' },
];
