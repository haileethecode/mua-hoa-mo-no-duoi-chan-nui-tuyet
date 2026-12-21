// Khối "Cùng HAY TOUR đến với…" ở trang chủ (18/12): tab châu lục, danh sách nước có cờ và số tour, bản đồ ghim đánh số.
// Số tour đếm từ lịch "Sắp khởi hành" (sheet Lịch tour, chỉ đọc), nên bấm vào nước nào thì danh sách lọc ra đúng số đó.
// Toạ độ chỉ để đặt ghim, gần đúng. Cờ: gói flag-icons (MIT).

export const continents = [
  { id: 'a', name: 'Châu Á' },
  { id: 'e', name: 'Châu Âu' },
  { id: 'm', name: 'Trung Đông & Châu Phi' },
  { id: 's', name: 'Châu Mỹ & Nam Cực' },
  { id: 'o', name: 'Châu Đại Dương' },
];

// tên nước: [mã cờ, vĩ độ, kinh độ, châu]
export const countries = {
  'Trung Quốc': ['cn', 35, 104, 'a'], 'Nhật Bản': ['jp', 36, 138, 'a'], 'Malaysia': ['my', 4, 102, 'a'], 'Brunei': ['bn', 4.5, 114.7, 'a'],
  'Myanmar': ['mm', 21, 96, 'a'], 'Lào': ['la', 19, 102, 'a'], 'Indonesia': ['id', -7.5, 110.5, 'a'], 'Ấn Độ': ['in', 22, 79, 'a'],
  'Bangladesh': ['bd', 24, 90, 'a'], 'Sri Lanka': ['lk', 7.8, 80.7, 'a'], 'Maldives': ['mv', 3.2, 73.2, 'a'], 'Pakistan': ['pk', 34, 72, 'a'],
  'Afghanistan': ['af', 34, 66, 'a'], 'Trung Á': [null, 41, 64, 'a'], 'Mông Cổ': ['mn', 47, 104, 'a'], 'Bhutan': ['bt', 27.5, 90.4, 'a'],
  'Pháp': ['fr', 43.7, 4, 'e'], 'Monaco': ['mc', 43.7, 7.4, 'e'], 'Andorra': ['ad', 42.5, 1.5, 'e'], 'Tây Ban Nha': ['es', 40, -3.7, 'e'],
  'Nga': ['ru', 55.7, 37.6, 'e'], 'Bulgaria': ['bg', 42.7, 25.3, 'e'], 'Thuỵ Sĩ': ['ch', 46.8, 8.2, 'e'], 'Iceland': ['is', 64.9, -18.6, 'e'],
  'Iraq': ['iq', 33, 44, 'm'], 'Ai Cập': ['eg', 26.8, 30.8, 'm'], 'Madagascar': ['mg', -19, 46.9, 'm'], 'Mauritius': ['mu', -20.3, 57.6, 'm'],
  'Syria': ['sy', 34.8, 38.5, 'm'], 'UAE': ['ae', 24.5, 54.5, 'm'], 'Tây Phi': [null, 12, -8, 'm'],
  'Chile': ['cl', -30, -71, 's'], 'Peru': ['pe', -10, -75, 's'], 'Bolivia': ['bo', -17, -65, 's'], 'Nam Cực': ['aq', -64.6, -62.6, 's'],
  'Guatemala': ['gt', 15.5, -90.3, 's'], 'El Salvador': ['sv', 13.8, -88.9, 's'], 'Belize': ['bz', 17.2, -88.5, 's'],
  'New Zealand': ['nz', -38.5, 175.5, 'o'],
};

// Tour trong lịch → các nước đi qua. Khoá là mã tour, hoặc tên tour khi dòng lịch chưa có mã.
export const tourCountries = {
  'myanmar-bagan-noel': ['Myanmar'], 'Myanmar dịp Tết: Yangon – Bagan – Chùa Đá Vàng': ['Myanmar'],
  'brunei-4n3d': ['Brunei'], 'brunei-tet': ['Brunei'],
  'thuong-hai-o-tran-hang-chau': ['Trung Quốc'], 'cap-nhi-tan-thang-1': ['Trung Quốc'], 'cap-nhi-tan-tet': ['Trung Quốc'], 'thanh-do-cuu-trai-cau-8n7d': ['Trung Quốc'],
  'Giang Tây – Phúc Kiến mùa hoa cải vàng': ['Trung Quốc'], 'Tây An – Lạc Dương mùa hoa anh đào': ['Trung Quốc'],
  'bangladesh-kolkata': ['Bangladesh', 'Ấn Độ'], 'tour-dong-nam-an-do': ['Ấn Độ'],
  'lao-tet-vieng-chan-luang-prabang': ['Lào'],
  'nam-phap-monaco-andorra-catalonia': ['Pháp', 'Monaco', 'Andorra', 'Tây Ban Nha'],
  'sri-lanka-7n6d': ['Sri Lanka'], 'Srilanka – Maldives': ['Sri Lanka', 'Maldives'],
  'madagascar-mauritius': ['Madagascar', 'Mauritius'],
  'hokkaido-tet': ['Nhật Bản'], 'indonesia-java-borobudur': ['Indonesia'], 'new-zealand-dao-bac-tet': ['New Zealand'],
  'kota-kinabalu-sabah': ['Malaysia'], 'sabah-6n5d': ['Malaysia'],
  'afghanistan-di-san': ['Afghanistan'], 'nam-cuc': ['Nam Cực'], 'trung-a-5-stan': ['Trung Á'],
  'Pakistan (mùa xuân)': ['Pakistan'], 'iraq-luong-ha': ['Iraq'], 'ai-cap-song-nile': ['Ai Cập'],
  'nam-my-18n17d': ['Chile', 'Peru', 'Bolivia'],
};

