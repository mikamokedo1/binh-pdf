export const TOOLS = {
  SELECT: 'select',
  TEXT: 'text',
  WHITEOUT: 'whiteout',
  DRAW: 'draw',
  LINE: 'line',
  HIGHLIGHT: 'highlight',
  IMAGE: 'image',
  SIGN: 'sign',
  STAMP: 'stamp',
  NOTE: 'note',
  LINK: 'link',
};

export const DEFAULT_TEXT_PROPS = {
  fontSize: 14,
  fontFamily: 'Arial',
  color: '#000000',
  bold: false,
  italic: false,
};

export const FONT_OPTIONS = [
  'Arial',
  'Calibri',
  'Cambria',
  'Century Schoolbook',
  'Courier',
  'Courier New',
  'Georgia',
  'Helvetica',
  'Palatino Linotype',
  'Tahoma',
  'Times New Roman',
  'Times-Roman',
  'Trebuchet MS',
  'Verdana',
];

export function generateId() {
  return `id_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}
