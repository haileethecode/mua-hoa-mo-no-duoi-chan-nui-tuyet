// Lịch khởi hành, CHỈ ĐỌC từ Google Sheet "Hay Tour: Lịch tour trên web" (tab "Lịch tour").
// Bản dưới là ảnh chụp ngày 16/12/2026 để demo chạy không cần mạng.
// Khi chạy thật: main.js đọc lại sheet lúc khách mở trang (window.HAYTOUR.sheet), nếu đọc lỗi thì giữ bản này.
// KHÔNG BAO GIỜ đọc/ghi sheet "LKH TOUR OUTBOUND". Không ghi dữ liệu khách vào sheet này.
export const SHEET_ID = '1D3hXrwPMpbT_it_gPdVnVvmwb_HBTvp1v191jNeF6js';
export const SHEET_TAB = 'Lịch tour';
export const snapshotDate = '2026-12-16';

// [Tên tour, Ngày đi, Ngày về, Giá, Tình trạng, Hiện trên web, Mã tour]
export const rows = [
  ['Myanmar dịp Noel: Bagan, Yangon và Chùa Đá Vàng', '24/12/2026', '29/12/2026', '49.000.000', 'Khởi hành dự kiến', 'Có', 'myanmar-bagan-noel'],
  ['Brunei: Khám phá vương quốc hoàng gia', '31/12/2026', '03/01/2027', '', 'Lịch dự kiến', 'Có', 'brunei-4n3d'],
  ['Thượng Hải – Ô Trấn – Hàng Châu', '09/01/2027', '14/01/2027', '24.000.000', 'Lịch dự kiến', 'Có', 'thuong-hai-o-tran-hang-chau'],
  ['Cáp Nhĩ Tân – Làng Tuyết Hương', '10/01/2027', '16/01/2027', '52.000.000', 'Lịch dự kiến', 'Có', 'cap-nhi-tan-thang-1'],
  ['Bangladesh – Kolkata', '11/01/2027', '19/01/2027', '73.500.000', 'Lịch dự kiến', 'Có', 'bangladesh-kolkata'],
  ['Đông Nam Ấn Độ', '15/01/2027', '', '96.000.000', 'Khởi hành dự kiến', 'Có', 'tour-dong-nam-an-do'],
  ['Lào Tết: Viêng Chăn – Luang Prabang', '05/02/2027', '09/02/2027', '19.000.000', 'Lịch dự kiến', 'Có', 'lao-tet-vieng-chan-luang-prabang'],
  ['Brunei dịp Tết', '07/02/2027', '11/02/2027', '32.000.000', 'Gọi để hỏi chỗ', 'Có', 'brunei-tet'],
  ['Cáp Nhĩ Tân – Làng Tuyết Hương dịp Tết', '07/02/2027', '13/02/2027', '68.000.000', 'Lịch dự kiến', 'Có', 'cap-nhi-tan-tet'],
  ['Nam Pháp – Monaco – Andorra – Catalonia', '07/02/2027', '15/02/2027', '118.000.000', 'Lịch dự kiến', 'Có', 'nam-phap-monaco-andorra-catalonia'],
  ['Sri Lanka: Hòn ngọc Ấn Độ Dương', '07/02/2027', '13/02/2027', '40.000.000', 'Lịch dự kiến', 'Có', 'sri-lanka-7n6d'],
  ['Madagascar – Mauritius', '07/02/2027', '17/02/2027', '', 'Lịch dự kiến', 'Có', 'madagascar-mauritius'],
  ['Srilanka – Maldives', '07/02/2027', '11/02/2027', '80.000.000', 'Lịch dự kiến', 'Có', ''],
  ['Hokkaido Tết: Lễ hội băng Sounkyo & tàu phá băng', '08/02/2027', '13/02/2027', '73.500.000', 'Đang nhận khách', 'Có', 'hokkaido-tet'],
  ['Indonesia dịp Tết: Java – Borobudur – Jakarta', '08/02/2027', '12/02/2027', '38.000.000', 'Gọi để hỏi chỗ', 'Có', 'indonesia-java-borobudur'],
  ['New Zealand Tết: Khám phá Đảo Bắc', '08/02/2027', '14/02/2027', '106.800.000', 'Lịch dự kiến', 'Có', 'new-zealand-dao-bac-tet'],
  ['Indonesia dịp Tết: Java – Borobudur – Jakarta', '09/02/2027', '13/02/2027', '38.000.000', 'Gọi để hỏi chỗ', 'Có', 'indonesia-java-borobudur'],
  ['Kota Kinabalu – Sabah dịp Tết', '11/02/2027', '16/02/2027', '28.000.000', 'Đang nhận khách', 'Có', 'kota-kinabalu-sabah'],
  ['Myanmar dịp Tết: Yangon – Bagan – Chùa Đá Vàng', '11/02/2027', '16/02/2027', '', 'Lịch dự kiến', 'Có', 'myanmar-tet'],
  ['Afghanistan: Di sản Con đường Tơ Lụa', '18/02/2027', '01/03/2027', '126.000.000', 'Lịch dự kiến', 'Có', 'afghanistan-di-san'],
  ['Khám phá Nam Cực', '06/03/2027', '22/03/2027', '', 'Đã đủ đoàn', 'Có', 'nam-cuc'],
  ['Kota Kinabalu – Sabah', '11/03/2027', '16/03/2027', '', 'Lịch dự kiến', 'Có', 'sabah-6n5d'],
  ['Thành Đô – Cửu Trại Câu – Nga Mi Sơn', '12/03/2027', '19/03/2027', '36.000.000', 'Lịch dự kiến', 'Có', 'thanh-do-cuu-trai-cau-8n7d'],
  ['Giang Tây – Phúc Kiến mùa hoa cải vàng', '14/03/2027', '19/03/2027', '', 'Lịch dự kiến', 'Có', ''],
  ['Trung Á 5 Stan – Con đường Tơ Lụa', '15/03/2027', '02/04/2027', '199.000.000', 'Đang nhận khách', 'Có', 'trung-a-5-stan'],
  ['Tây An – Lạc Dương mùa hoa anh đào', '20/03/2027', '27/03/2027', '', 'Lịch dự kiến', 'Có', ''],
  ['Pakistan (mùa xuân)', '30/03/2027', '12/04/2027', '', 'Lịch dự kiến', 'Có', ''],
  ['Iraq: Cái nôi văn minh Lưỡng Hà', '07/04/2027', '18/04/2027', '119.000.000', 'Gọi để hỏi chỗ', 'Có', 'iraq-luong-ha'],
  ['Ai Cập: Từ kim tự tháp đến sông Nile', '11/04/2027', '21/04/2027', '', 'Lịch dự kiến', 'Có', 'ai-cap-song-nile'],
  ['Nam Mỹ: Chile, Peru và Bolivia', '15/04/2027', '02/05/2027', '', 'Lịch dự kiến', 'Có', 'nam-my-18n17d'],
];

