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
