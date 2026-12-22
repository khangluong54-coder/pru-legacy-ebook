# HÀNH TRÌNH KIẾN TẠO DI SẢN
## Interactive Reading Edition — V2.1

Bản demo nội bộ phát triển từ V1.9.1. Giữ nguyên 32 đoạn nội dung gốc, 10 mặt sách, mục lục, bìa và thương hiệu đã cung cấp. Web App tĩnh, không cần backend, CDN, npm hoặc build.

## Chạy thử
- Mở `index.html` sau khi giải nén đầy đủ, hoặc phục vụ thư mục bằng `python3 -m http.server 8000`, rồi vào `http://localhost:8000`.
- Trình đọc tự chọn 1 mặt trên iPhone/iPad dọc, 2 mặt trên desktop/iPad ngang khi đủ rộng.
- Mặc định vừa màn hình, không cuộn nội dung; tăng cỡ chữ hoặc zoom có thể cần cuộn/pan. Cỡ chữ 85–145%; zoom 100–250% tính theo kích thước vừa màn hình. Nút Vừa màn hình trả về 100% cả hai.
- Đọc: nút trang trước/sau, phím mũi tên, vuốt ngang trên thiết bị cảm ứng ở mức đọc mặc định, kéo góc giấy trên chế độ 2 mặt khi không zoom.
- Ghi chú: mở thanh Ghi chú, chọn bút/dạ/gôm, chọn màu (cả màu tuỳ ý) và nét; khi muốn lật trang hãy chọn chế độ đọc hoặc nút điều hướng. Hoàn tác/Làm lại và Xoá áp dụng cho mặt hiện tại; trên desktop chạm/click vào mặt cần thao tác. Dấu trang ở góc mỗi mặt.
- Sổ tay: truy cập trang đánh dấu/ghi chú; Sao lưu và Khôi phục bằng JSON. Khôi phục sẽ thay thế dữ liệu hiện tại sau khi xác nhận.
- Tìm kiếm: nhập từ khoá tiếng Việt, chọn đoạn phù hợp để chuyển đúng mặt sách.
- Chế độ tập trung: ẩn giao diện điều hướng; nhấn Thoát tập trung hoặc Esc để quay lại. Âm thanh lật trang là hiệu ứng tạo bằng Web Audio, tắt mặc định.
- Ghi chú được lưu bằng localStorage theo trình duyệt và địa chỉ website, không gửi lên server; một số trình xem tệp HTML trên iOS/file:// có thể hạn chế lưu. Dùng sao lưu JSON để chuyển sang trình duyệt/địa chỉ khác.
- Zoom và resize giữ hình học nét vẽ trong cùng mặt sách. Khi cỡ chữ làm văn bản xuống dòng khác, nét vẽ được neo gần khối nội dung; có thể lệch nhẹ so với từng chữ.
- Chưa có tài khoản, backend hoặc đồng bộ tự động đa thiết bị.

## Đưa lên GitHub
1. Tạo một repository riêng, ví dụ `pru-legacy-ebook`. Chọn Private nếu chưa được duyệt công bố.
2. Giải nén ZIP; upload **nội dung bên trong thư mục** sao cho `index.html` nằm ngay ở root cùng `assets/`, `css/`, `js/` và README. Giữ nguyên thư mục tài nguyên. Không upload riêng file ZIP.
3. Commit lên nhánh `main`. Có thể dùng GitHub Desktop hoặc trang Add file > Upload files. File `.nojekyll` giúp phục vụ site tĩnh nguyên trạng.
4. Nếu đã được phép xuất bản và tài khoản/repo hỗ trợ Pages, vào Settings > Pages > Build and deployment > Deploy from a branch > main > / (root) > Save. Sau khi triển khai hoàn tất, dùng URL Pages được GitHub hiển thị để mở trên iPhone/iPad hoặc tạo QR.
5. **Lưu ý quyền truy cập**: repository Private không bảo đảm Pages private. Kiểm tra điều kiện gói dịch vụ, cấu hình truy cập và chính sách Prudential trước khi bật Pages. Chỉ publish sau khi có phê duyệt cho nội dung, hình ảnh, logo và font. Nếu cần bảo mật, dùng hosting nội bộ có xác thực.

Tài liệu GitHub: https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site

## Cấu trúc
- index.html — nội dung và shell giao diện
- css/reader.css — toàn bộ giao diện và responsive
- js/reader.js — đọc, lật, zoom, ghi chú, tìm kiếm, sổ tay
- assets/ — ảnh bìa, logo, hình tình huống, 4 font gốc
- CHANGELOG.md — phạm vi nâng cấp
- TESTING.md — kết quả kiểm thử và checklist thiết bị thật
- .nojekyll — static Pages

Không có thư viện bên ngoài hay dữ liệu cá nhân được đóng gói. Chưa đẩy lên GitHub: cần quyền truy cập repository và quyết định quyền xuất bản của chủ sở hữu.
