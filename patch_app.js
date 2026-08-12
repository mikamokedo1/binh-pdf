const fs = require('fs');

let content = fs.readFileSync('src/App.jsx', 'utf8');

// Add states
content = content.replace(
  "const [isDrawingLine, setIsDrawingLine] = useState(false);",
  "const [isDrawingLine, setIsDrawingLine] = useState(false);\n  const [activeShapeType, setActiveShapeType] = useState('line');\n  const [showShapeDropdown, setShowShapeDropdown] = useState(false);"
);

// Add Icons imports
content = content.replace(
  "Pencil, Minus as LineIcon, Highlighter",
  "Pencil, Minus as LineIcon, ArrowUpRight, Square, Circle, Hexagon, ChevronDown, Highlighter"
);

// Update handleLineMouseUp
const lineMouseUpOld = `
    if (end && (Math.abs(end.x2 - start.x) > 2 || Math.abs(end.y2 - start.y) > 2)) {
      const newPath = {
        id: generateId(),
        type: 'draw',
        points: [{ x: start.x, y: start.y }, { x: end.x2, y: end.y2 }],
        color: drawColor,
        strokeWidth: drawWidth,
        opacity: drawOpacity,
      };
`;

const lineMouseUpNew = `
    if (end && (Math.abs(end.x2 - start.x) > 2 || Math.abs(end.y2 - start.y) > 2)) {
      let points = [];
      const sx = start.x;
      const sy = start.y;
      const ex = end.x2;
      const ey = end.y2;
      
      if (activeShapeType === 'line') {
        points = [{ x: sx, y: sy }, { x: ex, y: ey }];
      } else if (activeShapeType === 'arrow') {
        const dx = ex - sx;
        const dy = ey - sy;
        const angle = Math.atan2(dy, dx);
        const headlen = 15;
        points = [
          { x: sx, y: sy },
          { x: ex, y: ey },
          { x: ex - headlen * Math.cos(angle - Math.PI / 6), y: ey - headlen * Math.sin(angle - Math.PI / 6) },
          { x: ex, y: ey },
          { x: ex - headlen * Math.cos(angle + Math.PI / 6), y: ey - headlen * Math.sin(angle + Math.PI / 6) }
        ];
      } else if (activeShapeType === 'box') {
        points = [
          { x: sx, y: sy },
          { x: ex, y: sy },
          { x: ex, y: ey },
          { x: sx, y: ey },
          { x: sx, y: sy }
        ];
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
        const sides = 5;
        for (let i = 0; i <= sides; i++) {
          const a = (i / sides) * Math.PI * 2 - Math.PI / 2;
          points.push({ x: cx + rx * Math.cos(a), y: cy + ry * Math.sin(a) });
        }
      }

      const newPath = {
        id: generateId(),
        type: 'draw',
        points: points,
        color: drawColor,
        strokeWidth: drawWidth,
        opacity: drawOpacity,
      };
`;

content = content.replace(lineMouseUpOld, lineMouseUpNew);

// Update preview rendering in workspace
const previewOld = `
              {/* Live line preview */}
              {isDrawingLine && linePreview && (
                <svg
                  style={{
                    position: 'absolute', top: 0, left: 0,
                    width: '100%', height: '100%', pointerEvents: 'none', zIndex: 6
                  }}
                >
                  <line
                    x1={linePreview.x1 * renderScale}
                    y1={linePreview.y1 * renderScale}
                    x2={linePreview.x2 * renderScale}
                    y2={linePreview.y2 * renderScale}
                    stroke={drawColor}
                    strokeWidth={drawWidth * renderScale}
                    strokeLinecap="round"
                  />
                </svg>
              )}
`;

const previewNew = `
              {/* Live line preview */}
              {isDrawingLine && linePreview && (
                <svg
                  style={{
                    position: 'absolute', top: 0, left: 0,
                    width: '100%', height: '100%', pointerEvents: 'none', zIndex: 6
                  }}
                >
                  {(() => {
                    const sx = linePreview.x1 * renderScale;
                    const sy = linePreview.y1 * renderScale;
                    const ex = linePreview.x2 * renderScale;
                    const ey = linePreview.y2 * renderScale;
                    let pts = [];
                    if (activeShapeType === 'line') {
                      pts = [{x:sx, y:sy}, {x:ex, y:ey}];
                    } else if (activeShapeType === 'arrow') {
                      const angle = Math.atan2(ey - sy, ex - sx);
                      const headlen = 15 * renderScale;
                      pts = [
                        {x:sx, y:sy}, {x:ex, y:ey},
                        {x: ex - headlen * Math.cos(angle - Math.PI/6), y: ey - headlen * Math.sin(angle - Math.PI/6)},
                        {x:ex, y:ey},
                        {x: ex - headlen * Math.cos(angle + Math.PI/6), y: ey - headlen * Math.sin(angle + Math.PI/6)}
                      ];
                    } else if (activeShapeType === 'box') {
                      pts = [{x:sx, y:sy}, {x:ex, y:sy}, {x:ex, y:ey}, {x:sx, y:ey}, {x:sx, y:sy}];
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
                        points={pts.map(p => \`\${p.x},\${p.y}\`).join(' ')}
                        fill="none"
                        stroke={drawColor}
                        strokeWidth={drawWidth * renderScale}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    );
                  })()}
                </svg>
              )}
`;

content = content.replace(previewOld, previewNew);

fs.writeFileSync('src/App.jsx', content);
