// Visa Ý: chép NGUYÊN VĂN nội dung trang "Điều kiện và thủ tục xin visa Ý" trên web cũ (haytour.com.vn/thu-tuc-xin-visa-y), 17/12.
// Bỏ dòng tên và email riêng của nhân viên ở cuối trang cũ (thay bằng hotline chung). Câu tiêu đề lớn và câu dẫn là bản tạm.
// Chưa có ảnh nước Ý hợp lệ: dùng hình tạm.
export const visaY = {
  slug: 'y',
  country: 'Ý',
  sample: true,
  source: 'https://haytour.com.vn/thu-tuc-xin-visa-y',
  titleLines: ['Visa Ý (Schengen),', 'HAY TOUR soát hồ sơ cùng quý khách.'], // tạm
  sub: 'Duyệt Visa Ý (Schengen) là bước quan trọng đầu tiên cho chuyến hành trình khám phá quốc gia lãng mạn bậc nhất châu Âu. Để thủ tục diễn ra thuận lợi, HAY Tour xin gửi đến Quý khách hướng dẫn chi tiết về hồ sơ và điều kiện cần chuẩn bị.',
  img: 'tam/anh-doan-ngang',
  imgAlt: 'Hình tạm, chờ ảnh nước Ý',
  facts: [
    { k: 'Loại visa', v: 'Schengen (Ý)' },
    { k: 'Nộp hồ sơ', v: 'Trước ngày khởi hành ít nhất 45 ngày' },
    { k: 'Thời gian xét', v: '15 đến 30 ngày làm việc (hoặc lâu hơn)' },
    { k: 'Hộ chiếu', v: 'Còn hạn tối thiểu 6 tháng tính từ ngày rời khỏi Schengen' },
  ],
  notes: {
    t: 'Lưu ý quan trọng từ HAY Tour',
    items: [
      'Quý khách vui lòng hoàn tất và nộp hồ sơ trước ngày khởi hành ít nhất 45 ngày.',
      'Tất cả các bản photo phải trình bày trên khổ giấy A4, không cắt nhỏ hay xếp thành cuốn (kể cả hộ khẩu, CCCD, hộ chiếu).',
      'Giấy tờ tiếng Việt cần được dịch thuật sang tiếng Anh hoặc tiếng Ý và công chứng hợp lệ.',
    ],
  },
  docGroups: [
    { t: '1. Hồ sơ cá nhân (bản gốc & bản photo A4)', items: [
      'Hộ chiếu bản gốc: Còn thời hạn tối thiểu 6 tháng tính từ ngày rời khỏi Schengen, còn ít nhất 2 trang trống và có chữ ký trực tiếp của đương đơn. Nộp kèm hộ chiếu cũ (nếu có).',
      '01 Ảnh thẻ chuẩn quốc tế: Kích thước 3.5cm x 4.5cm, phông nền trắng, chụp mới trong vòng 6 tháng gần nhất, chụp thẳng mặt, không đeo kính, khoảng cách từ cằm đến đỉnh đầu khoảng 3.5cm.',
      'Căn cước công dân (CCCD): Bản sao A4.',
      'Xác nhận cư trú / Sổ hộ khẩu: Giấy xác nhận thông tin cư trú (CT07) hoặc Thông báo số định danh cá nhân (CT08) / Sổ hộ khẩu photo tất cả các trang có nội dung.',
      'Giấy tờ tình trạng hôn nhân: Giấy đăng ký kết hôn, Giấy xác nhận tình trạng hôn nhân, Quyết định ly hôn hoặc Giấy chứng tử (nếu có).',
      'Giấy khai sinh: Bản gốc hoặc bản sao công chứng (của đương đơn và con cái nếu đi cùng).',
    ] },
    { t: '2. Hồ sơ chứng minh công việc', subs: [
      { t: 'Đối với Người đi làm (Viên chức / Nhân viên)', items: [
        'Hợp đồng lao động hoặc Quyết định bổ nhiệm / Nâng lương.',
        'Đơn xin nghỉ phép đi du lịch/thăm thân có phê duyệt của công ty (hoặc Quyết định cử đi công tác nếu đi mục đích công vụ/thương mại) - Bản gốc.',
        'Bảng lương hoặc Sao kê tài khoản nhận lương 3–6 tháng gần nhất (có xác nhận ngân hàng).',
        'Thông tin BHXH (App VssID): Chụp/in màn hình quá trình đóng BHXH để đối chứng.',
      ] },
      { t: 'Đối với Chủ doanh nghiệp / Hộ kinh doanh', items: [
        'Giấy phép Đăng ký kinh doanh.',
        'Tờ khai thuế + Biên lai nộp thuế (GTGT/TNDN) trong 3–6 tháng hoặc 1 năm gần nhất.',
        'Sao kê tài khoản ngân hàng của Công ty/Doanh nghiệp 3–6 tháng gần nhất.',
      ] },
      { t: 'Đối với Người đã về hưu', items: [
        'Quyết định nghỉ hưu / Sổ hưu trí / Thẻ hưu trí.',
        'Sao kê tài khoản nhận lương hưu hoặc Sổ nhận lương hưu 3–6 tháng gần nhất.',
      ] },
      { t: 'Nguồn thu nhập khác (nếu có)', items: [
        'Hợp đồng cho thuê nhà, đất, ô tô kèm theo giấy tờ chứng minh chủ sở hữu.',
      ] },
    ] },
    { t: '3. Hồ sơ tài chính & tài sản', lead: 'Hồ sơ tài chính càng minh bạch và vững chắc, tỷ lệ đậu visa của Quý khách càng cao:', items: [
      'Sổ tiết kiệm / Xác nhận số dư ngân hàng: Số dư khuyến nghị từ 200 - 300 triệu VNĐ/người trở lên. Sổ nên gửi kỳ hạn từ 3 tháng và đã gửi trước thời điểm nộp hồ sơ ít nhất 3 tháng (mang bản chính để đối chứng/scan).',
      'Tài sản cố định: Giấy chứng nhận quyền sử dụng đất, nhà ở (Sổ đỏ / Sổ hồng).',
      'Tài sản di động & Đầu tư khác: Giấy đăng ký xe ô tô, hợp đồng góp vốn, cổ phiếu, trái phiếu...',
    ] },
    { t: '4. Hồ sơ đối với trẻ em dưới 18 tuổi', items: [
      'Giấy khai sinh (bản gốc hoặc bản sao công chứng).',
      'Thẻ học sinh/sinh viên hoặc Giấy xác nhận đang theo học tại trường (bản gốc).',
      'Đơn xin nghỉ học có xác nhận của Ban giám hiệu nhà trường (bản gốc).',
      'CCCD / Hộ chiếu của cả Bố và Mẹ.',
    ], subs: [
      { t: 'Trường hợp không đi đủ Bố và Mẹ', items: [
        'Nếu chỉ đi cùng Bố hoặc Mẹ: Cần có Giấy đồng ý/Ủy quyền cho phép đi du lịch từ người không đi cùng, có xác nhận của UBND Phường/Xã hoặc Phòng Công chứng.',
        'Nếu không đi cùng cả Bố và Mẹ: Cần Giấy ủy quyền của Bố Mẹ cho người đi kèm + Giấy tờ chứng minh quan hệ giám hộ/trông nom + CCCD của Bố Mẹ.',
      ] },
    ] },
    { t: '5. Hồ sơ bổ sung (nếu đi thăm thân nhân tại Ý)', items: [
      'Thư mời chính thức (Mẫu Lettra di invito): Theo form chuẩn của Lãnh sự quán Ý, nêu rõ thời gian, địa điểm, trách nhiệm tài chính và quan hệ với người được mời.',
      'Giấy tờ chứng minh nhân thân người mời: Bản scan Hộ chiếu / Thẻ công dân / Thẻ thường trú (Permesso di soggiorno) tại Ý.',
      'Giấy tờ tài chính người mời (nếu tài trợ): Sao kê tài khoản ngân hàng / Sao kê thuế thu nhập cá nhân 2 năm gần nhất.',
      'Giấy tờ chứng minh mối quan hệ: Giấy khai sinh, ảnh chụp chung, thư từ, tin nhắn...',
    ] },
  ],
  // Mục 6 trên web cũ ("Những lưu ý quan trọng khi xin visa Ý") đặt vào phần hỏi đáp, giữ nguyên câu chữ.
  faq: [
    { q: 'Sự trung thực', a: 'Mọi mức độ gian dối hoặc trình bày sai sự thật đều dẫn đến việc đơn xin thị thực bị từ chối ngay lập tức và ảnh hưởng đến lịch sử xin visa Schengen về sau.' },
    { q: 'Chữ ký', a: 'Tất cả chữ ký trên tờ khai và hộ chiếu phải là chữ ký trực tiếp của đương đơn.' },
    { q: 'Yêu cầu bổ sung & Phỏng vấn', a: 'Trong quá trình xét duyệt, Đại sứ quán/Lãnh sự quán Ý có quyền yêu cầu bổ sung thêm tài liệu hoặc đề nghị một buổi phỏng vấn trực tiếp.' },
    { q: 'Thời gian xét duyệt', a: 'Mất từ 15 đến 30 ngày làm việc (hoặc lâu hơn tùy thuộc vào từng hồ sơ và thời điểm cao điểm du lịch).' },
  ],
  faqTitle: 'Những lưu ý quan trọng khi xin visa Ý',
  closing: 'Mọi thắc mắc về thủ tục xin Visa Ý, Quý khách vui lòng liên hệ trực tiếp với HAY Tour để được tư vấn và hỗ trợ chi tiết nhất!',
};
