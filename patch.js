const fs = require('fs');

let code = fs.readFileSync('src/App.jsx', 'utf8');

// 1. Imports
code = code.replace(
  "import HighlightBlock from './components/HighlightBlock';",
  "import HighlightBlock from './components/HighlightBlock';\nimport LinkBlock from './components/LinkBlock';"
);
code = code.replace(
  "import { Undo2, Redo2, MousePointer2, Type, Eraser, PenTool, Pencil, Minus as LineIcon, Highlighter, ImageIcon, FolderOpen, Save, ZoomOut, ZoomIn } from 'lucide-react';",
  "import { Undo2, Redo2, MousePointer2, Type, Eraser, PenTool, Pencil, Minus as LineIcon, Highlighter, ImageIcon, FolderOpen, Save, ZoomOut, ZoomIn, Link2 as LinkIcon } from 'lucide-react';"
);

// 2. States
code = code.replace(
  "  const [highlightOpacity, setHighlightOpacity] = useState(0.35);",
  "  const [highlightOpacity, setHighlightOpacity] = useState(0.35);\n\n  // Link drawing state\n  const [isDrawingLink, setIsDrawingLink] = useState(false);\n  const linkStartRef = useRef(null);\n  const [linkPreview, setLinkPreview] = useState(null);"
);

// 3. Current edits structure
code = code.replace(
  "    highlightBlocks: [],",
  "    highlightBlocks: [],\n    linkBlocks: [],"
);
code = code.replace(
  "          highlightBlocks: [],",
  "          highlightBlocks: [],\n          linkBlocks: [],"
);
code = code.replace(
  "highlightBlocks: (prev.highlightBlocks || []).map((b) =>",
  "highlightBlocks: (prev.highlightBlocks || []).map((b) =>\n          b.id === id ? { ...b, ...updates } : b\n        ),\n        linkBlocks: (prev.linkBlocks || []).map((b) =>"
);
code = code.replace(
  "highlightBlocks: (prev.highlightBlocks || []).filter((b) => b.id !== id),",
  "highlightBlocks: (prev.highlightBlocks || []).filter((b) => b.id !== id),\n        linkBlocks: (prev.linkBlocks || []).filter((b) => b.id !== id),"
);

// 4. Mouse Handlers
const highlightHandlers = `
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
    }
    setIsDrawingLink(false);
    setLinkPreview(null);
    linkStartRef.current = null;
  }, [isDrawingLink, linkPreview, setCurrentEdits]);

`;
code = code.replace(
  "  // ==========================================\n  // Signature\n  // ==========================================",
  highlightHandlers + "  // ==========================================\n  // Signature\n  // =========================================="
);

// 5. Connect handlers to manual overlay
code = code.replace(
  "            <div\n              className=\"manual-overlay\"\n              onMouseDown={(e) => {",
  "            <div\n              className=\"manual-overlay\"\n              onMouseDown={(e) => {\n                handleLinkMouseDown(e);"
);
code = code.replace(
  "                handleHighlightMouseMove(e);",
  "                handleHighlightMouseMove(e);\n                handleLinkMouseMove(e);"
);
code = code.replace(
  "                handleHighlightMouseUp(e);",
  "                handleHighlightMouseUp(e);\n                handleLinkMouseUp(e);"
);

// 6. Toolbar
const toolbarLinkBtn = `
            {/* Link */}
            <button
              className={\`tool-btn \${activeTool === TOOLS.LINK ? 'active' : ''}\`}
              onClick={() => setActiveTool(TOOLS.LINK)}
              data-tooltip="Thêm Liên kết (URL / Trang)"
              id="tool-link"
            >
              <LinkIcon size={18} />
            </button>
            <div className="tool-divider" />
`;
code = code.replace(
  "            {/* Image */}",
  toolbarLinkBtn + "\n            {/* Image */}"
);

// 7. Render blocks
const renderLinkBlock = `
              {/* Link blocks */}
              {(currentEdits.linkBlocks || []).map((block) => (
                <LinkBlock
                  key={block.id}
                  block={block}
                  scale={renderScale}
                  isSelected={selectedId === block.id}
                  onSelect={setSelectedId}
                  onDelete={handleDeleteBlock}
                />
              ))}

              {/* Link Preview */}
              {linkPreview && (
                <div
                  style={{
                    position: 'absolute',
                    left: \`\${linkPreview.x * renderScale}px\`,
                    top: \`\${linkPreview.y * renderScale}px\`,
                    width: \`\${linkPreview.width * renderScale}px\`,
                    height: \`\${linkPreview.height * renderScale}px\`,
                    backgroundColor: 'rgba(0, 102, 255, 0.1)',
                    border: '1px dashed #0066ff',
                    pointerEvents: 'none',
                  }}
                />
              )}
`;
code = code.replace(
  "              {/* Manual overlay layer */}",
  renderLinkBlock + "\n              {/* Manual overlay layer */}"
);

fs.writeFileSync('src/App.jsx', code);
console.log('App.jsx patched.');
