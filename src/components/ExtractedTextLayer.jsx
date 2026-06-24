export default function ExtractedTextLayer({
  items,
  convertedIds,
  scale,
  onItemClick,
  active,
}) {
  if (!items || items.length === 0) return null;

  return (
    <div className="extracted-text-layer">
      {items.map((item) => {
        if (convertedIds.has(item.id)) return null;

        const style = {
          left: `${item.x * scale}px`,
          top: `${item.y * scale}px`,
          width: `${item.width * scale}px`,
          height: `${item.height * scale}px`,
        };

        return (
          <div
            key={item.id}
            className={`extracted-text-item ${active ? 'active' : ''}`}
            style={style}
            onClick={(e) => {
              e.stopPropagation();
              if (active) onItemClick(item);
            }}
            title={active ? `Click to edit: "${item.str}"` : item.str}
          />
        );
      })}
    </div>
  );
}
