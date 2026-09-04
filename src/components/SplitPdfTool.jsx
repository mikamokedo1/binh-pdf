'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import Breadcrumb from './Breadcrumb';
import Header from './Header';
import Footer from './Footer';
import FileDropzone from './FileDropzone';
import { PDFDocument } from 'pdf-lib';
import { pdfjsLib } from '../pdfConfig';
import { sharedPdfFile, setSharedPdfFile } from '../store';
import { Scissors, Ruler, Pin } from 'lucide-react';

import JSZip from 'jszip';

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

  
  useEffect(() => {
    if (sharedPdfFile) {
      const f = sharedPdfFile;
      setSharedPdfFile(null);
      loadFile(f);
    }
  }, []);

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
    if (!file) return;
    setIsProcessing(true);
    try {
      const arrayBuffer = await file.arrayBuffer();
      const originalPdf = await PDFDocument.load(arrayBuffer);
      const total = originalPdf.getPageCount();
      const generatedFiles = [];

      const createPdf = async (indices, name) => {
        const newPdf = await PDFDocument.create();
        const copied = await newPdf.copyPages(originalPdf, indices);
        copied.forEach((p) => newPdf.addPage(p));
        const bytes = await newPdf.save();
        generatedFiles.push({ name, bytes });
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

      if (generatedFiles.length === 0) {
        alert('Không có trang nào phù hợp để tách. Vui lòng kiểm tra lại phạm vi trang.');
        return;
      }

      if (generatedFiles.length === 1) {
        // Chỉ 1 file thì tải trực tiếp PDF
        downloadPdf(generatedFiles[0].bytes, generatedFiles[0].name);
      } else {
        // Nhiều file thì nén ZIP tải 1 lần
        const zip = new JSZip();
        for (const item of generatedFiles) {
          zip.file(item.name, item.bytes);
        }
        const zipBlob = await zip.generateAsync({ type: 'blob' });
        const url = URL.createObjectURL(zipBlob);
        const a = document.createElement('a');
        a.href = url;
        const baseName = file.name.replace(/\.pdf$/i, '');
        a.download = `${baseName}-tach-trang.zip`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      }
    } catch (err) {
      console.error(err);
      alert('Có lỗi xảy ra khi cắt PDF.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#fafbfc', fontFamily: 'sans-serif', display: 'flex', flexDirection: 'column' }}>
      <Header />

      <main style={{ maxWidth: '800px', margin: '40px auto', padding: '0 20px', flex: 1, width: '100%' }}>
        <Breadcrumb items={[{ label: 'Cắt & Tách File PDF' }]} />
        <div style={{ textAlign: 'center', marginBottom: '30px' }}>
          <h2 style={{ fontSize: '2rem', fontWeight: '800', color: '#111827', marginBottom: '10px' }}>Cắt & Tách File PDF</h2>
          <p style={{ color: '#6b7280' }}>Tách các trang PDF thành nhiều file nhỏ theo khoảng trang hoặc số trang tùy chọn.</p>
        </div>

        {!file ? (
          <FileDropzone 
            onFilesSelected={(files) => loadFile(files[0])}
            uploadLabel="Chọn File PDF"
            variant="hero"
            color="#ea580c"
          />
        ) : (
          <div style={{ backgroundColor: 'white', borderRadius: '16px', padding: '24px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', paddingBottom: '12px', borderBottom: '1px solid #e5e7eb' }}>
              <div>
                <strong style={{ color: '#111827' }}>{file.name}</strong>
                <span style={{ color: '#6b7280', marginLeft: '12px' }}>({numPages} trang)</span>
              </div>
              <button onClick={() => { setFile(null); setFileBytes(null); setThumbnails([]); }} style={{ padding: '6px 12px', borderRadius: '6px', border: '1px solid #d1d5db', backgroundColor: 'white', cursor: 'pointer' }}>Đổi file</button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(80px, 1fr))', gap: '10px', maxHeight: '200px', overflowY: 'auto', marginBottom: '24px', padding: '10px', border: '1px solid #f1f5f9', borderRadius: '8px' }}>
              {thumbnails.map((thumb, i) => (
                <div key={i} style={{ textAlign: 'center', border: '1px solid #e5e7eb', borderRadius: '8px', padding: '6px', backgroundColor: '#f8fafc' }}>
                  <img src={thumb} alt={`Trang ${i + 1}`} style={{ width: '100%', borderRadius: '4px' }} />
                  <div style={{ fontSize: '0.8rem', color: '#6b7280', marginTop: '4px' }}>Trang {i + 1}</div>
                </div>
              ))}
            </div>

            <div style={{ marginBottom: '24px' }}>
              <h4 style={{ margin: '0 0 12px 0', color: '#111827' }}>Chế độ cắt</h4>
              <div style={{ display: 'flex', gap: '16px', marginBottom: '16px', flexWrap: 'wrap' }}>
                {[
                  { value: 'range', label: <><Ruler size={16} style={{ marginRight: 6 }} /> Theo khoảng</> },
                  { value: 'everyN', label: '📊 Mỗi N trang' },
                  { value: 'specific', label: <><Pin size={16} style={{ marginRight: 6 }} /> Trích xuất trang</> },
                ].map((opt) => (
                  <label key={opt.value} style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer', padding: '10px 16px', borderRadius: '8px', border: splitMode === opt.value ? '2px solid #ea580c' : '1px solid #d1d5db', backgroundColor: splitMode === opt.value ? '#fff7ed' : 'white', fontWeight: splitMode === opt.value ? '600' : '400' }}>
                    <input type="radio" name="splitMode" checked={splitMode === opt.value} onChange={() => setSplitMode(opt.value)} style={{ display: 'none' }} />
                    {opt.label}
                  </label>
                ))}
              </div>

              {splitMode === 'range' && (
                <div>
                  <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '600', color: '#374151', marginBottom: '6px' }}>Nhập khoảng trang (VD: 1-3, 4-6)</label>
                  <input type="text" value={rangeInput} onChange={(e) => setRangeInput(e.target.value)} placeholder="1-3, 4-6" style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #d1d5db', boxSizing: 'border-box' }} />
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
                  <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '600', color: '#374151', marginBottom: '6px' }}>Nhập số trang (VD: 1, 3, 5)</label>
                  <input type="text" value={specificInput} onChange={(e) => setSpecificInput(e.target.value)} placeholder="1, 3, 5" style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #d1d5db', boxSizing: 'border-box' }} />
                </div>
              )}
            </div>

            <button onClick={handleSplit} disabled={isProcessing} style={{
              width: '100%', padding: '14px', border: 'none', borderRadius: '8px',
              background: isProcessing ? '#9ca3af' : '#ea580c', color: 'white',
              fontSize: '1.1rem', fontWeight: '700', cursor: isProcessing ? 'wait' : 'pointer',
              display: 'flex', justifyContent: 'center', alignItems: 'center'
            }}>
              {isProcessing ? 'Đang cắt...' : <><Scissors size={20} style={{ marginRight: 8 }} /> Cắt & Tải Xuống</>}
            </button>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
