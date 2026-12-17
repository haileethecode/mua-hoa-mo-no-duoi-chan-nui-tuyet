// Trang visa mẫu. CẦN PHÒNG VISA KIỂM TRA LẠI TOÀN BỘ trước khi đăng: yêu cầu lãnh sự thay đổi theo thời điểm.
export const visas = [
  {
    slug: 'trung-quoc',
    country: 'Trung Quốc',
    titleLines: ['Visa Trung Quốc,', 'để HAY TOUR lo phần giấy tờ.'], // tạm
    sub: 'Đi theo đoàn: visa đoàn đã gồm trong giá tour. Đi riêng: làm visa du lịch cá nhân.',
    img: 'doan-tay-an-cong-thieu-lam',
    facts: [
      { k: 'Loại visa', v: 'Visa đoàn · Visa du lịch (L)' },
      { k: 'Thời gian xét', v: '[Cần xác nhận] ngày làm việc' },
      { k: 'Lệ phí', v: 'Liên hệ' },
      { k: 'Hộ chiếu', v: 'Còn hạn trên 6 tháng' },
    ],
    kinds: [
      { title: 'Visa đoàn', line: 'Cho khách đi tour của HAY TOUR. Đi và về cùng đoàn. Đã gồm trong giá tour.', tag: 'Đi theo tour' },
      { title: 'Visa du lịch cá nhân', line: 'Cho khách tự đi hoặc đi công tác ngắn ngày. HAY TOUR soạn và nộp hồ sơ giúp.', tag: 'Đi riêng' },
    ],
    docs: [
      { t: 'Hộ chiếu gốc', d: 'Còn hạn trên 6 tháng tính tới ngày về, còn trang trống, có chữ ký.' },
      { t: 'Ảnh thẻ', d: '[Cần xác nhận kích thước] nền trắng, chụp trong 6 tháng gần nhất.' },
      { t: 'Tờ khai thông tin', d: 'HAY TOUR gửi mẫu, khách điền; nhân viên kiểm tra trước khi nộp.' },
      { t: 'Giấy tờ bổ sung', d: 'Khách quốc tịch nước ngoài, hai quốc tịch hoặc trẻ em dưới 16 tuổi: báo ngay khi đăng ký.' },
    ],
    steps: [
      { n: '01', t: 'Gửi hồ sơ', d: 'Chụp hộ chiếu và ảnh gửi qua Zalo, hoặc mang tới văn phòng.' },
      { n: '02', t: 'Kiểm tra', d: 'Nhân viên visa soát từng trang, báo ngay chỗ cần bổ sung.' },
      { n: '03', t: 'Nộp và theo dõi', d: 'HAY TOUR nộp hồ sơ và báo tiến độ cho khách.' },
      { n: '04', t: 'Nhận kết quả', d: 'Trả hộ chiếu tại văn phòng hoặc gửi về tận nhà.' },
    ],
    faq: [
      { q: 'Đi tour thì có cần tự làm visa không?', a: 'Không. Tour Trung Quốc của HAY TOUR đã gồm visa đoàn; khách chỉ cần nộp hộ chiếu và ảnh theo hướng dẫn.' },
      { q: 'Visa đoàn có tách ra đi riêng được không?', a: 'Không. Visa đoàn yêu cầu đi và về cùng đoàn. Nếu muốn ở lại thêm, nên làm visa cá nhân.' },
      { q: 'Tôi mang quốc tịch nước ngoài thì sao?', a: 'Báo cho tư vấn viên ngay khi đăng ký để được hướng dẫn thủ tục phù hợp, kể cả visa tái nhập Việt Nam.' },
      { q: 'Hồ sơ của tôi có được giữ kín không?', a: 'Có. Hồ sơ chỉ dùng để xin visa và chỉ nhân viên phụ trách được xem.' },
    ],
  },
];
