'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import Breadcrumb from './Breadcrumb';
import { ImageIcon, FileText, Download } from 'lucide-react';
import { pdfjsLib } from '../pdfConfig';
import { sharedPdfFile, setSharedPdfFile } from '../store';
import Header from './Header';
import Footer from './Footer';
import Button from './Button';
import FileDropzone from './FileDropzone';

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

  useEffect(() => {
    if (sharedPdfFile) {
      const f = sharedPdfFile;
      setSharedPdfFile(null);
      handleFileChange({ target: { files: [f] } });
    }
  }, []);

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
      
      if (selectedArray.length === 1) {
        // Chỉ 1 trang: tải trực tiếp file ảnh
        const pageNum = selectedArray[0] + 1;
        const page = await pdfRef.getPage(pageNum);
        const viewport = page.getViewport({ scale: parseFloat(scale) });
        
        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d');
        canvas.height = viewport.height;
        canvas.width = viewport.width;
        
        if (format === 'image/jpeg') {
          context.fillStyle = '#ffffff';
          context.fillRect(0, 0, canvas.width, canvas.height);
        }
        
        await page.render({ canvasContext: context, viewport }).promise;
        const dataUrl = canvas.toDataURL(format, parseFloat(quality));
        const baseName = file ? file.name.replace(/\.pdf$/i, '') : 'trang';
        downloadImage(dataUrl, `${baseName}-trang-${pageNum}.${ext}`);
      } else {
        // Nhiều trang: đóng gói vào JSZip tải 1 lần
        const JSZip = (await import('jszip')).default;
        const zip = new JSZip();

        for (const pageIndex of selectedArray) {
          const pageNum = pageIndex + 1;
          const page = await pdfRef.getPage(pageNum);
          const viewport = page.getViewport({ scale: parseFloat(scale) });
          
          const canvas = document.createElement('canvas');
          const context = canvas.getContext('2d');
          canvas.height = viewport.height;
          canvas.width = viewport.width;
          
          if (format === 'image/jpeg') {
            context.fillStyle = '#ffffff';
            context.fillRect(0, 0, canvas.width, canvas.height);
          }
          
          await page.render({ canvasContext: context, viewport }).promise;
          const dataUrl = canvas.toDataURL(format, parseFloat(quality));
          const base64Data = dataUrl.split(',')[1];
          zip.file(`trang_${pageNum}.${ext}`, base64Data, { base64: true });
        }

        const zipBlob = await zip.generateAsync({ type: 'blob' });
        const url = URL.createObjectURL(zipBlob);
        const a = document.createElement('a');
        a.href = url;
        const baseName = file ? file.name.replace(/\.pdf$/i, '') : 'anh-pdf';
        a.download = `${baseName}-danh-sach-anh.zip`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      }
    } catch (error) {
      console.error("Error converting PDF:", error);
      alert("Đã xảy ra lỗi khi chuyển đổi PDF.");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#fafbfc', fontFamily: 'sans-serif', display: 'flex', flexDirection: 'column' }}>
      <Header />

      <main style={{ maxWidth: '1200px', margin: '40px auto', padding: '0 20px', flex: 1, width: '100%' }}>
        <h1 style={{ textAlign: 'center', marginBottom: '2rem', color: '#111827', fontWeight: '800', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}><ImageIcon size={32} /> PDF sang Ảnh</h1>
        
        {!file ? (
          <FileDropzone 
            onFilesSelected={(files) => {
              const fakeEvent = { target: { files } };
              handleFileChange(fakeEvent);
            }} 
            uploadLabel="Chọn File PDF"
          />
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
                <Button 
                  onClick={handleConvertAndDownload} 
                  disabled={isProcessing || selectedPages.size === 0}
                  style={{ width: '100%' }}
                  variant="success"
                  size="lg"
                >
                  {isProcessing ? 'Đang xử lý...' : <><Download size={20} /> Tải xuống các ảnh</>}
                </Button>
              </div>
            </div>
            
            <div style={{ flex: '2 1 400px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <h3>Chọn trang cần chuyển đổi</h3>
                <div>
                  <Button onClick={() => setSelectedPages(new Set(Array.from({length: numPages}, (_, i) => i)))} variant="secondary" size="sm">Chọn tất cả</Button>
                  <Button onClick={() => setSelectedPages(new Set())} variant="secondary" size="sm" style={{ marginLeft: '0.5rem' }}>Bỏ chọn tất cả</Button>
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
            <Button 
              onClick={() => {
                setFile(null);
                setPdfRef(null);
                setThumbnails([]);
                setSelectedPages(new Set());
              }}
              variant="secondary"
            >
              Chọn file khác
            </Button>
          </div>
        </div>
      )}
      </main>
      <Footer />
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
