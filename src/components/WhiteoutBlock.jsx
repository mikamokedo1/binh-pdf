import { useState, useRef, useCallback, useEffect } from 'react';

export default function WhiteoutBlock({
  block,
  isSelected,
  scale,
  onSelect,
  onUpdate,
  onDelete,
}) {
  const [isDragging, setIsDragging] = useState(false);
  const dragStart = useRef({ x: 0, y: 0, bx: 0, by: 0 });

  const handleMouseDown = useCallback((e) => {
    e.stopPropagation();
    onSelect(block.id);
    setIsDragging(true);
    dragStart.current = {
      x: e.clientX,
      y: e.clientY,
      bx: block.x,
      by: block.y,
    };
  }, [block, onSelect]);

  useEffect(() => {
    if (!isDragging) return;

    const handleMove = (e) => {
      const dx = (e.clientX - dragStart.current.x) / scale;
      const dy = (e.clientY - dragStart.current.y) / scale;
      onUpdate(block.id, {
        x: dragStart.current.bx + dx,
        y: dragStart.current.by + dy,
      });
    };

    const handleUp = () => setIsDragging(false);

    window.addEventListener('mousemove', handleMove);
    window.addEventListener('mouseup', handleUp);
    return () => {
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('mouseup', handleUp);
    };
  }, [isDragging, block.id, scale, onUpdate]);

  const style = {
    left: `${block.x * scale}px`,
    top: `${block.y * scale}px`,
    width: `${block.width * scale}px`,
    height: `${block.height * scale}px`,
  };

  return (
    <div
      className={`whiteout-block ${isSelected ? 'selected' : ''}`}
      style={style}
      onMouseDown={handleMouseDown}
      onClick={(e) => { e.stopPropagation(); onSelect(block.id); }}
    >
      <button
        className="delete-btn"
        onClick={(e) => { e.stopPropagation(); onDelete(block.id); }}
      >
        ✕
      </button>
    </div>
  );
}
