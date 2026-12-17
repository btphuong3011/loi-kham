/* Lối Khám – bản tiếng Anh. Giao diện gốc là tiếng Việt; tệp này chỉ dịch chữ hiển thị khi người dùng chọn EN.
   Chữ nào chưa có bản dịch thì giữ nguyên tiếng Việt. */
(root => {
  'use strict';
  /* ---------- Nơi chốn ---------- */
  const N = {
    'cổng chính': 'the main gate', 'giữa sảnh': 'the lobby', 'sảnh a, giữa sảnh': 'the center of Lobby A', 'quầy tiếp nhận': 'the registration desk', 'quầy hỗ trợ': 'the help desk',
    'quầy hỗ trợ người bệnh': 'the patient help desk', 'quầy thu ngân': 'the cashier', 'quầy thu ngân 5–8': 'cashier counters 5–8', 'ngã ba': 'the junction', 'ngã ba hành lang': 'the hallway junction',
    'thang máy': 'the elevator', 'thang máy khu b, tầng trệt': 'the Area B elevator, ground floor', 'thang máy khu b, tầng 2': 'the Area B elevator, level 2', 'khu b': 'Area B', 'khu c': 'Area C', 'khu d': 'Area D',
    'lối vào khu c': 'the Area C entrance', 'lối vào khu d': 'the Area D entrance', 'quầy thuốc': 'the pharmacy', 'quầy thuốc khu d': 'the Area D pharmacy', 'hành lang b2': 'hallway B2',
    'thang máy khu b': 'the Area B elevator', 'cửa hông sảnh a sang khu d': 'the Lobby A side door to Area D'
  };
  const up = s => s.charAt(0).toUpperCase() + s.slice(1);
  const place = s => { const r = /^phòng (C\d|\d{3})$/i.exec(s); return r ? 'room ' + r[1].toUpperCase() : N[s.toLowerCase()] || null; };
  const Place = s => { const p = place(s); return p && up(p.replace(/^the /, '')); };

  /* ---------- Câu nguyên vẹn ---------- */
  const D = {
    // Khung trang
    'Lối Khám, về trang đầu': 'Lối Khám, home', 'Các mục': 'Menu', 'Các phần': 'Sections', 'Người bệnh': 'Patient', 'Bệnh viện': 'Hospital', 'Khuôn viên': 'Campus', 'Tiêu chuẩn': 'Standards', 'Mở trên điện thoại': 'Open on phone',
    'Ứng dụng của người bệnh': 'Patient app', 'Tầng hiển thị': 'Floor shown', 'Tầng trệt': 'Ground floor', 'Tầng 2': 'Level 2', 'Sơ đồ bệnh viện mẫu hai tầng': 'Map of the two-floor sample hospital', 'In': 'Print', 'Đóng': 'Close',
    'Nguyên mẫu dự thi, dùng bệnh viện mẫu và dữ liệu giả lập. Cấp cứu hãy gọi 115.': 'Competition prototype with a sample hospital and simulated data. In an emergency, call 115.',
    'Bản ngoại tuyến. Dữ liệu giả lập, chỉ dùng để trình diễn. Cấp cứu hãy gọi 115.': 'Offline version. Simulated data, for demonstration only. In an emergency, call 115.',
    // Dịch vụ
    'Tiếp nhận': 'Registration', 'Thu ngân': 'Cashier', 'Khám Nội tim mạch': 'Cardiology visit', 'Nội tim mạch': 'Cardiology', 'Đo điện tim': 'ECG', 'Điện tim': 'ECG', 'Lấy máu xét nghiệm': 'Blood test', 'Lấy máu': 'Blood test',
    'Siêu âm, X-quang': 'Ultrasound, X-ray', 'Siêu âm / X-quang': 'Ultrasound / X-ray', 'Siêu âm,': 'Ultrasound,', 'Siêu âm': 'Ultrasound', 'X-quang': 'X-ray', 'Nhận thuốc BHYT': 'Health insurance pharmacy', 'Thanh toán': 'Payment', 'Nhận thuốc': 'Collect medicine',
    'Bác sĩ đọc kết quả': 'Doctor reviews results', 'Nơi bạn cần tới': 'Where you need to go',
    // Sơ đồ
    'Sảnh A': 'Lobby A', 'Trống': 'Empty', 'Hỗ trợ': 'Help', 'Nội tim': 'Cardio-', 'mạch': 'logy', 'Bắc': 'N', 'Mã QR': 'QR code',
    // Điện thoại
    'Chỉ đường': 'Directions', 'Bản đồ': 'Map', 'Lịch khám': 'Schedule', 'Trợ giúp': 'Help', 'Quay lại': 'Back', 'Chữ to': 'Large text', 'Đọc to': 'Read aloud', 'Đang nối với màn hình trình chiếu': 'Connected to the big screen', 'Bước': 'Step',
    'Quét mã QR tại mốc chỉ đường': 'Scan the QR code at a guide point', 'Đi theo mũi tên': 'Follow the arrow', 'Tới nơi thì bấm nút vàng': 'Tap the yellow button when you arrive',
    'Quét mã QR tại mốc chỉ đườngĐi theo mũi tênTới nơi thì bấm nút vàng': 'Scan the QR code at a guide point. Follow the arrow. Tap the yellow button when you arrive.',
    'Bắt đầu': 'Start', 'Tôi đã hiểu': 'Got it', 'Bạn đang ở đây': 'You are here', 'Chỉ đường trong bệnh viện': 'Directions inside the hospital', 'Phiếu khám mẫu': 'Sample visit slip', 'Xem phòng khám đầu tiên': 'See your first room',
    'Mở phiếu khám mẫu': 'Open the sample slip', 'Tìm phòng theo tên': 'Find a room by name', 'Nhờ nhân viên hỗ trợ': 'Ask a staff member', 'Lối đi đang tạm đóng': 'This path is closed for now', 'Xem mã hỗ trợ': 'Show help code',
    'Bạn đi nhầm. Đi theo hướng này.': 'Wrong way. Follow this direction.', 'Bạn đang đi nhầm.': 'You are going the wrong way.', 'Khoảng 1 phút': 'About 1 minute', 'Hoặc quét mã vàng ở đó': 'Or scan the yellow code there',
    'Nhận thuốc rồi về': 'Collect your medicine, then go home', 'Đưa phiếu, chờ gọi tên': 'Hand in your slip and wait to be called', 'Tôi đã xong': 'I’m done', 'Xong buổi khám': 'Visit complete', 'Bạn có thể về': 'You can go home',
    'Nhớ thuốc và giấy hẹn': 'Remember your medicine and appointment slip', 'Bắt đầu lại': 'Start again', 'Bạn đang ở đâu?': 'Where are you?', 'Chọn tên ghi trên mã vàng': 'Choose the name on the yellow code',
    'Bạn ở chấm xanh đậm': 'You are the dark blue dot', 'Tìm phòng': 'Find a room', 'Chọn chỗ đang đứng': 'Choose where you are', 'Đã xong': 'Done', 'Thêm phiếu chỉ định': 'Add an order slip', 'Chưa có phiếu khám': 'No visit slip yet',
    'Đúng rồi, chỉ đường': 'Correct, show the way', 'Phóng to phiếu': 'Enlarge the slip', 'Phóng to': 'Enlarge', 'Ảnh phiếu chỉ định': 'Photo of the order slip', 'Đối chiếu từng mục. Nếu còn thiếu hoặc chưa rõ, hãy hỏi nhân viên.': 'Check each item. If anything is missing or unclear, ask a staff member.',
    'Bác sĩ cho làm gì?': 'What did the doctor order?', 'Chọn theo phiếu': 'Choose what is on your slip', 'Phiếu chỉ định': 'Order slip', 'Bản thử chỉ dùng phiếu mẫu.': 'This trial uses sample slips only.', 'Chụp phiếu': 'Photograph the slip', 'Dùng phiếu mẫu': 'Use the sample slip',
    'Không có phiếu': 'No order slip', 'Chọn bằng tay': 'Choose by hand', 'Đang đọc phiếu': 'Reading the slip', 'Hãy chọn theo phiếu': 'Please choose from your slip',
    'Bạn cần gì?': 'What do you need?', 'Tôi bị lạc': 'I’m lost', 'Tránh bậc thềm': 'Avoid steps', 'Ghi nhận lỗi': 'Report a problem', 'In phiếu giấy': 'Print a paper sheet', 'Xem cách dùng': 'How to use',
    'Bạn cần tới đâu?': 'Where do you need to go?', 'Gõ tên phòng': 'Type a room name', 'Nói tên phòng': 'Say a room name', 'Chưa thấy phòng này': 'No matching room', 'Đưa mã này cho nhân viên': 'Show this code to a staff member', 'Quay lại đường đi': 'Back to directions',
    'Sai ở điểm nào?': 'What is wrong?', 'Phòng đã dời': 'The room has moved', 'Lối đi bị chặn': 'The path is blocked', 'Mã vàng bị hỏng': 'The yellow code is damaged', 'Chỉ dẫn khó hiểu': 'The directions are unclear',
    'Đã lưu trên máy': 'Saved on this device', 'Bản thử chưa gửi đến bệnh viện': 'This trial does not send it to the hospital', 'Đang nối màn hình lớn': 'Connected to the big screen',
    'Trao đổi mã phiên, vị trí và thao tác mô phỏng qua ntfy.sh': 'The session code, location and simulated actions are exchanged through ntfy.sh', 'Trao đổi mã phiên, vị trí và thao tác mô phỏng qua ntfy.sh.': 'The session code, location and simulated actions are exchanged through ntfy.sh.',
    'Tiếp tục': 'Continue', 'Ngắt kết nối': 'Disconnect',
    // Trang đầu
    'HƯỚNG DẪN KHÁM NGOẠI TRÚ': 'OUTPATIENT GUIDANCE', 'Biết bước tiếp theo.': 'Know your next step.', 'Tìm đúng phòng.': 'Find the right room.',
    'Đi từ quầy tiếp nhận đến phòng khám, xem nơi cần đến trên phiếu và tìm lại đường khi lỡ rẽ nhầm.': 'Walk from registration to the doctor, see where your order slip sends you, and get back on track after a wrong turn.',
    'Xem một buổi khám': 'Watch a visit', 'Thử đọc phiếu': 'Try reading a slip', 'Tự đi thử đến phòng 205': 'Find your way to room 205', 'Dời phòng, đóng lối đi': 'Move rooms, close paths', 'Thống Nhất và Chợ Rẫy': 'Thống Nhất and Chợ Rẫy', 'Đối chiếu tiêu chí của Bộ Y tế': 'Ministry of Health criteria',
    // Thanh dưới sơ đồ
    'Đối chiếu với phiếu chỉ định': 'Check against the order slip', 'Đã hoàn thành buổi khám': 'Visit complete', 'Lịch khám sau khi xác nhận': 'Schedule after confirmation', 'Lịch khám của bạn': 'Your schedule', 'Đi tiếp từ vị trí vừa quét': 'Continue from where you scanned',
    'Bắt đầu ở quầy tiếp nhận': 'Start at the registration desk', 'Đọc phiếu trên thiết bị': 'Slip read on the device', 'Tự trải nghiệm': 'Try it yourself', 'Phiếu dùng để đối chiếu': 'Slip to check against',
    'Minh họa chọn tay. Mở “Thử đọc phiếu” ở trang đầu để chạy nhận dạng trên ảnh.': 'Items are chosen by hand here. Open “Try reading a slip” on the home page to run recognition on an image.',
    'Chọn Lùi hoặc Tiếp để xem từng bước.': 'Choose Previous or Next to go step by step.', 'Dùng phím ← hoặc → để xem từng bước.': 'Use the ← and → keys to go step by step.',
    'Kiểm tra các mục trên điện thoại, sửa nếu cần rồi xác nhận để cập nhật lịch.': 'Check the items on the phone, correct them if needed, then confirm to update the schedule.',
    'Mở Chỉ đường để đi tiếp. Sau khi hoàn thành các chỉ định, bạn sẽ quay lại phòng khám.': 'Open Directions to continue. After your tests, you will return to the doctor.',
    'Bấm vào ô mã màu vàng trên sơ đồ để mô phỏng quét mã tại vị trí đó.': 'Tap a yellow code on the map to simulate scanning it there.',
    'Lùi': 'Previous', 'Tiếp': 'Next', 'Xem lại': 'Replay', 'Tạm dừng': 'Pause', 'Chạy tiếp': 'Resume', 'Thoát': 'Exit', 'Chạy tự động': 'Autoplay', 'Làm lại': 'Restart', 'Chờ điện thoại quét mã': 'Waiting for a phone to scan',
    // Kịch bản
    'Vừa lấy phiếu ở quầy tiếp nhận': 'Slip collected at registration', 'Phiếu khám mẫu ghi phòng 205': 'The sample slip says room 205', 'Mỗi lần chỉ một chặng': 'One leg at a time', 'Tới ngã ba, rẽ trái': 'Turn left at the junction', 'Đi nhầm sang khu C': 'Wrong turn into Area C',
    'Chỉ lại từ đúng chỗ đang đứng': 'New directions from where you stand', 'Tới thang máy': 'At the elevator', 'Lên tầng 2': 'Up to level 2', 'Vào hành lang B2': 'Into hallway B2', 'Tới đúng phòng 205': 'Arrived at room 205', 'Chọn theo phiếu mẫu bằng tay': 'Choose the sample slip items by hand',
    'Lịch khám có thêm ba bước': 'Three more steps in the schedule', 'Đường tới phòng lấy máu C2': 'The way to blood test room C2', 'Lấy máu xong': 'Blood test done', 'Bệnh viện dời siêu âm từ C1 lên 203': 'The hospital moves ultrasound from C1 to 203', 'Đường đi đổi theo, không in lại mã': 'The route changes, no code is reprinted',
    'Siêu âm xong, quay lại phòng 205': 'Ultrasound done, back to room 205', 'Thanh toán, nhận thuốc, ra về': 'Pay, collect medicine, go home',
    // Bệnh viện
    'Dời phòng': 'Move rooms', 'Đóng lối đi': 'Close a path', 'Điểm hay lạc': 'Where people get lost', 'Hỗ trợ người bệnh': 'Help a patient', 'In mã QR': 'Print QR codes', 'Việc của bệnh viện': 'Hospital tasks', 'Thêm mũi tên trên sàn': 'Add arrows on the floor', 'Đặt biển “Đây là khu C”': 'Put up a sign: “This is Area C”',
    'Ghi tên phòng tầng 2 cạnh nút bấm': 'List level 2 rooms next to the buttons', 'Thêm người hướng dẫn giờ cao điểm': 'Add a guide at busy hours', 'Kiểm tra lại biển tại đây': 'Check the signs here', 'Tải nhật ký': 'Download log', 'Số mẫu, cộng thêm lượt thử trên trang này.': 'Sample numbers, plus trials on this page.',
    'Sơ đồ điểm hay lạc': 'Map of where people get lost', 'Sơ đồ sau khi cập nhật': 'Map after the update', 'Sơ đồ sau khi đóng lối': 'Map after closing the path', 'Khôi phục ban đầu': 'Restore original', 'Đường đi tự tránh lối đang đóng.': 'Routes avoid closed paths automatically.', 'Đang ở': 'Now at', 'Chưa quét mã': 'No code scanned yet', 'Cần tới': 'Going to',
    'Chưa có người bệnh nào đang đi. Mở mục Người bệnh để thử.': 'No patient is on the way. Open Patient to try.', 'Nhân viên không thấy chẩn đoán hay bệnh án.': 'Staff cannot see diagnoses or medical records.', 'Báo chỉ dẫn sai': 'Reported problems', 'Chưa có báo cáo nào.': 'No reports yet.', 'Chưa rõ vị trí': 'Unknown location',
    'có thay đổi': 'changed', 'phải in lại': 'to reprint', '0 mã QR': '0 QR codes', 'Bạn đang ở': 'You are at', 'Quét để biết đường đi tiếp': 'Scan to see where to go next',
    // Tiêu chuẩn
    'Tiêu chuẩn 1.1.1': 'Standard 1.1.1', 'Ước tính thời gian': 'Time estimate', 'Tiêu chuẩn và lợi ích': 'Standards and benefits', 'Chỉ dẫn trong bệnh viện': 'Guidance inside the hospital', 'Sơ đồ tại điểm giao cắt, có vị trí người xem': 'Maps at junctions, showing where the viewer is', 'QR bổ sung cho sơ đồ tại chỗ': 'QR codes add to the maps on site',
    'Chỉ dẫn thông minh, có lộ trình': 'Smart guidance with a route', 'Đường tới phòng của bước tiếp theo': 'The way to the room of the next step', 'Thu thập, phân tích phản hồi': 'Collect and analyze feedback', 'Ghi nhận lỗi trên máy': 'Problems recorded on the device', 'Cải tiến theo dữ liệu vận hành': 'Improve from operating data', 'Bản đồ điểm hay lạc (mô phỏng)': 'Map of where people get lost (simulated)',
    'TCCS 01:2026/BYT, Quyết định 3757/QĐ-BYT ngày 1/12/2026. Yêu cầu ghi tóm tắt, nhóm tự đối chiếu.': 'TCCS 01:2026/BYT, Decision 3757/QĐ-BYT, 1 December 2026. Requirements are summarized and compared by the team.',
    'Số của bệnh viện': 'Hospital numbers', 'Lượt khám mỗi ngày': 'Visits per day', 'Người hỏi đường, trên 100': 'People asking for directions, per 100', 'Số giây mỗi lần chỉ': 'Seconds per answer', 'để chỉ đường mỗi ngày': 'spent giving directions each day',
    '70 trên 100 lấy theo khảo sát 336 người tại Bhopal, Ấn Độ (69,6%). 1.000 lượt và 30 giây là giả định, cần đo lại khi thí điểm.': '70 per 100 comes from a survey of 336 people in Bhopal, India (69.6%). 1,000 visits and 30 seconds are assumptions to be measured in the pilot.',
    // Khuôn viên
    'Chọn bệnh viện': 'Choose a hospital', 'Bệnh viện Thống Nhất': 'Thống Nhất Hospital', 'Bệnh viện Chợ Rẫy': 'Chợ Rẫy Hospital', 'Khuôn viên Bệnh viện Thống Nhất': 'Thống Nhất Hospital campus', 'Khuôn viên Bệnh viện Chợ Rẫy': 'Chợ Rẫy Hospital campus',
    'Sơ đồ minh họa ngoài trời. Bệnh viện chưa xác nhận. Không dùng để đi khám.': 'Outdoor map for illustration. Not confirmed by the hospital. Do not use it for a real visit.', 'Từ': 'From', 'Tới': 'To', 'Xem từng chặng': 'See each leg', 'Chọn hai nơi khác nhau.': 'Choose two different places.',
    'Đi thẳng': 'Go straight', 'Rẽ trái': 'Turn left', 'Rẽ phải': 'Turn right', 'khối nhà': 'buildings', 'lối đi nội viện': 'of walkways', 'chỗ dán mã QR': 'QR code points', 'Đang xây dựng': 'Construction', 'Cấp cứu': 'Emergency', 'Nhà A': 'Building A', 'Nhà B': 'Building B', 'Nhà C1': 'Building C1', 'Nhà C2-C3': 'Building C2–C3',
    'Nhà để xe nhiều tầng': 'Multi-storey parking', 'Khám theo yêu cầu': 'On-demand clinic', 'Khoa Khám bệnh theo yêu cầu': 'On-demand clinic', 'Cửa chính khối nhà trung tâm': 'Central building, main door', 'Cổng 1, đường Lý Thường Kiệt': 'Gate 1, Lý Thường Kiệt Street', 'Cổng 3, đường Lý Thường Kiệt': 'Gate 3, Lý Thường Kiệt Street',
    'Cổng phía Cách Mạng Tháng Tám': 'Cách Mạng Tháng Tám Gate', 'Cổng đường Nguyễn Chí Thanh (tây)': 'Nguyễn Chí Thanh Street Gate (west)', 'Cổng đường Nguyễn Chí Thanh (đông)': 'Nguyễn Chí Thanh Street Gate (east)', 'Cổng đường Thuận Kiều': 'Thuận Kiều Street Gate',
    '© OpenStreetMap contributors, lấy ngày 16/12/2026.': '© OpenStreetMap contributors, retrieved 16 December 2026.', 'Hai ô sọc là khu đang xây dựng trên ảnh vệ tinh ngày 15/3/2026.': 'The two striped areas were under construction in satellite imagery of 15 March 2026.',
    'So với ảnh vệ tinh ngày 15/3/2026, còn thiếu ít nhất hai khối nhà ở góc đông bắc.': 'Compared with satellite imagery of 15 March 2026, at least two buildings in the northeast corner are missing.', 'Bệnh viện chưa xác nhận, không dùng để đi thật.': 'Not confirmed by the hospital. Do not use it for real navigation.',
    // Phiếu giấy và hộp thoại
    'Ở ngay phòng này.': 'In this same room.', 'Nhờ nhân viên đưa đi.': 'Ask a staff member to take you.', 'Không chắc đường, đưa phiếu này cho bảo vệ hoặc quầy hỗ trợ ở Sảnh A.': 'If you are not sure, show this sheet to a guard or the help desk in Lobby A.',
    'Quét bằng camera': 'Scan with your camera', 'Điện thoại của bạn hiện thành chấm xanh trên sơ đồ.': 'Your phone appears as a green dot on the map.'
  };
  const ONMAP = { 'Tiếp nhận': 'Register', 'Nhà A': 'Bldg A', 'Nhà B': 'Bldg B', 'Nhà C1': 'Bldg C1', 'Nhà C2-C3': 'Bldg C2–C3' }; // ô hẹp trên sơ đồ

  /* ---------- Câu chỉ đường đầy đủ: dịch theo khuôn trong data.js ---------- */
  const TPL = {
    '{T} qua cổng chính vào giữa Sảnh A': '{T} through the main gate to the center of Lobby A', '{T} ra cổng chính': '{T} to the main gate', 'Từ giữa sảnh, {T} tới quầy tiếp nhận': 'From the center of the lobby, {T} to the registration desk', '{T} về giữa Sảnh A': '{T} to the center of Lobby A',
    'Quầy hỗ trợ người bệnh có biển màu cam, ở {S}': 'The patient help desk with the orange sign is {S}', 'Từ giữa sảnh, {T} tới dãy quầy thu ngân 5–8': 'From the center of the lobby, {T} to cashier counters 5–8', 'Từ giữa sảnh, {T} tới ngã ba hành lang': 'From the center of the lobby, {T} to the hallway junction',
    'Tại ngã ba, {T} về Sảnh A': 'At the junction, {T} to Lobby A', 'Tại ngã ba, {T} theo vạch sơn xanh lá tới thang máy khu B': 'At the junction, {T} along the green line to the Area B elevator', '{T} ra ngã ba hành lang': '{T} to the hallway junction', 'Tại ngã ba, {T} theo vạch sơn tím tới khu C': 'At the junction, {T} along the purple line to Area C',
    'Vào khu C, phòng C1 ở {S}': 'Enter Area C, room C1 is {S}', 'Đi dọc hành lang khu C, phòng C2 ở cuối, {S}': 'Walk along the Area C hallway, room C2 is at the end, {S}', '{T} qua cửa hông Sảnh A (có 3 bậc thềm), theo vạch sơn cam sang khu D': '{T} through the Lobby A side door (3 steps) and along the orange line to Area D',
    '{T} qua cửa hông về dãy quầy thu ngân': '{T} through the side door to the cashier counters', '{T} theo lối dốc có tay vịn sang khu D': '{T} along the ramp with handrails to Area D', '{T} theo lối dốc sang khu C': '{T} along the ramp to Area C', 'Quầy thuốc ở {S}': 'The pharmacy is {S}', '{T} ra lối vào khu D': '{T} to the Area D entrance',
    'Đi thang máy khu B lên tầng 2': 'Take the Area B elevator up to level 2', 'Đi thang máy khu B xuống tầng trệt': 'Take the Area B elevator down to the ground floor', 'Đi cầu thang bộ khu B lên tầng 2': 'Take the Area B stairs up to level 2', 'Đi cầu thang bộ khu B xuống tầng trệt': 'Take the Area B stairs down to the ground floor',
    'Ra khỏi thang, {T} vào hành lang B2': 'Leave the elevator, {T} into hallway B2', '{T} theo hành lang về thang máy khu B': '{T} along the hallway to the Area B elevator', 'Ra khỏi thang, rẽ trái; phòng 201 là cửa đầu tiên {S}': 'Leave the elevator and turn left; room 201 is the first door {S}', 'Ra khỏi thang, rẽ trái; phòng 203 là cửa thứ hai {S}': 'Leave the elevator and turn left; room 203 is the second door {S}',
    'Đi tiếp vài bước, phòng 205 ở {S}': 'Walk a few more steps, room 205 is {S}', 'Đi tới cuối hành lang B2, phòng 207 ở {S}': 'Walk to the end of hallway B2, room 207 is {S}', '{T} về phía thang máy, phòng 203 ở {S}': '{T} toward the elevator, room 203 is {S}', '{T} về phía thang máy, phòng 201 ở cuối, {S}': '{T} toward the elevator, room 201 is at the end, {S}'
  };
  const BACKTO = { 'về lối vào khu C': 'to the Area C entrance', 'về thang máy khu B': 'to the Area B elevator', 'về hành lang B2': 'to hallway B2', 'vào hành lang B2': 'into hallway B2' };
  function template(t) {
    if (TPL[t]) return TPL[t];
    let m = /^Ra khỏi phòng (\w+), \{T\}; phòng (\w+) ở \{S\}$/.exec(t); if (m) return `Leave room ${m[1]}, {T}; room ${m[2]} is {S}`;
    m = /^Ra khỏi phòng (\w+), \{T\} (.+)$/.exec(t); return m && BACKTO[m[2]] ? `Leave room ${m[1]}, {T} ${BACKTO[m[2]]}` : null;
  }
  const TURN = [['đi thẳng', 'go straight'], ['rẽ trái', 'turn left'], ['rẽ phải', 'turn right'], ['quay lại, đi', 'turn back and go']];
  const SIDE = [['ngay phía trước', 'straight ahead'], ['bên trái', 'on the left'], ['bên phải', 'on the right'], ['phía sau', 'behind you']];
  const missing = [];
  root.LK.EDGES.forEach(e => [e[3], e[4]].forEach(v => {
    const en = template(v); if (!en) { missing.push(v); return; }
    for (const t of TURN) for (const s of SIDE) D[up(v.replace('{T}', t[0]).replace('{S}', s[0])) + '.'] = up(en.replace('{T}', t[1]).replace('{S}', s[1])) + '.';
  }));

  /* ---------- Câu có chỗ thay đổi ---------- */
  const GO = { 'Đi thẳng': 'Go straight', 'Rẽ trái': 'Turn left', 'Rẽ phải': 'Turn right', 'Quay lại': 'Turn back' };
  const AT = { 'phía trước': 'straight ahead', 'bên trái': 'on your left', 'bên phải': 'on your right', 'phía sau': 'behind you' };
  const FL = { 'lên tầng 2': 'up to level 2', 'xuống tầng trệt': 'down to the ground floor', 'tầng trệt': 'ground floor', 'tầng 2': 'level 2' };
  const go = Object.keys(GO).join('|'), at = Object.keys(AT).join('|');
  const R = [
    [`^(${go}), tới (.+)$`, (a, b) => place(b) && `${GO[a]} to ${place(b)}`],
    [`^(${go}), (.+) (${at})$`, (a, b, c) => place(b) && `${GO[a]}, ${place(b)} is ${AT[c]}`],
    [`^(.+) ở (${at})$`, (a, b) => place(a) && `${up(place(a))} is ${AT[b]}`],
    ['^Đi thang máy (lên tầng 2|xuống tầng trệt)$', a => `Take the elevator ${FL[a]}`], ['^Đi thang bộ (lên tầng 2|xuống tầng trệt)$', a => `Take the stairs ${FL[a]}`],
    ['^Tôi đã (lên tầng 2|xuống tầng trệt)$', a => a[0] === 'l' ? 'I’m on level 2' : 'I’m on the ground floor'],
    ['^Tôi đã tới (.+)$', a => place(a) && `I’m at ${place(a)}`], ['^Đã tới (.+)$', a => place(a) && `You have reached ${place(a)}`], ['^Bạn đã tới đúng (.+)$', a => place(a) && `You have arrived at ${place(a)}`],
    ['^Khu ([A-D]), (tầng trệt|tầng 2)$', (a, b) => `Area ${a}, ${FL[b]}`], ['^(.+), tầng 2$', a => Place(a) && `${Place(a)}, level 2`],
    ['^Đủ (\\d+) bước$', a => `All ${a} steps done`], ['^Còn (\\d+) m$', a => `${a} m to go`], ['^Bước (\\d+) trên (\\d+)$', (a, b) => `Step ${a} of ${b}`], ['^Bước (\\d+) / (\\d+)$', (a, b) => `Step ${a} / ${b}`], ['^Tình huống (\\d+) / (\\d+)$', (a, b) => `Scene ${a} / ${b}`],
    ['^Có (\\d+) mục\\. Đúng với phiếu\\?$', a => `${a} item${a === '1' ? '' : 's'} found. Correct?`], ['^(.+) đã dời sang (.+)$', (a, b) => D[a] && place(b) && `${D[a]} has moved to ${place(b)}`],
    ['^(.+) tạm đóng$', a => place(a) && `${up(place(a))} is closed for now`], ['^(.+) mở lại$', a => place(a) && `${up(place(a))} is open again`],
    ['^Đến (.+)$', a => place(a) && `Go to ${place(a)}`], ['^Quét mã tại (.+)$', a => place(a) && `Scan the code at ${place(a)}`], ['^(\\d+) điện thoại đang nối$', a => `${a} phone${a === '1' ? '' : 's'} connected`],
    ['^(\\d+) tuyến$', a => `${a} route${a === '1' ? '' : 's'}`], ['^tính lại (\\d+) lộ trình$', a => `to recompute ${a} routes`], ['^(\\d+) mã QR dán tại ngã rẽ$', a => `${a} QR codes for turning points`],
    ['^Phiếu hành trình (.+)$', a => `Journey sheet ${a}`], ['^Phiếu (LK-.+)$', a => `Slip ${a}`], ['^(.+), (\\d\\d:\\d\\d)$', (a, b) => (D[a] || Place(a)) && `${D[a] || Place(a)}, ${b}`],
    ['^(\\d+)\\. (.+)$', (a, b) => look(b) && `${a}. ${look(b)}`], ['^, (.+)$', a => look(a) && `, ${look(a)}`], ['^(\\d+) mét\\.$', a => `${a} meters.`],
    ['^[Kk]hoảng (\\d+) phút đi bộ$', a => `About ${a} min on foot`], ['^chưa tới 1 phút đi bộ$', () => 'Less than 1 min on foot'], ['^([\\d.,]+) giờ$', a => `${a.replace(',', '.')} hours`], ['^(\\d+),(\\d\\d) km$', (a, b) => `${a}.${b} km`]
  ].map(([r, f]) => [new RegExp(r), f]);
  function look(s) {
    if (Object.hasOwn(D, s)) return D[s];
    const p = Place(s); if (p) return p;
    for (const [r, f] of R) { const m = r.exec(s); if (m) { const v = f(...m.slice(1)); if (v) return v; } }
    if (/\. /.test(s)) { const a = s.split(/(?<=\.) /).map(look); if (a.every(Boolean)) return a.join(' '); }
    return null;
  }
  // Giữ nguyên khoảng trắng hai đầu; trả về chính chuỗi cũ nếu không có bản dịch
  function t(raw, map) { const s = String(raw).trim().replace(/\s+/g, ' '); if (!s) return raw; const v = (map && ONMAP[s]) || look(s); return v ? String(raw).replace(/^(\s*)[\s\S]*?(\s*)$/, (_, a, b) => a + v + b) : raw; }

  /* ---------- Thay chữ trên trang ---------- */
  const ATTR = ['aria-label', 'placeholder', 'alt'], done = new Map();
  const swap = (key, get, set, map) => { const now = get(), old = done.get(key); if (old && old.en === now) return; const en = t(now, map); if (en !== now) { done.set(key, { vi: now, en, get, set }); set(en); } };
  const attrs = new WeakMap();
  const text = n => { if (n.parentElement && !/^(SCRIPT|STYLE)$/.test(n.parentElement.tagName)) swap(n, () => n.data, v => { n.data = v; }, n.parentElement.tagName === 'text'); };
  const attr = e => ATTR.forEach(a => { if (!e.hasAttribute(a)) return; let k = attrs.get(e); if (!k) attrs.set(e, k = {}); k[a] = k[a] || { el: e }; swap(k[a], () => e.getAttribute(a), v => e.setAttribute(a, v)); });
  function walk(n) {
    if (n.nodeType === 3) return text(n); if (n.nodeType !== 1 || n.tagName === 'TEMPLATE') return;
    attr(n); for (let c = n.firstChild; c; c = c.nextSibling) walk(c);
  }
  const eye = new MutationObserver(list => { for (const m of list) { if (m.type === 'childList') m.addedNodes.forEach(walk); else if (m.type === 'characterData') text(m.target); else attr(m.target); } if (done.size > 1500) for (const k of done.keys()) if (!(k.el || k).isConnected) done.delete(k); });
  const L = root.LKLang = {
    on: false, t: s => L.on ? t(s) : s, missing,
    set(on, keep) {
      if (on === L.on) return; L.on = on; document.documentElement.lang = on ? 'en' : 'vi';
      if (keep !== false) try { localStorage.setItem('loi-kham-lang', on ? 'en' : 'vi'); } catch (_) { }
      if (on) { walk(document.body); eye.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTR }); }
      else { eye.disconnect(); for (const o of done.values()) if (o.get() === o.en) o.set(o.vi); done.clear(); }
      document.querySelectorAll('.top .lang').forEach(b => L.button(b));
    },
    label: () => L.on ? 'VI' : 'EN', hint: () => L.on ? 'Chuyển sang tiếng Việt' : 'Switch to English',
    button(b) { b.textContent = L.label(); b.setAttribute('aria-label', L.hint()); }
  };
  let want = new URLSearchParams(location.search).get('lang'); if (!want) try { want = localStorage.getItem('loi-kham-lang'); } catch (_) { }
  if (want === 'en') L.set(true, false);
})(globalThis);
