import { FONT_OPTIONS, TOOLS } from '../constants';
import { Scissors, Bold, Italic } from 'lucide-react';

export default function PropertiesPanel({
  selectedBlock,
  onUpdate,
  textSelection,
  onSplitFormat,
  activeTool,
  drawOptions,
  setDrawOptions,
  highlightOptions,
  setHighlightOptions,
}) {
  if (!selectedBlock) {
    if (activeTool === TOOLS.DRAW || activeTool === TOOLS.LINE) {
      return (
        <div className="properties-panel">
          <div className="panel-section">
            <div className="panel-section-title">Thuộc tính {activeTool === TOOLS.DRAW ? 'Vẽ tự do' : 'Đường thẳng'}</div>
            <div className="panel-row">
              <span className="panel-label">Màu</span>
              <div className="color-picker-wrapper">
                <div className="color-swatch" style={{ backgroundColor: drawOptions?.color }}>
                  <input
                    type="color"
                    value={drawOptions?.color || '#000000'}
                    onChange={(e) => setDrawOptions?.setColor(e.target.value)}
                  />
                </div>
                <span className="color-hex">{drawOptions?.color}</span>
              </div>
            </div>
            <div className="panel-row">
              <span className="panel-label" style={{ minWidth: '45px' }}>Nét vẽ</span>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '4px', flex: 1 }}>
                {[
                  { value: 'solid', label: 'Nét liền', dash: 'none' },
                  { value: 'dotted', label: 'Nét chấm nhỏ', dash: '0, 6' },
                  { value: 'dotted-wide', label: 'Nét chấm thưa', dash: '0, 12' },
                  { value: 'dashed', label: 'Nét đứt nhỏ', dash: '6, 6' },
                  { value: 'dashed-wide', label: 'Nét đứt thưa', dash: '12, 12' }
                ].map(s => (
                  <button
                    key={s.value}
                    title={s.label}
                    onClick={() => setDrawOptions?.setStyle(s.value)}
                    style={{
                      height: '28px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      background: drawOptions?.style === s.value ? '#e0e7ff' : '#fff',
                      border: `1px solid ${drawOptions?.style === s.value ? '#4f46e5' : '#e5e7eb'}`,
                      borderRadius: '4px',
                      cursor: 'pointer',
                      padding: '0 6px',
                      width: '100%'
                    }}
                  >
                    <svg width="100%" height="4" style={{ overflow: 'visible' }}>
                      <line
                        x1="0" y1="2" x2="100%" y2="2"
                        stroke={drawOptions?.style === s.value ? '#4f46e5' : '#374151'}
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeDasharray={s.dash}
                      />
                    </svg>
                  </button>
                ))}
              </div>
            </div>
            <div className="panel-row">
              <span className="panel-label">Độ dày</span>
              <input
                type="range"
                className="panel-input"
                min="1"
                max="8"
                value={drawOptions?.width || 2}
                onChange={(e) => setDrawOptions?.setWidth(Number(e.target.value))}
              />
            </div>
            <div className="panel-row">
              <span className="panel-label">Độ mờ</span>
              <input
                type="range"
                className="panel-input"
                min="0.1"
                max="1"
                step="0.1"
                value={drawOptions?.opacity || 1}
                onChange={(e) => setDrawOptions?.setOpacity(Number(e.target.value))}
              />
            </div>
          </div>
        </div>
      );
    }
    
    if (activeTool === TOOLS.HIGHLIGHT) {
      return (
        <div className="properties-panel">
          <div className="panel-section">
            <div className="panel-section-title">Thuộc tính Bôi đậm</div>
            <div className="panel-row">
              <span className="panel-label">Màu</span>
              <div className="color-picker-wrapper">
                <div className="color-swatch" style={{ backgroundColor: highlightOptions?.color }}>
                  <input
                    type="color"
                    value={highlightOptions?.color || '#ffff00'}
                    onChange={(e) => setHighlightOptions?.setColor(e.target.value)}
                  />
                </div>
                <span className="color-hex">{highlightOptions?.color}</span>
              </div>
            </div>
            <div className="panel-row">
              <span className="panel-label">Độ mờ</span>
              <input
                type="range"
                className="panel-input"
                min="0.1"
                max="1"
                step="0.1"
                value={highlightOptions?.opacity || 0.35}
                onChange={(e) => setHighlightOptions?.setOpacity(Number(e.target.value))}
              />
            </div>
          </div>
        </div>
      );
    }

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
  const isDraw = selectedBlock.type === 'draw';
  const isHighlight = selectedBlock.type === 'highlight';
  const isImage = selectedBlock.type === 'image';
  const isLink = selectedBlock.type === 'link';
  const isText = !isWhiteout && !isDraw && !isHighlight && !isImage && !isLink;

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
          Thuộc tính {isWhiteout ? 'Xoá trắng' : isDraw ? 'Vẽ' : isHighlight ? 'Bôi đậm' : isImage ? 'Hình ảnh' : isLink ? 'Liên kết' : 'Văn bản'}
        </div>

        {(isText || isWhiteout || isImage || isLink) && (
          <>
            <div className="panel-row">
              <span className="panel-label">X</span>
              <input
                type="number"
                className="panel-input"
                value={Math.round(selectedBlock.x || 0)}
                onChange={(e) => onUpdate(selectedBlock.id, { x: Number(e.target.value) })}
              />
            </div>
            <div className="panel-row">
              <span className="panel-label">Y</span>
              <input
                type="number"
                className="panel-input"
                value={Math.round(selectedBlock.y || 0)}
                onChange={(e) => onUpdate(selectedBlock.id, { y: Number(e.target.value) })}
              />
            </div>
            <div className="panel-row">
              <span className="panel-label">R</span>
              <input
                type="number"
                className="panel-input"
                value={Math.round(selectedBlock.width || 0)}
                onChange={(e) => onUpdate(selectedBlock.id, { width: Number(e.target.value) })}
              />
            </div>
            <div className="panel-row">
              <span className="panel-label">C</span>
              <input
                type="number"
                className="panel-input"
                value={Math.round(selectedBlock.height || 0)}
                onChange={(e) => onUpdate(selectedBlock.id, { height: Number(e.target.value) })}
              />
            </div>
          </>
        )}
      </div>

      {isDraw && (
        <div className="panel-section">
          <div className="panel-section-title">Kiểu dáng</div>
          <div className="panel-row">
            <span className="panel-label">Màu</span>
            <div className="color-picker-wrapper">
              <div className="color-swatch" style={{ backgroundColor: selectedBlock.color }}>
                <input
                  type="color"
                  value={selectedBlock.color || '#000000'}
                  onChange={(e) => onUpdate(selectedBlock.id, { color: e.target.value })}
                />
              </div>
              <span className="color-hex">{selectedBlock.color}</span>
            </div>
          </div>
          <div className="panel-row">
            <span className="panel-label">Độ dày</span>
            <input
              type="range"
              className="panel-input"
              min="1"
              max="8"
              value={selectedBlock.strokeWidth || 2}
              onChange={(e) => onUpdate(selectedBlock.id, { strokeWidth: Number(e.target.value) })}
            />
          </div>
          <div className="panel-row">
            <span className="panel-label">Độ mờ</span>
            <input
              type="range"
              className="panel-input"
              min="0.1"
              max="1"
              step="0.1"
              value={selectedBlock.opacity !== undefined ? selectedBlock.opacity : 1}
              onChange={(e) => onUpdate(selectedBlock.id, { opacity: Number(e.target.value) })}
            />
          </div>
        </div>
      )}

      {isHighlight && (
        <div className="panel-section">
          <div className="panel-section-title">Kiểu dáng</div>
          <div className="panel-row">
            <span className="panel-label">Màu</span>
            <div className="color-picker-wrapper">
              <div className="color-swatch" style={{ backgroundColor: selectedBlock.color }}>
                <input
                  type="color"
                  value={selectedBlock.color || '#ffff00'}
                  onChange={(e) => onUpdate(selectedBlock.id, { color: e.target.value })}
                />
              </div>
              <span className="color-hex">{selectedBlock.color}</span>
            </div>
          </div>
          <div className="panel-row">
            <span className="panel-label">Độ mờ</span>
            <input
              type="range"
              className="panel-input"
              min="0.1"
              max="1"
              step="0.1"
              value={selectedBlock.opacity !== undefined ? selectedBlock.opacity : 0.35}
              onChange={(e) => onUpdate(selectedBlock.id, { opacity: Number(e.target.value) })}
            />
          </div>
        </div>
      )}

      {isImage && (
        <div className="panel-section">
          <div className="panel-section-title">Hiệu ứng</div>
          <div className="panel-row">
            <span className="panel-label">Độ mờ</span>
            <input
              type="range"
              className="panel-input"
              min="0.1"
              max="1"
              step="0.1"
              value={selectedBlock.opacity !== undefined ? selectedBlock.opacity : 1}
              onChange={(e) => onUpdate(selectedBlock.id, { opacity: Number(e.target.value) })}
            />
          </div>
        </div>
      )}

      {isLink && (
        <div className="panel-section">
          <div className="panel-section-title">Tuỳ chỉnh Liên kết</div>
          <div className="panel-row">
            <span className="panel-label" style={{ width: '60px' }}>Loại</span>
            <select
              className="panel-select"
              value={selectedBlock.linkType || 'url'}
              onChange={(e) => onUpdate(selectedBlock.id, { linkType: e.target.value })}
            >
              <option value="url">Mở trang web (URL)</option>
              <option value="page">Chuyển đến trang PDF</option>
            </select>
          </div>
          {selectedBlock.linkType === 'page' ? (
            <div className="panel-row">
              <span className="panel-label" style={{ width: '60px' }}>Trang</span>
              <input
                type="number"
                className="panel-input"
                min="1"
                value={selectedBlock.page || 1}
                onChange={(e) => onUpdate(selectedBlock.id, { page: Number(e.target.value) })}
              />
            </div>
          ) : (
            <div className="panel-row">
              <span className="panel-label" style={{ width: '60px' }}>URL</span>
              <input
                type="url"
                className="panel-input"
                placeholder="https://..."
                value={selectedBlock.url || ''}
                onChange={(e) => onUpdate(selectedBlock.id, { url: e.target.value })}
              />
            </div>
          )}
        </div>
      )}

      {isText && (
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
              {(() => {
                  // Ensure the currently detected font appears in the dropdown even if not in FONT_OPTIONS
                  const currentFont = selectedBlock.fontFamily;
                  // Extract the primary font name from a CSS font stack (e.g. "Century Schoolbook, Georgia, serif" → "Century Schoolbook")
                  const primaryFont = currentFont?.split(',')[0]?.trim().replace(/^["']|["']$/g, '') || '';
                  const options = FONT_OPTIONS.includes(primaryFont) || !primaryFont
                    ? FONT_OPTIONS
                    : [primaryFont, ...FONT_OPTIONS];
                  return options.map((f) => (
                    <option key={f} value={f}>{f}</option>
                  ));
                })()}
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

            <div className="panel-row">
              <span className="panel-label">Độ mờ</span>
              <input
                type="range"
                className="panel-input"
                min="0.1"
                max="1"
                step="0.1"
                value={selectedBlock.opacity !== undefined ? selectedBlock.opacity : 1}
                onChange={(e) => onUpdate(selectedBlock.id, { opacity: Number(e.target.value) })}
              />
            </div>

            <div className="panel-row" style={{ gap: '4px' }}>
              <button
                className={`tool-btn ${selectedBlock.bold ? 'active' : ''}`}
                onClick={handleBoldClick}
                data-tooltip={hasPartialSelection ? 'In đậm phần chọn' : 'In đậm'}
              >
                <Bold size={14} />
              </button>
              <button
                className={`tool-btn ${selectedBlock.italic ? 'active' : ''}`}
                onClick={handleItalicClick}
                data-tooltip={hasPartialSelection ? 'In nghiêng phần chọn' : 'In nghiêng'}
              >
                <Italic size={14} />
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
