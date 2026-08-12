import { useRef, useState, useCallback } from 'react';
import { PenTool } from 'lucide-react';

export default function SignatureModal({ onSave, onClose }) {
  const canvasRef = useRef(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [hasDrawn, setHasDrawn] = useState(false);
  const [penColor, setPenColor] = useState('#000000');
  const [penWidth, setPenWidth] = useState(2);
  const [penOpacity, setPenOpacity] = useState(1);

  const getPos = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return {
      x: (clientX - rect.left) * (canvas.width / rect.width),
      y: (clientY - rect.top) * (canvas.height / rect.height),
    };
  };

  const startDraw = useCallback((e) => {
    e.preventDefault();
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const pos = getPos(e);
    ctx.beginPath();
    ctx.moveTo(pos.x, pos.y);
    ctx.strokeStyle = penColor;
    ctx.lineWidth = penWidth;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.globalAlpha = penOpacity;
    setIsDrawing(true);
    setHasDrawn(true);
  }, [penColor, penWidth, penOpacity]);

  const draw = useCallback((e) => {
    if (!isDrawing) return;
    e.preventDefault();
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const pos = getPos(e);
    ctx.lineTo(pos.x, pos.y);
    ctx.stroke();
  }, [isDrawing]);

  const stopDraw = useCallback(() => {
    setIsDrawing(false);
  }, []);

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHasDrawn(false);
  };

  const handleSave = () => {
    const canvas = canvasRef.current;
    const dataUrl = canvas.toDataURL('image/png');
    // Get bounding box of actual drawing
    const ctx = canvas.getContext('2d');
    const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    let minX = canvas.width, minY = canvas.height, maxX = 0, maxY = 0;
    for (let y = 0; y < canvas.height; y++) {
      for (let x = 0; x < canvas.width; x++) {
        const alpha = imgData.data[(y * canvas.width + x) * 4 + 3];
        if (alpha > 0) {
          minX = Math.min(minX, x);
          minY = Math.min(minY, y);
          maxX = Math.max(maxX, x);
          maxY = Math.max(maxY, y);
        }
      }
    }
    const w = maxX - minX + 10;
    const h = maxY - minY + 10;
    // Crop to bounding box
    const cropCanvas = document.createElement('canvas');
    cropCanvas.width = w;
    cropCanvas.height = h;
    const cropCtx = cropCanvas.getContext('2d');
    cropCtx.drawImage(canvas, minX - 5, minY - 5, w, h, 0, 0, w, h);
    onSave(cropCanvas.toDataURL('image/png'), w, h, penOpacity);
  };

  const modalStyle = {
    position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)',
    display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 10000,
  };
  const boxStyle = {
    backgroundColor: 'white', borderRadius: '16px', padding: '24px',
    width: '560px', maxWidth: '95vw', boxShadow: '0 25px 50px rgba(0,0,0,0.25)',
  };

  return (
    <div style={modalStyle} onClick={onClose}>
      <div style={boxStyle} onClick={(e) => e.stopPropagation()}>
        <h3 style={{ margin: '0 0 16px 0', fontSize: '1.25rem', display: 'flex', alignItems: 'center' }}><PenTool size={24} style={{ marginRight: 8 }} /> Ký tên</h3>
        <div style={{ marginBottom: '12px', display: 'flex', gap: '12px', alignItems: 'center' }}>
          <label style={{ fontSize: '0.85rem', fontWeight: '600' }}>Màu:</label>
          <input type="color" value={penColor} onChange={(e) => setPenColor(e.target.value)} style={{ width: '32px', height: '32px', border: 'none', cursor: 'pointer' }} />
          <label style={{ fontSize: '0.85rem', fontWeight: '600' }}>Độ dày:</label>
          <input type="range" min="1" max="6" value={penWidth} onChange={(e) => setPenWidth(Number(e.target.value))} style={{ width: '80px' }} />
          <label style={{ fontSize: '0.85rem', fontWeight: '600' }}>Độ mờ:</label>
          <input type="range" min="0.1" max="1" step="0.1" value={penOpacity} onChange={(e) => setPenOpacity(Number(e.target.value))} style={{ width: '80px' }} />
        </div>
        <canvas
          ref={canvasRef}
          width={500}
          height={200}
          style={{ border: '2px solid #e5e7eb', borderRadius: '8px', cursor: 'crosshair', width: '100%', height: '200px', touchAction: 'none', backgroundColor: '#fafafa' }}
          onMouseDown={startDraw}
          onMouseMove={draw}
          onMouseUp={stopDraw}
          onMouseLeave={stopDraw}
          onTouchStart={startDraw}
          onTouchMove={draw}
          onTouchEnd={stopDraw}
        />
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '16px' }}>
          <button onClick={clearCanvas} style={{ padding: '10px 20px', border: '1px solid #d1d5db', borderRadius: '8px', background: 'white', cursor: 'pointer' }}>Xóa</button>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button onClick={onClose} style={{ padding: '10px 20px', border: '1px solid #d1d5db', borderRadius: '8px', background: 'white', cursor: 'pointer' }}>Hủy</button>
            <button onClick={handleSave} disabled={!hasDrawn} style={{ padding: '10px 24px', border: 'none', borderRadius: '8px', background: hasDrawn ? '#4f46e5' : '#9ca3af', color: 'white', fontWeight: '600', cursor: hasDrawn ? 'pointer' : 'not-allowed' }}>Chèn chữ ký</button>
          </div>
        </div>
      </div>
    </div>
  );
}
