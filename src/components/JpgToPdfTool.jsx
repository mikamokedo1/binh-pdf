'use client';

import { useState, useRef } from 'react';
import Link from 'next/link';
import { ImageIcon, ArrowUp, ArrowDown, Download } from 'lucide-react';
import { PDFDocument, PageSizes } from 'pdf-lib';

export default function JpgToPdfTool() {
  const [images, setImages] = useState([]);
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [pageSize, setPageSize] = useState('A4');
  const [orientation, setOrientation] = useState('portrait');
  const [margin, setMargin] = useState('0');
  const fileInputRef = useRef(null);

  const readFile = (file, asDataUrl = false) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => resolve(e.target.result);
      reader.onerror = reject;
      if (asDataUrl) reader.readAsDataURL(file);
      else reader.readAsArrayBuffer(file);
    });
  };

  const convertToJpeg = async (dataUrl) => {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0);
        canvas.toBlob(async (blob) => {
          if (!blob) return reject(new Error('Conversion failed'));
          resolve(await blob.arrayBuffer());
        }, 'image/jpeg', 0.95);
      };
      img.onerror = reject;
      img.src = dataUrl;
    });
  };

  const handleFiles = async (files) => {
    const valid = Array.from(files).filter((f) =>
      ['image/jpeg', 'image/png', 'image/webp'].includes(f.type)
    );
    if (!valid.length) return;
    const newImages = await Promise.all(
      valid.map(async (file) => ({
        id: Math.random().toString(36).slice(2, 11),
        file,
        previewUrl: await readFile(file, true),
        name: file.name,
      }))
    );
    setImages((prev) => [...prev, ...newImages]);
  };

  const moveImage = (index, dir) => {
    const arr = [...images];
    const target = dir === 'up' ? index - 1 : index + 1;
    if (target < 0 || target >= arr.length) return;
    [arr[index], arr[target]] = [arr[target], arr[index]];
    setImages(arr);
  };

  const removeImage = (id) => setImages(images.filter((i) => i.id !== id));

  const generatePDF = async () => {
    if (!images.length) return;
    setIsProcessing(true);
    try {
      const pdfDoc = await PDFDocument.create();
      const marginPt = parseInt(margin, 10) || 0;

      for (const img of images) {
        let pdfImage;
        if (img.file.type === 'image/webp') {
          const jpegBuf = await convertToJpeg(img.previewUrl);
          pdfImage = await pdfDoc.embedJpg(jpegBuf);
        } else {
          const buf = await readFile(img.file);
          pdfImage = img.file.type === 'image/png'
            ? await pdfDoc.embedPng(buf)
            : await pdfDoc.embedJpg(buf);
        }

        const imgDims = pdfImage.scale(1);
        let pageWidth, pageHeight;

        if (pageSize === 'FIT') {
          pageWidth = imgDims.width + marginPt * 2;
          pageHeight = imgDims.height + marginPt * 2;
        } else {
          const size = pageSize === 'A4' ? PageSizes.A4 : PageSizes.Letter;
          pageWidth = orientation === 'portrait' ? size[0] : size[1];
          pageHeight = orientation === 'portrait' ? size[1] : size[0];
        }

        const page = pdfDoc.addPage([pageWidth, pageHeight]);
        const maxW = pageWidth - marginPt * 2;
        const maxH = pageHeight - marginPt * 2;
        let finalW = imgDims.width, finalH = imgDims.height;

        if (pageSize !== 'FIT') {
          const ratio = Math.min(maxW / imgDims.width, maxH / imgDims.height);
          finalW = imgDims.width * ratio;
          finalH = imgDims.height * ratio;
        }

        page.drawImage(pdfImage, {
          x: (pageWidth - finalW) / 2,
          y: (pageHeight - finalH) / 2,
          width: finalW,
          height: finalH,
        });
      }

      const pdfBytes = await pdfDoc.save();
      const blob = new Blob([pdfBytes], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `anh-sang-pdf-${Date.now()}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error(err);
      alert('Có lỗi xảy ra khi tạo PDF. Vui lòng thử lại.');
    } finally {
      setIsProcessing(false);
    }
  };

  const sectionStyle = { maxWidth: '900px', margin: '0 auto', padding: '0 20px' };
  const cardStyle = { backgroundColor: 'white', borderRadius: '16px', padding: '24px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', border: '1px solid #e5e7eb' };

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f9fafb', fontFamily: 'sans-serif' }}>
      <header style={{ backgroundColor: 'white', padding: '16px 24px', borderBottom: '1px solid #e5e7eb', display: 'flex', alignItems: 'center' }}>
        <Link href="/" style={{ textDecoration: 'none', color: '#4f46e5', fontWeight: '600', marginRight: '20px' }}>&larr; Về trang chủ</Link>
        <h1 style={{ fontSize: '1.25rem', margin: 0, fontWeight: '700' }}>Ảnh sang PDF</h1>
      </header>

      <main style={{ ...sectionStyle, marginTop: '40px' }}>
        <div style={{ textAlign: 'center', marginBottom: '30px' }}>
          <h2 style={{ fontSize: '2rem', fontWeight: '800', color: '#111827', marginBottom: '10px' }}>Chuyển Ảnh Thành PDF</h2>
          <p style={{ color: '#6b7280' }}>Hỗ trợ JPG, PNG, WEBP. Gộp nhiều ảnh vào 1 file PDF. Xử lý hoàn toàn trên trình duyệt.</p>
        </div>

        {/* Upload */}
        <div
          onClick={() => fileInputRef.current?.click()}
          onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => { e.preventDefault(); setIsDragging(false); handleFiles(e.dataTransfer.files); }}
          style={{
            border: `3px dashed ${isDragging ? '#4f46e5' : '#cbd5e1'}`,
            borderRadius: '16px', padding: '50px 40px', textAlign: 'center',
            backgroundColor: isDragging ? '#eef2ff' : 'white', cursor: 'pointer',
            transition: 'all 0.2s', marginBottom: '24px',
          }}
        >
          <div style={{ marginBottom: '16px', display: 'flex', justifyContent: 'center' }}><ImageIcon size={48} /></div>
          <h3 style={{ fontSize: '1.25rem', fontWeight: '600', margin: '0 0 8px 0' }}>Kéo thả ảnh vào đây</h3>
          <p style={{ color: '#94a3b8', margin: '0 0 20px 0' }}>hoặc nhấn để chọn file (JPG, PNG, WEBP)</p>
          <span style={{ display: 'inline-block', backgroundColor: '#4f46e5', color: 'white', padding: '12px 28px', borderRadius: '9999px', fontWeight: '600' }}>Chọn Ảnh</span>
          <input ref={fileInputRef} type="file" multiple accept="image/jpeg,image/png,image/webp" onChange={(e) => { handleFiles(e.target.files); e.target.value = null; }} style={{ display: 'none' }} />
        </div>

        {images.length > 0 && (
          <div style={cardStyle}>
            {/* Options */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', marginBottom: '24px', paddingBottom: '20px', borderBottom: '1px solid #e5e7eb' }}>
              <div style={{ flex: '1 1 180px' }}>
                <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '600', color: '#374151', marginBottom: '6px' }}>Kích thước trang</label>
                <select value={pageSize} onChange={(e) => setPageSize(e.target.value)} style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #d1d5db' }}>
                  <option value="A4">A4</option>
                  <option value="Letter">Letter</option>
                  <option value="FIT">Khớp ảnh gốc</option>
                </select>
              </div>
              {pageSize !== 'FIT' && (
                <div style={{ flex: '1 1 180px' }}>
                  <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '600', color: '#374151', marginBottom: '6px' }}>Chiều hướng</label>
                  <select value={orientation} onChange={(e) => setOrientation(e.target.value)} style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #d1d5db' }}>
                    <option value="portrait">Dọc (Portrait)</option>
                    <option value="landscape">Ngang (Landscape)</option>
                  </select>
                </div>
              )}
              <div style={{ flex: '1 1 180px' }}>
                <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '600', color: '#374151', marginBottom: '6px' }}>Lề trang</label>
                <select value={margin} onChange={(e) => setMargin(e.target.value)} style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #d1d5db' }}>
                  <option value="0">Không lề</option>
                  <option value="20">Lề nhỏ (20pt)</option>
                  <option value="40">Lề lớn (40pt)</option>
                </select>
              </div>
            </div>

            {/* Image List */}
            <h4 style={{ margin: '0 0 16px 0', fontSize: '1.1rem' }}>Ảnh đã chọn ({images.length})</h4>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '16px', marginBottom: '24px' }}>
              {images.map((img, i) => (
                <div key={img.id} style={{ border: '1px solid #e5e7eb', borderRadius: '12px', overflow: 'hidden', backgroundColor: '#f8fafc' }}>
                  <div style={{ height: '160px', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', backgroundColor: '#f1f5f9' }}>
                    <img src={img.previewUrl} alt={img.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  </div>
                  <div style={{ padding: '10px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span style={{ fontSize: '0.8rem', color: '#6b7280', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1 }}>{i + 1}. {img.name}</span>
                    <div style={{ display: 'flex', gap: '4px', marginLeft: '8px' }}>
                      <button onClick={() => moveImage(i, 'up')} disabled={i === 0} style={{ padding: '4px 6px', border: '1px solid #d1d5db', borderRadius: '4px', background: 'white', cursor: i === 0 ? 'not-allowed' : 'pointer', fontSize: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><ArrowUp size={14} /></button>
                      <button onClick={() => moveImage(i, 'down')} disabled={i === images.length - 1} style={{ padding: '4px 6px', border: '1px solid #d1d5db', borderRadius: '4px', background: 'white', cursor: i === images.length - 1 ? 'not-allowed' : 'pointer', fontSize: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><ArrowDown size={14} /></button>
                      <button onClick={() => removeImage(img.id)} style={{ padding: '4px 6px', border: 'none', borderRadius: '4px', background: '#fee2e2', color: '#ef4444', cursor: 'pointer', fontSize: '12px' }}>✕</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Actions */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '20px', borderTop: '1px solid #e5e7eb' }}>
              <button onClick={() => fileInputRef.current?.click()} style={{ padding: '12px 24px', border: '1px solid #d1d5db', borderRadius: '8px', background: 'white', cursor: 'pointer', fontWeight: '600' }}>+ Thêm ảnh</button>
              <button onClick={generatePDF} disabled={isProcessing} style={{
                padding: '14px 32px', border: 'none', borderRadius: '8px',
                background: isProcessing ? '#9ca3af' : '#4f46e5', color: 'white',
                fontSize: '1.1rem', fontWeight: '700', cursor: isProcessing ? 'wait' : 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center'
              }}>
                {isProcessing ? 'Đang tạo PDF...' : <><Download size={16} style={{ marginRight: 6 }} /> Tải PDF</>}
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
