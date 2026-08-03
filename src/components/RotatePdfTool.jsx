'use client';

import { useState, useRef } from 'react';
import Link from 'next/link';
import { PDFDocument, degrees } from 'pdf-lib';
import { pdfjsLib } from '../pdfConfig';

export default function RotatePdfTool() {
  const [file, setFile] = useState(null);
  const [pdfDoc, setPdfDoc] = useState(null);
  const [numPages, setNumPages] = useState(0);
  const [thumbnails, setThumbnails] = useState([]);
  const [rotations, setRotations] = useState({});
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
      const initialRotations = {};
      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const viewport = page.getViewport({ scale: 0.5 });
        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d');
        canvas.height = viewport.height;
        canvas.width = viewport.width;
        await page.render({ canvasContext: context, viewport }).promise;
        generatedThumbnails.push(canvas.toDataURL('image/jpeg'));
        initialRotations[i - 1] = 0;
      }
      setThumbnails(generatedThumbnails);
      setRotations(initialRotations);
    }
  };

  const handleRotatePage = (index, deg) => {
    setRotations(prev => ({
      ...prev,
      [index]: (prev[index] + deg) % 360
    }));
  };

  const handleRotateAll = (deg) => {
    const newRotations = {};
    for (let i = 0; i < numPages; i++) {
      newRotations[i] = (rotations[i] + deg) % 360;
    }
    setRotations(newRotations);
  };

  const handleApplyAndDownload = async () => {
    if (!pdfDoc) return;
    setIsProcessing(true);
    
    try {
      const pages = pdfDoc.getPages();
      pages.forEach((page, index) => {
        const currentRotation = page.getRotation().angle;
        const addedRotation = rotations[index] || 0;
        page.setRotation(degrees(currentRotation + addedRotation));
      });
      
      const pdfBytes = await pdfDoc.save();
      const blob = new Blob([pdfBytes], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `rotated_${file.name}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Error rotating PDF:", error);
      alert("Đã xảy ra lỗi khi xoay PDF.");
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
      <h1 style={{ textAlign: 'center', marginBottom: '2rem', color: '#333' }}>🔄 Xoay File PDF</h1>
      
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
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📄</div>
          <h2 style={{ color: '#555' }}>Kéo thả file PDF vào đây hoặc Nhấp để chọn file</h2>
        </div>
      ) : (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', backgroundColor: '#f0f4f8', padding: '1rem', borderRadius: '8px' }}>
            <div style={{ display: 'flex', gap: '1rem' }}>
              <button onClick={() => handleRotateAll(-90)} style={actionBtnStyle}>↺ Xoay tất cả trái</button>
              <button onClick={() => handleRotateAll(90)} style={actionBtnStyle}>↻ Xoay tất cả phải</button>
            </div>
            <button 
              onClick={handleApplyAndDownload} 
              disabled={isProcessing}
              style={{
                padding: '0.75rem 1.5rem',
                backgroundColor: '#0070f3',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                fontSize: '1.1rem',
                cursor: isProcessing ? 'not-allowed' : 'pointer',
                opacity: isProcessing ? 0.7 : 1
              }}
            >
              {isProcessing ? 'Đang xử lý...' : '💾 Áp dụng & Tải xuống'}
            </button>
          </div>
          
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', 
            gap: '2rem',
            padding: '1rem'
          }}>
            {thumbnails.map((thumb, index) => (
              <div key={index} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <div style={{ 
                  width: '150px', 
                  height: '200px', 
                  display: 'flex', 
                  justifyContent: 'center', 
                  alignItems: 'center',
                  marginBottom: '1rem'
                }}>
                  <img 
                    src={thumb} 
                    alt={`Page ${index + 1}`} 
                    style={{ 
                      maxWidth: '100%', 
                      maxHeight: '100%', 
                      border: '1px solid #ccc', 
                      boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                      transform: `rotate(${rotations[index] || 0}deg)`,
                      transition: 'transform 0.3s ease'
                    }} 
                  />
                </div>
                <div style={{ marginBottom: '0.5rem', fontWeight: 'bold' }}>Trang {index + 1}</div>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button onClick={() => handleRotatePage(index, -90)} style={smallBtnStyle} title="Xoay trái">↺</button>
                  <button onClick={() => handleRotatePage(index, 90)} style={smallBtnStyle} title="Xoay phải">↻</button>
                  <button onClick={() => handleRotatePage(index, 180)} style={smallBtnStyle} title="Xoay 180 độ">🔃</button>
                </div>
              </div>
            ))}
            {thumbnails.length === 0 && <p>Đang tải trang...</p>}
          </div>
          
          <div style={{ marginTop: '2rem', textAlign: 'center' }}>
            <button 
              onClick={() => {
                setFile(null);
                setPdfDoc(null);
                setThumbnails([]);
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

const actionBtnStyle = {
  padding: '0.5rem 1rem',
  backgroundColor: 'white',
  border: '1px solid #ccc',
  borderRadius: '4px',
  cursor: 'pointer',
  fontWeight: '500'
};

const smallBtnStyle = {
  width: '32px',
  height: '32px',
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  backgroundColor: 'white',
  border: '1px solid #ccc',
  borderRadius: '50%',
  cursor: 'pointer',
  fontSize: '1.2rem'
};