// Thời gian & điểm đến lấy từ tab "Danh sách tour" của cùng sheet.
export const info = {
  'myanmar-bagan-noel': ['Myanmar', '6 ngày 5 đêm'], 'brunei-4n3d': ['Brunei', '4 ngày 3 đêm'],
  'thuong-hai-o-tran-hang-chau': ['Trung Quốc', '6 ngày 5 đêm'], 'cap-nhi-tan-thang-1': ['Trung Quốc', '7 ngày 6 đêm'],
  'bangladesh-kolkata': ['Bangladesh & Ấn Độ', '9 ngày 8 đêm'], 'tour-dong-nam-an-do': ['Ấn Độ', '14 ngày 13 đêm'],
  'lao-tet-vieng-chan-luang-prabang': ['Lào', '5 ngày 4 đêm'], 'brunei-tet': ['Brunei', '5 ngày 4 đêm'],
  'cap-nhi-tan-tet': ['Trung Quốc', '7 ngày 6 đêm'], 'nam-phap-monaco-andorra-catalonia': ['Nam Pháp & Catalonia', '9 ngày 8 đêm'],
  'sri-lanka-7n6d': ['Sri Lanka', '7 ngày 6 đêm'], 'madagascar-mauritius': ['Madagascar & Mauritius', '13 ngày 12 đêm'],
  'hokkaido-tet': ['Nhật Bản', '6 ngày 5 đêm'], 'indonesia-java-borobudur': ['Indonesia', '5 ngày 4 đêm'],
  'new-zealand-dao-bac-tet': ['New Zealand', '7 ngày 6 đêm'], 'kota-kinabalu-sabah': ['Malaysia', '6 ngày 5 đêm'],
  'afghanistan-di-san': ['Afghanistan', '12 ngày 11 đêm'], 'nam-cuc': ['Châu Nam Cực', '17 ngày 16 đêm'],
  'trung-a-5-stan': ['Trung Á', '19 ngày 18 đêm'], 'iraq-luong-ha': ['Iraq', '12 ngày 11 đêm'],
  'ai-cap-song-nile': ['Ai Cập', '12 ngày 11 đêm'], 'nam-my-18n17d': ['Chile · Peru · Bolivia', '18 ngày 17 đêm'],
  'thanh-do-cuu-trai-cau-8n7d': ['Trung Quốc', '8 ngày 7 đêm'], 'sabah-6n5d': ['Malaysia', '6 ngày 5 đêm'],
};

