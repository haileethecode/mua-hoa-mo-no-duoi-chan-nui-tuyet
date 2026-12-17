// "Bóc tách di sản": mỗi tập mở một công trình ra từng lớp.
// Ý tưởng và số liệu gốc: brief của chị (ChatGPT soạn), file HAYTOUR_Boc_tach_di_san_brief_Claude_Code.md.
// Mọi số liệu đều phải kiểm chứng. Chỗ nào Claude thấy lệch so với nguồn quen thuộc thì GHI vào `check`,
// KHÔNG tự sửa số trên trang. Chị duyệt xong mới đổi.
//
// Cấu trúc một tập (sau này chuyển sang Sanity được nguyên dạng):
//   slug, place, title, lead, tour { name, code, href }, overview [ [nhãn, giá trị] ], layers [ ... ], check [ ... ]
//   layer: id, n, name, en, big { value, unit, compare }, size, build, use, history, check?

export const episodes = [
  {
    slug: 'kim-tu-thap',
    no: 1,
    place: 'Giza, Ai Cập',
    title: 'Kim tự tháp Khufu',
    kicker: 'Bóc tách di sản · Tập 1',
    lead: 'Từ xa, nó chỉ là một hình tam giác trên nền trời. Bóc từng lớp ra mới thấy người Ai Cập cổ đã giấu bên trong những gì.',
    seoTitle: 'Bóc tách Kim tự tháp Khufu: 5 lớp bên trong kỳ quan Giza',
    seoDesc: 'Lớp đá bọc, lõi đá, Đại hành lang, Phòng Vua và năm khoang giảm tải. Bóc từng lớp Kim tự tháp Khufu cùng Hay Tour, trước khi đứng trước nó trong tour Ai Cập.',
    tour: { name: 'Ai Cập: Từ kim tự tháp đến sông Nile', code: 'ai-cap-song-nile', dest: 'Ai Cập', when: 'Lịch dự kiến 11/04/2027, 12 ngày 11 đêm' },
    overview: [
      ['Chủ nhân', 'Pharaoh Khufu, Vương triều thứ 4'],
      ['Thời điểm hoàn thành', 'khoảng 2560 TCN'],
      ['Thời gian xây', 'khoảng 20 năm'],
      ['Chiều cao ban đầu', '146,6 m'],
      ['Chiều cao hiện nay', 'khoảng 138,5 m'],
      ['Cạnh đáy', 'khoảng 230 m'],
      ['Số khối đá', 'khoảng 2,3 triệu'],
      ['Kỷ lục', 'công trình cao nhất do con người dựng trong khoảng 3.800 năm'],
    ],
    layers: [
      {
        id: 'vo', sub: 'Đá vôi Tura, đã gần mất hết', pin: '146,6 m lúc mới xây', hud: 'Đỉnh lúc mới xây: 146,6 m', n: 1, name: 'Lớp đá bọc ngoài', en: 'Casing stones',
        big: { value: '146,6', unit: 'm', compare: 'cao ngang một tòa nhà khoảng 45 tầng' },
        size: 'Phủ kín bốn mặt, từ đáy lên đỉnh. Khi còn nguyên, tháp cao 146,6 m.',
        build: 'Đá vôi trắng mịn khai thác ở Tura, bên kia sông Nile, mài phẳng để bốn mặt tháp láng như gương.',
        use: 'Che lõi đá thô bên trong, hắt nắng sa mạc thành một khối sáng nhìn thấy từ rất xa.',
        history: 'Gần như toàn bộ lớp bọc đã bị gỡ đi qua nhiều thế kỷ, nhiều khối được đem về xây Cairo. Vì vậy tháp hôm nay thấp hơn và lộ ra từng bậc đá.',
      },
      {
        id: 'loi', sub: 'Đá vôi Giza, khoảng 2,3 triệu khối', pin: 'Một người cao 1,7 m', hud: 'Người đứng cạnh cao 1,7 m', n: 2, name: 'Lõi khối đá', en: 'Core masonry',
        big: { value: '2,3', unit: 'triệu khối', compare: 'xếp liền nhau đủ dài để đi bộ nhiều ngày không hết' },
        size: 'Cạnh đáy khoảng 230 m, mỗi cạnh lệch nhau chỉ vài centimet.',
        build: 'Đá vôi khai thác ngay trên cao nguyên Giza, xếp thành từng lớp nằm ngang, khối dưới lớn, càng lên càng nhỏ.',
        use: 'Là thân của tháp, gánh toàn bộ khối lượng và giữ cho các phòng bên trong không bị đè sập.',
        history: 'Khoảng 20 năm thi công dưới thời Khufu. Cách người xưa đưa đá lên cao đến nay vẫn còn nhiều giả thuyết.',
      },
      {
        id: 'hanh-lang', sub: 'Dài khoảng 47 m, cao 8,6 m', pin: '47 m', hud: 'Dốc lên từ khoảng 22 m tới 43 m', n: 3, name: 'Đại hành lang', en: 'Grand Gallery',
        big: { value: '47', unit: 'm', compare: 'dài gần bằng nửa sân bóng đá, dốc lên trong lòng tháp' },
        size: 'Dài khoảng 47 m, cao khoảng 8,6 m.',
        build: 'Trần vòm bậc: hai bên tường xếp đá nhô dần vào trong, mỗi lớp lấn ra một chút cho tới khi khép lại.',
        use: 'Lối dốc dẫn lên Phòng Vua. Kiểu trần vòm bậc giúp một không gian cao và hẹp như vậy đứng vững dưới sức nặng của cả ngọn tháp.',
        history: 'Được xem là một trong những không gian kiến trúc ấn tượng nhất còn lại từ Ai Cập cổ đại.',
      },
      {
        id: 'phong-vua', sub: 'Granite đỏ chở từ Aswan', pin: '10,5 × 5,2 m', hud: 'Sàn cao khoảng 43 m so với mặt đất', n: 4, name: 'Phòng Vua', en: "King's Chamber",
        big: { value: '1.000', unit: 'km', compare: 'quãng đường khối granite được chở về từ Aswan' },
        size: 'Khoảng 10,5 m × 5,2 m, cao khoảng 5,8 m.',
        build: 'Toàn bộ bằng đá granite đỏ chở từ Aswan về.',
        use: 'Căn phòng chính của tháp, nơi đặt quan tài đá granite.',
        history: 'Khi được các nhà thám hiểm bước vào, quan tài đã trống, không thấy xác ướp hay đồ tùy táng.',
      },
      {
        id: 'giam-tai', sub: 'Ngay trên trần Phòng Vua', pin: '5 khoang', hud: 'Xếp chồng cao khoảng 17 m trên trần', n: 5, name: 'Năm khoang giảm tải', en: 'Relieving chambers',
        big: { value: '5', unit: 'khoang', compare: 'xếp chồng ngay trên trần Phòng Vua' },
        size: 'Năm khoang thấp, xếp chồng lên nhau, ngăn bằng những dầm granite lớn.',
        build: 'Sàn và trần mỗi khoang là dầm granite, trên cùng là cặp đá vôi dựng nghiêng thành mái nhọn.',
        use: 'Chia nhỏ và đẩy bớt sức nặng phía trên sang hai bên, để trần Phòng Vua không bị đè vỡ.',
        history: 'Được phát hiện vào thế kỷ 19. Trên vách còn những dấu sơn của đội thợ có tên Khufu, là bằng chứng gắn kim tự tháp với vị pharaoh này.',
      },
    ],
    // Ghi chú cho chị duyệt. Chỉ hiện ở bản demo.
    check: [
      'Phòng Vua, "đá granite từ Aswan cách khoảng 1.000 km": các nguồn quen thuộc thường ghi Aswan cách Giza khoảng 800 đến 900 km theo đường sông. Em giữ nguyên số của brief, chị duyệt có đổi không.',
      'Năm khoang giảm tải, "phát hiện thế kỷ 19": khoang thấp nhất (khoang Davison) được biết đến từ năm 1763, tức thế kỷ 18; bốn khoang trên được mở năm 1837. Em giữ nguyên câu của brief, chị duyệt có sửa thành "thế kỷ 18 và 19" không.',
      '"Cao ngang tòa nhà khoảng 45 tầng": em tính 146,6 m chia khoảng 3,2 m mỗi tầng, ra 45 đến 46 tầng. Câu so sánh do em thêm, brief chỉ gợi ý.',
      '"Dài gần bằng nửa sân bóng đá" (Đại hành lang 47 m; sân thường dài 100 đến 110 m) và "đi bộ nhiều ngày không hết" (2,3 triệu khối): hai câu so sánh do em thêm, cần chị duyệt hoặc bỏ.',
      '"Mỗi cạnh đáy lệch nhau chỉ vài centimet", "đem về xây Cairo", "quan tài đã trống": em viết theo hiểu biết chung, chưa đối chiếu nguồn cụ thể. Nhờ ChatGPT hoặc chị kiểm thêm.',
      'Mô hình 3D em tự dựng theo số đo công bố (cao, cạnh đáy, vị trí và kích thước các phòng). Các đường hầm được đơn giản hoá, vị trí gần đúng. Rặng cọ và người đứng cạnh chỉ để thấy cảnh và tỉ lệ. Không dùng ảnh hay mô hình trên mạng.',
      'Toàn cảnh có thêm kim tự tháp Khafre và Menkaure đặt đúng hướng theo bản đồ; Khafre còn một mảng đá bọc gần đỉnh, em vẽ ước lượng khoảng 30 m trên cùng. Các dòng nhỏ góc trên hình ("dốc lên từ khoảng 22 m tới 43 m", "khoang giảm tải cao khoảng 17 m") em lấy từ số đo dựng mô hình, cần kiểm.',
      'Chiều cao từng hàng đá trong mô hình là ước lượng (hàng dưới cao khoảng 1,5 m, lên trên mỏng dần), không đếm đúng từng hàng thật.',
      'Tour Ai Cập chưa có trang chương trình riêng, nên nút cuối đang mở form tư vấn chọn sẵn "Ai Cập".',
    ],
  },
];

// Các tập sau (brief đề xuất). Chỉ làm khi Hay Tour có tour đi tới đó.
// Tour đã thấy trong sheet "Hay Tour: Lịch tour trên web" (chỉ đọc) ghi ở cột `tour`.
export const nextEpisodes = [
  { title: 'Đền Meenakshi hoặc Brihadeeswarar', place: 'Nam Ấn Độ', tour: 'Đông Nam Ấn Độ' },
  { title: 'Đền Ananda hoặc Shwesandaw', place: 'Bagan, Myanmar', tour: 'Myanmar Bagan' },
  { title: 'Ziggurat Ur', place: 'Iraq', tour: 'Iraq' },
  { title: 'Tu viện Somapura', place: 'Bangladesh', tour: 'Bangladesh, Kolkata' },
  { title: 'Pháo đài đá Sigiriya', place: 'Sri Lanka', tour: 'Sri Lanka' },
  { title: 'Machu Picchu', place: 'Peru', tour: 'Chile · Peru · Bolivia' },
];
