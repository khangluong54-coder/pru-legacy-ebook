# Kiểm thử V3.0
## Đã thực hiện
- Node: kiểm tra cú pháp JavaScript.
- Kiểm thử logic DOM mô phỏng: 16 mặt nội dung, 8 spread, mục lục, bìa sau, toàn bộ 40 mục Glossary, 12 số liệu, 7 hyperlink, các đoạn văn V2.2 khớp nguyên văn; mở glossary, lưu Sticker Note, bookmark, nhật ký, JSON validation, tìm kiếm, chính sách mobile.
- Kiểm tra file: đường dẫn nội bộ, PDF gốc byte-identical, ZIP integrity, offline payload.
- 7 hyperlink được mở bằng công cụ truy xuất nội dung, không thay URL được cung cấp.

## Cần UAT trình duyệt thật trước phát hành
Môi trường kiểm thử không có Chromium executable hoạt động, vì vậy chưa xác nhận render và tương tác trên trình duyệt thật.
- Desktop (Firefox, Edge, Safari/Chrome): trang chủ và bìa, thứ tự 16 mặt, toàn bộ chữ ở mức 100%, kéo góc trái/phải, popup tránh mép cửa sổ, đường dẫn mở tab, PDF.
- iPhone Safari: 1 mặt, xoay ngang/dọc, tap glossary, vuốt, font/zoom, highlight/gôm, lưu sticker note, xuất TXT, mở PDF.
- iPad Safari: dọc một mặt; ngang hai mặt nếu đủ rộng, thêm font/zoom, xoay giữ vị trí trang; không hiện tooltip theo chuột.
- Thử khởi động lại trình duyệt và mở lại sách; ghi chú, tiến trình, bookmark lưu; backup JSON phục hồi.
- So sánh số liệu / các chú thích tài chính với bản RA đã duyệt; kiểm tra quyền công bố trước khi upload repository công khai.
