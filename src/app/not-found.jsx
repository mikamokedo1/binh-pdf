import Link from 'next/link';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { FileQuestion, ArrowLeft, Home, Edit3, Merge, Scissors, Minimize2 } from 'lucide-react';
import './home.css';

export const metadata = {
  title: '404 - Không Tìm Thấy Trang | SuaPDF.com',
  description: 'Trang bạn yêu cầu không tồn tại hoặc đã bị chuyển hướng. Vui lòng quay lại trang chủ SuaPDF.com.',
};

const popularTools = [
  { title: 'Chỉnh sửa PDF', path: '/edit-pdf', icon: Edit3, color: '#4f46e5' },
  { title: 'Gộp nhiều PDF', path: '/merge-pdf', icon: Merge, color: '#059669' },
  { title: 'Cắt nhỏ file PDF', path: '/split-pdf', icon: Scissors, color: '#ea580c' },
  { title: 'Nén giảm dung lượng', path: '/compress-pdf', icon: Minimize2, color: '#f43f5e' },
];

export default function NotFound() {
  return (
    <div className="home-page" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', backgroundColor: '#fafbfc' }}>
      <Header />

      <main style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '60px 20px' }}>
        <div style={{ maxWidth: '580px', width: '100%', textAlign: 'center' }}>
          <div
            style={{
              width: 88,
              height: 88,
              borderRadius: 24,
              backgroundColor: '#fee2e2',
              color: '#ef4444',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 24px',
            }}
          >
            <FileQuestion size={44} />
          </div>

          <h1 style={{ fontSize: '2.5rem', fontWeight: 800, color: '#0f172a', marginBottom: 12 }}>
            404 — Không Tìm Thấy Trang
          </h1>
          <p style={{ fontSize: '1.05rem', color: '#64748b', lineHeight: 1.6, marginBottom: 32 }}>
            Đường dẫn bạn truy cập không tồn tại hoặc đã được thay đổi. Hãy kiểm tra lại địa chỉ hoặc sử dụng các công cụ dưới đây.
          </p>

          <div style={{ display: 'flex', justifyContent: 'center', gap: 12, marginBottom: 40, flexWrap: 'wrap' }}>
            <Link
              href="/"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                backgroundColor: '#2563eb',
                color: '#ffffff',
                padding: '12px 24px',
                borderRadius: 12,
                fontWeight: 600,
                fontSize: '1rem',
                textDecoration: 'none',
                boxShadow: '0 4px 12px rgba(37,99,235,0.25)',
              }}
            >
              <Home size={18} /> Về Trang Chủ
            </Link>
          </div>

          <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: 28, textAlign: 'left' }}>
            <p style={{ fontSize: '0.875rem', fontWeight: 600, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 16, textAlign: 'center' }}>
              Hoặc chọn nhanh công cụ phổ biến
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
              {popularTools.map((tool) => {
                const IconComponent = tool.icon;
                return (
                  <Link
                    key={tool.path}
                    href={tool.path}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 12,
                      padding: '12px 16px',
                      backgroundColor: '#ffffff',
                      borderRadius: 12,
                      border: '1px solid #e2e8f0',
                      textDecoration: 'none',
                      color: '#1e293b',
                      fontWeight: 500,
                      fontSize: '0.95rem',
                      transition: 'all 0.2s ease',
                    }}
                  >
                    <div style={{ color: tool.color, display: 'flex', alignItems: 'center' }}>
                      <IconComponent size={20} />
                    </div>
                    <span>{tool.title}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
