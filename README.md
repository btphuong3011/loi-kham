# Lối Khám

https://btphuong3011.github.io/loi-kham/

Nguyên mẫu web đưa người bệnh ngoại trú tới đúng phòng theo từng bước khám. Người bệnh quét mã QR dán tại ngã rẽ, điện thoại chỉ chặng đường tiếp theo từ đúng chỗ đang đứng. Không cài ứng dụng, không GPS, không lắp thiết bị phát sóng.

## Xem nhanh

- Trên máy tính, bấm **Chạy tự động** để xem trọn một buổi khám. Phím mũi tên phải và trái để đi từng bước.
- Trên điện thoại, mở đường dẫn ở trên hoặc bấm **Mở trên điện thoại** rồi quét mã. Màn hình máy tính hiện vị trí của điện thoại đang thử.

## Có gì trong nguyên mẫu

| Phần | Nội dung |
| --- | --- |
| Mô phỏng buổi khám | Quét phiếu, chỉ từng chặng, chỉ lại khi đi nhầm, tránh bậc thềm, chữ to, đọc to, tìm nơi cần đến bằng chữ hoặc giọng nói |
| Đọc phiếu chỉ định | Chụp phiếu, ứng dụng nhận ra dịch vụ và thêm vào hành trình sau khi người bệnh xác nhận. Ảnh được xử lý ngay trong trình duyệt |
| Bệnh viện cập nhật | Dời phòng hoặc tạm đóng lối đi, mọi lộ trình tự tính lại, không phải in lại mã QR |
| Bản đồ thật | Khuôn viên Bệnh viện Thống Nhất và Bệnh viện Chợ Rẫy dựng từ OpenStreetMap |
| Tiêu chuẩn và lợi ích | Đối chiếu với tiêu chuẩn 1.1.1 của TCCS 01:2026/BYT, ước tính thời gian chỉ đường mỗi ngày |
| Phiếu hành trình giấy | Dành cho người không dùng điện thoại |

## Tuyến thí điểm đề xuất

Một tuyến từ quầy tiếp nhận tới phòng khám đầu tiên, trong một buổi. Nhóm so sánh cách chỉ dẫn hiện có với cách có thêm Lối Khám trên cùng tuyến và cùng khung giờ. Chỉ số chính là thời gian từ lúc rời quầy tới đúng cửa phòng. Chỉ số phụ là số lượt hỏi đường và tỷ lệ tới đúng phòng ngay lần đầu.

## Dữ liệu và quyền riêng tư

- Bệnh viện mẫu, phiếu khám và nhật ký là dữ liệu giả lập. Nguyên mẫu không nối với hệ thống thông tin bệnh viện.
- Hai khuôn viên thật lấy từ dữ liệu © OpenStreetMap contributors (ODbL) ngày 16/12/2026. Các bệnh viện chưa tham gia và chưa xác nhận sơ đồ. Không dùng để đi thật.
- Khi nối điện thoại với màn hình trình chiếu, điện thoại chỉ gửi mã vị trí và một số ngẫu nhiên qua [ntfy.sh](https://ntfy.sh).
- Không dùng khi cấp cứu. Hãy đến Khoa Cấp cứu hoặc gọi **115**.

## Mã nguồn

| Tệp | Nội dung |
| --- | --- |
| `data.js` | Bệnh viện mẫu, thuật toán tìm đường, tách dịch vụ từ phiếu chỉ định |
| `app.js`, `style.css` | Giao diện |
| `campus.js` | Dữ liệu hai khuôn viên thật |
| `tools/dung-ban-do.py` | Dựng khuôn viên một bệnh viện bất kỳ từ dữ liệu OpenStreetMap |
| `test/routing.test.js` | Kiểm thử 306 lộ trình, gồm lộ trình tránh bậc thềm và khi thang máy tạm đóng |

Chạy kiểm thử: `node test/routing.test.js`. Chạy trên máy: `python -m http.server` rồi mở `http://localhost:8000`.

Thư viện: [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator) (MIT), [Tesseract.js](https://github.com/naptha/tesseract.js) (Apache 2.0).

## Các mốc

- [`ban-nop-ho-so`](https://github.com/btphuong3011/loi-kham/tree/ban-nop-ho-so): bản nộp kèm hồ sơ.
- [`ban-top-30`](https://github.com/btphuong3011/loi-kham/tree/ban-top-30): bản dùng ở vòng phỏng vấn.
