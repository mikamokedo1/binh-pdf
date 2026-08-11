"use client";
import { useRef, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { setSharedPdfFile } from '../store';
import { FileText, Upload } from 'lucide-react';

export default function HeroDropzone() {
  const router = useRouter();
  const fileInputRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const processFile = useCallback((file) => {
    if (file && (file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf'))) {
      setIsLoading(true);
      setSharedPdfFile(file);
      // Small timeout to display smooth loading animation before page transition
      setTimeout(() => {
        router.push('/edit-pdf/editor');
      }, 400);
    } else {
      alert('Vui lòng chọn file PDF.');
    }
  }, [router]);

  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isLoading) setIsDragging(true);
  }, [isLoading]);

  const handleDragLeave = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (isLoading) return;
    const file = e.dataTransfer.files[0];
    processFile(file);
  }, [processFile, isLoading]);

  return (
    <div
      className={`hero-dropzone ${isDragging ? 'dragging' : ''} ${isLoading ? 'loading' : ''}`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onClick={() => !isLoading && fileInputRef.current?.click()}
    >
      {isLoading ? (
        <div className="dropzone-loading">
          <div className="spinner-icon" />
          <div className="dropzone-title">Đang đọc & xử lý file PDF...</div>
          <div className="dropzone-sub">Đang chuyển sang trang chỉnh sửa</div>
        </div>
      ) : (
        <>
          <div className="dropzone-icon"><FileText size={48} /></div>
          <div className="dropzone-title">Kéo thả file PDF vào đây</div>
          <div className="dropzone-sub">hoặc nhấn để chọn từ máy tính</div>
          <div className="dropzone-btn">
            <Upload size={16} />
            Chọn File PDF
          </div>
        </>
      )}
      <input
        ref={fileInputRef}
        type="file"
        accept="application/pdf"
        onChange={(e) => processFile(e.target.files[0])}
        style={{ display: 'none' }}
        disabled={isLoading}
      />
    </div>
  );
}
