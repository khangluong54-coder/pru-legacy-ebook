# HÀNH TRÌNH KIẾN TẠO DI SẢN — V3.0
Interactive Learning Edition · Prudential

## Chạy thử
Giải nén ZIP vào một thư mục, mở `index.html` bằng trình duyệt. Giữ nguyên cấu trúc `assets/`, `css/`, `js/`. Không cần npm hay server ứng dụng. Các hyperlink nghiên cứu cần internet; PDF minh họa đi cùng bộ file.

## Cập nhật GitHub Pages
1. Sao lưu repository hiện tại hoặc tạo branch review V3.0 trước khi cập nhật main.
2. Sau khi được duyệt, giải nén ZIP và upload **nội dung bên trong** thư mục đã giải nén vào thư mục gốc repository `pru-legacy-ebook`. Không upload nguyên file ZIP, không đặt toàn bộ bên trong một folder mới.
3. Thay `index.html`, các thư mục `css/`, `js/`, `assets/` và tài liệu hướng dẫn; giữ cấu trúc tương đối.
4. Commit với thông điệp `V3.0 – Interactive Learning Edition`. Settings > Pages: nhánh main, /(root). Đợi deployment thành công trong Actions.
5. Mở đường link hiện tại và refresh. Test trên Desktop, iPhone và iPad trước khi gửi cho người đọc.

**Phạm vi chia sẻ:** Bộ ZIP chứa tài liệu minh họa do người dùng cung cấp, các nội dung huấn luyện từ slide có đánh dấu Confidential và font/asset thương hiệu. Chỉ commit lên repository công khai sau khi có quyền công bố các nội dung mới và PDF; repository công khai cho phép tải xuống trực tiếp, kể cả asset. Bản này chưa được đăng lên GitHub.

## 16 mặt nội dung (không tính mục lục và bìa)
- 01–02: Những con số biết nói
- 03–04: Kim tự tháp gia sản
- 05–06: Khi Nhận Thức Chưa Đi Cùng Hành Động
- 07–08: Hồ sơ khách hàng thượng lưu, thách thức
- 09–10: Chân dung khách hàng thượng lưu
- 11–12: La bàn giá trị di sản
- 13–14: PRUBảo Vệ Tối Đa 2.0 – Tối đa giá trị (tình huống Anh Minh)
- 15–16: Nhật ký học tập của tôi
- Bìa sau: trắng.

## Công cụ đọc
- Nút điều hướng, click & drag góc trang ở desktop khi vừa màn hình; vuốt hoặc bấm nút trên cảm ứng.
- Chữ 85–145%, zoom 100–250%; phóng lớn có thể cuộn để đọc rõ.
- 40 mục Glossary (10 Slide 17, 14 Slide 19, 16 Slide 20) và 7 hyperlink; di chuột xem giải thích, click/tap mở thẻ chi tiết.
- Mỗi trang có nút đánh dấu và Sticker Note. Bút, highlight, gôm, hoàn tác và làm lại vẫn dùng như V2.2.
- Sổ tay có nhật ký, xuất TXT (văn bản + danh sách dấu trang/nét ghi chú), sao lưu/khôi phục JSON V3.0 (bao gồm cả nét bút).
- Dữ liệu lưu cục bộ trên từng thiết bị/trình duyệt; không đồng bộ qua mạng. V3.0 dùng khóa lưu riêng để tránh di chuyển nét bút V2.2 sang vị trí không tương ứng. Dữ liệu V2.2 không bị xóa, nhưng không tự chuyển sang V3.0. Trình duyệt chặn lưu trữ có thể không lưu được; nên sao lưu.
- PDF BMH Anh Minh gốc 34 trang được giữ nguyên; mở tab mới. Bản minh họa không phải cam kết kết quả, xem các điều kiện và lưu ý đi kèm tại trang 14/PDF.
- Phiên bản offline HTML tích hợp font, hình ảnh và PDF; không cần thư mục phụ. Link ngoài vẫn cần internet.

## Lưu ý duyệt
Bản V3.0 giữ nguyên nội dung văn xuôi V2.2, các đoạn mới được bố trí theo slide ảnh và tài liệu Word cung cấp. Ảnh chụp slide được đọc và dựng lại infographic bằng HTML/CSS, không nhúng ảnh slide. Hình chân dung sử dụng asset sẵn có V2.2; tình huống Anh Minh minh họa bằng sơ đồ. Kiểm tra chữ và số liệu mới đối chiếu ảnh gốc trước khi phát hành. Link đã mở được bằng công cụ truy xuất, vẫn cần test trong trình duyệt công ty.

## V3.0.1
Nếu đang dùng V3.0, chỉ cần thay index.html và css/reader.css trên GitHub. Giữ nguyên thư viện asset, JavaScript và dữ liệu V3.0.

## V3.0.2
Nếu đang dùng V3.0.1, thay css/reader.css và js/content-v3.js, bổ sung assets/persona-overview.png. Không cần thay các file khác.
