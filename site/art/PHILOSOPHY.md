# Đường đồng mức — triết lý hình tạm (algorithmic-art)

**Tên:** Đường đồng mức (Contour of the Way).

Một chuyến đi tử tế bắt đầu từ việc đọc địa hình trước khi khách đặt chân tới. Hình tạm của HAY TOUR không giả làm ảnh
thật: nó là bản đồ địa hình được *tính ra* từ tên điểm đến. Tên điểm đến là hạt giống (seed); cùng một tên luôn sinh
cùng một vùng đất, nên mỗi chuyến có một "vân tay" riêng, nhận ra được, và không bao giờ lẫn với ảnh đoàn thật.

Thuật toán: trường nhiễu fBm nhiều quãng tám dựng nên độ cao; thuật toán marching squares rút ra các đường đồng mức
cách đều, nét mảnh, mực nâu ấm trên nền giấy ngà. Rồi một đường duy nhất màu đỏ anh đào — màu quả táo trên chiếc dù
HAY TOUR — đi xuyên qua các đồng mức theo hướng dốc thoai thoải nhất: con đường người dẫn đường đã chọn sẵn để khách
đi nhẹ chân. Đường đỏ là chữ ký; mọi thứ khác lùi lại.

Tay nghề nằm ở sự tiết chế: số đồng mức, độ dày nét, khoảng thở giữa các đường đều được chỉnh từng chút một, như một
người làm bản đồ lâu năm cẩn thận từng nét. Không gradient sặc sỡ, không hiệu ứng: chỉ đường nét, nhịp, và một lối đi.

Đây là **chất liệu tạm**. Mỗi hình mang dòng chữ "Chỗ đặt video/ảnh thật" và sẽ được thay bằng file của chị.
Cách sinh lại: `node art/contours.mjs`.
