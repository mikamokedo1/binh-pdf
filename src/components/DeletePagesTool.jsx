'use client';

import { useState, useRef } from 'react';
import Link from 'next/link';
import { Trash2, FileText, X } from 'lucide-react';
import { PDFDocument } from 'pdf-lib';
import { pdfjsLib } from '../pdfConfig';

export default function DeletePagesTool() {
  const [file, setFile] = useState(null);
  const [pdfDoc, setPdfDoc] = useState(null);
  const [numPages, setNumPages] = useState(0);
  const [thumbnails, setThumbnails] = useState([]);
  const [selectedPages, setSelectedPages] = useState(new Set());
  const [isProcessing, setIsProcessing] = useState(false);
  
  const fileInputRef = useRef(null);

  const handleFileChange = async (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile && selectedFile.type === 'application/pdf') {
      setFile(selectedFile);
      const arrayBuffer = await selectedFile.arrayBuffer();
      
      const loadedPdfDoc = await PDFDocument.load(arrayBuffer);
      setPdfDoc(loadedPdfDoc);
      
      const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
      setNumPages(pdf.numPages);

      const generatedThumbnails = [];
      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const viewport = page.getViewport({ scale: 0.5 });
        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d');
        canvas.height = viewport.height;
        canvas.width = viewport.width;
        await page.render({ canvasContext: context, viewport }).promise;
        generatedThumbnails.push(canvas.toDataURL('image/jpeg'));
      }
      setThumbnails(generatedThumbnails);
      setSelectedPages(new Set());
    }
  };

  const togglePageSelection = (index) => {
    const newSelection = new Set(selectedPages);
    if (newSelection.has(index)) {
      newSelection.delete(index);
    } else {
      newSelection.add(index);
    }
    setSelectedPages(newSelection);
  };

  const selectAll = () => {
    const all = new Set();
    for (let i = 0; i < numPages; i++) all.add(i);
    setSelectedPages(all);
  };

  const deselectAll = () => {
    setSelectedPages(new Set());
  };

  const handleApplyAndDownload = async () => {
    if (!pdfDoc) return;
    
    if (selectedPages.size === numPages) {
      alert("Bạn không thể xóa tất cả các trang. Vui lòng giữ lại ít nhất một trang.");
      return;
    }
    
    setIsProcessing(true);
    
    try {
      const newPdf = await PDFDocument.create();
      const pagesToKeep = [];
      for (let i = 0; i < numPages; i++) {
        if (!selectedPages.has(i)) {
          pagesToKeep.push(i);
        }
      }
      
      const copiedPages = await newPdf.copyPages(pdfDoc, pagesToKeep);
      copiedPages.forEach(page => newPdf.addPage(page));
      
      const pdfBytes = await newPdf.save();
      const blob = new Blob([pdfBytes], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `deleted_${file.name}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Error deleting pages:", error);
      alert("Đã xảy ra lỗi khi xóa trang.");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '2rem' }}>
      <div style={{ marginBottom: '1rem' }}>
        <Link href="/" style={{ textDecoration: 'none', color: '#0070f3', fontSize: '1.2rem' }}>
          ⬅ Quay lại Trang chủ
        </Link>
      </div>
      <h1 style={{ textAlign: 'center', marginBottom: '2rem', color: '#333', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px' }}><Trash2 size={32} /> Xóa Trang PDF</h1>
      
      {!file ? (
        <div 
          onClick={() => fileInputRef.current.click()}
          style={{
            border: '2px dashed #ccc',
            borderRadius: '10px',
            padding: '4rem 2rem',
            textAlign: 'center',
            cursor: 'pointer',
            backgroundColor: '#f9f9f9',
            transition: 'background-color 0.3s'
          }}
          onDragOver={(e) => { e.preventDefault(); e.currentTarget.style.backgroundColor = '#eef'; }}
          onDragLeave={(e) => { e.currentTarget.style.backgroundColor = '#f9f9f9'; }}
          onDrop={(e) => {
            e.preventDefault();
            e.currentTarget.style.backgroundColor = '#f9f9f9';
            if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
              const droppedFile = e.dataTransfer.files[0];
              if (droppedFile.type === 'application/pdf') {
                const fakeEvent = { target: { files: [droppedFile] } };
                handleFileChange(fakeEvent);
              }
            }
          }}
        >
          <input 
            type="file" 
            accept="application/pdf" 
            ref={fileInputRef} 
            style={{ display: 'none' }} 
            onChange={handleFileChange}
          />
          <div style={{ marginBottom: '1rem', display: 'flex', justifyContent: 'center' }}><FileText size={48} /></div>
          <h2 style={{ color: '#555' }}>Kéo thả file PDF vào đây hoặc Nhấp để chọn file</h2>
        </div>
      ) : (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', backgroundColor: '#fff3f3', padding: '1rem', borderRadius: '8px', border: '1px solid #ffcccc' }}>
            <div>
              <h3 style={{ margin: '0 0 0.5rem 0', color: '#d32f2f' }}>Chọn các trang cần xóa</h3>
              <p style={{ margin: 0 }}>Đã chọn: <strong>{selectedPages.size}</strong> / {numPages} trang</p>
            </div>
            <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
              <button onClick={selectAll} style={secondaryBtnStyle}>Chọn tất cả</button>
              <button onClick={deselectAll} style={secondaryBtnStyle}>Bỏ chọn tất cả</button>
              <button 
                onClick={handleApplyAndDownload} 
                disabled={isProcessing || selectedPages.size === 0}
                style={{
                  padding: '0.75rem 1.5rem',
                  backgroundColor: '#d32f2f',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  fontSize: '1.1rem',
                  cursor: (isProcessing || selectedPages.size === 0) ? 'not-allowed' : 'pointer',
                  opacity: (isProcessing || selectedPages.size === 0) ? 0.5 : 1
                }}
              >
                {isProcessing ? 'Đang xử lý...' : <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><Trash2 size={16} /> Xóa & Tải xuống</span>}
              </button>
            </div>
          </div>
          
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', 
            gap: '1.5rem',
            padding: '1rem'
          }}>
            {thumbnails.map((thumb, index) => {
              const isSelected = selectedPages.has(index);
              return (
                <div 
                  key={index} 
                  onClick={() => togglePageSelection(index)}
                  style={{ 
                    display: 'flex', 
                    flexDirection: 'column', 
                    alignItems: 'center',
                    cursor: 'pointer',
                    position: 'relative'
                  }}
                >
                  <img 
                    src={thumb} 
                    alt={`Page ${index + 1}`} 
                    style={{ 
                      width: '100%', 
                      border: isSelected ? '4px solid #d32f2f' : '1px solid #ccc', 
                      boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                      opacity: isSelected ? 0.6 : 1,
                      transition: 'all 0.2s'
                    }} 
                  />
                  {isSelected && (
                    <div style={{
                      position: 'absolute',
                      top: '50%',
                      left: '50%',
                      transform: 'translate(-50%, -50%)',
                      display: 'flex',
                      justifyContent: 'center',
                      alignItems: 'center'
                    }}>
                      <X size={48} color="#d32f2f" />
                    </div>
                  )}
                  <div style={{ marginTop: '0.5rem', fontWeight: isSelected ? 'bold' : 'normal', color: isSelected ? '#d32f2f' : 'inherit' }}>
                    Trang {index + 1}
                  </div>
                </div>
              );
            })}
            {thumbnails.length === 0 && <p>Đang tải trang...</p>}
          </div>
          
          <div style={{ marginTop: '2rem', textAlign: 'center' }}>
            <button 
              onClick={() => {
                setFile(null);
                setPdfDoc(null);
                setThumbnails([]);
                setSelectedPages(new Set());
              }}
              style={{ padding: '0.5rem 1rem', backgroundColor: '#e0e0e0', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
            >
              Chọn file khác
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

const secondaryBtnStyle = {
  padding: '0.5rem 1rem',
  backgroundColor: 'white',
  border: '1px solid #ccc',
  borderRadius: '4px',
  cursor: 'pointer',
  fontWeight: '500'
};
