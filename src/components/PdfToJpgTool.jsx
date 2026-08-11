'use client';

import { useState, useRef } from 'react';
import Link from 'next/link';
import { ImageIcon, FileText, Download } from 'lucide-react';
import { pdfjsLib } from '../pdfConfig';

export default function PdfToJpgTool() {
  const [file, setFile] = useState(null);
  const [pdfRef, setPdfRef] = useState(null);
  const [numPages, setNumPages] = useState(0);
  const [thumbnails, setThumbnails] = useState([]);
  const [selectedPages, setSelectedPages] = useState(new Set());
  
  // Options
  const [format, setFormat] = useState('image/jpeg');
  const [quality, setQuality] = useState(0.8);
  const [scale, setScale] = useState(2); // Higher scale = better quality
  const [isProcessing, setIsProcessing] = useState(false);
  
  const fileInputRef = useRef(null);

  const handleFileChange = async (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile && selectedFile.type === 'application/pdf') {
      setFile(selectedFile);
      const arrayBuffer = await selectedFile.arrayBuffer();
      
      const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
      setPdfRef(pdf);
      setNumPages(pdf.numPages);

      const generatedThumbnails = [];
      const initialSelection = new Set();
      
      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const viewport = page.getViewport({ scale: 0.3 }); // Small scale for preview
        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d');
        canvas.height = viewport.height;
        canvas.width = viewport.width;
        await page.render({ canvasContext: context, viewport }).promise;
        generatedThumbnails.push(canvas.toDataURL('image/jpeg'));
        initialSelection.add(i - 1);
      }
      setThumbnails(generatedThumbnails);
      setSelectedPages(initialSelection);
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

  const downloadImage = (dataUrl, filename) => {
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const delay = (ms) => new Promise(res => setTimeout(res, ms));

  const handleConvertAndDownload = async () => {
    if (!pdfRef || selectedPages.size === 0) return;
    setIsProcessing(true);
    
    try {
      const selectedArray = Array.from(selectedPages).sort((a, b) => a - b);
      const ext = format === 'image/jpeg' ? 'jpg' : 'png';
      
      for (const pageIndex of selectedArray) {
        const pageNum = pageIndex + 1;
        const page = await pdfRef.getPage(pageNum);
        const viewport = page.getViewport({ scale: parseFloat(scale) });
        
        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d');
        canvas.height = viewport.height;
        canvas.width = viewport.width;
        
        // If JPEG, fill white background first (PDFs are often transparent)
        if (format === 'image/jpeg') {
          context.fillStyle = '#ffffff';
          context.fillRect(0, 0, canvas.width, canvas.height);
        }
        
        await page.render({ canvasContext: context, viewport }).promise;
        
        const dataUrl = canvas.toDataURL(format, parseFloat(quality));
        downloadImage(dataUrl, `page_${pageNum}.${ext}`);
        
        // Small delay to prevent browser from blocking multiple downloads
        await delay(500);
      }
    } catch (error) {
      console.error("Error converting PDF:", error);
      alert("Đã xảy ra lỗi khi chuyển đổi PDF.");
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
      <h1 style={{ textAlign: 'center', marginBottom: '2rem', color: '#333', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px' }}><ImageIcon size={32} /> PDF sang Ảnh</h1>
      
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
          <div style={{ display: 'flex', gap: '2rem', marginBottom: '2rem', flexWrap: 'wrap' }}>
            <div style={{ flex: '1 1 300px', backgroundColor: '#f0f8f5', padding: '1.5rem', borderRadius: '8px', border: '1px solid #cce5da' }}>
              <h3>Tùy chọn chuyển đổi</h3>
              
              <div style={optionGroupStyle}>
                <label style={labelStyle}>Định dạng ảnh</label>
                <select value={format} onChange={(e) => setFormat(e.target.value)} style={inputStyle}>
                  <option value="image/jpeg">JPG</option>
                  <option value="image/png">PNG</option>
                </select>
              </div>

              {format === 'image/jpeg' && (
                <div style={optionGroupStyle}>
                  <label style={labelStyle}>Chất lượng ({(quality * 100).toFixed(0)}%)</label>
                  <input 
                    type="range" 
                    min="0.1" 
                    max="1" 
                    step="0.1" 
                    value={quality} 
                    onChange={(e) => setQuality(parseFloat(e.target.value))} 
                    style={{ width: '100%' }}
                  />
                </div>
              )}

              <div style={optionGroupStyle}>
                <label style={labelStyle}>Độ phân giải (Scale)</label>
                <select value={scale} onChange={(e) => setScale(e.target.value)} style={inputStyle}>
                  <option value="1">Bình thường (1x)</option>
                  <option value="2">Cao (2x)</option>
                  <option value="3">Rất cao (3x)</option>
                </select>
              </div>
              
              <div style={{ marginTop: '2rem', borderTop: '1px solid #ccc', paddingTop: '1rem' }}>
                <p>Số trang đã chọn: <strong>{selectedPages.size}</strong> / {numPages}</p>
                <button 
                  onClick={handleConvertAndDownload} 
                  disabled={isProcessing || selectedPages.size === 0}
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    backgroundColor: '#00a86b',
                    color: 'white',
                    border: 'none',
                    borderRadius: '4px',
                    fontSize: '1.1rem',
                    cursor: (isProcessing || selectedPages.size === 0) ? 'not-allowed' : 'pointer',
                    opacity: (isProcessing || selectedPages.size === 0) ? 0.7 : 1,
                    display: 'flex', alignItems: 'center', justifyContent: 'center'
                  }}
                >
                  {isProcessing ? 'Đang xử lý...' : <><Download size={16} style={{ marginRight: 6 }} /> Tải xuống các ảnh</>}
                </button>
              </div>
            </div>
            
            <div style={{ flex: '2 1 400px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <h3>Chọn trang cần chuyển đổi</h3>
                <div>
                  <button onClick={() => setSelectedPages(new Set(Array.from({length: numPages}, (_, i) => i)))} style={secondaryBtnStyle}>Chọn tất cả</button>
                  <button onClick={() => setSelectedPages(new Set())} style={{ ...secondaryBtnStyle, marginLeft: '0.5rem' }}>Bỏ chọn tất cả</button>
                </div>
              </div>
              <div style={{ 
                display: 'grid', 
                gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))', 
                gap: '1rem',
                maxHeight: '500px',
                overflowY: 'auto',
                padding: '1rem',
                border: '1px solid #eee',
                borderRadius: '8px'
              }}>
                {thumbnails.map((thumb, index) => {
                  const isSelected = selectedPages.has(index);
                  return (
                    <div 
                      key={index} 
                      onClick={() => togglePageSelection(index)}
                      style={{ 
                        textAlign: 'center',
                        cursor: 'pointer',
                        padding: '0.5rem',
                        backgroundColor: isSelected ? '#e6f4ea' : 'transparent',
                        borderRadius: '4px',
                        border: isSelected ? '2px solid #00a86b' : '2px solid transparent'
                      }}
                    >
                      <img src={thumb} alt={`Page ${index + 1}`} style={{ width: '100%', border: '1px solid #ccc', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }} />
                      <div style={{ marginTop: '0.5rem', fontSize: '0.9rem', fontWeight: isSelected ? 'bold' : 'normal', color: isSelected ? '#00a86b' : '#666' }}>
                        Trang {index + 1}
                      </div>
                    </div>
                  );
                })}
                {thumbnails.length === 0 && <p>Đang tải trang...</p>}
              </div>
            </div>
          </div>
          <div style={{ textAlign: 'center' }}>
            <button 
              onClick={() => {
                setFile(null);
                setPdfRef(null);
                setThumbnails([]);
                setSelectedPages(new Set());
              }}
              style={{
                padding: '0.5rem 1rem',
                backgroundColor: '#e0e0e0',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer'
              }}
            >
              Chọn file khác
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

const optionGroupStyle = {
  marginBottom: '1rem'
};

const labelStyle = {
  display: 'block',
  marginBottom: '0.5rem',
  fontWeight: '500'
};

const inputStyle = {
  width: '100%',
  padding: '0.5rem',
  borderRadius: '4px',
  border: '1px solid #ccc'
};

const secondaryBtnStyle = {
  padding: '0.25rem 0.75rem',
  backgroundColor: 'white',
  border: '1px solid #ccc',
  borderRadius: '4px',
  cursor: 'pointer',
  fontSize: '0.9rem'
};
