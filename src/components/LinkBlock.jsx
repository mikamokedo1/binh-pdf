import React from 'react';

export default function LinkBlock({ block, scale, isSelected, onSelect, onDelete, onUpdate }) {
  const handleTypeChange = (e) => {
    onUpdate(block.id, { linkType: e.target.value });
  };

  return (
    <div
      style={{
        position: 'absolute',
        left: `${block.x * scale}px`,
        top: `${block.y * scale}px`,
        width: `${block.width * scale}px`,
        height: `${block.height * scale}px`,
        backgroundColor: isSelected ? 'rgba(0, 102, 255, 0.2)' : 'rgba(0, 102, 255, 0.1)',
        border: isSelected ? '2px solid #0066ff' : '1px dashed #0066ff',
        cursor: 'pointer',
        zIndex: isSelected ? 50 : 5,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
      onClick={(e) => { e.stopPropagation(); onSelect(block.id); }}
      title={block.url || `Go to page ${block.page || 1}`}
    >
      <span style={{ fontSize: '10px', color: '#0066ff', fontWeight: 'bold' }}>🔗 Link</span>
      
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

      {isSelected && (
        <div
          onClick={(e) => e.stopPropagation()}
          style={{
            position: 'absolute',
            top: 'calc(100% + 10px)',
            left: '50%',
            transform: 'translateX(-50%)',
            background: '#ffffff',
            borderRadius: '8px',
            boxShadow: '0 4px 20px rgba(0,0,0,0.15)',
            padding: '16px',
            width: '260px',
            border: '1px solid #e5e7eb',
            cursor: 'default',
            display: 'flex',
            flexDirection: 'column',
            gap: '12px',
          }}
        >
          {/* Arrow */}
          <div style={{
            position: 'absolute',
            top: '-6px',
            left: '50%',
            transform: 'translateX(-50%) rotate(45deg)',
            width: '12px',
            height: '12px',
            background: '#ffffff',
            borderLeft: '1px solid #e5e7eb',
            borderTop: '1px solid #e5e7eb',
          }} />
          
          <div style={{ fontSize: '14px', fontWeight: '600', color: '#111827', position: 'relative', zIndex: 1, marginBottom: '4px' }}>
            Link Settings
          </div>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', position: 'relative', zIndex: 1 }}>
            <input 
              type="radio" 
              id={`website-${block.id}`} 
              name={`linkType-${block.id}`}
              value="url"
              checked={!block.linkType || block.linkType === 'url'}
              onChange={handleTypeChange}
              style={{ cursor: 'pointer' }}
            />
            <label htmlFor={`website-${block.id}`} style={{ fontSize: '13px', color: '#374151', cursor: 'pointer', flex: 1 }}>Website</label>
            
            {(!block.linkType || block.linkType === 'url') && (
              <input 
                type="url" 
                placeholder="https://..."
                value={block.url || ''}
                onChange={(e) => onUpdate(block.id, { url: e.target.value })}
                style={{
                  width: '120px',
                  padding: '4px 8px',
                  border: '1px solid #fee2e2',
                  borderRadius: '4px',
                  fontSize: '13px',
                  outline: 'none',
                }}
              />
            )}
          </div>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', position: 'relative', zIndex: 1 }}>
            <input 
              type="radio" 
              id={`page-${block.id}`} 
              name={`linkType-${block.id}`}
              value="page"
              checked={block.linkType === 'page'}
              onChange={handleTypeChange}
              style={{ cursor: 'pointer' }}
            />
            <label htmlFor={`page-${block.id}`} style={{ fontSize: '13px', color: '#374151', cursor: 'pointer', flex: 1 }}>Page</label>
            
            {block.linkType === 'page' && (
              <input 
                type="number" 
                min="1"
                value={block.page || 1}
                onChange={(e) => onUpdate(block.id, { page: Number(e.target.value) })}
                style={{
                  width: '120px',
                  padding: '4px 8px',
                  border: '1px solid #fee2e2',
                  borderRadius: '4px',
                  fontSize: '13px',
                  outline: 'none',
                }}
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
}
