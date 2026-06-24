/**
 * Measure text width in CSS pixels using a canvas context.
 * Used to position split text blocks correctly.
 */
const _canvas = document.createElement('canvas');
const _ctx = _canvas.getContext('2d');

export function measureTextWidth(text, fontSize, fontFamily, bold, italic) {
  const weight = bold ? 'bold' : 'normal';
  const style = italic ? 'italic' : 'normal';
  _ctx.font = `${style} ${weight} ${fontSize}px ${fontFamily}`;
  return _ctx.measureText(text).width;
}
