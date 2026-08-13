import { useState, useRef, useCallback, useEffect } from 'react';
import { GripVertical, X } from 'lucide-react';

export default function TextBlock({
  block,
  isSelected,
  scale,
  onSelect,
  onUpdate,
  onDelete,
  onSelectionChange,
}) {
  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const dragStart = useRef({ x: 0, y: 0, bx: 0, by: 0 });
  const resizeStart = useRef({ x: 0, y: 0, w: 0, h: 0 });
  const textRef = useRef(null);

  // Report selection changes to parent
  const reportSelection = useCallback(() => {
    if (!textRef.current || !onSelectionChange) return;
    const { selectionStart, selectionEnd } = textRef.current;
    onSelectionChange(block.id, selectionStart, selectionEnd);
  }, [block.id, onSelectionChange]);

  const handleMouseDown = useCallback((e) => {
    if (e.target.classList.contains('resize-handle')) return;
    e.stopPropagation();
    e.preventDefault();
    onSelect(block.id);
    setIsDragging(true);
    dragStart.current = {
      x: e.clientX,
      y: e.clientY,
      bx: block.x,
      by: block.y,
    };
  }, [block, onSelect]);

  const handleResizeDown = useCallback((e) => {
    e.stopPropagation();
    setIsResizing(true);
    resizeStart.current = {
      x: e.clientX,
      y: e.clientY,
      w: block.width,
      h: block.height,
    };
  }, [block]);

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

  useEffect(() => {
    if (!isResizing) return;

    const handleMove = (e) => {
      const dx = (e.clientX - resizeStart.current.x) / scale;
      const dy = (e.clientY - resizeStart.current.y) / scale;
      onUpdate(block.id, {
        width: Math.max(30, resizeStart.current.w + dx),
        height: Math.max(16, resizeStart.current.h + dy),
      });
    };

    const handleUp = () => setIsResizing(false);

    window.addEventListener('mousemove', handleMove);
    window.addEventListener('mouseup', handleUp);
    return () => {
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('mouseup', handleUp);
    };
  }, [isResizing, block.id, scale, onUpdate]);

  const handleClick = (e) => {
    e.stopPropagation();
    onSelect(block.id);
  };

  // Auto-focus textarea for newly created text blocks
  useEffect(() => {
    if (block.autoFocus && textRef.current) {
      textRef.current.focus();
      // Clear the flag so it doesn't re-focus on every render
      onUpdate(block.id, { autoFocus: false });
    }
  }, [block.autoFocus, block.id, onUpdate]);

  const handleTextChange = (e) => {
    onUpdate(block.id, { text: e.target.value });
    // Auto-resize height
    if (textRef.current) {
      textRef.current.style.height = 'auto';
      const newH = textRef.current.scrollHeight;
      onUpdate(block.id, { text: e.target.value, height: newH / scale });
    }
  };

  const style = {
    left: `${block.x * scale}px`,
    top: `${block.y * scale}px`,
    width: `${block.width * scale}px`,
    height: `${block.height * scale}px`,
  };

  // Build CSS font-family with fallback based on font category
  const buildFontStack = (fontName) => {
    if (!fontName) return 'Arial, sans-serif';
    const n = fontName.toLowerCase();
    // Detect serif fonts
    if (/times|roman|georgia|palatino|garamond|schoolbook|bookman|cambria|baskerville|bodoni|caslon|didot|minion|charter|cochin|perpetua|rockwell|clarendon|merriweather|lora|playfair|crimson|constantia|sitka|sabon|utopia|century(?!\s*gothic)/i.test(n)
      && !/sans/i.test(n)) {
      return `"${fontName}", Georgia, serif`;
    }
    // Detect monospace fonts
    if (/courier|mono|consolas|menlo|source\s*code|fira\s*code|jetbrains|inconsolata|monaco/i.test(n)) {
      return `"${fontName}", "Courier New", monospace`;
    }
    // Sans-serif default
    return `"${fontName}", Arial, sans-serif`;
  };

  const textStyle = {
    fontSize: `${block.fontSize * scale}px`,
    fontFamily: buildFontStack(block.fontFamily),
    color: block.color,
    fontWeight: block.bold ? 'bold' : 'normal',
    fontStyle: block.italic ? 'italic' : 'normal',
    opacity: block.opacity !== undefined ? block.opacity : 1,
  };

  return (
    <div
      className={`text-block ${isSelected ? 'selected' : ''}`}
      style={style}
      onClick={handleClick}
    >
      <div className="text-block-inner">
        {/* Drag handle — visible when selected */}
        <div
          className="drag-handle"
          onMouseDown={handleMouseDown}
          title="Kéo để di chuyển"
        >
          <span className="drag-dots"><GripVertical size={14} /></span>
        </div>
        <textarea
          ref={textRef}
          className="text-block-content"
          value={block.text}
          onChange={handleTextChange}
          style={textStyle}
          placeholder="Nhập văn bản..."
          spellCheck={false}
          onMouseDown={(e) => e.stopPropagation()}
          onMouseUp={reportSelection}
          onKeyUp={reportSelection}
          onClick={(e) => { e.stopPropagation(); onSelect(block.id); reportSelection(); }}
        />
        <button
          className="delete-btn"
          onClick={(e) => { e.stopPropagation(); onDelete(block.id); }}
          data-tooltip="Xoá"
        >
          <X size={14} />
        </button>
        <div
          className="resize-handle"
          onMouseDown={handleResizeDown}
        />
      </div>
    </div>
  );
}
