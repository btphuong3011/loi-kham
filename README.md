# Lối Khám · Bản trình diễn chung kết 17.12.2026

[Mở Lối Khám](https://btphuong3011.github.io/loi-kham/). Nguyên mẫu dùng bệnh viện và phiếu giả lập để minh họa việc tìm đường khi đi khám ngoại trú.

- **Xem một buổi khám** để theo dõi hành trình từ quầy tiếp nhận. Có thể tạm dừng, lùi và đi tiếp.
- **Thử đọc phiếu** để chạy nhận dạng chữ trên chính thiết bị, so với phiếu minh họa rồi xác nhận. Lịch mới sẽ hiển thị các chặng vừa thêm.
- **Người bệnh** để tự thao tác. Chọn một ô mã QR trên sơ đồ để đổi vị trí. Khi quét QR có thông tin vị trí, điện thoại mở trực tiếp màn hình người bệnh.
- **Bệnh viện** để thử dời phòng, đóng lối đi và kiểm tra tác động trên sơ đồ.

## Chạy thử

- Nếu đã có bộ trình diễn, mở trực tiếp tệp HTML số 05 trong Chrome trên máy tính. Tệp này chứa sẵn cả dữ liệu tiếng Việt và ảnh minh họa. Không cần cài thêm công cụ hay mở máy chủ.
- Để xem chương trình từ mã nguồn, mở một cửa sổ lệnh trong thư mục chứa index.html. Chạy `python -m http.server 8000 --bind 127.0.0.1` rồi mở http://127.0.0.1:8000/. Dùng Ctrl+C để dừng.
- Để tự đóng gói lại tệp ngoại tuyến bằng Python 3, chạy `python tools/dong-goi.py`. Tệp mới nằm trong thư mục dist. Nên giải nén mã nguồn trước khi chạy.
- Chọn **Xem một buổi khám** để đi qua tình huống có sẵn, dùng phím trái, phải để lùi, tiến. Đoạn chọn dịch vụ trong tình huống này là minh họa chọn tay.
- Để chạy nhận dạng ký tự thật trong trình duyệt, chọn **Người bệnh → Mở phiếu khám mẫu → Lịch khám → Thêm phiếu chỉ định → Dùng phiếu mẫu**. Đọc lại hai dịch vụ, chọn **Đúng rồi, chỉ đường** rồi mở lại **Lịch khám**. Ảnh nằm ở mau/phieu-chi-dinh.png.
- Trong **Bệnh viện**, có thể đổi vị trí, đóng lối đi, xem dữ liệu mô phỏng và bản mã QR. Phản hồi và mã hỗ trợ chưa kết nối với bất kỳ nhân viên trực nào.

## Kiểm tra bằng Node.js

Trong thư mục chứa index.html, không cần cài gói bổ sung.

- `node test/routing.test.js` kiểm tra 306 cặp khác nhau tính theo chiều đi, đường tránh bậc thềm, trường hợp đóng thang máy và một số câu chỉ dẫn. Có thêm tình huống không còn lối đi thích hợp. Phần kiểm tra tách từ khóa sử dụng chuỗi văn bản, tách riêng với nhận dạng ảnh.
- `node test/qr.test.js` tạo ảnh số cho chín vị trí, giải mã rồi so với liên kết dự kiến. Chưa kiểm tra khả năng quét biển vật lý trong các điều kiện ánh sáng khác nhau.
- Có thể kiểm tra thủ công bằng cách đi nhầm sang khu C trên đường tới phòng 205. Từ khu C quay lại ngã ba, người bệnh sẽ đi thẳng tới thang máy. Khi đổi siêu âm từ C1 tới 203, đích của chặng đó cần cập nhật theo.

## Phạm vi và điều kiện sử dụng

Nguyên mẫu dùng bệnh viện giả lập. Dữ liệu mẫu và ảnh phiếu minh họa chưa cho phép kết luận về độ chính xác trên phiếu thật hoặc hiệu quả với người bệnh. Bản hiện tại thử nhận dạng chữ in tiếng Việt cho ba nhóm dịch vụ mẫu. Kết quả có thể thiếu hoặc thừa, người dùng cần đối chiếu. Phần mềm chưa hỗ trợ chữ viết tay. Không dùng để đi khám thực tế.

Bản ngoại tuyến tắt ghép màn hình và nhập giọng nói. Tính năng đọc to tùy thuộc giọng đọc trên máy. Bản chạy bằng máy chủ có chế độ ghép qua ntfy.sh để trao đổi mã phiên, mã thiết bị ngẫu nhiên, vị trí, sự kiện và thay đổi trong mô phỏng. Dữ liệu phiên có thể được lưu cục bộ trong trình duyệt. Không dùng thông tin người bệnh thật. Chức năng nói trên trình duyệt có thể sử dụng dịch vụ bên ngoài tùy cài đặt thiết bị.

## Dữ liệu bản đồ và thư viện

- Hai khuôn viên lấy từ dữ liệu [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL, ngày 16/12/2026. Nhóm đối chiếu ảnh Esri World Imagery ngày 15/3/2026. Thống Nhất có khu đang xây dựng, Chợ Rẫy còn thiếu một số khối nhà. Các bệnh viện chưa xác nhận sơ đồ và chưa tham gia thử nghiệm. Xem campus.js và thư mục tools.
- [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator) của Kazuhiko Arase theo giấy phép MIT. [jsQR 1.4.0](https://github.com/cozmo/jsQR) dùng riêng cho kiểm thử theo Apache 2.0. Xem test/jsQR-LICENSE.txt.
- [Tesseract.js](https://github.com/naptha/tesseract.js) 5.1.1 và [Tesseract.js-core](https://github.com/naptha/tesseract.js-core) 5.1.1 cùng dữ liệu tiếng Việt [@tesseract.js-data/vie](https://www.npmjs.com/package/@tesseract.js-data/vie) 1.0.0, bộ 4.0.0_best_int. Các tệp giấy phép đi kèm nằm trong vendor. Gói dùng cùng một bản nhận dạng trên máy cho hai chế độ.

- [Be Vietnam Pro](https://github.com/bettergui/BeVietnamPro) từ @fontsource/be-vietnam-pro 5.3.1, SIL Open Font License. Xem vendor/be-vietnam-pro-OFL.txt.