// Ảnh thẻ theo tour. Chỉ ảnh đoàn thật; tour chưa có ảnh -> hình tạm (ghi chú demo hiện "chờ ảnh").
// Ghép tên sheet "Tây An – Lạc Dương…" và "Pakistan (mùa xuân)" với 2 trang tour mẫu của demo.
export const cardImg = {
  'hokkaido-tet': 'fb-doan-hokkaido-bien-bang',
  'new-zealand-dao-bac-tet': 'fb-doan-hobbiton-nz',
  'nam-cuc': 'fb-doan-nam-cuc-livingston',
  'Tây An – Lạc Dương mùa hoa anh đào': 'tay-an-ung-thien-mon',
  'Pakistan (mùa xuân)': 'khach-pakistan-hoa-mo',
  'Giang Tây – Phúc Kiến mùa hoa cải vàng': 'fb-doan-giang-tay',
  // Ảnh CẢNH lấy từ web hiện tại (không phải ảnh đoàn, không ghi là đoàn Hay Tour):
  'brunei-4n3d': 'web-canh-brunei', 'brunei-tet': 'web-canh-brunei',
  'cap-nhi-tan-thang-1': 'web-canh-lang-tuyet-huong', 'cap-nhi-tan-tet': 'web-canh-lang-tuyet-huong',
  'nam-phap-monaco-andorra-catalonia': 'web-canh-nice', 'lao-tet-vieng-chan-luang-prabang': 'web-canh-vieng-chan',
  'madagascar-mauritius': 'web-canh-mauritius',
};
export const demoPage = {
  'Tây An – Lạc Dương mùa hoa anh đào': 'tay-an-lac-duong',
  'Pakistan (mùa xuân)': 'pakistan-cung-duong-mua-xuan',
};

// Câu giới thiệu ngắn cho thẻ tour: lấy từ bản demo cũ chị build (artifact "Web Hay Tour, bản duyệt nội bộ", data/catalog.js), chép nguyên văn.
export const intro = {
  "thanh-do-cuu-trai-cau-8n7d": "Hồ và thác Cửu Trại Câu, du thuyền ngắm Lạc Sơn Đại Phật và cáp treo lên Kim Đỉnh Nga Mi.",
  "nam-my-18n17d": "Ba đêm trên Đảo Phục Sinh, tàu Vistadome đến Machu Picchu và hai đêm ngủ tại khách sạn muối Uyuni.",
  "bangladesh-kolkata": "Hai bờ Bengal, từ những con phố Kolkata đến di sản Phật giáo cổ ở Bangladesh.",
  "thuong-hai-o-tran-hang-chau": "Ba sắc thái Giang Nam: Thượng Hải hiện đại, Ô Trấn ven kênh và cảnh quan hồ ở Hàng Châu.",
  "brunei-tet": "Một hành trình tập trung vào Brunei: kiến trúc Hồi giáo và nhịp sống bên sông ở thủ đô.",
  "lao-tet-vieng-chan-luang-prabang": "Đón Tết ở xứ Triệu Voi, từ thủ đô Viêng Chăn đến nhịp sống chậm của cố đô Luang Prabang.",
  "indonesia-java-borobudur": "Từ Jakarta đến vùng Yogyakarta, theo dấu kiến trúc và tín ngưỡng trên đảo Java.",
  "ai-cap-song-nile": "Giza, đền đài dọc sông Nile và những ngày bên Biển Đỏ trong cùng hành trình khám phá Ai Cập.",
  "new-zealand-dao-bac-tet": "Thiên nhiên và văn hóa Đảo Bắc, từ vườn Hamilton đến hang đom đóm Waitomo.",
  "iraq-luong-ha": "Từ Baghdad đến Babylon, Ur và vùng Kurdistan, lần theo dấu tích của các đô thị cổ Lưỡng Hà.",
  "cap-nhi-tan-thang-1": "Hai đêm ở Làng Tuyết Hương, kết hợp Đại Thế Giới Băng Tuyết và những thắng cảnh mùa đông Đông Bắc.",
  "cap-nhi-tan-tet": "Khám phá thành phố băng tuyết và làng cổ giữa rừng tuyết Đông Bắc Trung Quốc.",
  "nam-phap-monaco-andorra-catalonia": "Từ miền Nam nước Pháp tới Monaco, Andorra và vùng Catalonia.",
  "afghanistan-di-san": "Hành trình qua Kabul, Bamyan, thung lũng Panjshir và Herat.",
  "myanmar-tet": "Khám phá đền tháp Bagan, Yangon và hành hương tới Chùa Đá Vàng.",
  "brunei-4n3d": "Tham khảo tuyến Brunei 4 ngày 3 đêm và trải nghiệm nghỉ dưỡng The Empire.",
  "sri-lanka-7n6d": "Qua Sigiriya, Kandy, Ella, công viên Yala và pháo đài Galle.",
  "sabah-6n5d": "Hành trình 6 ngày 5 đêm khám phá Sabah và vùng núi Kinabalu.",
  "madagascar-mauritius": "Từ biển Mauritius đến rừng Kirindy và đại lộ bao báp ở Madagascar."
};
// Tour đánh dấu "độc lạ" trong bản demo cũ.
export const rare = ["nam-my-18n17d","trung-a-5-stan","nam-cuc","bangladesh-kolkata","ai-cap-song-nile","iraq-luong-ha","afghanistan-di-san","madagascar-mauritius"];
