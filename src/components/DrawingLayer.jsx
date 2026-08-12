'use client';
import { X } from 'lucide-react';

export default function DrawingLayer({ paths, scale, selectedId, onSelect, onDelete, onEraseAt, activeTool, zoom }) {
  if (!paths || paths.length === 0) return null;

  const isSelectMode = activeTool === 'select';
  const isEraserMode = activeTool === 'whiteout';
  const isInteractive = isSelectMode || isEraserMode;

  // Convert screen coords to PDF coords for eraser
  const getEraserPdfCoords = (e) => {
    const svg = e.currentTarget.closest('svg');
    if (!svg) return null;
    const rect = svg.getBoundingClientRect();
    const pdfX = (e.clientX - rect.left) / (scale * (zoom || 1));
    const pdfY = (e.clientY - rect.top) / (scale * (zoom || 1));
    return { pdfX, pdfY };
  };

  const handleEraserInteraction = (e) => {
    if (!isEraserMode || !onEraseAt) return;
    const coords = getEraserPdfCoords(e);
    if (coords) {
      e.stopPropagation();
      onEraseAt(coords.pdfX, coords.pdfY);
    }
  };

  return (
    <svg
      style={{
        position: 'absolute', top: 0, left: 0,
        width: '100%', height: '100%',
        pointerEvents: isInteractive ? 'auto' : 'none',
        zIndex: 5,
        cursor: isEraserMode ? 'crosshair' : undefined,
      }}
      onMouseDown={isEraserMode ? handleEraserInteraction : undefined}
      onMouseMove={isEraserMode ? (e) => {
        if (e.buttons === 1) handleEraserInteraction(e);
      } : undefined}
    >
      {paths.map((path) => {
        const isSelected = selectedId === path.id;
        const xs = path.points.map((p) => p.x * scale);
        const ys = path.points.map((p) => p.y * scale);
        const minY = Math.min(...ys);
        const maxX = Math.max(...xs);

        return (
          <g key={path.id}>
            {/* Invisible wider stroke for easier clicking (select mode only) */}
            {isSelectMode && (
              <polyline
                points={path.points.map((p) => `${p.x * scale},${p.y * scale}`).join(' ')}
                fill="none"
                stroke="transparent"
                strokeWidth={Math.max((path.strokeWidth || 2) * scale + 12, 16)}
                strokeLinecap="round"
                strokeLinejoin="round"
                style={{ cursor: 'pointer' }}
                onClick={(e) => {
                  e.stopPropagation();
                  onSelect?.(path.id);
                }}
              />
            )}
            {/* Visible path */}
            <polyline
              points={path.points.map((p) => `${p.x * scale},${p.y * scale}`).join(' ')}
              fill="none"
              stroke={path.color || '#000000'}
              strokeWidth={(path.strokeWidth || 2) * scale}
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray={
                path.style === 'dotted' ? `0, ${(path.strokeWidth || 2) * scale * 2}` :
                path.style === 'dotted-wide' ? `0, ${(path.strokeWidth || 2) * scale * 4}` :
                path.style === 'dashed' ? `${(path.strokeWidth || 2) * scale * 2}, ${(path.strokeWidth || 2) * scale * 2}` :
                path.style === 'dashed-wide' ? `${(path.strokeWidth || 2) * scale * 4}, ${(path.strokeWidth || 2) * scale * 4}` :
                'none'
              }
              opacity={path.opacity || 1}
              style={isSelectMode ? { cursor: 'pointer' } : undefined}
              onClick={isSelectMode ? (e) => {
                e.stopPropagation();
                onSelect?.(path.id);
              } : undefined}
            />
            {/* Selection highlight */}
            {isSelected && (
              <>
                <polyline
                  points={path.points.map((p) => `${p.x * scale},${p.y * scale}`).join(' ')}
                  fill="none"
                  stroke="var(--accent-primary, #4f46e5)"
                  strokeWidth={(path.strokeWidth || 2) * scale + 4}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  opacity={0.35}
                  style={{ pointerEvents: 'none' }}
                />
                {/* Delete button */}
                <foreignObject
                  x={maxX + 4}
                  y={minY - 12}
                  width="24"
                  height="24"
                  style={{ overflow: 'visible' }}
                >
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onDelete?.(path.id);
                    }}
                    style={{
                      width: 22, height: 22,
                      borderRadius: '50%',
                      border: 'none',
                      background: '#ef4444',
                      color: 'white',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      padding: 0,
                      boxShadow: '0 2px 6px rgba(0,0,0,0.25)',
                    }}
                  >
                    <X size={14} />
                  </button>
                </foreignObject>
              </>
            )}
          </g>
        );
      })}
    </svg>
  );
}
