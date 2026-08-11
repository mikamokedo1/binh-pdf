import { useState, useRef, useCallback, useEffect } from 'react';
import { Check, X } from 'lucide-react';

export default function WhiteoutBlock({
  block,
  isSelected,
  scale,
  activeTool,
  onSelect,
  onUpdate,
  onDelete,
}) {
  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const dragStart = useRef({ x: 0, y: 0, bx: 0, by: 0 });
  const resizeStart = useRef({ x: 0, y: 0, bw: 0, bh: 0 });

  const isSelectMode = activeTool === 'select';

  // Block đã confirmed → render trắng vô hình, không tương tác
  if (block.confirmed) {
    return (
      <div
        className="whiteout-block confirmed"
        style={{
          left: `${block.x * scale}px`,
          top: `${block.y * scale}px`,
          width: `${block.width * scale}px`,
          height: `${block.height * scale}px`,
        }}
      />
    );
  }

  // ---- Drag (chỉ khi SELECT mode) ----
  const handleMouseDown = (e) => {
    e.stopPropagation();
    if (!isSelectMode) return;
    onSelect(block.id);
    setIsDragging(true);
    dragStart.current = {
      x: e.clientX,
      y: e.clientY,
      bx: block.x,
      by: block.y,
    };
  };

  // ---- Resize handle ----
  const handleResizeMouseDown = (e) => {
    e.stopPropagation();
    e.preventDefault();
    setIsResizing(true);
    resizeStart.current = {
      x: e.clientX,
      y: e.clientY,
      bw: block.width,
      bh: block.height,
    };
  };

  // Confirm → xóa trắng vĩnh viễn & ẩn mặt nạ
  const handleConfirm = (e) => {
    e.stopPropagation();
    onUpdate(block.id, { confirmed: true });
  };

  // Cancel → xóa mặt nạ, không xóa content
  const handleCancel = (e) => {
    e.stopPropagation();
    onDelete(block.id);
  };

  const style = {
    left: `${block.x * scale}px`,
    top: `${block.y * scale}px`,
    width: `${block.width * scale}px`,
    height: `${block.height * scale}px`,
    pointerEvents: isSelectMode ? 'auto' : 'none',
  };

  return (
    <WhiteoutPendingWrapper
      block={block}
      scale={scale}
      isDragging={isDragging}
      setIsDragging={setIsDragging}
      dragStart={dragStart}
      isResizing={isResizing}
      setIsResizing={setIsResizing}
      resizeStart={resizeStart}
      onUpdate={onUpdate}
    >
      <div
        className={`whiteout-block pending ${isSelected ? 'selected' : ''}`}
        style={style}
        onMouseDown={handleMouseDown}
        onClick={(e) => { e.stopPropagation(); if (isSelectMode) onSelect(block.id); }}
      >
        {isSelected && (
          <>
            <div className="whiteout-actions">
              <button
                className="whiteout-action-btn confirm"
                onClick={handleConfirm}
                title="Xóa trắng vùng này (Delete / Enter)"
              >
                <Check size={14} />
              </button>
              <button
                className="whiteout-action-btn cancel"
                onClick={handleCancel}
                title="Hủy mặt nạ"
              >
                <X size={14} />
              </button>
            </div>
            <div
              className="whiteout-resize-handle"
              onMouseDown={handleResizeMouseDown}
            />
          </>
        )}
      </div>
    </WhiteoutPendingWrapper>
  );
}

/**
 * Wrapper component xử lý window-level drag/resize listeners
 * Tách ra để tránh vi phạm rules of hooks khi early return
 */
function WhiteoutPendingWrapper({
  block,
  scale,
  isDragging,
  setIsDragging,
  dragStart,
  isResizing,
  setIsResizing,
  resizeStart,
  onUpdate,
  children,
}) {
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
  }, [isDragging, block.id, scale, onUpdate, dragStart, setIsDragging]);

  useEffect(() => {
    if (!isResizing) return;

    const handleMove = (e) => {
      const dw = (e.clientX - resizeStart.current.x) / scale;
      const dh = (e.clientY - resizeStart.current.y) / scale;
      onUpdate(block.id, {
        width: Math.max(20, resizeStart.current.bw + dw),
        height: Math.max(10, resizeStart.current.bh + dh),
      });
    };

    const handleUp = () => setIsResizing(false);

    window.addEventListener('mousemove', handleMove);
    window.addEventListener('mouseup', handleUp);
    return () => {
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('mouseup', handleUp);
    };
  }, [isResizing, block.id, scale, onUpdate, resizeStart, setIsResizing]);

  return children;
}
