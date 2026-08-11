import { FONT_OPTIONS } from '../constants';
import { Scissors } from 'lucide-react';

export default function PropertiesPanel({
  selectedBlock,
  onUpdate,
  textSelection,
  onSplitFormat,
}) {
  if (!selectedBlock) {
    return (
      <div className="properties-panel">
        <div className="panel-section">
          <div className="panel-section-title">Thuộc tính</div>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', lineHeight: 1.5 }}>
            Chọn một khối văn bản để chỉnh sửa thuộc tính, hoặc dùng công cụ Văn bản để thêm chữ mới.
          </p>
        </div>
        <div className="panel-section">
          <div className="panel-section-title">Hướng dẫn</div>
          <div style={{ fontSize: '0.72rem', color: 'var(--text-tertiary)', lineHeight: 1.7 }}>
            <p style={{ marginBottom: '8px' }}>
              <strong style={{ color: 'var(--text-secondary)' }}>1.</strong> <strong style={{ color: 'var(--accent-primary)' }}>Nhấp vào văn bản</strong> trên PDF để chọn &amp; sửa
            </p>
            <p style={{ marginBottom: '8px' }}>
              <strong style={{ color: 'var(--text-secondary)' }}>2.</strong> Chỉnh sửa nội dung trong ô soạn thảo
            </p>
            <p style={{ marginBottom: '8px' }}>
              <strong style={{ color: 'var(--text-secondary)' }}>3.</strong> Điều chỉnh phông, cỡ &amp; màu ở bảng này
            </p>
            <p>
              <strong style={{ color: 'var(--text-secondary)' }}>4.</strong> Nhấn <strong style={{ color: 'var(--accent-primary)' }}>Lưu PDF</strong> để tải xuống
            </p>
          </div>
        </div>
        <div className="panel-section">
          <div className="panel-section-title">Mẹo</div>
          <div style={{ fontSize: '0.72rem', color: 'var(--text-tertiary)', lineHeight: 1.7 }}>
            <p style={{ marginBottom: '6px' }}>
              <strong style={{ color: 'var(--text-secondary)' }}>In đậm một phần:</strong> Bôi đen phần văn bản, rồi nhấn <strong style={{ color: 'var(--accent-primary)' }}>B</strong> — chỉ phần đó được in đậm
            </p>
          </div>
        </div>
        <div className="panel-section">
          <div className="panel-section-title">Phím tắt</div>
          <div style={{ fontSize: '0.72rem', color: 'var(--text-tertiary)', lineHeight: 1.7 }}>
            <p><kbd style={kbdStyle}>V</kbd> Công cụ chọn</p>
            <p><kbd style={kbdStyle}>T</kbd> Công cụ văn bản</p>
            <p><kbd style={kbdStyle}>W</kbd> Công cụ xoá trắng</p>
            <p><kbd style={kbdStyle}>Del</kbd> Xoá mục đã chọn</p>
            <p><kbd style={kbdStyle}>Ctrl+S</kbd> Lưu PDF</p>
          </div>
        </div>
      </div>
    );
  }

  const isWhiteout = selectedBlock.type === 'whiteout';

  // Check if there's a partial text selection (not everything selected)
  const hasPartialSelection =
    textSelection &&
    textSelection.blockId === selectedBlock.id &&
    textSelection.start !== textSelection.end &&
    !(textSelection.start === 0 && textSelection.end === selectedBlock.text?.length);

  const handleBoldClick = () => {
    if (hasPartialSelection && onSplitFormat) {
      onSplitFormat('bold', !selectedBlock.bold);
    } else {
      onUpdate(selectedBlock.id, { bold: !selectedBlock.bold });
    }
  };

  const handleItalicClick = () => {
    if (hasPartialSelection && onSplitFormat) {
      onSplitFormat('italic', !selectedBlock.italic);
    } else {
      onUpdate(selectedBlock.id, { italic: !selectedBlock.italic });
    }
  };

  return (
    <div className="properties-panel">
      <div className="panel-section">
        <div className="panel-section-title">
          Thuộc tính {isWhiteout ? 'Xoá trắng' : 'Văn bản'}
        </div>

        <div className="panel-row">
          <span className="panel-label">X</span>
          <input
            type="number"
            className="panel-input"
            value={Math.round(selectedBlock.x)}
            onChange={(e) => onUpdate(selectedBlock.id, { x: Number(e.target.value) })}
          />
        </div>
        <div className="panel-row">
          <span className="panel-label">Y</span>
          <input
            type="number"
            className="panel-input"
            value={Math.round(selectedBlock.y)}
            onChange={(e) => onUpdate(selectedBlock.id, { y: Number(e.target.value) })}
          />
        </div>
        <div className="panel-row">
          <span className="panel-label">R</span>
          <input
            type="number"
            className="panel-input"
            value={Math.round(selectedBlock.width)}
            onChange={(e) => onUpdate(selectedBlock.id, { width: Number(e.target.value) })}
          />
        </div>
        <div className="panel-row">
          <span className="panel-label">C</span>
          <input
            type="number"
            className="panel-input"
            value={Math.round(selectedBlock.height)}
            onChange={(e) => onUpdate(selectedBlock.id, { height: Number(e.target.value) })}
          />
        </div>
      </div>

      {!isWhiteout && (
        <>
          <div className="panel-section">
            <div className="panel-section-title">Kiểu chữ</div>

            {hasPartialSelection && (
              <div style={{
                fontSize: '0.7rem',
                color: 'var(--accent-primary)',
                marginBottom: '10px',
                padding: '6px 8px',
                background: 'rgba(124, 106, 255, 0.08)',
                borderRadius: '6px',
                border: '1px solid rgba(124, 106, 255, 0.15)',
              }}>
                <Scissors size={14} style={{ marginRight: 4 }} /> Định dạng sẽ chỉ áp dụng cho phần đã chọn
              </div>
            )}

            <div className="panel-row">
              <span className="panel-label">Phông</span>
              <select
                className="panel-select"
                value={selectedBlock.fontFamily}
                onChange={(e) => onUpdate(selectedBlock.id, { fontFamily: e.target.value })}
              >
                {FONT_OPTIONS.map((f) => (
                  <option key={f} value={f}>{f}</option>
                ))}
              </select>
            </div>

            <div className="panel-row">
              <span className="panel-label">Cỡ</span>
              <input
                type="number"
                className="panel-input"
                value={selectedBlock.fontSize}
                min={6}
                max={120}
                onChange={(e) => onUpdate(selectedBlock.id, { fontSize: Number(e.target.value) })}
              />
            </div>

            <div className="panel-row">
              <span className="panel-label">Màu</span>
              <div className="color-picker-wrapper">
                <div className="color-swatch" style={{ backgroundColor: selectedBlock.color }}>
                  <input
                    type="color"
                    value={selectedBlock.color}
                    onChange={(e) => onUpdate(selectedBlock.id, { color: e.target.value })}
                  />
                </div>
                <span className="color-hex">{selectedBlock.color}</span>
              </div>
            </div>

            <div className="panel-row" style={{ gap: '4px' }}>
              <button
                className={`tool-btn ${selectedBlock.bold ? 'active' : ''}`}
                onClick={handleBoldClick}
                style={{ fontWeight: 'bold' }}
                data-tooltip={hasPartialSelection ? 'In đậm phần chọn' : 'In đậm'}
              >
                B
              </button>
              <button
                className={`tool-btn ${selectedBlock.italic ? 'active' : ''}`}
                onClick={handleItalicClick}
                style={{ fontStyle: 'italic' }}
                data-tooltip={hasPartialSelection ? 'In nghiêng phần chọn' : 'In nghiêng'}
              >
                I
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

const kbdStyle = {
  display: 'inline-block',
  padding: '1px 6px',
  background: 'var(--bg-tertiary)',
  borderRadius: '4px',
  fontSize: '10px',
  fontFamily: "'SF Mono', monospace",
  marginRight: '6px',
  border: '1px solid var(--border-color)',
  color: 'var(--text-secondary)',
};
