import Link from 'next/link';
import HeroDropzone from '../components/HeroDropzone';
import './home.css';

export const metadata = {
  title: 'SuaPDF.com - Sửa PDF Miễn Phí Trực Tuyến | Chỉnh sửa, Gộp, Cắt PDF',
  description: 'Sửa PDF trực tuyến miễn phí. Chỉnh sửa, gộp, cắt, xoay, nén file PDF ngay trên trình duyệt. An toàn 100%, không upload lên server.',
  alternates: { canonical: 'https://suapdf.com' },
};

const tools = [
  {
    id: 'edit', title: 'Chỉnh sửa PDF',
    description: 'Thêm văn bản, ký tên, chèn ảnh, vẽ tự do trên file PDF.',
    icon: '✍️', path: '/edit-pdf', color: '#4f46e5', bg: '#eef2ff',
  },
  {
    id: 'merge', title: 'Gộp PDF',
    description: 'Kết hợp nhiều file PDF thành một tài liệu duy nhất.',
    icon: '🔗', path: '/merge-pdf', color: '#059669', bg: '#ecfdf5',
  },
  {
    id: 'split', title: 'Cắt PDF',
    description: 'Tách file PDF thành nhiều file nhỏ theo khoảng trang.',
    icon: '✂️', path: '/split-pdf', color: '#ea580c', bg: '#fff7ed',
  },
  {
    id: 'rotate', title: 'Xoay PDF',
    description: 'Xoay từng trang hoặc tất cả theo 90°, 180°, 270°.',
    icon: '🔄', path: '/rotate-pdf', color: '#2563eb', bg: '#eff6ff',
  },
  {
    id: 'delete', title: 'Xóa trang PDF',
    description: 'Chọn và loại bỏ trang không cần thiết khỏi PDF.',
    icon: '🗑️', path: '/delete-pages', color: '#dc2626', bg: '#fef2f2',
  },
  {
    id: 'pdf-to-jpg', title: 'PDF sang Ảnh',
    description: 'Chuyển trang PDF thành ảnh JPG/PNG chất lượng cao.',
    icon: '🖼️', path: '/pdf-to-jpg', color: '#7c3aed', bg: '#f5f3ff',
  },
  {
    id: 'jpg-to-pdf', title: 'Ảnh sang PDF',
    description: 'Gộp nhiều ảnh thành một file PDF hoàn chỉnh.',
    icon: '📸', path: '/jpg-to-pdf', color: '#0891b2', bg: '#ecfeff',
  },
  {
    id: 'watermark', title: 'Đóng dấu PDF',
    description: 'Thêm watermark bảo vệ bản quyền trên mọi trang.',
    icon: '💧', path: '/watermark-pdf', color: '#8b5cf6', bg: '#f5f3ff',
  },
  {
    id: 'compress', title: 'Nén PDF',
    description: 'Giảm dung lượng file mà vẫn giữ chất lượng tốt.',
    icon: '📦', path: '/compress-pdf', color: '#f43f5e', bg: '#fff1f2',
  },
  {
    id: 'reorder', title: 'Sắp xếp trang',
    description: 'Kéo thả để thay đổi thứ tự trang trong PDF.',
    icon: '🔀', path: '/reorder-pdf', color: '#0d9488', bg: '#f0fdfa',
  },
  {
    id: 'protect', title: 'Đặt mật khẩu',
    description: 'Mã hóa PDF để ngăn truy cập trái phép.',
    icon: '🔒', path: '/protect-pdf', color: '#16a34a', bg: '#f0fdf4',
  },
];

export default function Home() {
  return (
    <div className="home-page">
      {/* Navbar */}
      <nav className="navbar">
        <div className="navbar-inner">
          <Link href="/" className="navbar-brand">
            <img src="/favicon.jpg" alt="SuaPDF" className="navbar-brand-icon" style={{ width: 36, height: 36, borderRadius: 10, objectFit: 'cover' }} />
            SuaPDF
          </Link>
          <div className="navbar-links">
            <Link href="#tools" className="navbar-link">Công cụ</Link>
            <Link href="#features" className="navbar-link">Tính năng</Link>
            <Link href="/edit-pdf" className="navbar-link navbar-cta">Bắt đầu miễn phí</Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="hero">
        <div className="hero-inner">
          <div className="hero-badge">
            <span className="hero-badge-dot" />
            100% miễn phí · Xử lý trên trình duyệt
          </div>
          <h1>
            Mọi công cụ PDF<br />bạn cần, <span>miễn phí</span>
          </h1>
          <p className="hero-subtitle">
            Chỉnh sửa, gộp, cắt, nén và bảo vệ file PDF ngay trên trình duyệt.
            Không cần cài đặt, không upload lên server.
          </p>
          <HeroDropzone />
          <div className="trust-bar">
            <div className="trust-item">
              <span className="trust-icon">🔒</span>
              An toàn tuyệt đối
            </div>
            <div className="trust-item">
              <span className="trust-icon">⚡</span>
              Xử lý tức thì
            </div>
            <div className="trust-item">
              <span className="trust-icon">🌐</span>
              Không cần đăng ký
            </div>
            <div className="trust-item">
              <span className="trust-icon">♾️</span>
              Không giới hạn
            </div>
          </div>
        </div>
      </section>

      {/* Tools Grid */}
      <section className="tools-section" id="tools">
        <div className="tools-inner">
          <div className="tools-header">
            <h2>Tất cả công cụ PDF</h2>
            <p>11 công cụ chuyên nghiệp, hoạt động hoàn toàn trên trình duyệt của bạn.</p>
          </div>
          <div className="tools-grid">
            {tools.map((tool) => (
              <Link href={tool.path} key={tool.id} className="tool-card" style={{ '--card-color': tool.color }}>
                <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '3px', background: `linear-gradient(90deg, ${tool.color}, ${tool.color}88)`, opacity: 0, transition: 'opacity 0.3s' }} className="tool-card-bar" />
                <div className="tool-card-icon" style={{ backgroundColor: tool.bg }}>
                  {tool.icon}
                </div>
                <h3>{tool.title}</h3>
                <p>{tool.description}</p>
                <div className="tool-card-arrow" style={{ background: tool.bg, color: tool.color }}>→</div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="features-section" id="features">
        <div className="features-inner">
          <div className="feature-item">
            <div className="feature-icon" style={{ background: '#fef2f2' }}>🛡️</div>
            <h3>Bảo mật tuyệt đối</h3>
            <p>File PDF không bao giờ rời khỏi thiết bị của bạn. Mọi thao tác xử lý đều diễn ra trên trình duyệt.</p>
          </div>
          <div className="feature-item">
            <div className="feature-icon" style={{ background: '#eff6ff' }}>⚡</div>
            <h3>Nhanh chóng</h3>
            <p>Không cần chờ upload hay download. Xử lý tức thì ngay trên máy tính của bạn.</p>
          </div>
          <div className="feature-item">
            <div className="feature-icon" style={{ background: '#f0fdf4' }}>🎯</div>
            <h3>Dễ sử dụng</h3>
            <p>Giao diện trực quan, chỉ cần kéo thả file và chọn công cụ. Không cần hướng dẫn.</p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="site-footer">
        <p>© 2026 SuaPDF.com — Sửa PDF trực tuyến miễn phí.</p>
      </footer>
    </div>
  );
}
