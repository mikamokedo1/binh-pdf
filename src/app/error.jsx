'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { AlertTriangle, RefreshCw, Home } from 'lucide-react';
import './home.css';

export default function Error({ error, reset }) {
  useEffect(() => {
    // Log error to monitoring if available
    console.error('Next.js Client Error:', error);
  }, [error]);

  return (
    <div className="home-page" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', backgroundColor: '#fafbfc' }}>
      <Header />

      <main style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '60px 20px' }}>
        <div style={{ maxWidth: '520px', width: '100%', textAlign: 'center', backgroundColor: '#ffffff', padding: '40px 32px', borderRadius: 20, boxShadow: '0 4px 24px rgba(0,0,0,0.05)', border: '1px solid #f1f5f9' }}>
          <div
            style={{
              width: 72,
              height: 72,
              borderRadius: 20,
              backgroundColor: '#fef2f2',
              color: '#dc2626',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 20px',
            }}
          >
            <AlertTriangle size={36} />
          </div>

          <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: '#0f172a', marginBottom: 12 }}>
            Đã Xảy Ra Sự Cố
          </h1>
          <p style={{ fontSize: '0.95rem', color: '#64748b', lineHeight: 1.6, marginBottom: 28 }}>
            Ứng dụng gặp lỗi không mong muốn khi xử lý. Điều này có thể do định dạng file không tương thích hoặc giới hạn bộ nhớ trình duyệt.
          </p>

          <div style={{ display: 'flex', justifyContent: 'center', gap: 12, flexWrap: 'wrap' }}>
            <button
              onClick={() => reset()}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                backgroundColor: '#2563eb',
                color: '#ffffff',
                padding: '12px 20px',
                borderRadius: 10,
                fontWeight: 600,
                fontSize: '0.95rem',
                border: 'none',
                cursor: 'pointer',
              }}
            >
              <RefreshCw size={16} /> Thử lại
            </button>
            <Link
              href="/"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                backgroundColor: '#f1f5f9',
                color: '#334155',
                padding: '12px 20px',
                borderRadius: 10,
                fontWeight: 600,
                fontSize: '0.95rem',
                textDecoration: 'none',
              }}
            >
              <Home size={16} /> Về Trang Chủ
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
