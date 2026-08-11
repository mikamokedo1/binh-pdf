'use client';

import { useState, useRef } from 'react';
import Link from 'next/link';
import { PDFDocument } from 'pdf-lib';
import { pdfjsLib } from '../pdfConfig';
import { Lightbulb, ArrowUp, ArrowDown, Download } from 'lucide-react';

export default function ReorderPdfTool() {
  const [file, setFile] = useState(null);
  const [fileBytes, setFileBytes] = useState(null);
  const [pages, setPages] = useState([]); // { id, thumb }
  const [isProcessing, setIsProcessing] = useState(false);
  const [dragIndex, setDragIndex] = useState(null);
  const [dragOverIndex, setDragOverIndex] = useState(null);
  const fileInputRef = useRef(null);

  const loadFile = async (f) => {
    if (!f || f.type !== 'application/pdf') return alert('Vui lòng chọn file PDF.');
    setFile(f);
    const buf = await f.arrayBuffer();
    setFileBytes(new Uint8Array(buf));

    const pdf = await pdfjsLib.getDocument({ data: buf }).promise;
    const loaded = [];
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const viewport = page.getViewport({ scale: 0.4 });
      const canvas = document.createElement('canvas');
      canvas.width = viewport.width;
      canvas.height = viewport.height;
      await page.render({ canvasContext: canvas.getContext('2d'), viewport }).promise;
      loaded.push({ id: i, thumb: canvas.toDataURL('image/jpeg', 0.7) });
    }
    setPages(loaded);
  };

  const handleDragStart = (index) => setDragIndex(index);
  const handleDragOver = (e, index) => { e.preventDefault(); setDragOverIndex(index); };
  const handleDragEnd = () => {
    if (dragIndex !== null && dragOverIndex !== null && dragIndex !== dragOverIndex) {
      const arr = [...pages];
      const [moved] = arr.splice(dragIndex, 1);
      arr.splice(dragOverIndex, 0, moved);
      setPages(arr);
    }
    setDragIndex(null);
    setDragOverIndex(null);
  };

  const moveUp = (i) => {
    if (i === 0) return;
    const arr = [...pages];
    [arr[i - 1], arr[i]] = [arr[i], arr[i - 1]];
    setPages(arr);
  };

  const moveDown = (i) => {
    if (i === pages.length - 1) return;
    const arr = [...pages];
    [arr[i + 1], arr[i]] = [arr[i], arr[i + 1]];
    setPages(arr);
  };

  const handleSave = async () => {
    if (!fileBytes || !pages.length) return;
    setIsProcessing(true);
    try {
      const srcPdf = await PDFDocument.load(fileBytes);
      const newPdf = await PDFDocument.create();
      const newOrder = pages.map((p) => p.id - 1); // 0-indexed
      const copied = await newPdf.copyPages(srcPdf, newOrder);
      copied.forEach((p) => newPdf.addPage(p));
      const out = await newPdf.save();
      const blob = new Blob([out], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `sap-xep-${file.name}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error(err);
      alert('Có lỗi xảy ra.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f9fafb', fontFamily: 'sans-serif' }}>
      <header style={{ backgroundColor: 'white', padding: '16px 24px', borderBottom: '1px solid #e5e7eb', display: 'flex', alignItems: 'center' }}>
        <Link href="/" style={{ textDecoration: 'none', color: '#4f46e5', fontWeight: '600', marginRight: '20px' }}>&larr; Về trang chủ</Link>
        <h1 style={{ fontSize: '1.25rem', margin: 0, fontWeight: '700' }}>Sắp Xếp Trang PDF</h1>
      </header>

      <main style={{ maxWidth: '900px', margin: '40px auto', padding: '0 20px' }}>
        <div style={{ textAlign: 'center', marginBottom: '30px' }}>
          <h2 style={{ fontSize: '2rem', fontWeight: '800', color: '#111827', marginBottom: '10px' }}>Sắp Xếp Lại Thứ Tự Trang</h2>
          <p style={{ color: '#6b7280' }}>Kéo thả hoặc dùng nút di chuyển để đổi thứ tự trang PDF. Xử lý trên trình duyệt.</p>
        </div>

        {!file ? (
          <div onClick={() => fileInputRef.current?.click()} onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); loadFile(e.dataTransfer.files[0]); }}
            style={{ border: '3px dashed #cbd5e1', borderRadius: '16px', padding: '50px 40px', textAlign: 'center', backgroundColor: 'white', cursor: 'pointer' }}>
            <div style={{ fontSize: '48px', marginBottom: '16px' }}>🔀</div>
            <h3 style={{ fontSize: '1.25rem', fontWeight: '600', margin: '0 0 8px 0' }}>Kéo thả file PDF vào đây</h3>
            <p style={{ color: '#94a3b8', margin: '0 0 20px 0' }}>hoặc nhấn để chọn file</p>
            <span style={{ display: 'inline-block', backgroundColor: '#0891b2', color: 'white', padding: '12px 28px', borderRadius: '9999px', fontWeight: '600' }}>Chọn File PDF</span>
            <input ref={fileInputRef} type="file" accept="application/pdf" onChange={(e) => loadFile(e.target.files[0])} style={{ display: 'none' }} />
          </div>
        ) : (
          <div style={{ backgroundColor: 'white', borderRadius: '16px', padding: '24px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', border: '1px solid #e5e7eb' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', paddingBottom: '16px', borderBottom: '1px solid #e5e7eb' }}>
              <div>
                <strong>{file.name}</strong>
                <span style={{ color: '#6b7280', marginLeft: '12px' }}>({pages.length} trang)</span>
              </div>
              <div style={{ display: 'flex', gap: '12px' }}>
                <button onClick={() => { setFile(null); setFileBytes(null); setPages([]); }} style={{ padding: '8px 16px', border: '1px solid #d1d5db', borderRadius: '8px', background: 'white', cursor: 'pointer' }}>Đổi file</button>
                <button onClick={handleSave} disabled={isProcessing} style={{ padding: '8px 20px', border: 'none', borderRadius: '8px', background: isProcessing ? '#9ca3af' : '#0891b2', color: 'white', fontWeight: '700', cursor: isProcessing ? 'wait' : 'pointer', display: 'flex', alignItems: 'center' }}>
                  {isProcessing ? 'Đang xử lý...' : <><Download size={16} style={{ marginRight: 6 }} /> Lưu & Tải Xuống</>}
                </button>
              </div>
            </div>

            <p style={{ color: '#6b7280', fontSize: '0.9rem', marginBottom: '16px', display: 'flex', alignItems: 'center' }}><Lightbulb size={16} style={{ marginRight: 6 }} /> Kéo thả các trang để thay đổi thứ tự, hoặc dùng nút <ArrowUp size={14} style={{ margin: '0 4px' }} /> <ArrowDown size={14} style={{ margin: '0 4px' }} /></p>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))', gap: '16px' }}>
              {pages.map((page, i) => (
                <div
                  key={page.id}
                  draggable
                  onDragStart={() => handleDragStart(i)}
                  onDragOver={(e) => handleDragOver(e, i)}
                  onDragEnd={handleDragEnd}
                  style={{
                    border: dragOverIndex === i ? '2px solid #0891b2' : '1px solid #e5e7eb',
                    borderRadius: '12px', padding: '8px', textAlign: 'center',
                    backgroundColor: dragIndex === i ? '#f0fdfa' : '#f8fafc',
                    cursor: 'grab', transition: 'all 0.15s',
                    opacity: dragIndex === i ? 0.5 : 1,
                  }}
                >
                  <img src={page.thumb} alt={`Trang ${page.id}`} style={{ width: '100%', borderRadius: '6px', marginBottom: '8px' }} />
                  <div style={{ fontSize: '0.85rem', color: '#374151', fontWeight: '600', marginBottom: '6px' }}>
                    Trang {page.id} → Vị trí {i + 1}
                  </div>
                  <div style={{ display: 'flex', gap: '4px', justifyContent: 'center' }}>
                    <button onClick={() => moveUp(i)} disabled={i === 0} style={{ padding: '4px 8px', border: '1px solid #d1d5db', borderRadius: '4px', background: 'white', cursor: i === 0 ? 'not-allowed' : 'pointer', fontSize: '12px', display: 'flex', alignItems: 'center' }}><ArrowUp size={14} /></button>
                    <button onClick={() => moveDown(i)} disabled={i === pages.length - 1} style={{ padding: '4px 8px', border: '1px solid #d1d5db', borderRadius: '4px', background: 'white', cursor: i === pages.length - 1 ? 'not-allowed' : 'pointer', fontSize: '12px', display: 'flex', alignItems: 'center' }}><ArrowDown size={14} /></button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
