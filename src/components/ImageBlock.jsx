import { useRef, useCallback, useState } from 'react';
import { X } from 'lucide-react';

export default function ImageBlock({ block, isSelected, scale, zoom = 1, onSelect, onUpdate, onDelete }) {
  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const dragStartRef = useRef(null);
  const resizeStartRef = useRef(null);

  const totalScale = scale * zoom;

  const handleMouseDown = useCallback((e) => {
    e.stopPropagation();
    e.preventDefault();
    onSelect(block.id);
    setIsDragging(true);
    dragStartRef.current = { x: e.clientX, y: e.clientY, origX: block.x, origY: block.y };

    const handleMove = (ev) => {
      ev.preventDefault();
      const dx = (ev.clientX - dragStartRef.current.x) / totalScale;
      const dy = (ev.clientY - dragStartRef.current.y) / totalScale;
      onUpdate(block.id, { x: dragStartRef.current.origX + dx, y: dragStartRef.current.origY + dy });
    };
    const handleUp = () => {
      setIsDragging(false);
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('mouseup', handleUp);
    };
    window.addEventListener('mousemove', handleMove);
    window.addEventListener('mouseup', handleUp);
  }, [block, totalScale, onSelect, onUpdate]);

  const handleResizeMouseDown = useCallback((e) => {
    e.stopPropagation();
    e.preventDefault();
    setIsResizing(true);
    resizeStartRef.current = { x: e.clientX, y: e.clientY, origW: block.width, origH: block.height };

    const handleMove = (ev) => {
      ev.preventDefault();
      const dx = (ev.clientX - resizeStartRef.current.x) / totalScale;
      const dy = (ev.clientY - resizeStartRef.current.y) / totalScale;
      const newW = Math.max(20, resizeStartRef.current.origW + dx);
      const newH = Math.max(20, resizeStartRef.current.origH + dy);
      onUpdate(block.id, { width: newW, height: newH });
    };
    const handleUp = () => {
      setIsResizing(false);
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('mouseup', handleUp);
    };
    window.addEventListener('mousemove', handleMove);
    window.addEventListener('mouseup', handleUp);
  }, [block, totalScale, onUpdate]);

  return (
    <div
      style={{
        position: 'absolute',
        left: `${block.x * scale}px`,
        top: `${block.y * scale}px`,
        width: `${block.width * scale}px`,
        height: `${block.height * scale}px`,
        border: isSelected ? '2px solid #4f46e5' : '1px solid transparent',
        cursor: 'move',
        zIndex: isSelected ? 20 : 10,
        userSelect: 'none',
      }}
      onMouseDown={handleMouseDown}
      onClick={(e) => e.stopPropagation()}
    >
      <img
        src={block.dataUrl}
        alt=""
        style={{ width: '100%', height: '100%', objectFit: 'contain', pointerEvents: 'none', opacity: block.opacity !== undefined ? block.opacity : 1 }}
        draggable={false}
      />
      {isSelected && (
        <>
          <button
            onClick={(e) => { e.stopPropagation(); onDelete(block.id); }}
            style={{
              position: 'absolute', top: '-12px', right: '-12px',
              width: '24px', height: '24px', borderRadius: '50%',
              background: '#ef4444', color: 'white', border: 'none',
              cursor: 'pointer', fontSize: '12px', lineHeight: '24px', textAlign: 'center', display: 'flex', alignItems: 'center', justifyContent: 'center'
            }}
          ><X size={14} /></button>
          <div
            onMouseDown={handleResizeMouseDown}
            style={{
              position: 'absolute', bottom: '-6px', right: '-6px',
              width: '12px', height: '12px', background: '#4f46e5',
              cursor: 'nwse-resize', borderRadius: '2px',
            }}
          />
        </>
      )}
    </div>
  );
}
