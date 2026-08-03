"use client";
import { useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { setSharedPdfFile } from '../store';

export default function HeroDropzone() {
  const router = useRouter();
  const fileInputRef = useRef(null);
  const dropRef = useRef(null);

  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    if (dropRef.current) dropRef.current.style.borderColor = '#4f46e5';
  }, []);

  const handleDragLeave = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    if (dropRef.current) dropRef.current.style.borderColor = '#cbd5e1';
  }, []);

  const processFile = useCallback((file) => {
    if (file && (file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf'))) {
      setSharedPdfFile(file);
      router.push('/edit-pdf');
    } else {
      alert('Vui lòng chọn file PDF.');
    }
  }, [router]);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    if (dropRef.current) dropRef.current.style.borderColor = '#cbd5e1';
    const file = e.dataTransfer.files[0];
    processFile(file);
  }, [processFile]);

  const handleFileSelect = useCallback((e) => {
    const file = e.target.files[0];
    processFile(file);
  }, [processFile]);

  return (
    <div
      ref={dropRef}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onClick={() => fileInputRef.current?.click()}
      style={{
        backgroundColor: 'white',
        border: '3px dashed #cbd5e1',
        borderRadius: '24px',
        padding: '60px 40px',
        cursor: 'pointer',
        transition: 'all 0.2s ease',
        boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
        color: '#1f2937'
      }}
    >
      <div style={{ fontSize: '64px', marginBottom: '20px', textAlign: 'center' }}>📄</div>
      <h2 style={{ fontSize: '1.75rem', fontWeight: '700', marginBottom: '10px', textAlign: 'center' }}>
        Kéo thả file PDF vào đây
      </h2>
      <p style={{ color: '#6b7280', fontSize: '1.1rem', marginBottom: '24px', textAlign: 'center' }}>
        hoặc nhấn để chọn file từ máy tính
      </p>
      <div style={{ textAlign: 'center' }}>
        <span style={{
          display: 'inline-block',
          backgroundColor: '#ef4444',
          color: 'white',
          padding: '16px 32px',
          borderRadius: '9999px',
          fontSize: '1.1rem',
          fontWeight: '600',
          pointerEvents: 'none'
        }}>
          Chọn File PDF
        </span>
      </div>
      <input
        ref={fileInputRef}
        type="file"
        accept="application/pdf"
        onChange={handleFileSelect}
        style={{ display: 'none' }}
      />
    </div>
  );
}
