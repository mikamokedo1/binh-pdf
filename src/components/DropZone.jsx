import { useRef, useCallback } from 'react';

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
        <div className="drop-zone-icon">📄</div>
        <h1 className="drop-zone-title">Open a PDF File</h1>
        <p className="drop-zone-subtitle">
          Drop your PDF here to start editing text,<br />
          add annotations, and save — all in your browser.
        </p>
        <button
          className="btn btn-primary"
          onClick={() => fileInputRef.current?.click()}
          id="open-pdf-btn"
        >
          <span>📁</span> Choose File
        </button>
        <p className="drop-zone-or">or drag & drop</p>
        <p className="drop-zone-hint">
          Your files never leave your device. Everything runs locally.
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
