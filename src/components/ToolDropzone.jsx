"use client";
import { useRef, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { setSharedPdfFile } from '../store';
import { FileText } from 'lucide-react';

/**
 * ToolDropzone — Client-side Dropzone cho trang SEO Landing.
 * Khi user drop/chọn file → lưu vào store → redirect sang /toolId/editor
 */
export default function ToolDropzone({ toolId, color = '#ef4444', uploadLabel = 'Chọn File PDF' }) {
  const router = useRouter();
  const fileInputRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const processFile = useCallback((file) => {
    if (file && (file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf'))) {
      setIsLoading(true);
      setSharedPdfFile(file);
      setTimeout(() => {
        router.push(`/${toolId}/editor`);
      }, 400);
    } else {
      alert('Vui lòng chọn file PDF.');
    }
  }, [router, toolId, setSharedPdfFile]);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) processFile(file);
  }, [processFile]);

  const handleFileChange = useCallback((e) => {
    const file = e.target.files[0];
    if (file) processFile(file);
  }, [processFile]);

  if (isLoading) {
    return (
      <div style={{
        maxWidth: '480px', margin: '0 auto', padding: '48px 32px',
        border: `2px solid ${color}`, borderRadius: '20px',
        backgroundColor: '#ffffff', textAlign: 'center',
        boxShadow: `0 8px 32px ${color}20`,
      }}>
        <div className="loading-spinner" style={{
          width: 48, height: 48, border: `4px solid #e2e8f0`,
          borderTopColor: color, borderRadius: '50%',
          animation: 'spin 0.8s linear infinite', margin: '0 auto 16px',
        }} />
        <div style={{ fontWeight: '600', color: '#1e293b' }}>Đang tải file...</div>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  return (
    <div
      onClick={() => fileInputRef.current?.click()}
      onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
      style={{
        maxWidth: '480px', margin: '0 auto', padding: '48px 32px',
        border: `2px dashed ${isDragging ? color : '#cbd5e1'}`,
        borderRadius: '20px', backgroundColor: isDragging ? `${color}08` : '#ffffff',
        cursor: 'pointer', transition: 'all 0.3s ease',
        boxShadow: isDragging ? `0 8px 32px ${color}20` : '0 4px 24px rgba(0,0,0,0.04)',
        transform: isDragging ? 'translateY(-2px)' : 'none',
        textAlign: 'center',
      }}
      onMouseEnter={e => {
        if (!isDragging) {
          e.currentTarget.style.borderColor = color;
          e.currentTarget.style.boxShadow = `0 8px 32px ${color}20`;
          e.currentTarget.style.transform = 'translateY(-2px)';
        }
      }}
      onMouseLeave={e => {
        if (!isDragging) {
          e.currentTarget.style.borderColor = '#cbd5e1';
          e.currentTarget.style.boxShadow = '0 4px 24px rgba(0,0,0,0.04)';
          e.currentTarget.style.transform = 'translateY(0)';
        }
      }}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept="application/pdf"
        onChange={handleFileChange}
        style={{ display: 'none' }}
      />
      <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 16 }}><FileText size={48} /></div>
      <div style={{ fontSize: '1.1rem', fontWeight: '600', color: '#1e293b', marginBottom: 6 }}>
        Kéo thả file PDF vào đây
      </div>
      <div style={{ fontSize: '0.9rem', color: '#94a3b8', marginBottom: 24 }}>
        hoặc nhấn để chọn từ máy tính
      </div>
      <span style={{
        display: 'inline-flex', alignItems: 'center', gap: 8,
        padding: '14px 32px', background: `linear-gradient(135deg, ${color}, ${color}cc)`,
        color: 'white', borderRadius: 12, fontSize: '1rem',
        fontWeight: '600', boxShadow: `0 4px 16px ${color}40`,
      }}>
        {uploadLabel}
      </span>
    </div>
  );
}
