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
import { sharedPdfFile, setSharedPdfFile } from './store';
import { Undo2, Redo2, MousePointer2, Type, Eraser, PenTool, Pencil, Minus as LineIcon, Highlighter, ImageIcon, FolderOpen, Save, ZoomOut, ZoomIn } from 'lucide-react';

import Footer from './components/Footer';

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
  const whiteoutPreviewRef = useRef(null);
  // Keep ref in sync with state
  whiteoutPreviewRef.current = whiteoutPreview;

  // Drawing (freehand) state
  const [isDrawingPath, setIsDrawingPath] = useState(false);
  const currentPathRef = useRef([]);
  const [drawColor, setDrawColor] = useState('#000000');
  const [drawWidth, setDrawWidth] = useState(2);
  const [drawTick, setDrawTick] = useState(0);

  // Line drawing state
  const [isDrawingLine, setIsDrawingLine] = useState(false);
  const lineStartRef = useRef(null);
  const [linePreview, setLinePreview] = useState(null);

  // Highlight drawing state
  const [isDrawingHighlight, setIsDrawingHighlight] = useState(false);
  const highlightStartRef = useRef(null);
  const [highlightPreview, setHighlightPreview] = useState(null);
  const [highlightColor, setHighlightColor] = useState('rgba(255, 255, 0, 0.35)');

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
  };
  const currentExtracted = extractedText[currentPage] || [];
  const currentConverted = convertedIds[currentPage] || new Set();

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
        confirmed: true,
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
      };
      setCurrentEdits((prev) => ({
        ...prev,
        drawPaths: [...(prev.drawPaths || []), newPath],
      }));
    }
    setIsDrawingPath(false);
    currentPathRef.current = [];
  }, [isDrawingPath, drawColor, drawWidth, setCurrentEdits]);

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
      const newPath = {
        id: generateId(),
        type: 'draw',
        points: [{ x: start.x, y: start.y }, { x: end.x2, y: end.y2 }],
        color: drawColor,
        strokeWidth: drawWidth,
      };
      setCurrentEdits((prev) => ({
        ...prev,
        drawPaths: [...(prev.drawPaths || []), newPath],
      }));
    }
    setIsDrawingLine(false);
    lineStartRef.current = null;
    setLinePreview(null);
  }, [isDrawingLine, linePreview, drawColor, drawWidth, setCurrentEdits]);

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
    ? [...currentEdits.textBlocks, ...currentEdits.whiteoutBlocks, ...(currentEdits.imageBlocks || []), ...(currentEdits.highlightBlocks || [])].find(
        (b) => b.id === selectedId
      )
    : null;

  // ==========================================
  // Render — Empty State
  // ==========================================
  if (!pdfDoc) {
    return (
      <div className="app">
        <FileDropzone variant="editor" onFileLoad={handleFileLoad} />
        <ToastContainer toasts={toasts} />
      </div>
    );
  }

  const dim = pageDimensions[currentPage];
  const renderScale = dim?.renderScale || 1.5;

  const totalEdits = Object.values(pageEdits).reduce(
    (acc, e) =>
      acc + (e.textBlocks?.length || 0) + (e.whiteoutBlocks?.length || 0) + (e.drawPaths?.length || 0) + (e.imageBlocks?.length || 0) + (e.highlightBlocks?.length || 0),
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

            {/* Line - uses draw mode for now */}
            <button
              className={`tool-btn ${activeTool === TOOLS.LINE ? 'active' : ''}`}
              onClick={() => setActiveTool(TOOLS.LINE)}
              data-tooltip="Đường thẳng"
              id="tool-line"
            >
              <LineIcon size={18} />
            </button>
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

          {/* Draw options (shown when draw tool is active) */}
          {activeTool === TOOLS.DRAW && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginLeft: '12px' }}>
              <input type="color" value={drawColor} onChange={(e) => setDrawColor(e.target.value)} style={{ width: '28px', height: '28px', border: 'none', cursor: 'pointer' }} title="Màu vẽ" />
              <input type="range" min="1" max="8" value={drawWidth} onChange={(e) => setDrawWidth(Number(e.target.value))} style={{ width: '60px' }} title="Độ dày" />
            </div>
          )}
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
                cursor: (activeTool === TOOLS.DRAW || activeTool === TOOLS.LINE) ? 'crosshair' : activeTool === TOOLS.WHITEOUT ? 'crosshair' : activeTool === TOOLS.HIGHLIGHT ? 'text' : 'default',
              }}
              onClick={handleCanvasClick}
              onMouseDown={(e) => {
                handleWhiteoutMouseDown(e);
                handleDrawMouseDown(e);
                handleLineMouseDown(e);
                handleHighlightMouseDown(e);
              }}
              onMouseMove={(e) => {
                handleDrawMouseMove(e);
                handleLineMouseMove(e);
                handleHighlightMouseMove(e);
              }}
              onMouseUp={() => {
                handleDrawMouseUp();
                handleLineMouseUp();
                handleHighlightMouseUp();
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
                  />
                </svg>
              )}

              {/* Live line preview */}
              {isDrawingLine && linePreview && (
                <svg style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', pointerEvents: 'none', zIndex: 6 }}>
                  <line
                    x1={linePreview.x1 * renderScale}
                    y1={linePreview.y1 * renderScale}
                    x2={linePreview.x2 * renderScale}
                    y2={linePreview.y2 * renderScale}
                    stroke={drawColor}
                    strokeWidth={drawWidth * renderScale}
                    strokeLinecap="round"
                    strokeDasharray={`${4 * renderScale},${4 * renderScale}`}
                  />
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
                    backgroundColor: 'rgba(255, 255, 0, 0.3)',
                    border: '1px dashed #eab308',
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
        />
      </div>

      <Footer />
      <ToastContainer toasts={toasts} />
    </div>
  );
}
