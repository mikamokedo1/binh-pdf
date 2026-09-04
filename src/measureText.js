/**
 * Measure text width in CSS pixels using a canvas context.
 * Used to position split text blocks correctly.
 */
import { buildFontStack } from './constants';

const _canvas = document.createElement('canvas');
const _ctx = _canvas.getContext('2d');

export function measureTextWidth(text, fontSize, fontFamily, bold, italic, cssFontFamily = '') {
  const weight = bold ? 'bold' : 'normal';
  const style = italic ? 'italic' : 'normal';
  const resolvedFontFamily = buildFontStack(fontFamily, cssFontFamily);
  _ctx.font = `${style} ${weight} ${fontSize}px ${resolvedFontFamily}`;
  return _ctx.measureText(text).width;
}
