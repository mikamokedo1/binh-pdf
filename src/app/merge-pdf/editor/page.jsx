"use client";
import React, { useState, useRef } from 'react';
import { PDFDocument } from 'pdf-lib';
import Header from '../../../components/Header';
import Footer from '../../../components/Footer';
import '../../home.css';
import { FileText, ArrowUp, ArrowDown } from 'lucide-react';

export default function MergePdfEditorPage() {
  const [files, setFiles] = useState([]);
  const [isMerging, setIsMerging] = useState(false);
  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    const selectedFiles = Array.from(e.target.files);
    const pdfFiles = selectedFiles.filter(f => f.type === 'application/pdf' || f.name.toLowerCase().endsWith('.pdf'));
    setFiles(prev => [...prev, ...pdfFiles.map(file => ({ id: Math.random().toString(), file }))]);
  };

  const handleRemove = (id) => {
    setFiles(files.filter(f => f.id !== id));
  };

  const moveUp = (index) => {
    if (index === 0) return;
    const newFiles = [...files];
    const temp = newFiles[index - 1];
    newFiles[index - 1] = newFiles[index];
    newFiles[index] = temp;
    setFiles(newFiles);
  };

  const moveDown = (index) => {
    if (index === files.length - 1) return;
    const newFiles = [...files];
    const temp = newFiles[index + 1];
    newFiles[index + 1] = newFiles[index];
    newFiles[index] = temp;
    setFiles(newFiles);
  };

  const handleMerge = async () => {
    if (files.length < 2) return alert("Vui lòng chọn ít nhất 2 file PDF để gộp.");
    setIsMerging(true);
    try {
      const mergedPdf = await PDFDocument.create();
      for (const { file } of files) {
        const arrayBuffer = await file.arrayBuffer();
        const pdf = await PDFDocument.load(arrayBuffer);
        const copiedPages = await mergedPdf.copyPages(pdf, pdf.getPageIndices());
        copiedPages.forEach((page) => mergedPdf.addPage(page));
      }
      const mergedPdfFile = await mergedPdf.save();
      const blob = new Blob([mergedPdfFile], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `da-gop-${Date.now()}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error(error);
      alert("Có lỗi xảy ra khi gộp PDF. Vui lòng đảm bảo các file không bị đặt mật khẩu.");
    } finally {
      setIsMerging(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#fafbfc', fontFamily: 'sans-serif', display: 'flex', flexDirection: 'column' }}>
      <Header />

      <main style={{ maxWidth: '800px', margin: '40px auto', padding: '0 20px', flex: 1, width: '100%' }}>
        <div style={{ textAlign: 'center', marginBottom: '30px' }}>
          <h1 style={{ fontSize: '2rem', fontWeight: '800', color: '#111827', marginBottom: '10px' }}>Gộp nhiều file PDF</h1>
          <p style={{ color: '#6b7280' }}>Sắp xếp thứ tự và kết hợp các file PDF của bạn lại với nhau ngay trên trình duyệt.</p>
        </div>

        {/* Upload Area */}
        <div 
          onClick={() => fileInputRef.current.click()}
          style={{ 
            border: '2px dashed #cbd5e1', 
            borderRadius: '16px', 
            padding: '40px', 
            textAlign: 'center',
            backgroundColor: 'white',
            cursor: 'pointer',
            transition: 'border-color 0.2s',
            marginBottom: '24px'
          }}
          onMouseEnter={(e) => e.currentTarget.style.borderColor = '#059669'}
          onMouseLeave={(e) => e.currentTarget.style.borderColor = '#cbd5e1'}
        >
          <div style={{ fontSize: '48px', marginBottom: '16px' }}>📂</div>
          <h3 style={{ fontSize: '1.25rem', fontWeight: '600', margin: '0 0 8px 0' }}>Nhấn để chọn file PDF</h3>
          <p style={{ color: '#94a3b8', margin: 0 }}>Bạn có thể chọn nhiều file cùng lúc</p>
          <input 
            type="file" 
            multiple 
            accept="application/pdf" 
            ref={fileInputRef} 
            onChange={handleFileChange}
            style={{ display: 'none' }}
          />
        </div>

        {/* File List */}
        {files.length > 0 && (
          <div style={{ backgroundColor: 'white', borderRadius: '16px', padding: '24px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
            <h4 style={{ margin: '0 0 16px 0', fontSize: '1.1rem', borderBottom: '1px solid #e5e7eb', paddingBottom: '12px' }}>
              File đã chọn ({files.length})
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '24px' }}>
              {files.map((fileObj, index) => (
                <div key={fileObj.id} style={{ display: 'flex', alignItems: 'center', padding: '12px', border: '1px solid #e5e7eb', borderRadius: '8px', backgroundColor: '#f8fafc' }}>
                  <div style={{ marginRight: '16px', color: '#64748b', display: 'flex', alignItems: 'center' }}><FileText size={20} /></div>
                  <div style={{ flex: 1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', fontWeight: '500' }}>
                    {fileObj.file.name}
                  </div>
                  <div style={{ display: 'flex', gap: '8px', marginLeft: '16px' }}>
                    <button onClick={(e) => { e.stopPropagation(); moveUp(index); }} disabled={index === 0} style={{ padding: '6px', cursor: index === 0 ? 'not-allowed' : 'pointer', borderRadius: '4px', border: '1px solid #e5e7eb', backgroundColor: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><ArrowUp size={14} /></button>
                    <button onClick={(e) => { e.stopPropagation(); moveDown(index); }} disabled={index === files.length - 1} style={{ padding: '6px', cursor: index === files.length - 1 ? 'not-allowed' : 'pointer', borderRadius: '4px', border: '1px solid #e5e7eb', backgroundColor: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><ArrowDown size={14} /></button>
                    <button onClick={(e) => { e.stopPropagation(); handleRemove(fileObj.id); }} style={{ padding: '6px', cursor: 'pointer', borderRadius: '4px', border: 'none', backgroundColor: '#fee2e2', color: '#ef4444', marginLeft: '8px' }}>Xóa</button>
                  </div>
                </div>
              ))}
            </div>

            <button 
              onClick={handleMerge}
              disabled={isMerging || files.length < 2}
              style={{
                width: '100%',
                padding: '16px',
                backgroundColor: files.length < 2 ? '#9ca3af' : '#059669',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                fontSize: '1.1rem',
                fontWeight: '600',
                cursor: files.length < 2 ? 'not-allowed' : 'pointer',
                transition: 'background-color 0.2s'
              }}
            >
              {isMerging ? 'Đang gộp PDF...' : '🔗 Gộp PDF ngay'}
            </button>
            {files.length < 2 && (
              <p style={{ textAlign: 'center', color: '#ef4444', marginTop: '12px', fontSize: '0.9rem' }}>
                Vui lòng chọn thêm ít nhất 1 file nữa để gộp.
              </p>
            )}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
