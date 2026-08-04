"use client";
import { useRef, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { setSharedPdfFile } from '../store';

export default function HeroDropzone() {
  const router = useRouter();
  const fileInputRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);

  const processFile = useCallback((file) => {
    if (file && (file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf'))) {
      setSharedPdfFile(file);
      router.push('/edit-pdf');
    } else {
      alert('Vui lòng chọn file PDF.');
    }
  }, [router]);

  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    processFile(file);
  }, [processFile]);

  return (
    <div
      className={`hero-dropzone ${isDragging ? 'dragging' : ''}`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onClick={() => fileInputRef.current?.click()}
    >
      <div className="dropzone-icon">📄</div>
      <div className="dropzone-title">Kéo thả file PDF vào đây</div>
      <div className="dropzone-sub">hoặc nhấn để chọn từ máy tính</div>
      <div className="dropzone-btn">
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
          <path d="M8 1v10M4 5l4-4 4 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          <path d="M2 12v2h12v-2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
        Chọn File PDF
      </div>
      <input
        ref={fileInputRef}
        type="file"
        accept="application/pdf"
        onChange={(e) => processFile(e.target.files[0])}
        style={{ display: 'none' }}
      />
    </div>
  );
}
