"use client";
import { useState, useRef, useCallback, useEffect } from 'react';
import { pdfjsLib } from './pdfConfig';
import { TOOLS, DEFAULT_TEXT_PROPS, generateId } from './constants';
import { exportPdf, downloadBlob } from './pdfExport';
import { extractTextItems } from './textExtraction';
import { measureTextWidth } from './measureText';
import FileDropzone from './components/FileDropzone';
import PageThumbnail from './components/PageThumbnail';
import TextBlock from './components/TextBlock';
import WhiteoutBlock from './components/WhiteoutBlock';
import ExtractedTextLayer from './components/ExtractedTextLayer';
import PropertiesPanel from './components/PropertiesPanel';
import ToastContainer, { useToast } from './components/Toast';
import SignatureModal from './components/SignatureModal';
import ImageBlock from './components/ImageBlock';
import DrawingLayer from './components/DrawingLayer';
import HighlightBlock from './components/HighlightBlock';
import LinkBlock from './components/LinkBlock';
import { sharedPdfFile, setSharedPdfFile } from './store';
import { Undo2, Redo2, MousePointer2, Type, Eraser, PenTool, Pencil, Minus as LineIcon, ArrowUpRight, Square, Circle, Hexagon, ChevronDown, Highlighter, ImageIcon, FolderOpen, Save, ZoomOut, ZoomIn, Link2 as LinkIcon } from 'lucide-react';

