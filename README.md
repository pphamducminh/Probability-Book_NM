# Random Paths

Website đồng hành cùng cuốn *Các bài toán xác suất nâng cao về đường đi ngẫu nhiên dành cho học sinh chuyên Toán THCS* (song ngữ Việt–Anh, phiên bản thứ hai). Bạn có thể xoay mô hình 3D của cuốn sách, tìm hiểu về sáu tác giả và theo dõi từng bước đi trong các bài toán.

**[Mở website](https://pphamducminh.github.io/Probability-Book_NM/)** · **[Tra cứu ảnh động](https://pphamducminh.github.io/Probability-Book_NM/#animations)**

## Tra cứu khi đang đọc sách

Nhập mã bài trong sách, chẳng hạn `1.2`, rồi chọn trường hợp muốn xem, chẳng hạn `TH1`. Bấm phát để xem toàn bộ đường đi hoặc kéo thanh bước để dừng ở vị trí cần đối chiếu với lời giải. Thư viện có 202 ảnh động cho 51 bài toán thuộc 7 dạng.

## Sách và tác giả

TS. Lương Duy Nhật Minh là tác giả chính. Phạm Đức Minh là tác giả thứ hai, phụ trách kiểm chứng bài toán bằng lập trình, mô phỏng đường đi bằng ảnh tĩnh và ảnh động, đồng thời xây dựng và duy trì website. Đóng góp của từng thành viên được giới thiệu trong [mục Tác giả](https://pphamducminh.github.io/Probability-Book_NM/#authors).

Ấn bản năm 2026 do NXB Thuận Hóa xuất bản, gồm 425 trang, ISBN 978-632-6263-01-5. [Thông tin từ NXB Thuận Hóa](https://nxbthuanhoa.hue.gov.vn/book/sach-khac/cac-bai-toan-xac-suat-nang-cao-ve-duong-di-ngau-nhien-danh-cho-hoc-sinh-chuyen-toan-thcs-song-ngu-viet-anh-phien-ban-thu-2.html) · [Biểu ghi Thư viện Quốc gia Việt Nam](https://opac.nlv.gov.vn/chi-tiet-tai-lieu/cac-bai-toan-xac-suat-nang-cao-ve-duong-202611302120813201147) · [Thư mục Quốc gia, trang 144](https://nlv.gov.vn/dmdocuments/tmqg-09-2026.pdf#page=144)

## Chạy trên máy

Dùng Node.js 24 và npm. Từ thư mục gốc của repo, chạy:

```sh
npm ci
npm run dev
```

Mở địa chỉ Vite hiển thị trong terminal. Để kiểm tra TypeScript, tạo bản phát hành và xem thử bản vừa tạo, chạy:

```sh
npm run typecheck
npm run build
npm run preview
```

Website dùng React, TypeScript và Vite. Hồ sơ tác giả nằm trong [content/authors](content/authors), danh mục bài trong [content/animations](content/animations), còn mô hình 3D và ảnh động nằm trong [public/content](public/content). Khi có commit mới trên nhánh `main`, [GitHub Actions](.github/workflows/pages.yml) kiểm tra, build và triển khai website lên GitHub Pages.
