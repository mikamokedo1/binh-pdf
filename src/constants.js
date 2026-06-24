export const TOOLS = {
  SELECT: 'select',
  TEXT: 'text',
  WHITEOUT: 'whiteout',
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
  'Helvetica',
  'Times New Roman',
  'Times-Roman',
  'Courier New',
  'Courier',
  'Georgia',
  'Verdana',
];

export function generateId() {
  return `id_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}
