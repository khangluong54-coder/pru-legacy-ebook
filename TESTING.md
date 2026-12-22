# Kiểm thử V2.1

## Đã kiểm tra bằng Node.js (DOM mô phỏng + kiểm tra dữ liệu)
- PASS: 32 đoạn nội dung nguyên văn và đúng thứ tự, 24 hotspot, nguồn storyboard/source JSON không thay đổi.
- PASS: mục lục 5 mục, số mặt 01–10, hai mục không có tiêu đề giữ nguồn; backcover trắng.
- PASS: 400 trường hợp toán học của nếp gấp; drag lật, hủy drag, resize trong DOM mô phỏng.
- PASS: 12 điều kiện viewport mô phỏng: 375×667, 390×844, 430×932, 932×430, 768×1024, 820×1180, 1024×1366, 1024×768, 1180×820, 1366×1024, 1440×900, 800×650.
- PASS: tuần tự 10 mặt theo 2 chiều, chuyển ngang/dọc bảo toàn mặt, cỡ chữ, zoom và reset.
- PASS: mẫu dữ liệu nét vẽ, đánh dấu, undo/redo/clear, lưu localStorage giả lập, kiểm tra backup, mapping tìm kiếm, Focus Mode, phép chiếu điểm neo.
- PASS: cú pháp JavaScript, tài nguyên web đều có local, không phụ thuộc CDN.

## Cần UAT trên thiết bị thật (chưa xác nhận)
| Thiết bị | Kiểm tra |
|---|---|
| iPhone Safari (dọc/ngang) | Mở URL, đọc 01–10, xoay máy, không vỡ layout ở 100%, A+/A-, pinch/zoom/pan, viết bằng ngón tay và erase; tải JSON |
| iPad Safari (dọc/ngang) | Chuyển 1/2 mặt, Apple Pencil, cuộn khi zoom, kiểm tra ghi chú còn đúng vị trí sau xoay máy |
| HP EliteBook Edge | Mở ZIP đã giải nén và URL, thu nhỏ cửa sổ, bìa đúng tỷ lệ, drag góc và lật trang, nhập/sao lưu ghi chú |
| MacBook Safari/Firefox | Click & Drag, zoom, tìm kiếm, Focus Mode, bookmark, ghi chú và load lại |
| Tất cả | Kiểm tra toàn văn, số liệu, nguồn, không cắt chữ, chữ dễ đọc, màu, lưu khi reload, mở Sổ tay, backup/restore; audio tắt mặc định |

Chưa có trình duyệt headless cài đặt trong môi trường build và chưa test trực tiếp Safari/Apple Pencil. Đây là bản demo/UAT, không phải bản đã nghiệm thu.
