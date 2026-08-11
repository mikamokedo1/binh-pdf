'use client';

import { useState, useRef } from 'react';
import { PDFDocument, degrees } from 'pdf-lib';
import { pdfjsLib } from '../pdfConfig';
import Header from './Header';
import Footer from './Footer';
import { RotateCw, FileText, Save } from 'lucide-react';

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

  const handleSaveAndDownload = async () => {
    if (!pdfDoc) return;
    setIsProcessing(true);
    
    try {
      const pages = pdfDoc.getPages();
      pages.forEach((page, index) => {
        const rotationAngle = rotations[index] || 0;
        const currentRotation = page.getRotation().angle;
        page.setRotation(degrees((currentRotation + rotationAngle) % 360));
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
    <div style={{ minHeight: '100vh', backgroundColor: '#fafbfc', fontFamily: 'sans-serif', display: 'flex', flexDirection: 'column' }}>
      <Header />

      <main style={{ maxWidth: '1200px', margin: '40px auto', padding: '0 20px', flex: 1, width: '100%' }}>
        <h1 style={{ textAlign: 'center', marginBottom: '2rem', color: '#111827', fontWeight: '800', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}><RotateCw size={32} /> Xoay File PDF</h1>
        
        {!file ? (
          <div 
            onClick={() => fileInputRef.current.click()}
            style={{
              border: '2px dashed #cbd5e1',
              borderRadius: '16px',
              padding: '4rem 2rem',
              textAlign: 'center',
              cursor: 'pointer',
              backgroundColor: 'white',
              transition: 'background-color 0.3s'
            }}
            onDragOver={(e) => { e.preventDefault(); e.currentTarget.style.backgroundColor = '#fef2f2'; }}
            onDragLeave={(e) => { e.currentTarget.style.backgroundColor = 'white'; }}
            onDrop={(e) => {
              e.preventDefault();
              e.currentTarget.style.backgroundColor = 'white';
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
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1rem' }}><FileText size={48} /></div>
            <h2 style={{ color: '#475569', fontSize: '1.25rem', fontWeight: '600' }}>Kéo thả file PDF vào đây hoặc Nhấp để chọn file</h2>
          </div>
        ) : (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', backgroundColor: 'white', padding: '1rem', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
              <div>
                <strong>{file.name}</strong> ({numPages} trang)
              </div>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button onClick={() => handleRotateAll(90)} style={{...actionBtnStyle, display: 'flex', alignItems: 'center', gap: '6px'}}><RotateCw size={16} /> Xoay tất cả sang Phải</button>
                <button onClick={() => handleRotateAll(-90)} style={{...actionBtnStyle, display: 'flex', alignItems: 'center', gap: '6px'}}><RotateCw size={16} style={{transform: 'scaleX(-1)'}} /> Xoay tất cả sang Trái</button>
                <button 
                  onClick={handleSaveAndDownload} 
                  disabled={isProcessing}
                  style={{ ...actionBtnStyle, backgroundColor: '#ef4444', color: 'white', border: 'none', fontWeight: '700', display: 'flex', alignItems: 'center' }}
                >
                  {isProcessing ? 'Đang lưu...' : <><Save size={16} style={{ marginRight: 6 }} /> Lưu & Tải PDF</>}
                </button>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '1.5rem' }}>
              {thumbnails.map((thumb, index) => (
                <div key={index} style={{ border: '1px solid #e2e8f0', borderRadius: '8px', padding: '1rem', textAlign: 'center', backgroundColor: 'white' }}>
                  <div style={{ overflow: 'hidden', height: '220px', display: 'flex', justifyContent: 'center', alignItems: 'center', marginBottom: '0.5rem' }}>
                    <img 
                      src={thumb} 
                      alt={`Trang ${index + 1}`} 
                      style={{ 
                        maxHeight: '100%', 
                        maxWidth: '100%',
                        transform: `rotate(${rotations[index] || 0}deg)`, 
                        transition: 'transform 0.3s' 
                      }} 
                    />
                  </div>
                  <div style={{ marginBottom: '0.5rem', fontWeight: '500' }}>Trang {index + 1}</div>
                  <div style={{ display: 'flex', justifyContent: 'center', gap: '0.5rem' }}>
                    <button onClick={() => handleRotatePage(index, -90)} style={smallBtnStyle} title="Xoay trái 90°">↺</button>
                    <button onClick={() => handleRotatePage(index, 90)} style={smallBtnStyle} title="Xoay phải 90°">↻</button>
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
                style={{ padding: '0.5rem 1rem', backgroundColor: '#e2e8f0', border: 'none', borderRadius: '6px', cursor: 'pointer' }}
              >
                Chọn file khác
              </button>
            </div>
          </div>
        )}
      </main>

      <Footer />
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
