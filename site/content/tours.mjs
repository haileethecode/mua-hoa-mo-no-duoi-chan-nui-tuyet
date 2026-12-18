// Tour mẫu. Sau này: tài liệu "tour" trong Sanity (xem sanity/schemaTypes/tour.js).
// Lịch trình, bao gồm/không bao gồm, chính sách: chép gọn từ chương trình PDF thật trong Drive.
// `tam: true` ở câu nào = câu chữ viết tạm (giọng văn sẽ thay).

export const tours = [
  {
    slug: 'tay-an-lac-duong',
    name: 'Tây An – Lạc Dương',
    region: 'Trung Quốc',
    route: 'Trịnh Châu · Khai Phong · Tiêu Tác · Đăng Phong · Lạc Dương · Tây An',
    titleLines: ['Đi qua bốn kinh đô,', 'nghe đá kể chuyện nghìn năm.'], // tạm
    sub: 'Thiếu Lâm, Long Môn, Binh Mã Dũng — thong thả, không vội.', // tạm
    days: '8 ngày 7 đêm',
    from: 'Bay từ TP.HCM',
    price: null, // PDF không ghi giá -> "Liên hệ"
    departures: [], // lấy từ sheet lịch khởi hành (chỉ đọc) khi nối dữ liệu
    difficult: false,
    hero: 'doan-tay-an-cong-thieu-lam',
    card: 'tay-an-ung-thien-mon',
    months: [3, 4, 5, 6, 7, 8, 9, 10, 11],
    highlights: [
      { title: 'Thiếu Lâm Tự', line: 'Nơi khởi nguồn Thiền tông, hơn 1.500 năm tuổi.', img: 'doan-tay-an-thieu-lam-di-lac' },
      { title: 'Cổng Ứng Thiên Môn', line: 'Lên tầng hai, nhìn trọn Tử Vi Thành của Võ Tắc Thiên.', img: 'tay-an-ung-thien-mon' },
      { title: 'Hang đá Long Môn', line: 'Hàng nghìn pho tượng tạc vào vách đá bên sông.', img: 'khach-lac-duong-long-mon' },
      { title: 'Thiết Tháp, Khai Phong', line: '“Thiên hạ đệ nhất tháp” của kinh thành Bắc Tống.', img: 'doan-khai-phong-thiet-thap' },
    ],
    itinerary: [
      { day: 1, title: 'TP.HCM – Trịnh Châu', text: 'Bay qua Quảng Châu, chiều tới Trịnh Châu. Ăn tối, nhận phòng.', meals: 'Ăn tối', img: 'tay-an-ung-thien-mon' },
      { day: 2, title: 'Khai Phong', text: 'Đại Lương Môn, Phủ Khai Phong của Bao Thanh Thiên, Long Đình, Thiết Tháp.', meals: '3 bữa', img: 'doan-khai-phong-thiet-thap' },
      { day: 3, title: 'Tiêu Tác – Đăng Phong', text: 'Hẻm núi Hồng Thạch, Vân Đài Sơn. Tối thong thả dạo Đăng Phong.', meals: '3 bữa', img: 'khach-khai-phong-duong-cay' },
      { day: 4, title: 'Thiếu Lâm – Lạc Dương', text: 'Thiếu Lâm Tự buổi sáng. Chiều về Lạc Dương: Ứng Thiên Môn, Thiên Đường, Minh Đường.', meals: '3 bữa', img: 'doan-tay-an-cong-thieu-lam' },
      { day: 5, title: 'Long Môn – Tây An', text: 'Hang đá Long Môn. Tối đi bộ Đại Đường Bất Dạ Thành, ngắm tháp Đại Nhạn.', meals: '3 bữa', img: 'khach-lac-duong-long-mon' },
      { day: 6, title: 'Tây An', text: 'Binh Mã Dũng, Hoa Thanh Cung. Tuỳ chọn xem show “Đà Linh Truyền Kỳ” (tự túc).', meals: '3 bữa', img: 'khach-khai-phong-ho-sen' },
      { day: 7, title: 'Tây An – TP.HCM', text: 'Minh Tường Thành, Thanh Long Tự. Chiều ra sân bay Hàm Dương.', meals: '3 bữa', img: 'doan-tay-an-tren-cao' },
      { day: 8, title: 'Về tới TP.HCM', text: 'Hạ cánh Tân Sơn Nhất lúc rạng sáng. Hẹn chuyến sau.', meals: '', img: 'doan-tay-an-ngoi-da' },
    ],
    includes: [
      'Vé máy bay khứ hồi, thuế phí sân bay, phụ phí xăng dầu',
      'Visa đoàn Trung Quốc (đi và về cùng đoàn)',
      'Khách sạn 4 sao địa phương, 2–3 người/phòng',
      'Xe, bữa ăn, vé tham quan theo chương trình',
      'HDV địa phương và trưởng đoàn Việt Nam suốt tuyến',
      'Bảo hiểm du lịch tối đa 30.000 USD/khách',
      'Quà tặng',
    ],
    excludes: [
      'Hộ chiếu (còn hạn trên 6 tháng)',
      'Bồi dưỡng HDV và tài xế địa phương: 42 USD/khách/tour',
      'Đồ uống gọi thêm, giặt ủi, điện thoại, chi phí cá nhân',
      'Hành lý quá cước',
      'Phụ phí phòng đơn',
      'Visa tái nhập Việt Nam cho khách quốc tịch nước ngoài: 55 USD',
    ],
    policies: [
      { title: 'Thanh toán', items: ['Đặt cọc 40% giá trị tour.', 'Trước khởi hành 45 ngày: đến 85%.', 'Trước khởi hành 15 ngày: đủ 100%.'] },
      { title: 'Hoàn huỷ', items: ['Huỷ sau khi đặt cọc: mất cọc.', 'Trước 30 ngày: 35% giá trị tour.', 'Trước 15 ngày: 90% giá trị tour.', 'Huỷ hoặc vắng mặt ngày khởi hành: 100%.', 'Tính theo ngày làm việc, không gồm thứ Bảy, Chủ nhật.'] },
    ],
    gallery: ['doan-tay-an-tren-cao', 'khach-tay-an-du-hay-tour', 'doan-tay-an-thieu-lam-di-lac', 'khach-khai-phong-ho-sen', 'doan-tay-an-ngoi-da', 'khach-tay-an-du-tuong-gach', 'khach-khai-phong-duong-cay', 'khach-tay-an-du-buom'],
    galleryNote: 'Đoàn 19/07 – 26/07/2025',
  },
  {
    slug: 'pakistan-cung-duong-mua-xuan',
    name: 'Pakistan – Cung đường mùa xuân',
    region: 'Nam Á',
    route: 'Lahore · Islamabad · Skardu · Shigar · Hunza · Karimabad · Besham',
    titleLines: ['Mùa hoa mơ nở', 'dưới chân Karakoram.'], // tạm
    sub: 'Mười hai ngày đi giữa những dãy núi cao nhất thế giới.', // tạm
    days: '12 ngày 11 đêm',
    from: 'Bay từ TP.HCM',
    price: '70.000.000 ₫', // theo chương trình mùa xuân 2026, đoàn 15 khách
    priceNote: 'Giá mùa xuân 2026, đoàn từ 15 khách. Mùa 2027 đang cập nhật.',
    // Chương trình mẫu 2026: không nhận đặt chỗ, không gắn vào lịch mở bán (Dot, phiếu #3, 18/12).
    sampleLabel: 'Mẫu 2026 · không nhận đặt chỗ',
    departures: [],
    difficult: true,
    // Mở đầu bằng nỗi lo — chỉ dùng cho điểm đến "khó". Câu trả lời lấy từ chương trình thật, phần còn lại CẦN ĐIỀU HÀNH XÁC NHẬN.
    worries: [
      { q: 'Pakistan có an toàn không?', a: 'Cung đường đi vùng Gilgit-Baltistan phía bắc. Có HDV Việt Nam và HDV địa phương suốt tuyến, không tách đoàn.' },
      { q: 'Đường xa, núi cao, có mệt không?', a: 'Bay nội địa Islamabad – Skardu để bớt đường bộ. Nếu thời tiết huỷ chuyến, đoàn đi Karakoram Highway và điều chỉnh lịch.' },
      { q: 'Visa, ăn uống, liên lạc ra sao?', a: 'Visa Pakistan, sim du lịch, hai chai nước mỗi ngày và bồi dưỡng HDV, tài xế đều đã gồm trong giá.' },
    ],
    hero: 'khach-pakistan-hoa-mo',
    card: 'khach-pakistan-hoa-mo',
    months: [3, 4],
    highlights: [
      { title: 'Hồ Attabad', line: 'Màu ngọc lục bảo sinh ra sau trận sạt lở năm 2010.', img: 'tam/pakistan-ngang' },
      { title: 'Đèo Khunjerab', line: 'Cửa khẩu cao nhất thế giới, 4.693 m.', img: 'tam/pakistan-ngang' },
      { title: 'Thung lũng Hopper', line: 'Vườn hoa mùa xuân bên dòng sông băng đen.', img: 'khach-pakistan-hoa-mo' },
      { title: 'Pháo đài Baltit', line: 'Ngắm hoàng hôn trên thung lũng Hunza.', img: 'tam/pakistan-ngang' },
    ],
    itinerary: [
      { day: 1, title: 'Việt Nam – Lahore', text: 'Bay qua Quảng Châu tới “thành phố vườn” Lahore.', meals: 'Ăn tối', img: 'tam/pakistan-ngang' },
      { day: 2, title: 'Lahore', text: 'Pháo đài Lahore, Badshahi, vườn Shalimar. Chiều xem lễ hạ cờ ở biên giới Wagah.', meals: '3 bữa', img: 'tam/pakistan-ngang' },
      { day: 3, title: 'Lahore – Islamabad', text: 'Ghé Hiran Minar giữa hồ, chiều tới thủ đô.', meals: '3 bữa', img: 'tam/pakistan-ngang' },
      { day: 4, title: 'Islamabad – Skardu', text: 'Bay ngang các đỉnh tuyết. Chiều ra hồ Kachura.', meals: '3 bữa', img: 'tam/pakistan-ngang' },
      { day: 5, title: 'Shigar', text: 'Làng Shigar mùa hoa, pháo đài 400 năm, nhà thờ Amburiq.', meals: '3 bữa', img: 'khach-pakistan-hoa-mo' },
      { day: 6, title: 'Skardu – Upper Hunza', text: 'Karakoram Highway, hồ Attabad, cầu treo Hussaini (tự túc).', meals: '3 bữa', img: 'tam/pakistan-ngang' },
      { day: 7, title: 'Đèo Khunjerab', text: 'Lên 4.693 m, làng Sost và Passu.', meals: '3 bữa', img: 'tam/pakistan-ngang' },
      { day: 8, title: 'Passu – Borith – Karimabad', text: 'Sông băng Passu, hồ Borith, hoàng hôn ở pháo đài Baltit.', meals: '3 bữa', img: 'tam/pakistan-ngang' },
      { day: 9, title: 'Hopper', text: 'Vườn hoa, sông băng đen, bữa trưa trong vườn. Hoàng hôn đỉnh Duiker.', meals: '3 bữa', img: 'khach-pakistan-hoa-mo' },
      { day: 10, title: 'Hunza – Besham', text: 'Theo sông Indus xuống núi, dừng ở những điểm ngắm đẹp nhất.', meals: '3 bữa', img: 'tam/pakistan-ngang' },
      { day: 11, title: 'Besham – Islamabad', text: 'Bảo tàng Taxila, Pakistan Monument, Faisal Mosque. Tối ra sân bay.', meals: '3 bữa', img: 'tam/pakistan-ngang' },
      { day: 12, title: 'Về TP.HCM', text: 'Nối chuyến ở Quảng Châu, về Tân Sơn Nhất.', meals: '', img: 'tam/pakistan-ngang' },
    ],
    includes: [
      'Visa Pakistan cho khách quốc tịch Việt Nam',
      'Vé máy bay China Southern và nội địa Pakistan, thuế phí',
      'Khách sạn 4 sao ở Islamabad, Lahore; tốt nhất hiện có ở Hunza, Skardu, Besham',
      'Bữa ăn, xe, vé tham quan, xe jeep hồ Borith và sông băng Passu',
      'Đêm văn nghệ ở Hunza, sim du lịch, 2 chai nước/ngày',
      'HDV Việt Nam và HDV địa phương suốt tuyến, đã gồm bồi dưỡng',
      'Bảo hiểm du lịch quốc tế',
    ],
    excludes: ['Chi phí làm hộ chiếu', 'Hành lý quá cước', 'Chi phí cá nhân', 'Phụ phí phòng đơn: 15.000.000 ₫'],
    policies: [
      { title: 'Đăng ký', items: ['Đăng ký trước 20 ngày.', 'Hộ chiếu gốc còn hạn 6 tháng sau tour.', 'Hai ảnh 3,5 × 4,5 cm nền trắng, chụp trong 6 tháng.'] },
      { title: 'Hoàn huỷ', items: ['Huỷ sau khi đặt cọc: mất cọc.', 'Trước 21 ngày: 70%.', 'Trước 14 ngày: 80%.', 'Trước 7 ngày: 90%.', 'Từ 7 ngày đến ngày đi: 100%.'] },
      { title: 'Sức khoẻ', items: ['Khách từ 70 tuổi cần giấy xác nhận sức khoẻ và người thân dưới 60 tuổi đi cùng.'] },
    ],
    gallery: ['khach-pakistan-hoa-mo'],
    galleryNote: 'Đoàn mùa xuân 2026 — CẦN THÊM ẢNH ĐOÀN',
  },
];

// Các hành trình khác chỉ hiện ở trang chủ (chưa có trang riêng trong bản demo).
export const moreTrips = [
  { name: 'Nam Cực', region: 'Châu Nam Cực', days: 'Đang cập nhật', img: 'tam/nam-cuc-ngang', months: [11, 12, 1, 2], difficult: true },
  { name: 'Tây Phi', region: 'Châu Phi', days: 'Đang cập nhật', img: 'tam/tay-phi-ngang', months: [11, 12], difficult: true },
  { name: 'Iraq', region: 'Trung Đông', days: 'Khởi hành 07.04.2027', img: 'tam/iraq-ngang', months: [4], difficult: true },
  { name: 'Trung Á', region: 'Con đường tơ lụa', days: 'Đang cập nhật', img: 'tam/trung-a-ngang', months: [5, 9, 10], difficult: true },
];