// ---------- Ô TÌM KIẾM (21/12): tên gọi khác và toạ độ gần đúng để gợi ý tour gần nhất ----------
// Chỉ dùng để hiểu chữ khách gõ (có dấu, không dấu, tên tiếng Anh, tên thành phố) và tính "nước láng giềng".
// Nước có tour: thêm tên gọi khác. Nước chưa có tour: thêm toạ độ để gợi ý tour ở nước gần nhất.
export const placeAliases = {
  'Trung Quốc': ['tq', 'china', 'tay an', 'lac duong', 'thuong hai', 'o tran', 'hang chau', 'cap nhi tan', 'harbin', 'lang tuyet huong', 'giang tay', 'phuc kien', 'thanh do', 'cuu trai cau', 'nga mi', 'bac kinh', 'van nam', 'le giang', 'phuong hoang co tran', 'truong gia gioi'],
  'Nhật Bản': ['nhat', 'japan', 'hokkaido', 'tokyo', 'osaka', 'kyoto', 'sapporo', 'phu si'],
  'Malaysia': ['ma lai', 'sabah', 'kota kinabalu', 'kuala lumpur', 'borneo'],
  'Brunei': ['bru nei', 'bandar seri begawan'],
  'Myanmar': ['mien dien', 'burma', 'bagan', 'yangon', 'chua da vang'],
  'Lào': ['lao', 'laos', 'vieng chan', 'luang prabang'],
  'Indonesia': ['indo', 'bali', 'java', 'borobudur', 'jakarta'],
  'Ấn Độ': ['an do', 'india', 'kolkata', 'delhi', 'taj mahal'],
  'Bangladesh': ['dhaka'],
  'Sri Lanka': ['srilanka', 'tich lan'],
  'Maldives': ['man di vo'],
  'Pakistan': ['hunza', 'karakoram', 'hoa mo'],
  'Afghanistan': ['afgan', 'kabul'],
  'Trung Á': ['5 stan', 'uzbekistan', 'kazakhstan', 'kyrgyzstan', 'tajikistan', 'turkmenistan', 'con duong to lua', 'samarkand'],
  'Pháp': ['phap', 'france', 'paris', 'nice', 'nam phap'],
  'Monaco': [], 'Andorra': [],
  'Tây Ban Nha': ['spain', 'catalonia', 'barcelona'],
  'Iraq': ['luong ha', 'baghdad', 'babylon'],
  'Ai Cập': ['egypt', 'kim tu thap', 'nile', 'cairo'],
  'Madagascar': ['baobab'], 'Mauritius': ['mo ri xo'],
  'Chile': ['patagonia'], 'Peru': ['machu picchu'], 'Bolivia': ['uyuni'],
  'Nam Cực': ['antarctica', 'antarctic', 'livingston', 'chau nam cuc'],
  'New Zealand': ['tan tay lan', 'nz', 'auckland', 'hobbiton'],
};
// Nước/điểm CHƯA có tour trong lịch: [vĩ độ, kinh độ, châu, tên gọi khác…]
export const otherPlaces = {
  'Hàn Quốc': [37, 127.5, 'a', 'han', 'korea', 'seoul', 'jeju'], 'Đài Loan': [23.7, 121, 'a', 'taiwan', 'dai bac'],
  'Hồng Kông': [22.3, 114.2, 'a', 'hong kong', 'hk', 'macau', 'ma cao'], 'Thái Lan': [15, 101, 'a', 'thai', 'bangkok', 'chiang mai', 'phuket'],
  'Singapore': [1.35, 103.8, 'a', 'sing'], 'Campuchia': [12.5, 105, 'a', 'cambodia', 'angkor', 'siem reap'], 'Philippines': [12.9, 122, 'a', 'phi', 'manila'],
  'Nepal': [28.4, 84.1, 'a', 'everest', 'kathmandu', 'himalaya'], 'Tây Tạng': [30, 91, 'a', 'tibet', 'lhasa'],
  'Bhutan': [27.5, 90.4, 'a', 'bu tan'], 'Mông Cổ': [47, 104, 'a', 'mongolia', 'mong co'], 'Triều Tiên': [40, 127, 'a', 'bac trieu tien', 'pyongyang'],
  'Thổ Nhĩ Kỳ': [39, 35, 'm', 'tho nhi ky', 'turkey', 'istanbul', 'cappadocia'], 'Dubai': [25.2, 55.3, 'm', 'uae', 'abu dhabi'],
  'Jordan': [31, 36, 'm', 'petra'], 'Iran': [32, 53, 'm', 'ba tu', 'persia'], 'Israel': [31.5, 35, 'm', 'jerusalem'], 'Syria': [34.8, 38.5, 'm', 'damascus'],
  'Ả Rập Xê Út': [24, 45, 'm', 'saudi', 'a rap'], 'Qatar': [25.3, 51.2, 'm', 'doha'], 'Oman': [21, 57, 'm', 'muscat'],
  'Maroc': [31.8, -7, 'm', 'morocco', 'marrakech', 'sahara'], 'Tunisia': [34, 9, 'm'], 'Kenya': [0, 38, 'm', 'maasai mara', 'safari'],
  'Tanzania': [-6.4, 35, 'm', 'kilimanjaro', 'zanzibar'], 'Nam Phi': [-30.6, 22.9, 'm', 'south africa', 'cape town'], 'Ethiopia': [9, 40, 'm'],
  'Anh': [52.5, -1.5, 'e', 'uk', 'england', 'london', 'scotland'], 'Ý': [42.8, 12.5, 'e', 'y', 'italy', 'rome', 'venice', 'milan'],
  'Đức': [51, 10, 'e', 'duc', 'germany', 'berlin'], 'Thuỵ Sĩ': [46.8, 8.2, 'e', 'thuy si', 'switzerland', 'brienz', 'interlaken', 'alps'],
  'Hà Lan': [52.2, 5.3, 'e', 'netherlands', 'amsterdam'], 'Bỉ': [50.6, 4.6, 'e', 'bi', 'belgium'], 'Áo': [47.5, 14.5, 'e', 'ao', 'austria', 'vienna'],
  'Séc': [49.8, 15.5, 'e', 'sec', 'czech', 'praha', 'prague'], 'Hungary': [47.2, 19.5, 'e', 'budapest'], 'Hy Lạp': [39, 22, 'e', 'hy lap', 'greece', 'santorini'],
  'Bồ Đào Nha': [39.5, -8, 'e', 'bo dao nha', 'portugal', 'lisbon'], 'Croatia': [45.1, 15.2, 'e'], 'Na Uy': [60.5, 8.5, 'e', 'na uy', 'norway', 'bac au', 'cuc quang'],
  'Thuỵ Điển': [62, 15, 'e', 'thuy dien', 'sweden'], 'Phần Lan': [64, 26, 'e', 'phan lan', 'finland', 'lapland'], 'Đan Mạch': [56, 9.5, 'e', 'dan mach', 'denmark'],
  'Iceland': [64.9, -18.6, 'e', 'bang dao'], 'Nga': [55.7, 37.6, 'e', 'russia', 'moscow', 'vladivostok'], 'Bulgaria': [42.7, 25.3, 'e'],
  'Georgia': [42.3, 43.4, 'e', 'gruzia'], 'Armenia': [40.1, 45, 'e'], 'Azerbaijan': [40.1, 47.6, 'e'],
  'Mỹ': [39, -98, 's', 'my', 'usa', 'hoa ky', 'new york'], 'Canada': [56, -106, 's'], 'Mexico': [23.6, -102.5, 's'], 'Cuba': [21.5, -79.5, 's'],
  'Argentina': [-38.4, -63.6, 's', 'ac hen ti na'], 'Brazil': [-14.2, -51.9, 's'], 'Colombia': [4.6, -74.3, 's'], 'Ecuador': [-1.8, -78.2, 's', 'galapagos'],
  'Guatemala': [15.5, -90.3, 's'], 'Bắc Cực': [78, 16, 'e', 'bac cuc', 'arctic', 'svalbard'], 'Greenland': [72, -40, 's'],
  'Úc': [-25.3, 133.8, 'o', 'uc', 'australia', 'sydney', 'melbourne'], 'Fiji': [-17.7, 178, 'o'],
};
// Khách gõ tên châu lục: lọc theo châu
export const continentWords = { 'chau a': 'a', 'dong nam a': 'a', 'dong bac a': 'a', 'nam a': 'a', 'chau au': 'e', 'tay au': 'e', 'dong au': 'e', 'bac au': 'e', 'trung dong': 'm', 'chau phi': 'm', 'chau my': 's', 'nam my': 's', 'my latinh': 's', 'chau dai duong': 'o' };
