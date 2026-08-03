'use client';

import { useState, useRef } from 'react';
import Link from 'next/link';
import { PDFDocument } from 'pdf-lib';
import { pdfjsLib } from '../pdfConfig';

export default function SplitPdfTool() {
  const [file, setFile] = useState(null);
  const [fileBytes, setFileBytes] = useState(null);
  const [numPages, setNumPages] = useState(0);
  const [thumbnails, setThumbnails] = useState([]);
  const [splitMode, setSplitMode] = useState('range');
  const [rangeInput, setRangeInput] = useState('');
  const [everyNInput, setEveryNInput] = useState('2');
  const [specificInput, setSpecificInput] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const fileInputRef = useRef(null);

  const loadFile = async (f) => {
    if (!f || f.type !== 'application/pdf') return alert('Vui lòng chọn file PDF.');
    setFile(f);
    const arrayBuffer = await f.arrayBuffer();
    const bytes = new Uint8Array(arrayBuffer);
    setFileBytes(bytes);

    const pdf = await pdfjsLib.getDocument({ data: bytes }).promise;
    setNumPages(pdf.numPages);

    const thumbs = [];
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const viewport = page.getViewport({ scale: 0.4 });
      const canvas = document.createElement('canvas');
      canvas.width = viewport.width;
      canvas.height = viewport.height;
      await page.render({ canvasContext: canvas.getContext('2d'), viewport }).promise;
      thumbs.push(canvas.toDataURL('image/jpeg', 0.7));
    }
    setThumbnails(thumbs);
  };

  const downloadPdf = (bytes, filename) => {
    const blob = new Blob([bytes], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleSplit = async () => {
    if (!fileBytes) return;
    setIsProcessing(true);
    try {
      const originalPdf = await PDFDocument.load(fileBytes);
      const total = originalPdf.getPageCount();

      const createPdf = async (indices, name) => {
        const newPdf = await PDFDocument.create();
        const copied = await newPdf.copyPages(originalPdf, indices);
        copied.forEach((p) => newPdf.addPage(p));
        const bytes = await newPdf.save();
        downloadPdf(bytes, name);
      };

      if (splitMode === 'range') {
        const ranges = rangeInput.split(',').map((r) => r.trim());
        let part = 1;
        for (const range of ranges) {
          if (!range) continue;
          const parts = range.split('-');
          const start = parseInt(parts[0], 10);
          const end = parts.length > 1 ? parseInt(parts[1], 10) : start;
          if (start >= 1 && end <= total && start <= end) {
            const indices = Array.from({ length: end - start + 1 }, (_, i) => start - 1 + i);
            await createPdf(indices, `phan_${part++}_trang_${start}-${end}.pdf`);
          }
        }
      } else if (splitMode === 'everyN') {
        const n = parseInt(everyNInput, 10);
        if (n > 0) {
          let part = 1;
          for (let i = 0; i < total; i += n) {
            const end = Math.min(i + n, total);
            const indices = Array.from({ length: end - i }, (_, j) => i + j);
            await createPdf(indices, `phan_${part++}_trang_${i + 1}-${end}.pdf`);
          }
        }
      } else if (splitMode === 'specific') {
        const pages = specificInput.split(',').map((p) => parseInt(p.trim(), 10));
        for (const p of pages) {
          if (p >= 1 && p <= total) {
            await createPdf([p - 1], `trang_${p}.pdf`);
          }
        }
      }
    } catch (err) {
      console.error(err);
      alert('Có lỗi xảy ra khi cắt PDF.');
    } finally {
      setIsProcessing(false);
    }
  };

  const cardStyle = { backgroundColor: 'white', borderRadius: '16px', padding: '24px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', border: '1px solid #e5e7eb' };

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f9fafb', fontFamily: 'sans-serif' }}>
      <header style={{ backgroundColor: 'white', padding: '16px 24px', borderBottom: '1px solid #e5e7eb', display: 'flex', alignItems: 'center' }}>
        <Link href="/" style={{ textDecoration: 'none', color: '#4f46e5', fontWeight: '600', marginRight: '20px' }}>&larr; Về trang chủ</Link>
        <h1 style={{ fontSize: '1.25rem', margin: 0, fontWeight: '700' }}>Cắt PDF</h1>
      </header>

      <main style={{ maxWidth: '900px', margin: '40px auto', padding: '0 20px' }}>
        <div style={{ textAlign: 'center', marginBottom: '30px' }}>
          <h2 style={{ fontSize: '2rem', fontWeight: '800', color: '#111827', marginBottom: '10px' }}>Tách File PDF Thành Nhiều File</h2>
          <p style={{ color: '#6b7280' }}>Chọn cách cắt và tải về các phần riêng biệt. Xử lý hoàn toàn trên trình duyệt.</p>
        </div>

        {!file ? (
          <div
            onClick={() => fileInputRef.current?.click()}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => { e.preventDefault(); loadFile(e.dataTransfer.files[0]); }}
            style={{ border: '3px dashed #cbd5e1', borderRadius: '16px', padding: '50px 40px', textAlign: 'center', backgroundColor: 'white', cursor: 'pointer', transition: 'all 0.2s' }}
          >
            <div style={{ fontSize: '48px', marginBottom: '16px' }}>✂️</div>
            <h3 style={{ fontSize: '1.25rem', fontWeight: '600', margin: '0 0 8px 0' }}>Kéo thả file PDF vào đây</h3>
            <p style={{ color: '#94a3b8', margin: '0 0 20px 0' }}>hoặc nhấn để chọn file</p>
            <span style={{ display: 'inline-block', backgroundColor: '#ea580c', color: 'white', padding: '12px 28px', borderRadius: '9999px', fontWeight: '600' }}>Chọn File PDF</span>
            <input ref={fileInputRef} type="file" accept="application/pdf" onChange={(e) => loadFile(e.target.files[0])} style={{ display: 'none' }} />
          </div>
        ) : (
          <div style={cardStyle}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', paddingBottom: '16px', borderBottom: '1px solid #e5e7eb' }}>
              <div>
                <strong style={{ color: '#111827' }}>{file.name}</strong>
                <span style={{ color: '#6b7280', marginLeft: '12px' }}>({numPages} trang)</span>
              </div>
              <button onClick={() => { setFile(null); setFileBytes(null); setThumbnails([]); }} style={{ padding: '8px 16px', border: '1px solid #d1d5db', borderRadius: '8px', background: 'white', cursor: 'pointer' }}>Chọn file khác</button>
            </div>

            {/* Thumbnails */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(90px, 1fr))', gap: '12px', marginBottom: '24px', maxHeight: '300px', overflowY: 'auto', padding: '8px' }}>
              {thumbnails.map((thumb, i) => (
                <div key={i} style={{ textAlign: 'center', border: '1px solid #e5e7eb', borderRadius: '8px', padding: '6px', backgroundColor: '#f8fafc' }}>
                  <img src={thumb} alt={`Trang ${i + 1}`} style={{ width: '100%', borderRadius: '4px' }} />
                  <div style={{ fontSize: '0.8rem', color: '#6b7280', marginTop: '4px' }}>Trang {i + 1}</div>
                </div>
              ))}
            </div>

            {/* Split Options */}
            <div style={{ marginBottom: '24px' }}>
              <h4 style={{ margin: '0 0 12px 0', color: '#111827' }}>Chế độ cắt</h4>
              <div style={{ display: 'flex', gap: '16px', marginBottom: '16px', flexWrap: 'wrap' }}>
                {[
                  { value: 'range', label: '📐 Theo khoảng' },
                  { value: 'everyN', label: '📊 Mỗi N trang' },
                  { value: 'specific', label: '📌 Trích xuất trang' },
                ].map((opt) => (
                  <label key={opt.value} style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer', padding: '10px 16px', borderRadius: '8px', border: splitMode === opt.value ? '2px solid #ea580c' : '1px solid #d1d5db', backgroundColor: splitMode === opt.value ? '#fff7ed' : 'white', fontWeight: splitMode === opt.value ? '600' : '400' }}>
                    <input type="radio" name="splitMode" checked={splitMode === opt.value} onChange={() => setSplitMode(opt.value)} style={{ display: 'none' }} />
                    {opt.label}
                  </label>
                ))}
              </div>

              {splitMode === 'range' && (
                <div>
                  <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '600', color: '#374151', marginBottom: '6px' }}>Nhập khoảng trang (VD: 1-3, 4-6, 7-10)</label>
                  <input type="text" value={rangeInput} onChange={(e) => setRangeInput(e.target.value)} placeholder="1-3, 4-6, 7-10" style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #d1d5db', boxSizing: 'border-box' }} />
                </div>
              )}
              {splitMode === 'everyN' && (
                <div>
                  <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '600', color: '#374151', marginBottom: '6px' }}>Số trang mỗi file</label>
                  <input type="number" min="1" value={everyNInput} onChange={(e) => setEveryNInput(e.target.value)} style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #d1d5db', boxSizing: 'border-box' }} />
                </div>
              )}
              {splitMode === 'specific' && (
                <div>
                  <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '600', color: '#374151', marginBottom: '6px' }}>Nhập số trang cần trích xuất (VD: 1, 3, 5)</label>
                  <input type="text" value={specificInput} onChange={(e) => setSpecificInput(e.target.value)} placeholder="1, 3, 5" style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #d1d5db', boxSizing: 'border-box' }} />
                </div>
              )}
            </div>

            <button onClick={handleSplit} disabled={isProcessing} style={{
              width: '100%', padding: '14px', border: 'none', borderRadius: '8px',
              background: isProcessing ? '#9ca3af' : '#ea580c', color: 'white',
              fontSize: '1.1rem', fontWeight: '700', cursor: isProcessing ? 'wait' : 'pointer',
            }}>
              {isProcessing ? 'Đang cắt...' : '✂️ Cắt & Tải Xuống'}
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
