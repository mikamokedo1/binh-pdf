import { useRef, useEffect } from 'react';

export default function PageThumbnail({ pdfDoc, pageNum, isActive, onClick }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!pdfDoc) return;

    let cancelled = false;

    pdfDoc.getPage(pageNum).then((page) => {
      if (cancelled) return;
      const canvas = canvasRef.current;
      if (!canvas) return;

      const viewport = page.getViewport({ scale: 0.3 });
      canvas.width = viewport.width;
      canvas.height = viewport.height;

      const ctx = canvas.getContext('2d');
      page.render({ canvasContext: ctx, viewport }).promise.catch(() => {});
    });

    return () => { cancelled = true; };
  }, [pdfDoc, pageNum]);

  return (
    <div
      className={`page-thumb ${isActive ? 'active' : ''}`}
      onClick={onClick}
      id={`page-thumb-${pageNum}`}
    >
      <canvas ref={canvasRef} />
      <span className="page-thumb-label">{pageNum}</span>
    </div>
  );
}
