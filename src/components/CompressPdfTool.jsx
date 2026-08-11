'use client';

import { useState, useRef } from 'react';
import Link from 'next/link';
import { ArrowLeft, Package, Download } from 'lucide-react';
import { PDFDocument } from 'pdf-lib';
import { pdfjsLib } from '../pdfConfig';

export default function CompressPdfTool() {
  const [file, setFile] = useState(null);
  const [fileBytes, setFileBytes] = useState(null);
  const [numPages, setNumPages] = useState(0);
  const [originalSize, setOriginalSize] = useState(0);
  const [compressedSize, setCompressedSize] = useState(null);
  const [quality, setQuality] = useState('medium');
  const [isProcessing, setIsProcessing] = useState(false);
  const [downloadUrl, setDownloadUrl] = useState(null);
  const fileInputRef = useRef(null);

  const formatSize = (bytes) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
  };

  const loadFile = async (f) => {
    if (!f || f.type !== 'application/pdf') return alert('Vui lòng chọn file PDF.');
    setFile(f);
    setOriginalSize(f.size);
    setCompressedSize(null);
    setDownloadUrl(null);
    const buf = await f.arrayBuffer();
    setFileBytes(new Uint8Array(buf));
    const pdf = await pdfjsLib.getDocument({ data: buf }).promise;
    setNumPages(pdf.numPages);
  };

  const qualitySettings = {
    low: { scale: 0.5, jpegQuality: 0.4, label: 'Nén mạnh (dung lượng nhỏ nhất)' },
    medium: { scale: 0.75, jpegQuality: 0.6, label: 'Cân bằng (khuyên dùng)' },
    high: { scale: 1.0, jpegQuality: 0.8, label: 'Chất lượng cao (dung lượng lớn hơn)' },
  };

  const handleCompress = async () => {
    if (!fileBytes) return;
    setIsProcessing(true);
    try {
      const settings = qualitySettings[quality];
      const srcPdf = await pdfjsLib.getDocument({ data: fileBytes }).promise;
      const newPdf = await PDFDocument.create();

      for (let i = 1; i <= srcPdf.numPages; i++) {
        const page = await srcPdf.getPage(i);
        const viewport = page.getViewport({ scale: settings.scale });
        const canvas = document.createElement('canvas');
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        const ctx = canvas.getContext('2d');
        await page.render({ canvasContext: ctx, viewport }).promise;

        const jpegDataUrl = canvas.toDataURL('image/jpeg', settings.jpegQuality);
        const jpegBytes = Uint8Array.from(atob(jpegDataUrl.split(',')[1]), (c) => c.charCodeAt(0));
        const jpegImage = await newPdf.embedJpg(jpegBytes);

        const origViewport = page.getViewport({ scale: 1 });
        const newPage = newPdf.addPage([origViewport.width, origViewport.height]);
        newPage.drawImage(jpegImage, { x: 0, y: 0, width: origViewport.width, height: origViewport.height });
      }

      const pdfBytesOut = await newPdf.save();
      setCompressedSize(pdfBytesOut.length);

      if (downloadUrl) URL.revokeObjectURL(downloadUrl);
      const blob = new Blob([pdfBytesOut], { type: 'application/pdf' });
      setDownloadUrl(URL.createObjectURL(blob));
    } catch (err) {
      console.error(err);
      alert('Có lỗi xảy ra khi nén PDF.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDownload = () => {
    if (!downloadUrl) return;
    const a = document.createElement('a');
    a.href = downloadUrl;
    a.download = `nen-${file.name}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const reduction = compressedSize !== null ? Math.max(0, Math.round((1 - compressedSize / originalSize) * 100)) : null;
  const cardStyle = { backgroundColor: 'white', borderRadius: '16px', padding: '24px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', border: '1px solid #e5e7eb' };

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f9fafb', fontFamily: 'sans-serif' }}>
      <header style={{ backgroundColor: 'white', padding: '16px 24px', borderBottom: '1px solid #e5e7eb', display: 'flex', alignItems: 'center' }}>
        <Link href="/" style={{ textDecoration: 'none', color: '#4f46e5', fontWeight: '600', marginRight: '20px', display: 'flex', alignItems: 'center' }}><ArrowLeft size={16} style={{ marginRight: 4, display: 'inline' }} /> Về trang chủ</Link>
        <h1 style={{ fontSize: '1.25rem', margin: 0, fontWeight: '700' }}>Nén PDF</h1>
      </header>

      <main style={{ maxWidth: '700px', margin: '40px auto', padding: '0 20px' }}>
        <div style={{ textAlign: 'center', marginBottom: '30px' }}>
          <h2 style={{ fontSize: '2rem', fontWeight: '800', color: '#111827', marginBottom: '10px' }}>Giảm Dung Lượng File PDF</h2>
          <p style={{ color: '#6b7280' }}>Nén PDF bằng cách tối ưu hóa hình ảnh bên trong. Xử lý hoàn toàn trên trình duyệt.</p>
        </div>

        {!file ? (
          <div onClick={() => fileInputRef.current?.click()} onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); loadFile(e.dataTransfer.files[0]); }}
            style={{ border: '3px dashed #cbd5e1', borderRadius: '16px', padding: '50px 40px', textAlign: 'center', backgroundColor: 'white', cursor: 'pointer' }}>
            <div style={{ marginBottom: '16px', display: 'flex', justifyContent: 'center' }}><Package size={48} /></div>
            <h3 style={{ fontSize: '1.25rem', fontWeight: '600', margin: '0 0 8px 0' }}>Kéo thả file PDF vào đây</h3>
            <p style={{ color: '#94a3b8', margin: '0 0 20px 0' }}>hoặc nhấn để chọn file</p>
            <span style={{ display: 'inline-block', backgroundColor: '#dc2626', color: 'white', padding: '12px 28px', borderRadius: '9999px', fontWeight: '600' }}>Chọn File PDF</span>
            <input ref={fileInputRef} type="file" accept="application/pdf" onChange={(e) => loadFile(e.target.files[0])} style={{ display: 'none' }} />
          </div>
        ) : (
          <div style={cardStyle}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', paddingBottom: '16px', borderBottom: '1px solid #e5e7eb' }}>
              <div>
                <strong style={{ color: '#111827' }}>{file.name}</strong>
                <span style={{ color: '#6b7280', marginLeft: '12px' }}>({numPages} trang · {formatSize(originalSize)})</span>
              </div>
              <button onClick={() => { setFile(null); setFileBytes(null); setCompressedSize(null); setDownloadUrl(null); }} style={{ padding: '8px 16px', border: '1px solid #d1d5db', borderRadius: '8px', background: 'white', cursor: 'pointer' }}>Đổi file</button>
            </div>

            <div style={{ marginBottom: '20px' }}>
              <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '600', color: '#374151', marginBottom: '10px' }}>Mức độ nén</label>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {Object.entries(qualitySettings).map(([key, val]) => (
                  <label key={key} style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', padding: '12px 16px', borderRadius: '8px', border: quality === key ? '2px solid #dc2626' : '1px solid #d1d5db', backgroundColor: quality === key ? '#fef2f2' : 'white' }}>
                    <input type="radio" name="quality" checked={quality === key} onChange={() => setQuality(key)} style={{ display: 'none' }} />
                    <span style={{ fontWeight: quality === key ? '600' : '400' }}>{val.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {compressedSize !== null && (
              <div style={{ backgroundColor: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '12px', padding: '20px', marginBottom: '20px', textAlign: 'center' }}>
                <div style={{ fontSize: '2.5rem', fontWeight: '800', color: '#16a34a' }}>-{reduction}%</div>
                <p style={{ color: '#15803d', margin: '8px 0 0 0' }}>
                  {formatSize(originalSize)} → {formatSize(compressedSize)}
                </p>
              </div>
            )}

            <div style={{ display: 'flex', gap: '12px' }}>
              <button onClick={handleCompress} disabled={isProcessing} style={{ flex: 1, padding: '14px', border: 'none', borderRadius: '8px', background: isProcessing ? '#9ca3af' : '#dc2626', color: 'white', fontSize: '1.1rem', fontWeight: '700', cursor: isProcessing ? 'wait' : 'pointer', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                {isProcessing ? 'Đang nén...' : <><Package size={16} style={{ marginRight: 6 }} /> Nén PDF</>}
              </button>
              {downloadUrl && (
                <button onClick={handleDownload} style={{ flex: 1, padding: '14px', border: 'none', borderRadius: '8px', background: '#16a34a', color: 'white', fontSize: '1.1rem', fontWeight: '700', cursor: 'pointer', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                  <><Download size={16} style={{ marginRight: 6 }} /> Tải Xuống</>
                </button>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
