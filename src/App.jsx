"use client";
import { useState, useRef, useCallback, useEffect } from 'react';
import { pdfjsLib } from './pdfConfig';
import { TOOLS, DEFAULT_TEXT_PROPS, generateId } from './constants';
import { exportPdf, downloadBlob } from './pdfExport';
import { extractTextItems } from './textExtraction';
import { measureTextWidth } from './measureText';
import DropZone from './components/DropZone';
import PageThumbnail from './components/PageThumbnail';
import TextBlock from './components/TextBlock';
import WhiteoutBlock from './components/WhiteoutBlock';
import ExtractedTextLayer from './components/ExtractedTextLayer';
import PropertiesPanel from './components/PropertiesPanel';
import ToastContainer, { useToast } from './components/Toast';
import { sharedPdfFile, setSharedPdfFile } from './store';

export default function App() {
  // PDF State
  const [pdfDoc, setPdfDoc] = useState(null);
  const [pdfBytes, setPdfBytes] = useState(null);
  const [fileName, setFileName] = useState('');
  const [numPages, setNumPages] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(false);

  // Editor State
  const [activeTool, setActiveTool] = useState(TOOLS.SELECT);
  const [zoom, setZoom] = useState(1.0);
  const [selectedId, setSelectedId] = useState(null);

  // Per-page edits: { [pageNum]: { textBlocks: [], whiteoutBlocks: [] } }
  const [pageEdits, setPageEdits] = useState({});
  // Per-page PDF dimensions at scale=1
  const [pageDimensions, setPageDimensions] = useState({});

  // Extracted text per page: { [pageNum]: ExtractedItem[] }
  const [extractedText, setExtractedText] = useState({});
  // IDs of extracted items that have been converted to editable blocks
  const [convertedIds, setConvertedIds] = useState({}); // { [pageNum]: Set }

  // Text selection tracking for partial formatting
  const [textSelection, setTextSelection] = useState(null); // { blockId, start, end }

  // Whiteout drawing state
  const [isDrawingWhiteout, setIsDrawingWhiteout] = useState(false);
  const whiteoutStartRef = useRef(null);
  const [whiteoutPreview, setWhiteoutPreview] = useState(null);

  // Refs
  const mainCanvasRef = useRef(null);
  const renderTaskRef = useRef(null);
  const fileInputRef = useRef(null);

  const { toasts, addToast } = useToast();

  // Current page helpers
  const currentEdits = pageEdits[currentPage] || {
    textBlocks: [],
    whiteoutBlocks: [],
  };
  const currentExtracted = extractedText[currentPage] || [];
  const currentConverted = convertedIds[currentPage] || new Set();

  const setCurrentEdits = useCallback(
    (updater) => {
      setPageEdits((prev) => {
        const current = prev[currentPage] || {
          textBlocks: [],
          whiteoutBlocks: [],
        };
        const updated =
          typeof updater === 'function' ? updater(current) : updater;
        return { ...prev, [currentPage]: updated };
      });
    },
    [currentPage]
  );

  // ==========================================
  // Load PDF
  // ==========================================
  const handleFileLoad = useCallback(
    async (bytes, name) => {
      setLoading(true);
      try {
        const doc = await pdfjsLib.getDocument({ data: bytes.slice() }).promise;
        setPdfDoc(doc);
        setPdfBytes(bytes);
        setFileName(name);
        setNumPages(doc.numPages);
        setCurrentPage(1);
        setPageEdits({});
        setPageDimensions({});
        setExtractedText({});
        setConvertedIds({});
        setSelectedId(null);
        setActiveTool(TOOLS.SELECT);
        setZoom(1.0);
        addToast(`Đã mở "${name}" (${doc.numPages} trang)`, 'success');
      } catch (err) {
        console.error(err);
        addToast('Không thể mở PDF. File có thể bị lỗi.', 'error');
      } finally {
        setLoading(false);
      }
    },
    [addToast]
  );

  // Load shared file from homepage dropzone
  useEffect(() => {
    if (sharedPdfFile) {
      const file = sharedPdfFile;
      setSharedPdfFile(null);
      const reader = new FileReader();
      reader.onload = (event) => {
        handleFileLoad(new Uint8Array(event.target.result), file.name);
      };
      reader.readAsArrayBuffer(file);
    }
  }, [handleFileLoad]);

  // ==========================================
  // Render Current Page + Extract Text
  // ==========================================
  useEffect(() => {
    if (!pdfDoc || !mainCanvasRef.current) return;

    let cancelled = false;

    if (renderTaskRef.current) {
      renderTaskRef.current.cancel();
    }

    pdfDoc.getPage(currentPage).then(async (page) => {
      if (cancelled) return;

      const scale = 1.5;
      const viewport = page.getViewport({ scale });

      const canvas = mainCanvasRef.current;
      canvas.width = viewport.width;
      canvas.height = viewport.height;

      const baseViewport = page.getViewport({ scale: 1 });
      setPageDimensions((prev) => ({
        ...prev,
        [currentPage]: {
          width: baseViewport.width,
          height: baseViewport.height,
          renderScale: scale,
        },
      }));

      const ctx = canvas.getContext('2d');
      const task = page.render({ canvasContext: ctx, viewport });
      renderTaskRef.current = task;

      // Wait for render to complete — this resolves font objects in
      // page.commonObjs so text extraction can read bold/italic from them.
      try {
        await task.promise;
      } catch {
        // Render was cancelled (e.g. page changed) — stop here
        return;
      }
      if (cancelled) return;

      // Extract text (only if not already extracted for this page)
      if (!extractedText[currentPage]) {
        try {
          const items = await extractTextItems(page);
          if (!cancelled) {
            setExtractedText((prev) => ({ ...prev, [currentPage]: items }));
          }
        } catch (err) {
          console.error('Text extraction failed:', err);
        }
      }
    });

    return () => {
      cancelled = true;
    };
  }, [pdfDoc, currentPage]);

  // ==========================================
  // Click on Extracted Text → Convert to Editable Block
  // ==========================================
  const handleExtractedTextClick = useCallback(
    (item) => {
      const padding = 2;

      // 1. Create a whiteout block to cover the original text
      const whiteout = {
        id: generateId(),
        type: 'whiteout',
        x: item.x - padding,
        y: item.y - padding,
        width: item.width + padding * 2,
        height: item.height + padding * 2,
      };

      // 2. Create an editable text block preserving original style
      const textBlock = {
        id: generateId(),
        type: 'text',
        x: item.x,
        y: item.y,
        width: item.width + 20, // slight extra width for editing room
        height: item.height,
        text: item.str,
        fontSize: item.fontSize,
        fontFamily: item.detectedFamily || 'Arial',
        color: '#000000',
        bold: item.bold || false,
        italic: item.italic || false,
      };

      setCurrentEdits((prev) => ({
        ...prev,
        textBlocks: [...prev.textBlocks, textBlock],
        whiteoutBlocks: [...prev.whiteoutBlocks, whiteout],
      }));

      // 3. Mark the extracted item as converted (hide overlay)
      setConvertedIds((prev) => {
        const pageSet = new Set(prev[currentPage] || []);
        pageSet.add(item.id);
        return { ...prev, [currentPage]: pageSet };
      });

      // 4. Select the new text block for immediate editing
      setSelectedId(textBlock.id);
      addToast('Đã chọn văn bản — chỉnh sửa ngay hoặc điều chỉnh ở bảng bên', 'info');
    },
    [currentPage, setCurrentEdits, addToast]
  );

  // ==========================================
  // Canvas Click (add text / deselect)
  // ==========================================
  const handleCanvasClick = useCallback(
    (e) => {
      const rect = e.currentTarget.getBoundingClientRect();
      const dim = pageDimensions[currentPage];
      if (!dim) return;

      const renderScale = dim.renderScale || 1.5;
      const displayScale = zoom;
      const x = (e.clientX - rect.left) / (renderScale * displayScale);
      const y = (e.clientY - rect.top) / (renderScale * displayScale);

      if (activeTool === TOOLS.TEXT) {
        const newBlock = {
          id: generateId(),
          type: 'text',
          x,
          y,
          width: 150,
          height: 24,
          text: 'Văn bản mới',
          ...DEFAULT_TEXT_PROPS,
        };
        setCurrentEdits((prev) => ({
          ...prev,
          textBlocks: [...prev.textBlocks, newBlock],
        }));
        setSelectedId(newBlock.id);
        setActiveTool(TOOLS.SELECT);
      } else if (activeTool === TOOLS.SELECT) {
        setSelectedId(null);
      }
    },
    [activeTool, currentPage, pageDimensions, zoom, setCurrentEdits]
  );

  // ==========================================
  // Whiteout Drawing
  // ==========================================
  const handleWhiteoutMouseDown = useCallback(
    (e) => {
      if (activeTool !== TOOLS.WHITEOUT) return;

      const rect = e.currentTarget.getBoundingClientRect();
      const dim = pageDimensions[currentPage];
      if (!dim) return;

      const renderScale = dim.renderScale || 1.5;
      const displayScale = zoom;
      const x = (e.clientX - rect.left) / (renderScale * displayScale);
      const y = (e.clientY - rect.top) / (renderScale * displayScale);

      setIsDrawingWhiteout(true);
      whiteoutStartRef.current = { x, y };
      setWhiteoutPreview({ x, y, width: 0, height: 0 });
    },
    [activeTool, currentPage, pageDimensions, zoom]
  );

  const handleWhiteoutMouseMove = useCallback(
    (e) => {
      if (!isDrawingWhiteout || !whiteoutStartRef.current) return;

      const rect = e.currentTarget.getBoundingClientRect();
      const dim = pageDimensions[currentPage];
      if (!dim) return;

      const renderScale = dim.renderScale || 1.5;
      const displayScale = zoom;
      const currentX = (e.clientX - rect.left) / (renderScale * displayScale);
      const currentY = (e.clientY - rect.top) / (renderScale * displayScale);

      const start = whiteoutStartRef.current;
      setWhiteoutPreview({
        x: Math.min(start.x, currentX),
        y: Math.min(start.y, currentY),
        width: Math.abs(currentX - start.x),
        height: Math.abs(currentY - start.y),
      });
    },
    [isDrawingWhiteout, currentPage, pageDimensions, zoom]
  );

  const handleWhiteoutMouseUp = useCallback(() => {
    if (!isDrawingWhiteout || !whiteoutPreview) return;

    if (whiteoutPreview.width > 5 && whiteoutPreview.height > 5) {
      const newBlock = {
        id: generateId(),
        type: 'whiteout',
        ...whiteoutPreview,
      };
      setCurrentEdits((prev) => ({
        ...prev,
        whiteoutBlocks: [...prev.whiteoutBlocks, newBlock],
      }));
      setSelectedId(newBlock.id);
    }

    setIsDrawingWhiteout(false);
    setWhiteoutPreview(null);
    whiteoutStartRef.current = null;
  }, [isDrawingWhiteout, whiteoutPreview, setCurrentEdits]);

  // ==========================================
  // Block Updates & Deletes
  // ==========================================
  const handleUpdateBlock = useCallback(
    (id, updates) => {
      setCurrentEdits((prev) => ({
        ...prev,
        textBlocks: prev.textBlocks.map((b) =>
          b.id === id ? { ...b, ...updates } : b
        ),
        whiteoutBlocks: prev.whiteoutBlocks.map((b) =>
          b.id === id ? { ...b, ...updates } : b
        ),
      }));
    },
    [setCurrentEdits]
  );

  const handleDeleteBlock = useCallback(
    (id) => {
      setCurrentEdits((prev) => ({
        ...prev,
        textBlocks: prev.textBlocks.filter((b) => b.id !== id),
        whiteoutBlocks: prev.whiteoutBlocks.filter((b) => b.id !== id),
      }));
      if (selectedId === id) setSelectedId(null);
    },
    [setCurrentEdits, selectedId]
  );

  // ==========================================
  // Text Selection Tracking
  // ==========================================
  const handleSelectionChange = useCallback((blockId, start, end) => {
    setTextSelection({ blockId, start, end });
  }, []);

  // ==========================================
  // Split Format (partial bold/italic)
  // ==========================================
  const handleSplitFormat = useCallback(
    (property, value) => {
      if (!textSelection || !selectedId) return;

      const block = currentEdits.textBlocks.find((b) => b.id === selectedId);
      if (!block) return;

      const { start, end } = textSelection;
      const text = block.text;
      if (start === end || start < 0 || end > text.length) return;

      const before = text.slice(0, start);
      const selected = text.slice(start, end);
      const after = text.slice(end);

      // Measure text widths for positioning
      const beforeWidth = before
        ? measureTextWidth(before, block.fontSize, block.fontFamily, block.bold, block.italic)
        : 0;
      const selectedWidth = measureTextWidth(
        selected, block.fontSize, block.fontFamily,
        property === 'bold' ? value : block.bold,
        property === 'italic' ? value : block.italic
      );

      const newBlocks = [];

      // Block BEFORE the selection
      if (before) {
        newBlocks.push({
          ...block,
          id: generateId(),
          text: before,
          width: beforeWidth + 4,
        });
      }

      // The SELECTED block (with toggled property)
      newBlocks.push({
        ...block,
        id: generateId(),
        text: selected,
        x: block.x + beforeWidth,
        width: selectedWidth + 4,
        [property]: value,
      });

      // Block AFTER the selection
      if (after) {
        const afterWidth = measureTextWidth(after, block.fontSize, block.fontFamily, block.bold, block.italic);
        newBlocks.push({
          ...block,
          id: generateId(),
          text: after,
          x: block.x + beforeWidth + selectedWidth,
          width: afterWidth + 4,
        });
      }

      // Replace the original block with the new pieces
      setCurrentEdits((prev) => ({
        ...prev,
        textBlocks: [
          ...prev.textBlocks.filter((b) => b.id !== block.id),
          ...newBlocks,
        ],
      }));

      // Select the formatted block
      setSelectedId(newBlocks.length > 1 ? newBlocks[before ? 1 : 0].id : newBlocks[0].id);
      setTextSelection(null);
      addToast(`Đã áp dụng ${property === 'bold' ? 'in đậm' : 'in nghiêng'} cho phần đã chọn`, 'success');
    },
    [textSelection, selectedId, currentEdits.textBlocks, setCurrentEdits, addToast]
  );

  // ==========================================
  // Export / Save
  // ==========================================
  const handleSave = useCallback(async () => {
    if (!pdfBytes) return;
    setLoading(true);
    try {
      console.log('[Save] pageEdits:', JSON.stringify(pageEdits, null, 2));
      console.log('[Save] pageDimensions:', JSON.stringify(pageDimensions, null, 2));
      const modifiedBytes = await exportPdf(
        pdfBytes,
        pageEdits,
        pageDimensions
      );
      const saveName = fileName.replace(/\.pdf$/i, '') + '_da-sua.pdf';
      downloadBlob(modifiedBytes, saveName);
      addToast(`Đã lưu thành "${saveName}"`, 'success');
    } catch (err) {
      console.error(err);
      addToast('Lưu PDF thất bại', 'error');
    } finally {
      setLoading(false);
    }
  }, [pdfBytes, pageEdits, pageDimensions, fileName, addToast]);

  // ==========================================
  // Keyboard Shortcuts
  // ==========================================
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (!pdfDoc) return;
      if (e.target.tagName === 'TEXTAREA' || e.target.tagName === 'INPUT')
        return;

      if (e.key === 'v' || e.key === 'V') {
        setActiveTool(TOOLS.SELECT);
      } else if (e.key === 't' || e.key === 'T') {
        setActiveTool(TOOLS.TEXT);
      } else if (e.key === 'w' || e.key === 'W') {
        setActiveTool(TOOLS.WHITEOUT);
      } else if (e.key === 'Delete' || e.key === 'Backspace') {
        if (selectedId) handleDeleteBlock(selectedId);
      } else if ((e.metaKey || e.ctrlKey) && e.key === 's') {
        e.preventDefault();
        handleSave();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [pdfDoc, selectedId, handleDeleteBlock, handleSave]);

  // ==========================================
  // Zoom
  // ==========================================
  const handleZoomIn = () => setZoom((z) => Math.min(z + 0.25, 3));
  const handleZoomOut = () => setZoom((z) => Math.max(z - 0.25, 0.25));
  const handleZoomFit = () => setZoom(1.0);

  // ==========================================
  // Open another file
  // ==========================================
  const handleOpenFile = () => fileInputRef.current?.click();

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      handleFileLoad(new Uint8Array(ev.target.result), file.name);
    };
    reader.readAsArrayBuffer(file);
    e.target.value = '';
  };

  // ==========================================
  // Selected Block for Properties Panel
  // ==========================================
  const selectedBlock = selectedId
    ? [...currentEdits.textBlocks, ...currentEdits.whiteoutBlocks].find(
        (b) => b.id === selectedId
      )
    : null;

  // ==========================================
  // Render — Empty State
  // ==========================================
  if (!pdfDoc) {
    return (
      <div className="app">
        <DropZone onFileLoad={handleFileLoad} />
        <ToastContainer toasts={toasts} />
      </div>
    );
  }

  const dim = pageDimensions[currentPage];
  const renderScale = dim?.renderScale || 1.5;

  const totalEdits = Object.values(pageEdits).reduce(
    (acc, e) =>
      acc + (e.textBlocks?.length || 0) + (e.whiteoutBlocks?.length || 0),
    0
  );

  // ==========================================
  // Render — Editor
  // ==========================================
  return (
    <div className="app">
      <input
        ref={fileInputRef}
        type="file"
        accept="application/pdf"
        onChange={handleFileChange}
        style={{ display: 'none' }}
      />

      {/* Header */}
      <header className="header">
        <div className="header-left">
          <div className="logo">
            <div className="logo-icon">✎</div>
            PDF Editor
          </div>
          <div className="header-divider" />
          <span className="file-name" title={fileName}>
            {fileName}
          </span>
        </div>

        <div className="header-center">
          <div className="tool-group">
            <button
              className={`tool-btn ${activeTool === TOOLS.SELECT ? 'active' : ''}`}
              onClick={() => setActiveTool(TOOLS.SELECT)}
              data-tooltip="Chọn & Sửa văn bản (V)"
              id="tool-select"
            >
              ↖
            </button>
            <div className="tool-divider" />
            <button
              className={`tool-btn ${activeTool === TOOLS.TEXT ? 'active' : ''}`}
              onClick={() => setActiveTool(TOOLS.TEXT)}
              data-tooltip="Thêm văn bản mới (T)"
              id="tool-text"
            >
              T
            </button>
            <div className="tool-divider" />
            <button
              className={`tool-btn ${activeTool === TOOLS.WHITEOUT ? 'active' : ''}`}
              onClick={() => setActiveTool(TOOLS.WHITEOUT)}
              data-tooltip="Xoá trắng / Tẩy (W)"
              id="tool-whiteout"
            >
              ▬
            </button>
          </div>
        </div>

        <div className="header-right">
          <button
            className="btn btn-ghost"
            onClick={handleOpenFile}
            data-tooltip="Mở file PDF khác"
            id="open-another-btn"
          >
            📂 Mở
          </button>
          <button
            className="btn btn-primary"
            onClick={handleSave}
            disabled={totalEdits === 0}
            id="save-btn"
          >
            💾 Lưu PDF
          </button>
        </div>
      </header>

      {/* Workspace */}
      <div className="workspace">
        {/* Sidebar */}
        <div className="sidebar">
          <div className="sidebar-header">Trang</div>
          <div className="sidebar-pages">
            {Array.from({ length: numPages }, (_, i) => i + 1).map((num) => (
              <PageThumbnail
                key={num}
                pdfDoc={pdfDoc}
                pageNum={num}
                isActive={num === currentPage}
                onClick={() => {
                  setCurrentPage(num);
                  setSelectedId(null);
                }}
              />
            ))}
          </div>
        </div>

        {/* Editor */}
        <div className="editor-area">
          {loading && (
            <div className="loading-overlay">
              <div className="loading-spinner" />
            </div>
          )}

          <div className="canvas-container">
            <div
              className="pdf-page-wrapper"
              style={{
                transform: `scale(${zoom})`,
                transformOrigin: 'top center',
              }}
              onClick={handleCanvasClick}
              onMouseDown={handleWhiteoutMouseDown}
              onMouseMove={handleWhiteoutMouseMove}
              onMouseUp={handleWhiteoutMouseUp}
            >
              <canvas ref={mainCanvasRef} />

              {/* Extracted Text Overlay — click to edit existing text */}
              <ExtractedTextLayer
                items={currentExtracted}
                convertedIds={currentConverted}
                scale={renderScale}
                onItemClick={handleExtractedTextClick}
                active={activeTool === TOOLS.SELECT}
              />

              {/* Manual overlay layer */}
              <div
                className={`text-overlay-layer ${activeTool !== TOOLS.SELECT ? 'editing' : ''}`}
              >
                {currentEdits.whiteoutBlocks.map((block) => (
                  <WhiteoutBlock
                    key={block.id}
                    block={block}
                    isSelected={selectedId === block.id}
                    scale={renderScale}
                    onSelect={setSelectedId}
                    onUpdate={handleUpdateBlock}
                    onDelete={handleDeleteBlock}
                  />
                ))}

                {currentEdits.textBlocks.map((block) => (
                  <TextBlock
                    key={block.id}
                    block={block}
                    isSelected={selectedId === block.id}
                    scale={renderScale}
                    onSelect={setSelectedId}
                    onUpdate={handleUpdateBlock}
                    onDelete={handleDeleteBlock}
                    onSelectionChange={handleSelectionChange}
                  />
                ))}

                {/* Whiteout Preview */}
                {whiteoutPreview && (
                  <div
                    style={{
                      position: 'absolute',
                      left: `${whiteoutPreview.x * renderScale}px`,
                      top: `${whiteoutPreview.y * renderScale}px`,
                      width: `${whiteoutPreview.width * renderScale}px`,
                      height: `${whiteoutPreview.height * renderScale}px`,
                      background: 'rgba(255, 255, 255, 0.7)',
                      border: '2px dashed var(--accent-primary)',
                      pointerEvents: 'none',
                    }}
                  />
                )}
              </div>
            </div>
          </div>

          {/* Bottom Bar */}
          <div className="bottom-bar">
            <div className="zoom-controls">
              <button
                className="btn btn-ghost btn-icon"
                onClick={handleZoomOut}
                data-tooltip="Thu nhỏ"
                id="zoom-out"
              >
                −
              </button>
              <span className="zoom-value">{Math.round(zoom * 100)}%</span>
              <button
                className="btn btn-ghost btn-icon"
                onClick={handleZoomIn}
                data-tooltip="Phóng to"
                id="zoom-in"
              >
                +
              </button>
              <button
                className="btn btn-ghost"
                onClick={handleZoomFit}
                style={{ fontSize: '0.7rem' }}
                id="zoom-fit"
              >
                Vừa
              </button>
            </div>
            <span className="page-info">
              Trang {currentPage} / {numPages}
              {totalEdits > 0 &&
                ` · ${totalEdits} chỉnh sửa`}
            </span>
          </div>
        </div>

        {/* Properties Panel */}
        <PropertiesPanel
          selectedBlock={selectedBlock}
          onUpdate={handleUpdateBlock}
          textSelection={textSelection}
          onSplitFormat={handleSplitFormat}
        />
      </div>

      <ToastContainer toasts={toasts} />
    </div>
  );
}
