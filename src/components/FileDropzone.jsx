"use client";
import { useRef, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { setSharedPdfFile, setSharedPdfFiles } from '../store';
import { FileText, Upload, ImageIcon } from 'lucide-react';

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
  multiple = false,
  accept = '.pdf,application/pdf',
  dropzoneTitle = 'Kéo thả file PDF vào đây',
  onFilesSelected,
  icon: Icon = FileText,
}) {
  const router = useRouter();
  const fileInputRef = useRef(null);
  const dropRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const isCallbackMode = typeof onFileLoad === 'function';

  // ---------- File processing ----------
  const processFiles = useCallback((filesList) => {
    if (!filesList || filesList.length === 0) return;

    const files = Array.from(filesList);
    const acceptList = accept ? accept.split(',').map(s => s.trim().toLowerCase()) : [];
    
    const validFiles = files.filter(f => {
      if (acceptList.length === 0) return true;
      const fileType = f.type.toLowerCase();
      const fileName = f.name.toLowerCase();
      return acceptList.some(acc => {
        if (acc.startsWith('.')) return fileName.endsWith(acc);
        if (acc.endsWith('/*')) return fileType.startsWith(acc.replace('/*', ''));
        return fileType === acc;
      });
    });
    
    if (validFiles.length === 0) {
      alert('Định dạng file không được hỗ trợ.');
      return;
    }

    if (typeof onFilesSelected === 'function') {
      onFilesSelected(validFiles);
    } else if (isCallbackMode) {
      // Callback mode: đọc file → trả Uint8Array
      const file = validFiles[0];
      const reader = new FileReader();
      reader.onload = (event) => {
        onFileLoad(new Uint8Array(event.target.result), file.name);
      };
      reader.readAsArrayBuffer(file);
    } else {
      // Redirect mode: lưu store → chuyển trang
      setIsLoading(true);
      if (multiple) {
        setSharedPdfFiles(validFiles);
      } else {
        setSharedPdfFile(validFiles[0]);
      }
      setTimeout(() => {
        router.push(`/${toolId}/editor`);
      }, 400);
    }
  }, [isCallbackMode, onFileLoad, router, toolId, multiple, accept]);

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
    processFiles(e.dataTransfer.files);
  }, [processFiles, isLoading, variant]);

  const handleFileChange = useCallback((e) => {
    if (e.target.files.length > 0) processFiles(e.target.files);
  }, [processFiles]);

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
          <div className="drop-zone-icon"><Icon size={48} /></div>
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
            accept={accept}
            onChange={handleFileChange}
            style={{ display: 'none' }}
            id="file-input"
            multiple={multiple}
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
          <div className="dropzone-title">Đang đọc &amp; xử lý file...</div>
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
      <div className="dropzone-icon"><Icon size={48} /></div>
      <div className="dropzone-title">{dropzoneTitle}</div>
      <div className="dropzone-sub">hoặc nhấn để chọn từ máy tính</div>
      <div className="dropzone-btn">
        <Upload size={16} />
        {uploadLabel}
      </div>
      <input
        ref={fileInputRef}
        type="file"
        accept={accept}
        onChange={handleFileChange}
        style={{ display: 'none' }}
        disabled={isLoading}
        multiple={multiple}
      />
    </div>
  );
}

