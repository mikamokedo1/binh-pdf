import Link from 'next/link';
import FileDropzone from '../components/FileDropzone';
import Header from '../components/Header';
import Footer from '../components/Footer';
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
    image: '/icons/edit-pdf.jpg', path: '/edit-pdf', color: '#4f46e5', bg: '#eef2ff',
  },
  {
    id: 'merge', title: 'Gộp PDF',
    description: 'Kết hợp nhiều file PDF thành một tài liệu duy nhất.',
    image: '/icons/merge-pdf.jpg', path: '/merge-pdf', color: '#059669', bg: '#ecfdf5',
  },
  {
    id: 'split', title: 'Cắt PDF',
    description: 'Tách file PDF thành nhiều file nhỏ theo khoảng trang.',
    image: '/icons/split-pdf.jpg', path: '/split-pdf', color: '#ea580c', bg: '#fff7ed',
  },
  {
    id: 'rotate', title: 'Xoay PDF',
    description: 'Xoay từng trang hoặc tất cả theo 90°, 180°, 270°.',
    image: '/icons/rotate-pdf.jpg', path: '/rotate-pdf', color: '#2563eb', bg: '#eff6ff',
  },
  {
    id: 'delete', title: 'Xóa trang PDF',
    description: 'Chọn và loại bỏ trang không cần thiết khỏi PDF.',
    image: '/icons/delete-pages.jpg', path: '/delete-pages', color: '#dc2626', bg: '#fef2f2',
  },
  {
    id: 'pdf-to-jpg', title: 'PDF sang Ảnh',
    description: 'Chuyển trang PDF thành ảnh JPG/PNG chất lượng cao.',
    image: '/icons/pdf-to-jpg.jpg', path: '/pdf-to-jpg', color: '#7c3aed', bg: '#f5f3ff',
  },
  {
    id: 'jpg-to-pdf', title: 'Ảnh sang PDF',
    description: 'Gộp nhiều ảnh thành một file PDF hoàn chỉnh.',
    image: '/icons/jpg-to-pdf.jpg', path: '/jpg-to-pdf', color: '#0891b2', bg: '#ecfeff',
  },
  {
    id: 'watermark', title: 'Đóng dấu PDF',
    description: 'Thêm watermark bảo vệ bản quyền trên mọi trang.',
    image: '/icons/watermark-pdf.jpg', path: '/watermark-pdf', color: '#8b5cf6', bg: '#f5f3ff',
  },
  {
    id: 'compress', title: 'Nén PDF',
    description: 'Giảm dung lượng file mà vẫn giữ chất lượng tốt.',
    image: '/icons/compress-pdf.jpg', path: '/compress-pdf', color: '#f43f5e', bg: '#fff1f2',
  },
  {
    id: 'reorder', title: 'Sắp xếp trang',
    description: 'Kéo thả để thay đổi thứ tự trang trong PDF.',
    image: '/icons/reorder-pdf.jpg', path: '/reorder-pdf', color: '#0d9488', bg: '#f0fdfa',
  },
  {
    id: 'protect', title: 'Đặt mật khẩu',
    description: 'Mã hóa PDF để ngăn truy cập trái phép.',
    image: '/icons/protect-pdf.jpg', path: '/protect-pdf', color: '#16a34a', bg: '#f0fdf4',
  },
];

export default function Home() {
  return (
    <div className="home-page">
      <Header />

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
          <FileDropzone variant="hero" />
          <div className="trust-bar">
            <div className="trust-item">
              <span className="trust-icon"><svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg></span>
              An toàn tuyệt đối
            </div>
            <div className="trust-item">
              <span className="trust-icon"><svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z"/></svg></span>
              Xử lý tức thì
            </div>
            <div className="trust-item">
              <span className="trust-icon"><svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/></svg></span>
              Không cần đăng ký
            </div>
            <div className="trust-item">
              <span className="trust-icon"><svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 12c-2-2.67-4-4-6-4a4 4 0 1 0 0 8c2 0 4-1.33 6-4Zm0 0c2 2.67 4 4 6 4a4 4 0 0 0 0-8c-2 0-4 1.33-6 4Z"/></svg></span>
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
                  <img src={tool.image} alt={tool.title} width={40} height={40} loading="lazy" style={{ width: 40, height: 40, borderRadius: 8, objectFit: 'cover' }} />
                </div>
                <h3>{tool.title}</h3>
                <p>{tool.description}</p>
                <div className="tool-card-arrow" style={{ background: tool.bg, color: tool.color }}><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg></div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="features-section" id="features">
        <div className="features-inner">
          <div className="feature-item">
            <div className="feature-icon" style={{ background: '#fef2f2' }}><svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/></svg></div>
            <h3>Bảo mật tuyệt đối</h3>
            <p>File PDF không bao giờ rời khỏi thiết bị của bạn. Mọi thao tác xử lý đều diễn ra trên trình duyệt.</p>
          </div>
          <div className="feature-item">
            <div className="feature-icon" style={{ background: '#eff6ff' }}><svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z"/></svg></div>
            <h3>Nhanh chóng</h3>
            <p>Không cần chờ upload hay download. Xử lý tức thì ngay trên máy tính của bạn.</p>
          </div>
          <div className="feature-item">
            <div className="feature-icon" style={{ background: '#f0fdf4' }}><svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg></div>
            <h3>Dễ sử dụng</h3>
            <p>Giao diện trực quan, chỉ cần kéo thả file và chọn công cụ. Không cần hướng dẫn.</p>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
