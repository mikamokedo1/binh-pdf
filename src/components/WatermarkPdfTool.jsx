'use client';

import { useState, useRef } from 'react';
import Link from 'next/link';
import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';
import { pdfjsLib } from '../pdfConfig';
import { ArrowLeft, Droplets, Pin, Grid3X3, Download } from 'lucide-react';

export default function WatermarkPdfTool() {
  const [file, setFile] = useState(null);
  const [fileBytes, setFileBytes] = useState(null);
  const [numPages, setNumPages] = useState(0);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);

  // Watermark options
  const [watermarkText, setWatermarkText] = useState('BẢN MẬT');
  const [fontSize, setFontSize] = useState(50);
  const [opacity, setOpacity] = useState(0.3);
  const [rotation, setRotation] = useState(45);
  const [color, setColor] = useState('#999999');
  const [position, setPosition] = useState('center'); // center, tile

  const fileInputRef = useRef(null);

  const loadFile = async (f) => {
    if (!f || f.type !== 'application/pdf') return alert('Vui lòng chọn file PDF.');
    setFile(f);
    const buf = await f.arrayBuffer();
    setFileBytes(new Uint8Array(buf));

    const pdf = await pdfjsLib.getDocument({ data: buf }).promise;
    setNumPages(pdf.numPages);
    const page = await pdf.getPage(1);
    const viewport = page.getViewport({ scale: 0.6 });
    const canvas = document.createElement('canvas');
    canvas.width = viewport.width;
    canvas.height = viewport.height;
    await page.render({ canvasContext: canvas.getContext('2d'), viewport }).promise;
    setPreviewUrl(canvas.toDataURL());
  };

  const hexToRgb = (hex) => {
    const r = parseInt(hex.slice(1, 3), 16) / 255;
    const g = parseInt(hex.slice(3, 5), 16) / 255;
    const b = parseInt(hex.slice(5, 7), 16) / 255;
    return { r, g, b };
  };

  const handleApply = async () => {
    if (!fileBytes || !watermarkText.trim()) return;
    setIsProcessing(true);
    try {
      const pdfDoc = await PDFDocument.load(fileBytes);
      const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
      const { r, g, b } = hexToRgb(color);
      const pages = pdfDoc.getPages();

      for (const page of pages) {
        const { width, height } = page.getSize();
        const textWidth = font.widthOfTextAtSize(watermarkText, fontSize);

        if (position === 'center') {
          page.drawText(watermarkText, {
            x: width / 2 - textWidth / 2,
            y: height / 2,
            size: fontSize,
            font,
            color: rgb(r, g, b),
            opacity,
            rotate: { type: 'degrees', angle: rotation },
          });
        } else {
          // Tile mode
          const spacingX = textWidth + 80;
          const spacingY = fontSize + 100;
          for (let y = -height; y < height * 2; y += spacingY) {
            for (let x = -width; x < width * 2; x += spacingX) {
              page.drawText(watermarkText, {
                x, y,
                size: fontSize,
                font,
                color: rgb(r, g, b),
                opacity,
                rotate: { type: 'degrees', angle: rotation },
              });
            }
          }
        }
      }

      const pdfBytesOut = await pdfDoc.save();
      const blob = new Blob([pdfBytesOut], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `watermark-${file.name}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error(err);
      alert('Có lỗi xảy ra khi thêm watermark.');
    } finally {
      setIsProcessing(false);
    }
  };

  const cardStyle = { backgroundColor: 'white', borderRadius: '16px', padding: '24px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', border: '1px solid #e5e7eb' };
  const labelStyle = { display: 'block', fontSize: '0.875rem', fontWeight: '600', color: '#374151', marginBottom: '6px' };
  const inputStyle = { width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #d1d5db', boxSizing: 'border-box' };

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f9fafb', fontFamily: 'sans-serif' }}>
      <header style={{ backgroundColor: 'white', padding: '16px 24px', borderBottom: '1px solid #e5e7eb', display: 'flex', alignItems: 'center' }}>
        <Link href="/" style={{ textDecoration: 'none', color: '#4f46e5', fontWeight: '600', marginRight: '20px', display: 'flex', alignItems: 'center' }}><ArrowLeft size={16} style={{ marginRight: 4, display: 'inline' }} /> Về trang chủ</Link>
        <h1 style={{ fontSize: '1.25rem', margin: 0, fontWeight: '700' }}>Đóng Dấu PDF</h1>
      </header>

      <main style={{ maxWidth: '900px', margin: '40px auto', padding: '0 20px' }}>
        <div style={{ textAlign: 'center', marginBottom: '30px' }}>
          <h2 style={{ fontSize: '2rem', fontWeight: '800', color: '#111827', marginBottom: '10px' }}>Thêm Watermark Vào PDF</h2>
          <p style={{ color: '#6b7280' }}>Chèn chữ watermark xuyên suốt các trang PDF. Xử lý hoàn toàn trên trình duyệt.</p>
        </div>

        {!file ? (
          <div onClick={() => fileInputRef.current?.click()} onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); loadFile(e.dataTransfer.files[0]); }}
            style={{ border: '3px dashed #cbd5e1', borderRadius: '16px', padding: '50px 40px', textAlign: 'center', backgroundColor: 'white', cursor: 'pointer' }}>
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '16px' }}><Droplets size={48} /></div>
            <h3 style={{ fontSize: '1.25rem', fontWeight: '600', margin: '0 0 8px 0' }}>Kéo thả file PDF vào đây</h3>
            <p style={{ color: '#94a3b8', margin: '0 0 20px 0' }}>hoặc nhấn để chọn file</p>
            <span style={{ display: 'inline-block', backgroundColor: '#7c3aed', color: 'white', padding: '12px 28px', borderRadius: '9999px', fontWeight: '600' }}>Chọn File PDF</span>
            <input ref={fileInputRef} type="file" accept="application/pdf" onChange={(e) => loadFile(e.target.files[0])} style={{ display: 'none' }} />
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
            {/* Options */}
            <div style={cardStyle}>
              <h3 style={{ margin: '0 0 20px 0', fontSize: '1.25rem', color: '#111827' }}>Tùy chỉnh Watermark</h3>

              <div style={{ marginBottom: '16px' }}>
                <label style={labelStyle}>Nội dung watermark</label>
                <input type="text" value={watermarkText} onChange={(e) => setWatermarkText(e.target.value)} style={inputStyle} placeholder="VD: BẢN MẬT" />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '16px' }}>
                <div>
                  <label style={labelStyle}>Cỡ chữ: {fontSize}px</label>
                  <input type="range" min="10" max="120" value={fontSize} onChange={(e) => setFontSize(Number(e.target.value))} style={{ width: '100%' }} />
                </div>
                <div>
                  <label style={labelStyle}>Độ mờ: {Math.round(opacity * 100)}%</label>
                  <input type="range" min="5" max="100" value={opacity * 100} onChange={(e) => setOpacity(Number(e.target.value) / 100)} style={{ width: '100%' }} />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '16px' }}>
                <div>
                  <label style={labelStyle}>Góc xoay: {rotation}°</label>
                  <input type="range" min="-90" max="90" value={rotation} onChange={(e) => setRotation(Number(e.target.value))} style={{ width: '100%' }} />
                </div>
                <div>
                  <label style={labelStyle}>Màu sắc</label>
                  <input type="color" value={color} onChange={(e) => setColor(e.target.value)} style={{ width: '100%', height: '38px', border: '1px solid #d1d5db', borderRadius: '8px', cursor: 'pointer' }} />
                </div>
              </div>

              <div style={{ marginBottom: '20px' }}>
                <label style={labelStyle}>Vị trí</label>
                <div style={{ display: 'flex', gap: '12px' }}>
                  {[{ v: 'center', l: <><Pin size={16} style={{ marginRight: 6 }} /> Chính giữa</> }, { v: 'tile', l: <><Grid3X3 size={16} style={{ marginRight: 6 }} /> Lặp lại</> }].map((opt) => (
                    <label key={opt.v} style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', cursor: 'pointer', padding: '10px', borderRadius: '8px', border: position === opt.v ? '2px solid #7c3aed' : '1px solid #d1d5db', backgroundColor: position === opt.v ? '#f5f3ff' : 'white', fontWeight: position === opt.v ? '600' : '400' }}>
                      <input type="radio" name="pos" checked={position === opt.v} onChange={() => setPosition(opt.v)} style={{ display: 'none' }} />
                      {opt.l}
                    </label>
                  ))}
                </div>
              </div>

              <button onClick={handleApply} disabled={isProcessing} style={{ width: '100%', padding: '14px', border: 'none', borderRadius: '8px', background: isProcessing ? '#9ca3af' : '#7c3aed', color: 'white', fontSize: '1.1rem', fontWeight: '700', cursor: isProcessing ? 'wait' : 'pointer', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                {isProcessing ? 'Đang xử lý...' : <><Download size={20} style={{ marginRight: 8 }} /> Thêm Watermark & Tải Xuống</>}
              </button>
            </div>

            {/* Preview */}
            <div style={cardStyle}>
              <h3 style={{ margin: '0 0 16px 0', fontSize: '1.25rem', color: '#111827' }}>Xem trước ({numPages} trang)</h3>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                <span style={{ color: '#6b7280', fontSize: '0.9rem' }}>{file.name}</span>
                <button onClick={() => { setFile(null); setFileBytes(null); setPreviewUrl(null); }} style={{ padding: '6px 12px', border: '1px solid #d1d5db', borderRadius: '6px', background: 'white', cursor: 'pointer', fontSize: '0.85rem' }}>Đổi file</button>
              </div>
              {previewUrl && (
                <div style={{ position: 'relative', border: '1px solid #e5e7eb', borderRadius: '8px', overflow: 'hidden' }}>
                  <img src={previewUrl} alt="Preview" style={{ width: '100%', display: 'block' }} />
                  <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
                    {position === 'center' ? (
                      <span style={{ fontSize: `${fontSize * 0.4}px`, color, opacity, transform: `rotate(-${rotation}deg)`, whiteSpace: 'nowrap', fontWeight: 'bold' }}>{watermarkText}</span>
                    ) : (
                      <div style={{ position: 'absolute', inset: '-50%', display: 'flex', flexWrap: 'wrap', gap: '30px', alignItems: 'center', justifyContent: 'center', transform: `rotate(-${rotation}deg)` }}>
                        {Array.from({ length: 20 }).map((_, i) => (
                          <span key={i} style={{ fontSize: `${fontSize * 0.3}px`, color, opacity, whiteSpace: 'nowrap', fontWeight: 'bold' }}>{watermarkText}</span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
