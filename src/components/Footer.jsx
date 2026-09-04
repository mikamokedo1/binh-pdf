import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div className="footer-grid">
          <div className="footer-col brand-col">
            <Link href="/" className="navbar-brand" style={{ marginBottom: 12 }}>
              <img
                src="/favicon.svg"
                alt="SuaPDF"
                className="navbar-brand-icon"
                style={{ width: 32, height: 32, borderRadius: 8, objectFit: 'contain' }}
              />
              SuaPDF
            </Link>
            <p className="footer-desc">
              Công cụ chỉnh sửa và xử lý file PDF trực tuyến miễn phí hàng đầu. An toàn 100%, xử lý trực tiếp trên trình duyệt của bạn.
            </p>
          </div>

          <div className="footer-col">
            <h4>Công cụ phổ biến</h4>
            <ul>
              <li><Link href="/edit-pdf">Chỉnh sửa PDF</Link></li>
              <li><Link href="/merge-pdf">Gộp PDF</Link></li>
              <li><Link href="/split-pdf">Cắt PDF</Link></li>
              <li><Link href="/compress-pdf">Nén PDF</Link></li>
              <li><Link href="/pdf-to-jpg">PDF sang Ảnh</Link></li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>Công cụ khác</h4>
            <ul>
              <li><Link href="/watermark-pdf">Đóng dấu PDF</Link></li>
              <li><Link href="/rotate-pdf">Xoay PDF</Link></li>
              <li><Link href="/delete-pages">Xóa trang PDF</Link></li>
              <li><Link href="/reorder-pdf">Sắp xếp trang</Link></li>
              <li><Link href="/protect-pdf">Đặt mật khẩu PDF</Link></li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>Giới thiệu & Hỗ trợ</h4>
            <ul>
              <li><Link href="/#features">Tính năng nổi bật</Link></li>
              <li><a href="mailto:support@suapdf.com">Liên hệ hỗ trợ</a></li>
              <li><Link href="/chinh-sach-bao-mat">Chính sách bảo mật</Link></li>
              <li><Link href="/dieu-khoan-su-dung">Điều khoản sử dụng</Link></li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <p>© 2026 SuaPDF.com — Công cụ PDF trực tuyến miễn phí.</p>
        </div>
      </div>
    </footer>
  );
}