import Header from './components/Header';
import Footer from './components/Footer';
import Breadcrumb from './components/Breadcrumb';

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

  // Text selection tracking for partial formatting
  const [textSelection, setTextSelection] = useState(null); // { blockId, start, end }

  // Whiteout drawing state
  const [isDrawingWhiteout, setIsDrawingWhiteout] = useState(false);
  const whiteoutStartRef = useRef(null);
  const [whiteoutPreview, setWhiteoutPreview] = useState(null);
  const whiteoutPreviewRef = useRef(null);
  // Keep ref in sync with state
  whiteoutPreviewRef.current = whiteoutPreview;

  // Drawing (freehand) state
  const [isDrawingPath, setIsDrawingPath] = useState(false);
  const currentPathRef = useRef([]);
  const [drawColor, setDrawColor] = useState('#000000');
  const [drawWidth, setDrawWidth] = useState(2);
  const [drawStyle, setDrawStyle] = useState('solid');
  const [drawOpacity, setDrawOpacity] = useState(1);
  const [drawTick, setDrawTick] = useState(0);

  // Line drawing state
  const [isDrawingLine, setIsDrawingLine] = useState(false);
  const [activeShapeType, setActiveShapeType] = useState('line');
  const [showShapeDropdown, setShowShapeDropdown] = useState(false);
  const lineStartRef = useRef(null);
  const [linePreview, setLinePreview] = useState(null);

  // Highlight drawing state
  const [isDrawingHighlight, setIsDrawingHighlight] = useState(false);
  const highlightStartRef = useRef(null);
  const [highlightPreview, setHighlightPreview] = useState(null);
  const [highlightColor, setHighlightColor] = useState('#ffff00');
  const [highlightOpacity, setHighlightOpacity] = useState(0.35);

  // Link drawing state
  const [isDrawingLink, setIsDrawingLink] = useState(false);
  const linkStartRef = useRef(null);
  const [linkPreview, setLinkPreview] = useState(null);

  // Signature modal
  const [showSignModal, setShowSignModal] = useState(false);

  // Image upload ref
  const imageInputRef = useRef(null);

  // Undo / Redo — use refs for stacks to avoid stale closures
  const undoStackRef = useRef([]);
  const redoStackRef = useRef([]);
  const [undoLen, setUndoLen] = useState(0); // just for UI reactivity
  const undoTimerRef = useRef(null);
  const pendingUndoRef = useRef(null);

  // Refs
  const mainCanvasRef = useRef(null);
  const renderTaskRef = useRef(null);
  const fileInputRef = useRef(null);

  const { toasts, addToast } = useToast();

  // Current page helpers
  const currentEdits = pageEdits[currentPage] || {
    textBlocks: [],
    whiteoutBlocks: [],
    drawPaths: [],
    imageBlocks: [],
    highlightBlocks: [],
    linkBlocks: [],
  };
  const currentExtracted = extractedText[currentPage] || [];
  // Derive convertedIds from textBlocks so undo/redo automatically restores overlay
  const currentConverted = new Set(
    currentEdits.textBlocks
      .filter((b) => b.extractedItemId)
      .map((b) => b.extractedItemId)
  );

  // Reusable: remove unconfirmed whiteout blocks
  const clearUnconfirmedWhiteouts = useCallback(() => {
    setPageEdits((prev) => {
      const edits = prev[currentPage];
      if (!edits) return prev;
      const hasUnconfirmed = edits.whiteoutBlocks.some((b) => !b.confirmed);
      if (!hasUnconfirmed) return prev;
      return {
        ...prev,
        [currentPage]: {
          ...edits,
          whiteoutBlocks: edits.whiteoutBlocks.filter((b) => b.confirmed),
        },
      };
    });
    setSelectedId(null);
  }, [currentPage]);

  // Auto-remove unconfirmed whiteout blocks when switching away from whiteout/select tool
  useEffect(() => {
    if (activeTool !== TOOLS.WHITEOUT && activeTool !== TOOLS.SELECT) {
      clearUnconfirmedWhiteouts();
    }
  }, [activeTool, clearUnconfirmedWhiteouts]);

  const setCurrentEdits = useCallback(
    (updater) => {
      setPageEdits((prev) => {
        const current = prev[currentPage] || {
          textBlocks: [],
          whiteoutBlocks: [],
          drawPaths: [],
          imageBlocks: [],
          highlightBlocks: [],
          linkBlocks: [],
        };

        // Debounced undo: only save the FIRST state before a batch of rapid changes
        if (!pendingUndoRef.current) {
          pendingUndoRef.current = { page: currentPage, edits: JSON.parse(JSON.stringify(current)) };
        }

        // Reset the timer on each change
        if (undoTimerRef.current) clearTimeout(undoTimerRef.current);
        undoTimerRef.current = setTimeout(() => {
          if (pendingUndoRef.current) {
            undoStackRef.current = [...undoStackRef.current.slice(-29), pendingUndoRef.current];
            redoStackRef.current = [];
            pendingUndoRef.current = null;
            setUndoLen(undoStackRef.current.length);
          }
        }, 300);

        const updated =
          typeof updater === 'function' ? updater(current) : updater;
        return { ...prev, [currentPage]: updated };
      });
    },
    [currentPage]
  );

  const handleUndo = useCallback(() => {
    // Flush pending
    if (undoTimerRef.current) {
      clearTimeout(undoTimerRef.current);
      undoTimerRef.current = null;
    }
    if (pendingUndoRef.current) {
      undoStackRef.current = [...undoStackRef.current.slice(-29), pendingUndoRef.current];
      redoStackRef.current = [];
      pendingUndoRef.current = null;
    }

    if (undoStackRef.current.length === 0) return;

    const last = undoStackRef.current[undoStackRef.current.length - 1];
    undoStackRef.current = undoStackRef.current.slice(0, -1);

    setPageEdits((prev) => {
      const currentState = prev[last.page] || { textBlocks: [], whiteoutBlocks: [], drawPaths: [], imageBlocks: [], highlightBlocks: [] };
      redoStackRef.current = [...redoStackRef.current, { page: last.page, edits: JSON.parse(JSON.stringify(currentState)) }];
      return { ...prev, [last.page]: last.edits };
    });

    setUndoLen(undoStackRef.current.length);
    addToast('Hoàn tác', 'info');
  }, [addToast]);

  const handleRedo = useCallback(() => {
    if (redoStackRef.current.length === 0) return;

    const last = redoStackRef.current[redoStackRef.current.length - 1];
    redoStackRef.current = redoStackRef.current.slice(0, -1);

    setPageEdits((prev) => {
      const currentState = prev[last.page] || { textBlocks: [], whiteoutBlocks: [], drawPaths: [], imageBlocks: [], highlightBlocks: [] };
      undoStackRef.current = [...undoStackRef.current, { page: last.page, edits: JSON.parse(JSON.stringify(currentState)) }];
      return { ...prev, [last.page]: last.edits };
    });

    setUndoLen(undoStackRef.current.length);
    addToast('Làm lại', 'info');
  }, [addToast]);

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
          const items = await extractTextItems(page, pdfBytes, currentPage - 1, canvas, scale);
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
        confirmed: true,
        x: item.x - padding,
        y: item.y - padding,
        width: item.width + padding * 2,
        height: item.height + padding * 2,
      };

      // 2. Create an editable text block preserving original style
      const fontFamily = item.detectedFamily || 'Arial';
      const cssFontFamily = item.cssFontFamily || '';
      const measuredWidth = measureTextWidth(
        item.str,
        item.fontSize,
        fontFamily,
        item.bold || false,
        item.italic || false,
        cssFontFamily
      );

      const textBlock = {
        id: generateId(),
        type: 'text',
        extractedItemId: item.id, // link back to extracted item for undo support
        x: item.x,
        y: item.y,
        // Ensure box fits converted/fallback Unicode fonts (e.g. condensed VNI -> Arial) on one line
        width: Math.max(item.width, Math.ceil(measuredWidth) + 4),
        height: item.height,
        text: item.str,
        fontSize: item.fontSize,
        fontFamily,
        cssFontFamily,
        originalFontFamily: fontFamily,
        color: item.color || '#000000',
        bold: item.bold || false,
        italic: item.italic || false,
        ascent: item.ascent,
        visualAscent: item.visualAscent,
      };

      setCurrentEdits((prev) => ({
        ...prev,
        textBlocks: [...prev.textBlocks, textBlock],
        whiteoutBlocks: [...prev.whiteoutBlocks, whiteout],
      }));

      // 3. Select the new text block for immediate editing
      // (overlay is automatically hidden because textBlock has extractedItemId)
      setSelectedId(textBlock.id);
      addToast('Đã chọn văn bản — chỉnh sửa ngay hoặc điều chỉnh ở bảng bên', 'info');
    },
    [currentPage, setCurrentEdits, addToast]
  );

  // Skip click event right after whiteout/draw creation
  const skipNextClickRef = useRef(false);

  // ==========================================
  // Canvas Click (add text / deselect)
  // ==========================================
  const handleCanvasClick = useCallback(
    (e) => {
      // Skip if we just finished drawing a whiteout
      if (skipNextClickRef.current) {
        skipNextClickRef.current = false;
        return;
      }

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
          text: '',
          autoFocus: true,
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
  const wrapperRef = useRef(null);

  const handleWhiteoutMouseDown = useCallback(
    (e) => {
      if (activeTool !== TOOLS.WHITEOUT) return;

      const wrapper = wrapperRef.current;
      if (!wrapper) return;
      const rect = wrapper.getBoundingClientRect();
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

  // Window-level listeners for whiteout move/up (avoids pointer-events blocking)
  useEffect(() => {
    if (!isDrawingWhiteout) return;

    const handleMove = (e) => {
      const wrapper = wrapperRef.current;
      if (!wrapper || !whiteoutStartRef.current) return;
      const rect = wrapper.getBoundingClientRect();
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
    };

    const handleUp = () => {
      const preview = whiteoutPreviewRef.current;
      setIsDrawingWhiteout(false);
      setWhiteoutPreview(null);
      whiteoutStartRef.current = null;

      if (preview && preview.width > 5 && preview.height > 5) {
        const newBlock = {
          id: generateId(),
          type: 'whiteout',
          confirmed: false,
          ...preview,
        };
        setCurrentEdits((prev) => ({
          ...prev,
          whiteoutBlocks: [...prev.whiteoutBlocks, newBlock],
        }));
        setSelectedId(newBlock.id);
        setActiveTool(TOOLS.SELECT);
        // Ngăn click event tiếp theo clear selectedId
        skipNextClickRef.current = true;
      }
    };

    window.addEventListener('mousemove', handleMove);
    window.addEventListener('mouseup', handleUp);
    return () => {
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('mouseup', handleUp);
    };
  }, [isDrawingWhiteout, currentPage, pageDimensions, zoom, setCurrentEdits]);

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
        imageBlocks: (prev.imageBlocks || []).map((b) =>
          b.id === id ? { ...b, ...updates } : b
        ),
        highlightBlocks: (prev.highlightBlocks || []).map((b) =>
          b.id === id ? { ...b, ...updates } : b
        ),
        linkBlocks: (prev.linkBlocks || []).map((b) =>
          b.id === id ? { ...b, ...updates } : b
        ),
        drawPaths: (prev.drawPaths || []).map((b) =>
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
        imageBlocks: (prev.imageBlocks || []).filter((b) => b.id !== id),
        highlightBlocks: (prev.highlightBlocks || []).filter((b) => b.id !== id),
        linkBlocks: (prev.linkBlocks || []).filter((b) => b.id !== id),
        drawPaths: (prev.drawPaths || []).filter((b) => b.id !== id),
      }));
      if (selectedId === id) setSelectedId(null);
    },
    [setCurrentEdits, selectedId]
  );

  // Partial erase: remove points near the eraser position, split remaining into sub-paths
  const ERASER_RADIUS = 8; // in PDF units
  const handleEraseAt = useCallback(
    (pdfX, pdfY) => {
      setCurrentEdits((prev) => {
        const oldPaths = prev.drawPaths || [];
        let changed = false;
        const newPaths = [];

        for (const path of oldPaths) {
          // Check if any point is within eraser radius
          const hasHit = path.points.some((p) => {
            const dx = p.x - pdfX;
            const dy = p.y - pdfY;
            return dx * dx + dy * dy <= ERASER_RADIUS * ERASER_RADIUS;
          });

          if (!hasHit) {
            newPaths.push(path);
            continue;
          }

          changed = true;
          // Split path into segments, removing erased points
          let segment = [];
          for (const p of path.points) {
            const dx = p.x - pdfX;
            const dy = p.y - pdfY;
            if (dx * dx + dy * dy <= ERASER_RADIUS * ERASER_RADIUS) {
              // Point is within eraser — end current segment
              if (segment.length > 1) {
                newPaths.push({
                  ...path,
                  id: generateId(),
                  points: [...segment],
                });
              }
              segment = [];
            } else {
              segment.push(p);
            }
          }
          // Push remaining segment
          if (segment.length > 1) {
            newPaths.push({
              ...path,
              id: generateId(),
              points: [...segment],
            });
          }
        }

        if (!changed) return prev;
        return { ...prev, drawPaths: newPaths };
      });
    },
    [setCurrentEdits]
  );

  // ==========================================
  // Freehand Drawing
  // ==========================================
  const handleDrawMouseDown = useCallback(
    (e) => {
      if (activeTool !== TOOLS.DRAW) return;
      const rect = e.currentTarget.getBoundingClientRect();
      const dim = pageDimensions[currentPage];
      if (!dim) return;
      const renderScale = dim.renderScale || 1.5;
      const x = (e.clientX - rect.left) / (renderScale * zoom);
      const y = (e.clientY - rect.top) / (renderScale * zoom);
      setIsDrawingPath(true);
      currentPathRef.current = [{ x, y }];
    },
    [activeTool, currentPage, pageDimensions, zoom]
  );

  const handleDrawMouseMove = useCallback(
    (e) => {
      if (!isDrawingPath) return;
      const rect = e.currentTarget.getBoundingClientRect();
      const dim = pageDimensions[currentPage];
      if (!dim) return;
      const renderScale = dim.renderScale || 1.5;
      const x = (e.clientX - rect.left) / (renderScale * zoom);
      const y = (e.clientY - rect.top) / (renderScale * zoom);
      currentPathRef.current.push({ x, y });
      // Force re-render to show live preview
      setDrawTick((t) => t + 1);
    },
    [isDrawingPath, currentPage, pageDimensions, zoom]
  );

  const handleDrawMouseUp = useCallback(() => {
    if (!isDrawingPath) return;
    const points = currentPathRef.current;
    if (points.length > 1) {
      const newPath = {
        id: generateId(),
        type: 'draw',
        points: [...points],
        color: drawColor,
        strokeWidth: drawWidth,
        style: drawStyle,
        opacity: drawOpacity,
      };
      setCurrentEdits((prev) => ({
        ...prev,
        drawPaths: [...(prev.drawPaths || []), newPath],
      }));
    }
    setIsDrawingPath(false);
    currentPathRef.current = [];
  }, [isDrawingPath, drawColor, drawWidth, drawStyle, drawOpacity, setCurrentEdits]);

  // ==========================================
  // Line Drawing
  // ==========================================
  const handleLineMouseDown = useCallback(
    (e) => {
      if (activeTool !== TOOLS.LINE) return;
      const rect = e.currentTarget.getBoundingClientRect();
      const dim = pageDimensions[currentPage];
      if (!dim) return;
      const renderScale = dim.renderScale || 1.5;
      const x = (e.clientX - rect.left) / (renderScale * zoom);
      const y = (e.clientY - rect.top) / (renderScale * zoom);
      setIsDrawingLine(true);
      lineStartRef.current = { x, y };
      setLinePreview({ x1: x, y1: y, x2: x, y2: y });
    },
    [activeTool, currentPage, pageDimensions, zoom]
  );

  const handleLineMouseMove = useCallback(
    (e) => {
      if (!isDrawingLine || !lineStartRef.current) return;
      const rect = e.currentTarget.getBoundingClientRect();
      const dim = pageDimensions[currentPage];
      if (!dim) return;
      const renderScale = dim.renderScale || 1.5;
      const x = (e.clientX - rect.left) / (renderScale * zoom);
      const y = (e.clientY - rect.top) / (renderScale * zoom);
      setLinePreview({ x1: lineStartRef.current.x, y1: lineStartRef.current.y, x2: x, y2: y });
    },
    [isDrawingLine, currentPage, pageDimensions, zoom]
  );

  const handleLineMouseUp = useCallback(() => {
    if (!isDrawingLine || !lineStartRef.current) return;
    const start = lineStartRef.current;
    const end = linePreview;
    if (end && (Math.abs(end.x2 - start.x) > 2 || Math.abs(end.y2 - start.y) > 2)) {
      let points = [];
      const sx = start.x;
      const sy = start.y;
      const ex = end.x2;
      const ey = end.y2;
      
      if (activeShapeType === 'line') {
        points = [{ x: sx, y: sy }, { x: ex, y: ey }];
      } else if (activeShapeType === 'arrow') {
        const angle = Math.atan2(ey - sy, ex - sx);
        const headlen = 15;
        points = [
          { x: sx, y: sy },
          { x: ex, y: ey },
          { x: ex - headlen * Math.cos(angle - Math.PI / 6), y: ey - headlen * Math.sin(angle - Math.PI / 6) },
          { x: ex, y: ey },
          { x: ex - headlen * Math.cos(angle + Math.PI / 6), y: ey - headlen * Math.sin(angle + Math.PI / 6) }
        ];
      } else if (activeShapeType === 'box') {
        points = [{ x: sx, y: sy }, { x: ex, y: sy }, { x: ex, y: ey }, { x: sx, y: ey }, { x: sx, y: sy }];
      } else if (activeShapeType === 'circle') {
        const cx = (sx + ex) / 2;
        const cy = (sy + ey) / 2;
        const rx = Math.abs(ex - sx) / 2;
        const ry = Math.abs(ey - sy) / 2;
        for (let i = 0; i <= 60; i++) {
          const a = (i / 60) * Math.PI * 2;
          points.push({ x: cx + rx * Math.cos(a), y: cy + ry * Math.sin(a) });
        }
      } else if (activeShapeType === 'polygon') {
        const cx = (sx + ex) / 2;
        const cy = (sy + ey) / 2;
        const rx = Math.abs(ex - sx) / 2;
        const ry = Math.abs(ey - sy) / 2;
        for (let i = 0; i <= 5; i++) {
          const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
          points.push({ x: cx + rx * Math.cos(a), y: cy + ry * Math.sin(a) });
        }
      }

      const newPath = {
        id: generateId(),
        type: 'draw',
        points: points,
        color: drawColor,
        strokeWidth: drawWidth,
        style: drawStyle,
        opacity: drawOpacity,
      };
      setCurrentEdits((prev) => ({
        ...prev,
        drawPaths: [...(prev.drawPaths || []), newPath],
      }));
    }
    setIsDrawingLine(false);
    lineStartRef.current = null;
    setLinePreview(null);
  }, [isDrawingLine, linePreview, drawColor, drawWidth, drawStyle, drawOpacity, activeShapeType, setCurrentEdits]);

  // ==========================================
  // Highlight Drawing
  // ==========================================
  const handleHighlightMouseDown = useCallback(
    (e) => {
      if (activeTool !== TOOLS.HIGHLIGHT) return;
      const rect = e.currentTarget.getBoundingClientRect();
      const dim = pageDimensions[currentPage];
      if (!dim) return;
      const renderScale = dim.renderScale || 1.5;
      const x = (e.clientX - rect.left) / (renderScale * zoom);
      const y = (e.clientY - rect.top) / (renderScale * zoom);
      setIsDrawingHighlight(true);
      highlightStartRef.current = { x, y };
      setHighlightPreview({ x, y, width: 0, height: 0 });
    },
    [activeTool, currentPage, pageDimensions, zoom]
  );

  const handleHighlightMouseMove = useCallback(
    (e) => {
      if (!isDrawingHighlight || !highlightStartRef.current) return;
      const rect = e.currentTarget.getBoundingClientRect();
      const dim = pageDimensions[currentPage];
      if (!dim) return;
      const renderScale = dim.renderScale || 1.5;
      const cx = (e.clientX - rect.left) / (renderScale * zoom);
      const cy = (e.clientY - rect.top) / (renderScale * zoom);
      const start = highlightStartRef.current;
      setHighlightPreview({
        x: Math.min(start.x, cx),
        y: Math.min(start.y, cy),
        width: Math.abs(cx - start.x),
        height: Math.abs(cy - start.y),
      });
    },
    [isDrawingHighlight, currentPage, pageDimensions, zoom]
  );

  const handleHighlightMouseUp = useCallback(() => {
    if (!isDrawingHighlight || !highlightPreview) return;
    if (highlightPreview.width > 3 && highlightPreview.height > 3) {
      const block = {
        id: generateId(),
        type: 'highlight',
        ...highlightPreview,
        color: highlightColor,
        opacity: highlightOpacity,
      };
      setCurrentEdits((prev) => ({
        ...prev,
        highlightBlocks: [...(prev.highlightBlocks || []), block],
      }));
    }
    setIsDrawingHighlight(false);
    setHighlightPreview(null);
    highlightStartRef.current = null;
  }, [isDrawingHighlight, highlightPreview, highlightColor, setCurrentEdits]);


  // ==========================================
  // Link Drawing
  // ==========================================
  const handleLinkMouseDown = useCallback(
    (e) => {
      if (activeTool !== TOOLS.LINK) return;
      const rect = e.currentTarget.getBoundingClientRect();
      const dim = pageDimensions[currentPage];
      if (!dim) return;
      const renderScale = dim.renderScale || 1.5;
      const x = (e.clientX - rect.left) / (renderScale * zoom);
      const y = (e.clientY - rect.top) / (renderScale * zoom);
      setIsDrawingLink(true);
      linkStartRef.current = { x, y };
      setLinkPreview({ x, y, width: 0, height: 0 });
    },
    [activeTool, currentPage, pageDimensions, zoom]
  );

  const handleLinkMouseMove = useCallback(
    (e) => {
      if (!isDrawingLink || !linkStartRef.current) return;
      const rect = e.currentTarget.getBoundingClientRect();
      const dim = pageDimensions[currentPage];
      if (!dim) return;
      const renderScale = dim.renderScale || 1.5;
      const cx = (e.clientX - rect.left) / (renderScale * zoom);
      const cy = (e.clientY - rect.top) / (renderScale * zoom);
      const start = linkStartRef.current;
      setLinkPreview({
        x: Math.min(start.x, cx),
        y: Math.min(start.y, cy),
        width: Math.abs(cx - start.x),
        height: Math.abs(cy - start.y),
      });
    },
    [isDrawingLink, currentPage, pageDimensions, zoom]
  );

  const handleLinkMouseUp = useCallback(() => {
    if (!isDrawingLink || !linkPreview) return;
    if (linkPreview.width > 3 && linkPreview.height > 3) {
      const block = {
        id: generateId(),
        type: 'link',
        ...linkPreview,
        url: '',
        page: 1,
        linkType: 'url',
      };
      setCurrentEdits((prev) => ({
        ...prev,
        linkBlocks: [...(prev.linkBlocks || []), block],
      }));
      setSelectedId(block.id);
      setActiveTool(TOOLS.SELECT);
      skipNextClickRef.current = true;
    }
    setIsDrawingLink(false);
    setLinkPreview(null);
    linkStartRef.current = null;
  }, [isDrawingLink, linkPreview, setCurrentEdits]);

  // ==========================================
  // Signature
  // ==========================================
  const handleSignatureSave = useCallback(
    (dataUrl, w, h) => {
      const scaledW = Math.min(w * 0.5, 200);
      const scaledH = (h / w) * scaledW;
      const block = {
        id: generateId(),
        type: 'image',
        subType: 'signature',
        dataUrl,
        x: 50,
        y: 50,
        width: scaledW,
        height: scaledH,
        opacity: arguments.length > 3 ? arguments[3] : 1,
      };
      setCurrentEdits((prev) => ({
        ...prev,
        imageBlocks: [...(prev.imageBlocks || []), block],
      }));
      setShowSignModal(false);
      setSelectedId(block.id);
      setActiveTool(TOOLS.SELECT);
      addToast('Đã chèn chữ ký — kéo để di chuyển', 'success');
    },
    [setCurrentEdits, addToast]
  );

  // ==========================================
  // Image Insert
  // ==========================================
  const handleImageInsert = useCallback(
    (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        const img = new Image();
        img.onload = () => {
          const maxW = 200;
          const scaledW = Math.min(img.width, maxW);
          const scaledH = (img.height / img.width) * scaledW;
          const block = {
            id: generateId(),
            type: 'image',
            subType: 'image',
            dataUrl: ev.target.result,
            x: 30,
            y: 30,
            width: scaledW,
            height: scaledH,
          };
          setCurrentEdits((prev) => ({
            ...prev,
            imageBlocks: [...(prev.imageBlocks || []), block],
          }));
          setSelectedId(block.id);
          setActiveTool(TOOLS.SELECT);
          addToast('Đã chèn ảnh — kéo để di chuyển', 'success');
        };
        img.src = ev.target.result;
      };
      reader.readAsDataURL(file);
      e.target.value = '';
    },
    [setCurrentEdits, addToast]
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
        ? measureTextWidth(
            before, block.fontSize, block.fontFamily, block.bold, block.italic,
            block.fontFamily === block.originalFontFamily ? block.cssFontFamily : ''
          )
        : 0;
      const selectedWidth = measureTextWidth(
        selected, block.fontSize, block.fontFamily,
        property === 'bold' ? value : block.bold,
        property === 'italic' ? value : block.italic,
        block.fontFamily === block.originalFontFamily ? block.cssFontFamily : ''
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
        const afterWidth = measureTextWidth(
          after, block.fontSize, block.fontFamily, block.bold, block.italic,
          block.fontFamily === block.originalFontFamily ? block.cssFontFamily : ''
        );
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
  const currentEditsRef = useRef(currentEdits);
  currentEditsRef.current = currentEdits;

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (!pdfDoc) return;

      // Skip shortcuts when user is typing in form fields or contentEditable areas
      const tag = e.target.tagName;
      const isEditing = tag === 'TEXTAREA' || tag === 'INPUT' ||
        e.target.isContentEditable ||
        e.target.closest('[contenteditable="true"]');

      // Always allow Ctrl/Cmd shortcuts (undo, redo, save)
      if ((e.metaKey || e.ctrlKey) && e.key === 'z') {
        e.preventDefault();
        if (e.shiftKey) { handleRedo(); } else { handleUndo(); }
        return;
      }
      if ((e.metaKey || e.ctrlKey) && e.key === 'y') {
        e.preventDefault();
        handleRedo();
        return;
      }
      if ((e.metaKey || e.ctrlKey) && e.key === 's') {
        e.preventDefault();
        handleSave();
        return;
      }

      // Block single-key shortcuts when user is editing text
      if (isEditing) return;

      if (e.key === 'v' || e.key === 'V') {
        setActiveTool(TOOLS.SELECT);
      } else if (e.key === 't' || e.key === 'T') {
        setActiveTool(TOOLS.TEXT);
      } else if (e.key === 'w' || e.key === 'W') {
        setActiveTool(TOOLS.WHITEOUT);
      } else if (e.key === 'd' || e.key === 'D') {
        setActiveTool(TOOLS.DRAW);
      } else if (e.key === 'h' || e.key === 'H') {
        setActiveTool(TOOLS.HIGHLIGHT);
      } else if (e.key === 'Delete' || e.key === 'Backspace') {
        if (selectedId) {
          const edits = currentEditsRef.current;
          const pendingWhiteout = edits.whiteoutBlocks.find(
            (b) => b.id === selectedId && !b.confirmed
          );
          if (pendingWhiteout) {
            handleUpdateBlock(selectedId, { confirmed: true });
          } else {
            handleDeleteBlock(selectedId);
          }
        }
      } else if (e.key === 'Enter') {
        if (selectedId) {
          const edits = currentEditsRef.current;
          const pendingWhiteout = edits.whiteoutBlocks.find(
            (b) => b.id === selectedId && !b.confirmed
          );
          if (pendingWhiteout) {
            handleUpdateBlock(selectedId, { confirmed: true });
          }
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [pdfDoc, selectedId, handleDeleteBlock, handleUpdateBlock, handleSave, handleUndo, handleRedo]);

  // ==========================================
  // Zoom
  // ==========================================
  const handleZoomIn = () => setZoom((z) => Math.min(z + 0.25, 3));
  const handleZoomOut = () => setZoom((z) => Math.max(z - 0.25, 0.25));
  const handleZoomFit = () => setZoom(1.0);

  // ==========================================
  // Create Stamp (circular red stamp)
  // ==========================================
  const createStampDataUrl = useCallback(() => {
    const size = 200;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    // Draw circle border
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, size / 2 - 8, 0, Math.PI * 2);
    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = 6;
    ctx.stroke();
    // Draw inner circle
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, size / 2 - 16, 0, Math.PI * 2);
    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = 2;
    ctx.stroke();
    // Draw text
    ctx.fillStyle = '#dc2626';
    ctx.font = 'bold 22px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('ĐÃ DUYỆT', size / 2, size / 2 - 12);
    ctx.font = '14px sans-serif';
    ctx.fillText(new Date().toLocaleDateString('vi-VN'), size / 2, size / 2 + 16);
    return canvas.toDataURL('image/png');
  }, []);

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
    ? [
        ...currentEdits.textBlocks,
        ...currentEdits.whiteoutBlocks,
        ...(currentEdits.imageBlocks || []),
        ...(currentEdits.highlightBlocks || []),
        ...(currentEdits.linkBlocks || []),
        ...(currentEdits.drawPaths || [])
      ].find((b) => b.id === selectedId)
    : null;

  // ==========================================
  // Unsaved changes protection
  // ==========================================
  const totalEdits = Object.values(pageEdits).reduce(
    (acc, e) =>
      acc + (e.textBlocks?.length || 0) + (e.whiteoutBlocks?.length || 0) + (e.drawPaths?.length || 0) + (e.imageBlocks?.length || 0) + (e.highlightBlocks?.length || 0),
    0
  );

  useEffect(() => {
    const handleBeforeUnload = (e) => {
      if (totalEdits > 0) {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [totalEdits]);

  // ==========================================
  // Render — Empty State
  // ==========================================
  if (!pdfDoc) {
    return (
      <div className="app" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Header />
      <div style={{ backgroundColor: 'white', padding: '16px 24px 0 24px' }}>
        <Breadcrumb items={[{ label: 'Chỉnh Sửa PDF' }]} style={{ marginBottom: 0 }} />
      </div>
        <FileDropzone variant="editor" onFileLoad={handleFileLoad} />
        <div style={{ flex: 1 }} />
        <Footer />
        <ToastContainer toasts={toasts} />
      </div>
    );
  }

  const dim = pageDimensions[currentPage];
  const renderScale = dim?.renderScale || 1.5;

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
      <input
        ref={imageInputRef}
        type="file"
        accept="image/*"
        onChange={handleImageInsert}
        style={{ display: 'none' }}
      />

      {/* Signature Modal */}
      {showSignModal && (
        <SignatureModal onSave={handleSignatureSave} onClose={() => setShowSignModal(false)} />
      )}

      {/* Header */}
      <header className="header">
        <div className="header-left">
          <a href="/" className="logo" style={{ textDecoration: 'none', color: 'inherit' }}>
            <img src="/favicon.jpg" alt="SuaPDF" style={{ width: 28, height: 28, borderRadius: 6, objectFit: 'cover' }} />
            SuaPDF
          </a>
          <div className="header-divider" />
          <span className="file-name" title={fileName}>
            {fileName}
          </span>
        </div>

        <div className="header-center">
          <div className="tool-group">
            {/* Undo / Redo */}
            <button
              className="tool-btn"
              onClick={handleUndo}
              disabled={undoLen === 0}
              data-tooltip="Hoàn tác (Ctrl+Z)"
              id="tool-undo"
              style={{ opacity: undoLen === 0 ? 0.4 : 1 }}
            >
              <Undo2 size={18} />
            </button>
            <button
              className="tool-btn"
              onClick={handleRedo}
              disabled={false}
              data-tooltip="Làm lại (Ctrl+Y)"
              id="tool-redo"
              style={{ opacity: 1 }}
            >
              <Redo2 size={18} />
            </button>
            <div className="tool-divider" />

            {/* Select */}
            <button
              className={`tool-btn ${activeTool === TOOLS.SELECT ? 'active' : ''}`}
              onClick={() => setActiveTool(TOOLS.SELECT)}
              data-tooltip="Chọn & Sửa văn bản (V)"
              id="tool-select"
            >
              <MousePointer2 size={18} />
            </button>
            <div className="tool-divider" />

            {/* Text */}
            <button
              className={`tool-btn ${activeTool === TOOLS.TEXT ? 'active' : ''}`}
              onClick={() => setActiveTool(TOOLS.TEXT)}
              data-tooltip="Thêm văn bản mới (T)"
              id="tool-text"
            >
              <Type size={18} />
            </button>
            <div className="tool-divider" />

            {/* Whiteout */}
            <button
              className={`tool-btn ${activeTool === TOOLS.WHITEOUT ? 'active' : ''}`}
              onClick={() => setActiveTool(TOOLS.WHITEOUT)}
              data-tooltip="Xoá trắng / Tẩy (W)"
              id="tool-whiteout"
            >
              <Eraser size={18} />
            </button>
            <div className="tool-divider" />

            {/* Sign */}
            <button
              className={`tool-btn ${activeTool === TOOLS.SIGN ? 'active' : ''}`}
              onClick={() => { clearUnconfirmedWhiteouts(); setShowSignModal(true); }}
              data-tooltip="Ký tên"
              id="tool-sign"
            >
              <PenTool size={18} />
            </button>
            <div className="tool-divider" />

            {/* Draw */}
            <button
              className={`tool-btn ${activeTool === TOOLS.DRAW ? 'active' : ''}`}
              onClick={() => setActiveTool(TOOLS.DRAW)}
              data-tooltip="Vẽ tự do (D)"
              id="tool-draw"
            >
              <Pencil size={18} />
            </button>
            <div className="tool-divider" />

            {/* Shapes */}
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
              <button
                className={`tool-btn ${activeTool === TOOLS.LINE ? 'active' : ''}`}
                onClick={() => setActiveTool(TOOLS.LINE)}
                data-tooltip="Hình học"
                id="tool-line"
                style={{ paddingRight: 4, display: 'flex', alignItems: 'center' }}
              >
                {activeShapeType === 'line' && <LineIcon size={18} />}
                {activeShapeType === 'arrow' && <ArrowUpRight size={18} />}
                {activeShapeType === 'box' && <Square size={18} />}
                {activeShapeType === 'circle' && <Circle size={18} />}
                {activeShapeType === 'polygon' && <Hexagon size={18} />}
              </button>
              <button
                className={`tool-btn ${activeTool === TOOLS.LINE ? 'active' : ''}`}
                style={{ padding: '0 4px', minWidth: 'unset', marginLeft: '-4px', display: 'flex', alignItems: 'center' }}
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveTool(TOOLS.LINE);
                  setShowShapeDropdown(!showShapeDropdown);
                }}
              >
                <ChevronDown size={14} />
              </button>

              {showShapeDropdown && (
                <>
                  <div 
                    style={{ position: 'fixed', inset: 0, zIndex: 99 }} 
                    onClick={() => setShowShapeDropdown(false)} 
                  />
                  <div 
                    className="shape-dropdown"
                    style={{
                      position: 'absolute',
                      top: '100%',
                      left: 0,
                      marginTop: 4,
                      background: 'white',
                      border: '1px solid #e2e8f0',
                      borderRadius: 6,
                      boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                      zIndex: 100,
                      display: 'flex',
                      flexDirection: 'column',
                      padding: 4,
                      minWidth: 120
                    }}
                  >
                    {[
                      { type: 'line', icon: LineIcon, label: 'Line' },
                      { type: 'arrow', icon: ArrowUpRight, label: 'Arrow' },
                      { type: 'box', icon: Square, label: 'Box' },
                      { type: 'circle', icon: Circle, label: 'Circle' },
                      { type: 'polygon', icon: Hexagon, label: 'Polygon' }
                    ].map(shape => (
                      <button
                        key={shape.type}
                        style={{
                          display: 'flex', alignItems: 'center', gap: 8,
                          padding: '6px 12px',
                          border: 'none', background: 'transparent',
                          cursor: 'pointer', borderRadius: 4,
                          textAlign: 'left', width: '100%'
                        }}
                        onMouseEnter={(e) => e.currentTarget.style.background = '#f1f5f9'}
                        onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                        onClick={() => {
                          setActiveShapeType(shape.type);
                          setActiveTool(TOOLS.LINE);
                          setShowShapeDropdown(false);
                        }}
                      >
                        <shape.icon size={16} />
                        <span style={{ fontSize: 14 }}>{shape.label}</span>
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>
            <div className="tool-divider" />

            {/* Highlight */}
            <button
              className={`tool-btn ${activeTool === TOOLS.HIGHLIGHT ? 'active' : ''}`}
              onClick={() => setActiveTool(TOOLS.HIGHLIGHT)}
              data-tooltip="Bôi đậm văn bản (H)"
              id="tool-highlight"
            >
              <Highlighter size={18} />
            </button>
            <div className="tool-divider" />


            {/* Link */}
            <button
              className={`tool-btn ${activeTool === TOOLS.LINK ? 'active' : ''}`}
              onClick={() => setActiveTool(TOOLS.LINK)}
              data-tooltip="Thêm Liên kết (L)"
              id="tool-link"
            >
              <LinkIcon size={18} />
            </button>
            <div className="tool-divider" />

            {/* Image */}
            <button
              className="tool-btn"
              onClick={() => { clearUnconfirmedWhiteouts(); imageInputRef.current?.click(); }}
              data-tooltip="Chèn ảnh"
              id="tool-image"
            >
              <ImageIcon size={18} />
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
            <FolderOpen size={16} style={{ marginRight: 6 }} /> Mở
          </button>
          <button
            className="btn btn-primary"
            onClick={handleSave}
            disabled={totalEdits === 0}
            id="save-btn"
          >
            <Save size={16} style={{ marginRight: 6 }} /> Lưu PDF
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
              ref={wrapperRef}
              className="pdf-page-wrapper"
              style={{
                transform: `scale(${zoom})`,
                transformOrigin: 'top center',
                cursor: (activeTool === TOOLS.DRAW || activeTool === TOOLS.LINE || activeTool === TOOLS.LINK) ? 'crosshair' : activeTool === TOOLS.WHITEOUT ? 'crosshair' : activeTool === TOOLS.HIGHLIGHT ? 'text' : 'default',
              }}
              onClick={handleCanvasClick}
              onMouseDown={(e) => {
                handleWhiteoutMouseDown(e);
                handleDrawMouseDown(e);
                handleLineMouseDown(e);
                handleHighlightMouseDown(e);
                handleLinkMouseDown(e);
              }}
              onMouseMove={(e) => {
                handleDrawMouseMove(e);
                handleLineMouseMove(e);
                handleHighlightMouseMove(e);
                handleLinkMouseMove(e);
              }}
              onMouseUp={() => {
                handleDrawMouseUp();
                handleLineMouseUp();
                handleHighlightMouseUp();
                handleLinkMouseUp();
              }}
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

              {/* Drawing Layer (freehand paths) */}
              <DrawingLayer
                paths={currentEdits.drawPaths || []}
                scale={renderScale}
                selectedId={selectedId}
                onSelect={setSelectedId}
                onDelete={handleDeleteBlock}
                onEraseAt={handleEraseAt}
                activeTool={activeTool}
                zoom={zoom}
              />

              {/* Live drawing preview */}
              {isDrawingPath && currentPathRef.current.length > 0 && (
                <svg style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', pointerEvents: 'none', zIndex: 6 }}>
                  <polyline
                    points={currentPathRef.current.map((p) => `${p.x * renderScale},${p.y * renderScale}`).join(' ')}
                    fill="none"
                    stroke={drawColor}
                    strokeWidth={drawWidth * renderScale}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeDasharray={
                      drawStyle === 'dotted' ? `0, ${drawWidth * renderScale * 2}` :
                      drawStyle === 'dotted-wide' ? `0, ${drawWidth * renderScale * 4}` :
                      drawStyle === 'dashed' ? `${drawWidth * renderScale * 2}, ${drawWidth * renderScale * 2}` :
                      drawStyle === 'dashed-wide' ? `${drawWidth * renderScale * 4}, ${drawWidth * renderScale * 4}` :
                      'none'
                    }
                  />
                </svg>
              )}

              {/* Live line preview */}
              {isDrawingLine && linePreview && (
                <svg style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', pointerEvents: 'none', zIndex: 6 }}>
                  {(() => {
                    const sx = linePreview.x1 * renderScale;
                    const sy = linePreview.y1 * renderScale;
                    const ex = linePreview.x2 * renderScale;
                    const ey = linePreview.y2 * renderScale;
                    let pts = [];
                    if (activeShapeType === 'line') {
                      pts = [{x: sx, y: sy}, {x: ex, y: ey}];
                    } else if (activeShapeType === 'arrow') {
                      const angle = Math.atan2(ey - sy, ex - sx);
                      const headlen = 15 * renderScale;
                      pts = [
                        {x: sx, y: sy}, {x: ex, y: ey},
                        {x: ex - headlen * Math.cos(angle - Math.PI/6), y: ey - headlen * Math.sin(angle - Math.PI/6)},
                        {x: ex, y: ey},
                        {x: ex - headlen * Math.cos(angle + Math.PI/6), y: ey - headlen * Math.sin(angle + Math.PI/6)}
                      ];
                    } else if (activeShapeType === 'box') {
                      pts = [{x: sx, y: sy}, {x: ex, y: sy}, {x: ex, y: ey}, {x: sx, y: ey}, {x: sx, y: sy}];
                    } else if (activeShapeType === 'circle') {
                      const cx = (sx + ex)/2, cy = (sy + ey)/2;
                      const rx = Math.abs(ex - sx)/2, ry = Math.abs(ey - sy)/2;
                      for(let i=0; i<=60; i++){
                        const a = (i/60)*Math.PI*2;
                        pts.push({x: cx + rx*Math.cos(a), y: cy + ry*Math.sin(a)});
                      }
                    } else if (activeShapeType === 'polygon') {
                      const cx = (sx + ex)/2, cy = (sy + ey)/2;
                      const rx = Math.abs(ex - sx)/2, ry = Math.abs(ey - sy)/2;
                      for(let i=0; i<=5; i++){
                        const a = (i/5)*Math.PI*2 - Math.PI/2;
                        pts.push({x: cx + rx*Math.cos(a), y: cy + ry*Math.sin(a)});
                      }
                    }
                    return (
                      <polyline
                        points={pts.map(p => `${p.x},${p.y}`).join(' ')}
                        fill="none"
                        stroke={drawColor}
                        strokeWidth={drawWidth * renderScale}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeDasharray={
                          drawStyle === 'dotted' ? `0, ${drawWidth * renderScale * 2}` :
                          drawStyle === 'dotted-wide' ? `0, ${drawWidth * renderScale * 4}` :
                          drawStyle === 'dashed' ? `${drawWidth * renderScale * 2}, ${drawWidth * renderScale * 2}` :
                          drawStyle === 'dashed-wide' ? `${drawWidth * renderScale * 4}, ${drawWidth * renderScale * 4}` :
                          'none'
                        }
                      />
                    );
                  })()}
                </svg>
              )}

              {/* Highlight blocks */}
              {(currentEdits.highlightBlocks || []).map((block) => (
                <HighlightBlock
                  key={block.id}
                  block={block}
                  scale={renderScale}
                  isSelected={selectedId === block.id}
                  onSelect={setSelectedId}
                  onDelete={handleDeleteBlock}
                />
              ))}

              {/* Highlight Preview */}
              {highlightPreview && (
                <div
                  style={{
                    position: 'absolute',
                    left: `${highlightPreview.x * renderScale}px`,
                    top: `${highlightPreview.y * renderScale}px`,
                    width: `${highlightPreview.width * renderScale}px`,
                    height: `${highlightPreview.height * renderScale}px`,
                    backgroundColor: highlightColor,
                    opacity: highlightOpacity,
                    border: '1px dashed #eab308',
                    pointerEvents: 'none',
                  }}
                />
              )}


              {/* Link blocks */}
              {(currentEdits.linkBlocks || []).map((block) => (
                <LinkBlock
                  key={block.id}
                  block={block}
                  scale={renderScale}
                  isSelected={selectedId === block.id}
                  onSelect={setSelectedId}
                  onDelete={handleDeleteBlock}
                  onUpdate={handleUpdateBlock}
                />
              ))}

              {/* Link Preview */}
              {linkPreview && (
                <div
                  style={{
                    position: 'absolute',
                    left: `${linkPreview.x * renderScale}px`,
                    top: `${linkPreview.y * renderScale}px`,
                    width: `${linkPreview.width * renderScale}px`,
                    height: `${linkPreview.height * renderScale}px`,
                    backgroundColor: 'rgba(0, 102, 255, 0.1)',
                    border: '1px dashed #0066ff',
                    pointerEvents: 'none',
                  }}
                />
              )}

              {/* Manual overlay layer */}
              <div
                className={`text-overlay-layer ${activeTool === TOOLS.TEXT ? 'editing' : ''} ${activeTool === TOOLS.SELECT ? 'selecting' : ''}`}
              >
                {currentEdits.whiteoutBlocks.map((block) => (
                  <WhiteoutBlock
                    key={block.id}
                    block={block}
                    isSelected={selectedId === block.id}
                    scale={renderScale}
                    activeTool={activeTool}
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

                {/* Image Blocks (images, signatures, stamps) */}
                {(currentEdits.imageBlocks || []).map((block) => (
                  <ImageBlock
                    key={block.id}
                    block={block}
                    isSelected={selectedId === block.id}
                    scale={renderScale}
                    zoom={zoom}
                    onSelect={setSelectedId}
                    onUpdate={handleUpdateBlock}
                    onDelete={handleDeleteBlock}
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
                <ZoomOut size={16} />
              </button>
              <span className="zoom-value">{Math.round(zoom * 100)}%</span>
              <button
                className="btn btn-ghost btn-icon"
                onClick={handleZoomIn}
                data-tooltip="Phóng to"
                id="zoom-in"
              >
                <ZoomIn size={16} />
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
          activeTool={activeTool}
          drawOptions={{ color: drawColor, width: drawWidth, style: drawStyle, opacity: drawOpacity }}
          setDrawOptions={{ setColor: setDrawColor, setWidth: setDrawWidth, setStyle: setDrawStyle, setOpacity: setDrawOpacity }}
          highlightOptions={{ color: highlightColor, opacity: highlightOpacity }}
          setHighlightOptions={{ setColor: setHighlightColor, setOpacity: setHighlightOpacity }}
        />
      </div>

      <Footer />
      <ToastContainer toasts={toasts} />
    </div>
  );
}
