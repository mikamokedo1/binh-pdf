import { useRef, useCallback } from 'react';
import { FileText, FolderOpen } from 'lucide-react';

export default function DropZone({ onFileLoad }) {
  const fileInputRef = useRef(null);
  const dropRef = useRef(null);

  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    dropRef.current?.classList.add('dragover');
  }, []);

  const handleDragLeave = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    dropRef.current?.classList.remove('dragover');
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    dropRef.current?.classList.remove('dragover');
    const file = e.dataTransfer.files[0];
    if (file && file.type === 'application/pdf') {
      readFile(file);
    }
  }, [onFileLoad]);

  const handleFileSelect = useCallback((e) => {
    const file = e.target.files[0];
    if (file) {
      readFile(file);
    }
  }, [onFileLoad]);

  const readFile = (file) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      onFileLoad(new Uint8Array(event.target.result), file.name);
    };
    reader.readAsArrayBuffer(file);
  };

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
          style={{ display: 'inline-flex', alignItems: 'center' }}
        >
          <FolderOpen size={16} style={{ marginRight: 6 }} /> Chọn File
        </button>
        <p className="drop-zone-or">hoặc kéo & thả</p>
        <p className="drop-zone-hint">
          File của bạn không rời khỏi thiết bị. Mọi thứ chạy cục bộ.
        </p>
        <input
          ref={fileInputRef}
          type="file"
          accept="application/pdf"
          onChange={handleFileSelect}
          style={{ display: 'none' }}
          id="file-input"
        />
      </div>
    </div>
  );
}
