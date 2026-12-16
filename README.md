# Lối Khám

https://btphuong3011.github.io/loi-kham/

Nguyên mẫu web đưa người bệnh ngoại trú tới đúng phòng theo từng bước khám. Người bệnh quét mã QR dán tại ngã rẽ, điện thoại chỉ chặng đường tiếp theo từ đúng chỗ đang đứng. Không cài ứng dụng, không GPS, không lắp thiết bị phát sóng.

## Xem nhanh

- Trên máy tính, bấm **Xem một buổi khám** ở trang đầu. Phím mũi tên phải và trái để đi từng bước.
- Trên điện thoại, mở đường dẫn ở trên. Muốn nối với màn hình máy tính, bấm **Mở trên điện thoại** rồi quét mã.

## Có gì trong nguyên mẫu

| Phần | Nội dung |
| --- | --- |
| Người bệnh | Bốn mục: Chỉ đường, Bản đồ, Lịch khám, Trợ giúp. Mỗi màn hình một việc và một nút chính. Có chữ to, đọc to, tránh bậc thềm, tìm phòng bằng chữ hoặc giọng nói |
| Phiếu chỉ định | Chụp phiếu, ứng dụng nhận ra dịch vụ và thêm vào lịch khám sau khi người bệnh xác nhận. Ảnh được xử lý ngay trong trình duyệt. Thử ngày 16/12/2026 trên 100 ảnh phiếu in máy do nhóm tạo (rõ, nghiêng, xéo, thiếu sáng, mờ): 96 ảnh đọc đúng hoàn toàn, 4 ảnh sai đều là ảnh mờ. Thêm 40 ảnh có dịch vụ ngoài danh sách: không ảnh nào bị nhận nhầm. Chưa thử với phiếu thật và chưa đọc được chữ viết tay |
| Bệnh viện | Dời phòng, đóng lối đi, điểm hay lạc, hỗ trợ người bệnh, in mã QR. Đổi phòng không phải in lại mã |
| Bản đồ thật | Khuôn viên Bệnh viện Thống Nhất và Bệnh viện Chợ Rẫy dựng từ OpenStreetMap, đối chiếu ảnh vệ tinh |
| Tiêu chuẩn | Đối chiếu với tiêu chuẩn 1.1.1 của TCCS 01:2026/BYT, ước tính thời gian chỉ đường mỗi ngày |

## Tuyến thí điểm đề xuất

Một tuyến từ quầy tiếp nhận tới phòng khám đầu tiên, trong một buổi. Nhóm so sánh cách chỉ dẫn hiện có với cách có thêm Lối Khám trên cùng tuyến và cùng khung giờ. Chỉ số chính là thời gian từ lúc rời quầy tới đúng cửa phòng. Chỉ số phụ là số lượt hỏi đường và tỷ lệ tới đúng phòng ngay lần đầu.

## Dữ liệu và quyền riêng tư

- Bệnh viện mẫu, phiếu khám và nhật ký là dữ liệu giả lập. Nguyên mẫu không nối với hệ thống thông tin bệnh viện.
- Hai khuôn viên thật lấy từ dữ liệu © OpenStreetMap contributors (ODbL) ngày 16/12/2026, đối chiếu ảnh vệ tinh Esri World Imagery chụp ngày 15/3/2026. Bệnh viện Thống Nhất có hai khu đang xây dựng, các khối nhà và lối đi không còn trên ảnh đã được bỏ. Bệnh viện Chợ Rẫy còn thiếu ít nhất hai khối nhà ở góc đông bắc. Các bệnh viện chưa tham gia và chưa xác nhận sơ đồ. Không dùng để đi thật.
- Khi nối điện thoại với màn hình trình chiếu, điện thoại chỉ gửi mã vị trí và một số ngẫu nhiên qua [ntfy.sh](https://ntfy.sh).
- Không dùng khi cấp cứu. Hãy đến Khoa Cấp cứu hoặc gọi **115**.

## Mã nguồn

| Tệp | Nội dung |
| --- | --- |
| `data.js` | Bệnh viện mẫu, thuật toán tìm đường, tách dịch vụ từ phiếu chỉ định |
| `app.js`, `style.css` | Giao diện |
| `campus.js` | Dữ liệu hai khuôn viên thật |
| `tools/dung-ban-do.py` | Dựng khuôn viên một bệnh viện bất kỳ từ dữ liệu OpenStreetMap |
| `doc-phieu.js` | Làm sạch ảnh phiếu trước khi đọc chữ |
| `tools/doi-chieu-ve-tinh.py` | Sửa khuôn viên Bệnh viện Thống Nhất theo ảnh vệ tinh |
| `test/routing.test.js` | Kiểm thử 306 lộ trình, gồm lộ trình tránh bậc thềm và khi thang máy tạm đóng |

Chạy kiểm thử: `node test/routing.test.js`. Chạy trên máy: `python -m http.server` rồi mở `http://localhost:8000`.

Thư viện: [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator) (MIT), [Tesseract.js](https://github.com/naptha/tesseract.js) (Apache 2.0).

## Các mốc

- [`ban-nop-ho-so`](https://github.com/btphuong3011/loi-kham/tree/ban-nop-ho-so): bản nộp kèm hồ sơ.
- [`ban-top-30`](https://github.com/btphuong3011/loi-kham/tree/ban-top-30): bản dùng ở vòng phỏng vấn.
