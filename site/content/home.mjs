// Trang chủ, theo thứ tự đã chốt:
// 1) Mở đầu  2) Thư người sáng lập  3) Dải ảnh đoàn  4) Dải video dọc
// 5) Sắp khởi hành  6) Bản đồ châu lục  7) Câu chuyện khách.
// Câu chữ có [CẦN ...] hoặc đánh dấu tam là bản tạm, chờ hướng dẫn giọng văn của anh Trường Trần.
export const home = {
  hero: {
    // Ảnh chạy toàn màn hình, tour nối tour. Mỗi ảnh một câu tagline, không đoạn mô tả.
    // Dòng thương hiệu cố định phía trên: "Đi tour Hay. Không đi lối mòn." (chữ "Hay" viết tay).
    brand: [['Đi tour ', { hay: 'Hay' }, '.'], [' Không đi lối mòn.']],
    perImage: 5200, // ms mỗi ảnh
    frames: [
      // Mỗi tour một ảnh (chị dặn 16/12): ưu tiên ảnh đoàn, chụp ngang. Câu Pakistan và Tây An do chị chốt; 3 câu còn lại viết theo nhịp hai câu đó, TẠM, chờ anh Trường duyệt.
      // Thứ tự mới nhất (nhật ký đồng bộ 18/12, 09:48): Pakistan → Hồ Brienz → Giang Tây → Hokkaido → Nam Cực → Tây An.
      { tour: 'pakistan-cung-duong-mua-xuan', name: 'Pakistan mùa xuân', img: 'canh-pakistan-hunza-thu', pos: '50% 55%', zoom: 'in', tag: ['Mùa hoa mơ nở', 'dưới chân núi tuyết.'], fixed: true, unsure: 'Ảnh cảnh 3200px, chưa rõ nguồn, không phải ảnh đoàn: cần ảnh 4K', alt: 'Thung lũng Hunza, dòng sông giữa hàng cây vàng dưới núi Karakoram' },
      { tour: 'ho-brienz', name: 'Hồ Brienz', img: 'ho-brienz', pos: '50% 50%', zoom: 'in', tag: ['Bên hồ Brienz,', 'gió lướt qua chân núi.'], href: '/cau-chuyen/', cta: 'Xem câu chuyện',
        // Video Hồ Brienz đã duyệt: adege trên Pixabay (gốc 3840×2160), lấy từ bản demo của Dot (phiếu #3). Poster cắt từ chính clip.
        video: { desk: '/media/video/ho-brienz-1080.mp4', mob: '/media/video/ho-brienz-720.mp4' }, unsure: 'Video phong cảnh Pixabay (adege), không phải ảnh đoàn', alt: 'Hồ Brienz xanh ngọc giữa núi, hoa dại phía trước' },
      { tour: 'giang-tay-phuc-kien', name: 'Giang Tây – Phúc Kiến', img: 'cover-lang-co-dem-hd', pos: '50% 50%', zoom: 'in', tag: ['Đêm xuống, làng ngói cổ', 'thắp đèn chờ người phương xa.'], unsure: 'Ảnh cover chị gửi 17/12, gốc 1024px đã phóng: cần bản lớn hơn; chưa rõ địa danh và nguồn ảnh', alt: 'Làng mái ngói cổ lên đèn lúc chạng vạng, nhìn từ trên cao' },
      { tour: 'hokkaido-tet', name: 'Hokkaido Tết', img: 'cover-hokkaido-jigokudani-hd', pos: '50% 45%', zoom: 'out', tag: ['Tết đến trên núi tuyết,', 'suối nóng thở thành mây.'], fixed: true, unsure: 'Ảnh cover chị gửi 17/12 (Jigokudani, Noboribetsu), gốc 1000px đã phóng: cần bản lớn hơn; chưa rõ nguồn ảnh', alt: 'Thung lũng địa ngục Jigokudani phủ tuyết, khói suối nóng bốc lên' },
      { tour: 'nam-cuc', name: 'Nam Cực', img: 'fb-doan-nam-cuc-livingston-hd', pos: '50% 62%', zoom: 'in', tag: ['Đến tận cùng trái đất,', 'nghe gió kể chuyện lục địa trắng.'], unsure: 'Ảnh đoàn từ Facebook chỉ 900px, đã phóng và làm nét: cần ảnh gốc để thật nét', alt: 'Đoàn Hay Tour trên đảo Livingston, Nam Cực' },
      { tour: 'tay-an-lac-duong', name: 'Tây An – Lạc Dương', img: 'doan-tay-an-cong-thieu-lam', pos: '50% 0%', zoom: 'in', tag: ['Đi qua bốn kinh đô,', 'nghe đá kể chuyện ngàn năm.'], fixed: true, alt: 'Đoàn Hay Tour trước cổng Thiếu Lâm Tự' },
    ],
  },
  letter: {
    eyebrow: 'Thư ngỏ',
    // Bản thư ngỏ đã duyệt (phiếu #3, review/homepage/opening.html, 17/12). *...* là cụm nhấn.
    hello: 'Gửi quý khách,',
    paras: [
      'Tôi là Trần Văn Trường. Gần 20 năm làm nghề dẫn đoàn quốc tế, tôi đã có dịp đặt chân đến hơn 120 quốc gia và vùng lãnh thổ. Tôi đã *nghe đá kể chuyện ngàn năm*, đã *thấy hoa mơ nở dưới chân núi tuyết* và từng *đứng lặng giữa lục địa trắng*.',
      'Nhưng thú thật, càng đi nhiều, tôi càng thấy kiến thức của nhân loại là vô cùng tận. Tôi vẫn *say sưa như một đứa trẻ* chập chững tiếp cận tri thức của bà mẹ thiên nhiên.',
      'Tôi không cho phép sự lặp lại biến mình thành một kẻ thợ hành nghề máy móc. Từng bản tin thời tiết, từng biến động chính trị, từng biến động của dòng hải lưu đều được tôi và đội ngũ *quan sát bằng tình yêu của những kẻ đang say đắm trong những ngày hẹn hò đầu*.',
      'Cuộc tình nào cũng là cuộc tình đầu tiên. Dù là đoàn thứ 1 hay thứ 100 của HAY TOUR, tôi và đội ngũ đều *chuẩn bị tất cả mọi thứ với sự cẩn trọng và hồi hộp như thuở đầu*. Đó cũng là triết lý làm nghề của tôi và là triết lý tôi mang theo khi sáng lập HAY TOUR.',
    ],
    tagline: '*Muốn đi tour hay, đi cùng HAY TOUR.*',
    approved: true,
    // Mẫu C (chị chọn): thư nằm đè lên ảnh hero; hero ghim lại, tối dần và dừng ở ảnh đang chạy.
    sign: 'Trần Văn Trường',
    role: 'CEO Hay Tour',
    img: 'tam/nguoi-sang-lap-doc', // chờ ảnh chân dung anh Trường
  },
  strip: {
    title: 'Những đoàn đã đi cùng Hay Tour.',
    // Tạm lấy ảnh đoàn từ Facebook/web hiện tại (bản 900px). Cần bản gốc độ phân giải cao.
    imgs: [
      { n: 'fb-doan-bosra-syria', cap: 'Bosra, Syria' },
      { n: 'doan-tay-an-tren-cao', cap: 'Tây An' },
      { n: 'fb-doan-hokkaido-bien-bang', cap: 'Hokkaido' },
      { n: 'khach-pakistan-hoa-mo', cap: 'Pakistan' },
      { n: 'fb-doan-hobbiton-nz', cap: 'New Zealand' },
      { slot: 'Trực thăng Madagascar', file: 'Chưa tìm thấy trong Drive: ảnh đoàn đi trực thăng ở Madagascar' },
      { n: 'fb-doan-nam-cuc-livingston', cap: 'Nam Cực' },
      { slot: 'Polar Plunge, Nam Cực', file: 'Drive: thư mục ảnh Albatros "Polar Plunge-4xx.jpg" (12MB/ảnh, quá nặng để tải trong phiên này; cần chị chọn 1–2 ảnh có khách Hay Tour)' },
      { n: 'fb-doan-giang-tay', cap: 'Giang Tây' },
      { n: 'fb-doan-damascus-syria', cap: 'Damascus, Syria' },
      { n: 'doan-tay-an-cong-thieu-lam', cap: 'Thiếu Lâm Tự' },
      { n: 'fb-khach-vladivostok-bai-soi', cap: 'Vladivostok' },
      { n: 'khach-tay-an-du-hay-tour', cap: 'Lạc Dương' },
    ],
  },
  reels: {
    title: 'Ở tour này, ai cũng thành bạn.',
    // Mỗi thẻ là một chuyến. Chưa có clip dọc (Reels) tải được trong phiên này: hiện ảnh đoàn làm bìa.
    // Video sẽ tự chạy không tiếng khi cuộn tới, không có nút tạm dừng (theo yêu cầu).
    items: [
      { name: 'Nam Cực', date: 'Tháng 3/2026', poster: 'fb-doan-nam-cuc-livingston', video: null, drive: 'NAM CỰC.mp4 hoặc Reels Nam Cực' },
      { name: 'Syria', date: 'Tháng 11/2025', poster: 'fb-doan-bosra-syria', video: null, drive: 'Reels đoàn Syria' },
      { name: 'Hokkaido', date: 'Tết 2026', poster: 'fb-doan-hokkaido-bien-bang', video: null, drive: 'Reels Hokkaido' },
      { name: 'Pakistan', date: 'Mùa xuân 2026', poster: 'khach-pakistan-hoa-mo', video: null, drive: 'PAKISTAN.mp4' },
      { name: 'Tây An – Lạc Dương', date: 'Tháng 7', poster: 'khach-tay-an-du-buom', video: null, drive: 'Reels Tây An' },
      { name: 'Tây Phi', date: '26.11 – 12.12.2026', poster: 'tam/tay-phi-doc', video: null, drive: 'HAYTOUR_Recap_Tay-Phi_26.11-12.12.2026.mp4' },
    ],
  },
  departures: { title: 'Sắp khởi hành', max: 10 },
  map: {
    title: 'Hay Tour đã đưa khách tới đâu.',
    // Danh sách nước theo tab "Danh sách tour" của sheet lịch. Toạ độ chỉ để chấm điểm trên bản đồ.
    // [CẦN XÁC NHẬN] danh sách đầy đủ 120+ nước anh Trường đã đi, nếu muốn hiện hết.
    continents: [
      { name: 'Châu Á', places: [['Trung Quốc', 35, 104], ['Nhật Bản', 36, 138], ['Mông Cổ', 47, 104], ['Myanmar', 21, 96], ['Lào', 19, 102], ['Indonesia', -7, 110], ['Malaysia', 5, 117], ['Brunei', 4.5, 114.7], ['Sri Lanka', 7.8, 80.7], ['Ấn Độ', 22, 79], ['Bangladesh', 24, 90], ['Bhutan', 27.5, 90.4], ['Pakistan', 34, 72], ['Afghanistan', 34, 66], ['Trung Á 5 nước', 41, 66]] },
      { name: 'Trung Đông', places: [['Iraq', 33, 44], ['Syria', 34.8, 38.5], ['UAE', 24.5, 54.5]] },
      { name: 'Châu Âu', places: [['Nga', 52, 105], ['Pháp', 43.7, 4], ['Tây Ban Nha', 40, -3.7], ['Monaco', 43.7, 7.4], ['Andorra', 42.5, 1.5], ['Bulgaria', 42.7, 25.3], ['Thuỵ Sĩ', 46.8, 8.2], ['Iceland', 64.9, -18.6]] },
      { name: 'Châu Phi', places: [['Ai Cập', 26.8, 30.8], ['Madagascar', -19, 46.9], ['Mauritius', -20.3, 57.6], ['Tây Phi', 12, -8]] },
      { name: 'Châu Mỹ', places: [['Chile', -30, -71], ['Peru', -10, -75], ['Bolivia', -17, -65], ['Guatemala', 15.5, -90.3], ['El Salvador', 13.8, -88.9], ['Belize', 17.2, -88.5]] },
      { name: 'Châu Đại Dương', places: [['New Zealand', -38.5, 175.5]] },
      { name: 'Nam Cực', places: [['Bán đảo Nam Cực', -64.6, -62.6]] },
    ],
  },
  stories: {
    title: 'Chuyện của khách.',
    // 3 bìa kiểu tạp chí. Chưa phỏng vấn khách: để trống, KHÔNG dùng 3 câu khách Madagascar của web cũ.
    covers: [
      { img: 'fb-doan-nam-cuc-livingston', issue: 'Số 01' },
      { img: 'khach-pakistan-hoa-mo', issue: 'Số 02' },
      { img: 'khach-tay-an-du-hay-tour', issue: 'Số 03' },
    ],
  },
  contact: {
    title: 'Kể cho Hay Tour nghe, mình muốn đi đâu.',
    sub: 'Tư vấn viên gọi lại trong giờ làm việc.', // CẦN XÁC NHẬN cam kết thời gian phản hồi
    img: 'khach-tay-an-du-hay-tour',
  },
  // Giữ cho các trang khác dùng
  trips: { title: 'Hành trình đang mở', sub: '' },
  // Đánh giá trên Google Maps: chưa lấy được (cần chị chép đánh giá thật hoặc nối Google Places API). Tuyệt đối không tự viết đánh giá.
  reviews: {
    title: 'Khách nói gì về Hay Tour.',
    mapsUrl: '', // chờ đường dẫn trang Google Maps của Hay Tour
    count: 6,
  },
  // Truyền thông: chỉ đưa video/bài có nguồn thật. Tiêu đề, ngày để trống cho tới khi đọc được từ chính trang gốc.
  press: [
    { src: 'HTV', yt: 'wIAwmL8g21o', url: 'https://youtu.be/wIAwmL8g21o', program: 'Du lịch và cuộc sống', title: 'PAKISTAN - NHỮNG MẢNH GHÉP CỦA THỜI GIAN', date: '', cover: 'press-htv-pakistan' }, // ảnh bìa: ảnh đại diện của chính video trên YouTube (1280px), chỉ dùng làm bìa dẫn tới video // chị HKT gửi 21/12; tiêu đề + kênh đọc từ YouTube oEmbed, ngày chưa đọc được
    { src: 'HTV', yt: 'G6_uFSyWffU', url: 'https://youtu.be/G6_uFSyWffU', program: 'Du lịch và cuộc sống', title: 'HÀNH TRÌNH KARAKORAM | CUNG ĐƯỜNG CỦA NHỮNG KỲ TÍCH', date: '', cover: 'press-htv-karakoram' }, // chị HKT gửi 21/12; tiêu đề + kênh HTV Chuyên đề đọc từ YouTube oEmbed; tên chương trình đọc trên ảnh bìa
  ],
  // Bài trên báo: đã mở từng bài (21/12) để xác nhận tác giả/ảnh là Trần Trường; tiêu đề, ngày chép nguyên từ trang gốc.
  articlesPress: [
    { src: '1thegioi.vn', date: '04/08/2026', title: 'Vì sao người Indonesia tự hào về rồng Komodo?', url: 'https://1thegioi.vn/vi-sao-nguoi-indonesia-tu-hao-ve-rong-komodo-255958.html' },
    { src: '1thegioi.vn', date: '30/07/2026', title: "Vì sao một đĩa salad được gọi là 'Salad triệu phú'?", url: 'https://1thegioi.vn/vi-sao-mot-dia-salad-duoc-goi-la-salad-trieu-phu-255705.html' },
    { src: '1thegioi.vn', date: '13/03/2026', title: 'Ocean Albatros - tàu thám hiểm công nghệ cao đưa khách Việt chinh phục Nam Cực', url: 'https://1thegioi.vn/ocean-albatros-tau-tham-hiem-cong-nghe-cao-dua-khach-viet-chinh-phuc-nam-cuc-248523.html', note: 'Ông Trần Trường, Giám đốc Hay Tour, chia sẻ trải nghiệm trên tàu' },
    { src: '1thegioi.vn', date: '10/03/2026', title: 'Khám phá rừng Amazon: Loài ong chế tác nước hoa tìm bạn tình và nỗi cô đơn của khỉ mặt đỏ Whiskey', url: 'https://1thegioi.vn/kham-pha-rung-amazon-loai-ong-che-tac-nuoc-hoa-tim-ban-tinh-va-noi-co-don-cua-khi-mat-do-whiskey-247327.html' },
    { src: '1thegioi.vn', date: '07/03/2026', title: 'Du khách Việt trekking rừng Amazon, khám phá bí mật cây dẻ Brazil', url: 'https://1thegioi.vn/du-khach-viet-trekking-rung-amazon-kham-pha-bi-mat-cay-de-brazil-247185.html' },
    { src: '1thegioi.vn', date: '16/01/2026', title: "Taxila: 'Thung lũng Silicon' về y học và khoa học của thế giới cổ đại", url: 'https://1thegioi.vn/taxila-thung-lung-silicon-ve-y-hoc-va-khoa-hoc-cua-the-gioi-co-dai-244758.html' },
  ],
  articles: { title: 'Bài viết từ những chuyến đi.' },
  support: {
    title: 'Hay Tour lo cho quý khách những gì.',
    // TẠM: câu chữ chờ anh Trường duyệt.
    items: [
      { t: 'Thiết kế hành trình', d: 'Đi trước, chọn kỹ từng cung đường, từng giờ dừng chân.', img: 'doan-tay-an-tren-cao' },
      { t: 'Visa và hồ sơ', d: 'Chụp hộ chiếu gửi Zalo, nhân viên soát và lo thủ tục.', img: 'tay-an-ung-thien-mon' },
      { t: 'Vé, phòng, bảo hiểm', d: 'Đặt sẵn, nói rõ cái gồm và không gồm. Không có chi phí bất ngờ.', img: 'doan-khai-phong-thiet-thap' },
      { t: 'Trưởng đoàn đi cùng', d: 'Từ sân bay đến ngày về, luôn có người của Hay Tour bên cạnh.', img: 'khach-tay-an-du-hay-tour' },
    ],
  },
  companions: { title: 'Những người đồng hành.' },
};
