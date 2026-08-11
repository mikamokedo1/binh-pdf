"use client";
import { useRef, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { setSharedPdfFile } from '../store';
import { FileText, Upload } from 'lucide-react';

/**
 * FileDropzone — Component kéo-thả file PDF dùng chung.
 *
 * 2 chế độ hoạt động:
 *   1. Redirect mode (mặc định): lưu file vào store → redirect tới /{toolId}/editor
 *   2. Callback mode: khi truyền prop `onFileLoad`, đọc file → gọi onFileLoad(Uint8Array, fileName)
 *
 * Props:
 * - onFileLoad:   (uint8Array, fileName) => void  — bật callback mode
 * - toolId:       string  — đường dẫn redirect (mặc định 'edit-pdf')
 * - color:        string  — màu chủ đạo (mặc định '#ef4444')
 * - uploadLabel:  string  — nhãn nút upload (mặc định 'Chọn File PDF')
 * - variant:      'hero' | 'tool' | 'editor' — kiểu giao diện (mặc định 'tool')
 */
export default function FileDropzone({
  onFileLoad,
  toolId = 'edit-pdf',
  color = '#ef4444',
  uploadLabel = 'Chọn File PDF',
  variant = 'tool',
}) {
  const router = useRouter();
  const fileInputRef = useRef(null);
  const dropRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const isCallbackMode = typeof onFileLoad === 'function';

  // ---------- File processing ----------
  const processFile = useCallback((file) => {
    if (!file) return;

    const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
    if (!isPdf) {
      alert('Vui lòng chọn file PDF.');
      return;
    }

    if (isCallbackMode) {
      // Callback mode: đọc file → trả Uint8Array
      const reader = new FileReader();
      reader.onload = (event) => {
        onFileLoad(new Uint8Array(event.target.result), file.name);
      };
      reader.readAsArrayBuffer(file);
    } else {
      // Redirect mode: lưu store → chuyển trang
      setIsLoading(true);
      setSharedPdfFile(file);
      setTimeout(() => {
        router.push(`/${toolId}/editor`);
      }, 400);
    }
  }, [isCallbackMode, onFileLoad, router, toolId]);

  // ---------- Drag handlers ----------
  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    if (isLoading) return;
    if (variant === 'editor') {
      dropRef.current?.classList.add('dragover');
    } else {
      setIsDragging(true);
    }
  }, [isLoading, variant]);

  const handleDragLeave = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    if (variant === 'editor') {
      dropRef.current?.classList.remove('dragover');
    } else {
      setIsDragging(false);
    }
  }, [variant]);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    if (variant === 'editor') {
      dropRef.current?.classList.remove('dragover');
    } else {
      setIsDragging(false);
    }
    if (isLoading) return;
    const file = e.dataTransfer.files[0];
    processFile(file);
  }, [processFile, isLoading, variant]);

  const handleFileChange = useCallback((e) => {
    const file = e.target.files[0];
    if (file) processFile(file);
  }, [processFile]);

  // ---------- Variant: editor (giống DropZone cũ) ----------
  if (variant === 'editor') {
    return (
      <div
        className="drop-zone"
        ref={dropRef}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <div className="drop-zone-inner">
          <div className="drop-zone-icon"><FileText size={48} /></div>
          <h1 className="drop-zone-title">Mở File PDF</h1>
          <p className="drop-zone-subtitle">
            Kéo thả file PDF vào đây để bắt đầu chỉnh sửa văn bản,<br />
            thêm chú thích và lưu — tất cả ngay trên trình duyệt.
          </p>
          <button
            className="btn btn-primary"
            onClick={() => fileInputRef.current?.click()}
            id="open-pdf-btn"
          >
            <span>📁</span> Chọn File
          </button>
          <p className="drop-zone-or">hoặc kéo &amp; thả</p>
          <p className="drop-zone-hint">
            File của bạn không rời khỏi thiết bị. Mọi thứ chạy cục bộ.
          </p>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/pdf"
            onChange={handleFileChange}
            style={{ display: 'none' }}
            id="file-input"
          />
        </div>
      </div>
    );
  }

  // ---------- Variant: hero / tool (loading state) ----------
  if (isLoading) {
    return (
      <div className={`hero-dropzone loading`}>
        <div className="dropzone-loading">
          <div className="spinner-icon" />
          <div className="dropzone-title">Đang đọc &amp; xử lý file PDF...</div>
          <div className="dropzone-sub">Đang chuyển sang trang chỉnh sửa</div>
        </div>
      </div>
    );
  }

  // ---------- Variant: hero / tool (normal state) ----------
  return (
    <div
      className={`hero-dropzone ${isDragging ? 'dragging' : ''}`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onClick={() => !isLoading && fileInputRef.current?.click()}
    >
      <div className="dropzone-icon"><FileText size={48} /></div>
      <div className="dropzone-title">Kéo thả file PDF vào đây</div>
      <div className="dropzone-sub">hoặc nhấn để chọn từ máy tính</div>
      <div className="dropzone-btn">
        <Upload size={16} />
        {uploadLabel}
      </div>
      <input
        ref={fileInputRef}
        type="file"
        accept="application/pdf"
        onChange={handleFileChange}
        style={{ display: 'none' }}
        disabled={isLoading}
      />
    </div>
  );
}

