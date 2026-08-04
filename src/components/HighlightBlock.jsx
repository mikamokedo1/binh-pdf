export default function HighlightBlock({ block, scale, isSelected, onSelect, onDelete }) {
  return (
    <div
      style={{
        position: 'absolute',
        left: `${block.x * scale}px`,
        top: `${block.y * scale}px`,
        width: `${block.width * scale}px`,
        height: `${block.height * scale}px`,
        backgroundColor: block.color || 'rgba(255, 255, 0, 0.35)',
        border: isSelected ? '2px solid #eab308' : 'none',
        cursor: 'pointer',
        zIndex: 4,
        mixBlendMode: 'multiply',
      }}
      onClick={(e) => { e.stopPropagation(); onSelect(block.id); }}
    >
      {isSelected && (
        <button
          onClick={(e) => { e.stopPropagation(); onDelete(block.id); }}
          style={{
            position: 'absolute', top: '-12px', right: '-12px',
            width: '20px', height: '20px', borderRadius: '50%',
            background: '#ef4444', color: 'white', border: 'none',
            cursor: 'pointer', fontSize: '10px', lineHeight: '20px', textAlign: 'center',
          }}
        >✕</button>
      )}
    </div>
  );
}
