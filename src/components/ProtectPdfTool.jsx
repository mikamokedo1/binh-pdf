'use client';

import { useState, useRef, useEffect } from 'react';
import Header from './Header';
import Footer from './Footer';
import Button from './Button';
import Link from 'next/link';
import Breadcrumb from './Breadcrumb';
import { Lock, FileText, KeyRound, EyeOff, Eye, XCircle, AlertTriangle } from 'lucide-react';
import { PDFDocument } from 'pdf-lib';
import { encryptPDF } from '@pdfsmaller/pdf-encrypt-lite';
import { sharedPdfFile, setSharedPdfFile } from '../store';
import FileDropzone from './FileDropzone';

export default function ProtectPdfTool() {
  const [file, setFile] = useState(null);
  const [fileBytes, setFileBytes] = useState(null);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [ownerPassword, setOwnerPassword] = useState('');
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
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
    const buf = await f.arrayBuffer();
    setFileBytes(new Uint8Array(buf));
  };

  const handleProtect = async () => {
    if (!file) return;
    if (!password.trim()) return alert('Vui lòng nhập mật khẩu.');
    if (password !== confirmPassword) return alert('Mật khẩu xác nhận không khớp!');

    setIsProcessing(true);
    try {
      const arrayBuffer = await file.arrayBuffer();
      const pdfBytes = new Uint8Array(arrayBuffer);

      const pdfBytesOut = await encryptPDF(pdfBytes, password, {
        ownerPassword: ownerPassword || password,
        allowPrinting: true,
        allowHighQualityPrint: false,
        allowModifying: false,
        allowCopying: false,
        allowAnnotating: false,
        allowFillingForms: false,
        allowExtraction: true,
        allowAssembly: false,
      });
      const blob = new Blob([pdfBytesOut], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `bao-ve-${file.name}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error(err);
      alert('Có lỗi xảy ra khi mã hóa PDF.');
    } finally {
      setIsProcessing(false);
    }
  };

  const cardStyle = { backgroundColor: 'white', borderRadius: '16px', padding: '32px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', border: '1px solid #e5e7eb' };
  const labelStyle = { display: 'block', fontSize: '0.875rem', fontWeight: '600', color: '#374151', marginBottom: '6px' };
  const inputStyle = { width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #d1d5db', boxSizing: 'border-box', fontSize: '1rem' };

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f9fafb', fontFamily: 'sans-serif', display: 'flex', flexDirection: 'column' }}>
      <Header />

      <main style={{ maxWidth: '700px', margin: '40px auto', padding: '0 20px', flex: 1, width: '100%' }}>
        <Breadcrumb items={[{ label: 'Bảo Vệ File PDF' }]} />
        <div style={{ textAlign: 'center', marginBottom: '30px' }}>
          <h2 style={{ fontSize: '2rem', fontWeight: '800', color: '#111827', marginBottom: '10px' }}>Bảo Vệ File PDF</h2>
          <p style={{ color: '#6b7280' }}>Mã hóa PDF bằng mật khẩu để ngăn truy cập trái phép. Xử lý trên trình duyệt.</p>
        </div>

        {!file ? (
          <FileDropzone
            onFilesSelected={(files) => loadFile(files[0])}
            uploadLabel="Chọn File PDF"
            icon={Lock}
          />
        ) : (
          <div style={cardStyle}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', paddingBottom: '16px', borderBottom: '1px solid #e5e7eb' }}>
              <div>
                <span style={{ fontSize: '24px', marginRight: '10px', display: 'inline-flex', alignItems: 'center' }}><FileText size={24} /></span>
                <strong style={{ color: '#111827' }}>{file.name}</strong>
              </div>
              <Button onClick={() => { setFile(null); setFileBytes(null); setPassword(''); setConfirmPassword(''); setOwnerPassword(''); }} variant="secondary" size="sm">Đổi file</Button>
            </div>

            <div style={{ marginBottom: '16px' }}>
              <label style={{ ...labelStyle, display: 'flex', alignItems: 'center' }}><KeyRound size={16} style={{ marginRight: 6 }} /> Mật khẩu mở file</label>
              <div style={{ position: 'relative' }}>
                <input type={showPassword ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} style={inputStyle} placeholder="Nhập mật khẩu..." />
                <button onClick={() => setShowPassword(!showPassword)} style={{ position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', fontSize: '18px', display: 'flex', alignItems: 'center' }}>
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <div style={{ marginBottom: '20px' }}>
              <label style={{ ...labelStyle, display: 'flex', alignItems: 'center' }}><KeyRound size={16} style={{ marginRight: 6 }} /> Xác nhận mật khẩu</label>
              <input type={showPassword ? 'text' : 'password'} value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} style={{ ...inputStyle, borderColor: confirmPassword && confirmPassword !== password ? '#ef4444' : '#d1d5db' }} placeholder="Nhập lại mật khẩu..." />
              {confirmPassword && confirmPassword !== password && (
                <p style={{ color: '#ef4444', fontSize: '0.85rem', margin: '6px 0 0 0', display: 'flex', alignItems: 'center' }}><XCircle size={16} style={{ marginRight: 4 }} /> Mật khẩu không khớp</p>
              )}
            </div>

            <div style={{ marginBottom: '20px' }}>
              <button onClick={() => setShowAdvanced(!showAdvanced)} style={{ background: 'none', border: 'none', color: '#4f46e5', cursor: 'pointer', fontWeight: '600', fontSize: '0.9rem' }}>
                {showAdvanced ? '▼' : '▶'} Tùy chọn nâng cao
              </button>
              {showAdvanced && (
                <div style={{ marginTop: '12px', padding: '16px', backgroundColor: '#f8fafc', borderRadius: '8px' }}>
                  <label style={labelStyle}>Mật khẩu chủ sở hữu (Owner password)</label>
                  <input type="password" value={ownerPassword} onChange={(e) => setOwnerPassword(e.target.value)} style={inputStyle} placeholder="Để trống sẽ dùng mật khẩu mở file" />
                  <p style={{ color: '#6b7280', fontSize: '0.8rem', marginTop: '6px' }}>Mật khẩu này cho phép chỉnh sửa quyền truy cập của file.</p>
                </div>
              )}
            </div>

            <div style={{ backgroundColor: '#fffbeb', border: '1px solid #fcd34d', borderRadius: '8px', padding: '12px 16px', marginBottom: '20px', fontSize: '0.9rem', color: '#92400e', display: 'flex', alignItems: 'center' }}>
              <AlertTriangle size={16} style={{ marginRight: 4 }} /> Vui lòng ghi nhớ mật khẩu. Nếu quên mật khẩu, bạn sẽ không thể mở file!
            </div>

            <button onClick={handleProtect} disabled={isProcessing || !password || password !== confirmPassword} style={{
              width: '100%', padding: '16px', border: 'none', borderRadius: '8px',
              background: (isProcessing || !password || password !== confirmPassword) ? '#9ca3af' : '#059669',
              color: 'white', fontSize: '1.1rem', fontWeight: '700',
              cursor: (isProcessing || !password || password !== confirmPassword) ? 'not-allowed' : 'pointer',
            }}>
              {isProcessing ? 'Đang mã hóa...' : <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Lock size={16} style={{ marginRight: 8 }} /> Đặt Mật Khẩu & Tải Xuống</span>}
            </button>
          </div>
        )}
      </main>
          <Footer />
    </div>
  );
}
