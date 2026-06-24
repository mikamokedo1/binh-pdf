import { FONT_OPTIONS } from '../constants';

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
          <div className="panel-section-title">Properties</div>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', lineHeight: 1.5 }}>
            Select a text block to edit its properties, or use the Text tool to add new text.
          </p>
        </div>
        <div className="panel-section">
          <div className="panel-section-title">How to Edit</div>
          <div style={{ fontSize: '0.72rem', color: 'var(--text-tertiary)', lineHeight: 1.7 }}>
            <p style={{ marginBottom: '8px' }}>
              <strong style={{ color: 'var(--text-secondary)' }}>1.</strong> <strong style={{ color: 'var(--accent-primary)' }}>Click on any text</strong> in the PDF to select &amp; edit it
            </p>
            <p style={{ marginBottom: '8px' }}>
              <strong style={{ color: 'var(--text-secondary)' }}>2.</strong> Modify the text in the editor that appears
            </p>
            <p style={{ marginBottom: '8px' }}>
              <strong style={{ color: 'var(--text-secondary)' }}>3.</strong> Adjust font, size &amp; color in this panel
            </p>
            <p>
              <strong style={{ color: 'var(--text-secondary)' }}>4.</strong> Click <strong style={{ color: 'var(--accent-primary)' }}>Save PDF</strong> to download
            </p>
          </div>
        </div>
        <div className="panel-section">
          <div className="panel-section-title">Tips</div>
          <div style={{ fontSize: '0.72rem', color: 'var(--text-tertiary)', lineHeight: 1.7 }}>
            <p style={{ marginBottom: '6px' }}>
              <strong style={{ color: 'var(--text-secondary)' }}>Partial bold:</strong> Select part of the text, then click <strong style={{ color: 'var(--accent-primary)' }}>B</strong> — only that part will be bolded
            </p>
          </div>
        </div>
        <div className="panel-section">
          <div className="panel-section-title">Shortcuts</div>
          <div style={{ fontSize: '0.72rem', color: 'var(--text-tertiary)', lineHeight: 1.7 }}>
            <p><kbd style={kbdStyle}>V</kbd> Select tool</p>
            <p><kbd style={kbdStyle}>T</kbd> Text tool</p>
            <p><kbd style={kbdStyle}>W</kbd> Whiteout tool</p>
            <p><kbd style={kbdStyle}>Del</kbd> Delete selected</p>
            <p><kbd style={kbdStyle}>Ctrl+S</kbd> Save PDF</p>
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
          {isWhiteout ? 'Whiteout' : 'Text'} Properties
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
          <span className="panel-label">W</span>
          <input
            type="number"
            className="panel-input"
            value={Math.round(selectedBlock.width)}
            onChange={(e) => onUpdate(selectedBlock.id, { width: Number(e.target.value) })}
          />
        </div>
        <div className="panel-row">
          <span className="panel-label">H</span>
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
            <div className="panel-section-title">Typography</div>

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
                ✂ Formatting will apply only to selected text
              </div>
            )}

            <div className="panel-row">
              <span className="panel-label">Font</span>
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
              <span className="panel-label">Size</span>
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
              <span className="panel-label">Color</span>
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
                data-tooltip={hasPartialSelection ? 'Bold selection' : 'Bold'}
              >
                B
              </button>
              <button
                className={`tool-btn ${selectedBlock.italic ? 'active' : ''}`}
                onClick={handleItalicClick}
                style={{ fontStyle: 'italic' }}
                data-tooltip={hasPartialSelection ? 'Italic selection' : 'Italic'}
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
