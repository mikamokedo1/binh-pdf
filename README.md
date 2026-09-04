# SuaPDF.com — Sửa PDF Miễn Phí Trực Tuyến

Nền tảng công cụ chỉnh sửa, xử lý và tối ưu hóa file PDF trực tuyến hàng đầu Việt Nam. **100% xử lý an toàn trên trình duyệt (client-side)**, không bao giờ tải file lên máy chủ.

---

## 🚀 Tính Năng Chính

Hệ thống bao gồm 11 công cụ PDF chuyên nghiệp:

1. **Chỉnh Sửa PDF (`/edit-pdf`):** Thêm văn bản, sửa nội dung trích xuất tự động, chèn ảnh, đóng dấu chữ ký, vẽ tự do, tạo hình khối và tô sáng (highlight).
2. **Gộp PDF (`/merge-pdf`):** Kết hợp nhiều tài liệu PDF thành một file duy nhất với tính năng sắp xếp thứ tự trực quan.
3. **Cắt & Tách PDF (`/split-pdf`):** Tách PDF theo khoảng trang, tách mỗi N trang hoặc từng trang riêng lẻ. Tự động đóng gói file `.zip` khi tách nhiều file.
4. **Nén PDF (`/compress-pdf`):** Giảm dung lượng file với 3 mức tùy chọn (Nén mạnh, Cân bằng, Chất lượng cao).
5. **PDF sang Ảnh (`/pdf-to-jpg`):** Chuyển đổi các trang PDF thành ảnh JPG/PNG sắc nét, tự động nén `.zip` tải về thuận tiện.
6. **Ảnh sang PDF (`/jpg-to-pdf`):** Ghép nhiều ảnh (JPG, PNG) thành một file tài liệu PDF hoàn chỉnh.
7. **Xoay PDF (`/rotate-pdf`):** Xoay từng trang hoặc toàn bộ tài liệu 90°, 180°, 270°.
8. **Xóa Trang PDF (`/delete-pages`):** Chọn và loại bỏ các trang không mong muốn.
9. **Đóng Dấu Bản Quyền (`/watermark-pdf`):** Chèn watermark văn bản chìm bảo vệ bản quyền (vị trí trung tâm hoặc lặp dạng lưới gạch).
10. **Sắp Xếp Trang (`/reorder-pdf`):** Kéo thả hoán đổi thứ tự các trang trong file PDF.
11. **Bảo Vệ PDF (`/protect-pdf`):** Mã hóa mật khẩu người dùng và thiết lập phân quyền in ấn / sao chép bằng chuẩn AES.

---

## 🛡️ Kiến Trúc Bảo Mật Client-Side

- **Zero Server Upload:** Toàn bộ quá trình giải mã, render canvas, thao tác nhúng font và xuất file PDF diễn ra trực tiếp trong RAM trình duyệt của người dùng thông qua JavaScript và WebAssembly.
- **Bảo mật dữ liệu cá nhân:** Phù hợp tuyệt đối cho tài liệu nhạy cảm như hợp đồng kinh doanh, sao kê ngân hàng, giấy tờ tùy thân (CCCD), tài liệu mật.

---

## 💻 Công Nghệ Sử Dụng

- **Framework:** Next.js 16 (App Router, Turbopack)
- **UI Library:** React 19, Lucide React
- **PDF Engines:**
  - `pdf-lib`: Thao tác cấu trúc PDF, nhúng font tiếng Việt, copy/merge/split trang, watermark.
  - `@pdf-lib/fontkit`: Nhúng font OpenType/TrueType Unicode (Arimo / Noto Sans).
  - `pdfjs-dist`: Render PDF hiển thị lên HTML5 Canvas, trích xuất text và tọa độ ký tự.
  - `@pdfsmaller/pdf-encrypt-lite`: Mã hóa mật khẩu bảo vệ PDF.
  - `jszip`: Tự động nén nhiều file xuất thành định dạng `.zip`.

---

## 🛠️ Cài Đặt & Chạy Dự Án

### 1. Cài đặt dependencies
```bash
npm install
```

### 2. Chạy môi trường Development
```bash
npm run dev
```
Truy cập: `http://localhost:3000`

### 3. Kiểm tra mã nguồn (Linting)
```bash
npm run lint
```

### 4. Build Production
```bash
npm run build
```

### 5. Chạy Production Server
```bash
npm run start
```

---

## ⚙️ Biến Môi Trường (Environment Variables)

Sao chép `.env.example` thành `.env.local` và điền cấu hình nếu cần:
```env
# Google Analytics 4 (Tùy chọn)
NEXT_PUBLIC_GA_ID=G-XXXXXXXXXX
```

---

## 📄 Bản Quyền & Giấy Phép

Phát triển bởi đội ngũ **SuaPDF.com**. Bản quyền © 2026. Mọi quyền được bảo lưu.
