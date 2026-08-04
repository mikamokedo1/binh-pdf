export default function DrawingLayer({ paths, scale }) {
  if (!paths || paths.length === 0) return null;

  return (
    <svg
      style={{
        position: 'absolute', top: 0, left: 0,
        width: '100%', height: '100%',
        pointerEvents: 'none', zIndex: 5,
      }}
    >
      {paths.map((path) => (
        <polyline
          key={path.id}
          points={path.points.map((p) => `${p.x * scale},${p.y * scale}`).join(' ')}
          fill="none"
          stroke={path.color || '#000000'}
          strokeWidth={(path.strokeWidth || 2) * scale}
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity={path.opacity || 1}
        />
      ))}
    </svg>
  );
}
