import { PDFDocument, rgb, StandardFonts, PDFString, PDFName, setCharacterSpacing } from 'pdf-lib';
import fontkit from '@pdf-lib/fontkit';

// ── Custom font paths (served from /public) ────────────
const FONT_PATHS = {
  regular: '/fonts/Arimo-Regular.ttf',
  bold: '/fonts/Arimo-Bold.ttf',
  italic: '/fonts/Arimo-Italic.ttf',
  boldItalic: '/fonts/Arimo-BoldItalic.ttf',
};

// Module-level cache so font bytes are fetched only once per session
const fontBytesCache = {};

async function loadFontBytes(url) {
  if (fontBytesCache[url]) return fontBytesCache[url];
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Failed to load font: ${url}`);
  const bytes = await res.arrayBuffer();
  fontBytesCache[url] = bytes;
  return bytes;
}

/**
 * Standard font map (for ASCII-only text — smaller file, guaranteed to work)
 */
const STANDARD_FONT_MAP = {
  'false-false': StandardFonts.Helvetica,
  'true-false': StandardFonts.HelveticaBold,
  'false-true': StandardFonts.HelveticaOblique,
  'true-true': StandardFonts.HelveticaBoldOblique,
};

/**
 * Check if text can be safely encoded with WinAnsi (standard fonts).
 * Returns false if text contains characters outside the WinAnsi range.
 */
function canUseStandardFont(text) {
  for (let i = 0; i < text.length; i++) {
    const code = text.charCodeAt(i);
    // WinAnsi covers basic latin + extended latin up to U+00FF
    // but excludes some control characters and has gaps.
    // Characters above U+00FF definitely need custom fonts.
    if (code > 0x00ff) return false;
  }
  return true;
}

function getCustomFontPath(bold, italic) {
  if (bold && italic) return FONT_PATHS.boldItalic;
  if (bold) return FONT_PATHS.bold;
  if (italic) return FONT_PATHS.italic;
  return FONT_PATHS.regular;
}

function hexToRgb(hex) {
  const r = parseInt(hex.slice(1, 3), 16) / 255;
  const g = parseInt(hex.slice(3, 5), 16) / 255;
  const b = parseInt(hex.slice(5, 7), 16) / 255;
  return rgb(r, g, b);
}

/**
 * Apply edits to the original PDF and return the modified PDF bytes.
 *
 * Strategy:
 * - ASCII text → standard PDF fonts (Helvetica, small & reliable)
 * - Non-ASCII text (Vietnamese, etc.) → embedded Noto Sans TTF via fontkit
 */
export async function exportPdf(originalBytes, pageEdits, pageDimensions) {
  const pdfDoc = await PDFDocument.load(originalBytes, { ignoreEncryption: true });
  pdfDoc.registerFontkit(fontkit);

  const pages = pdfDoc.getPages();

  // Font caches (per-document)
  const standardFontCache = {};
  const customFontCache = {};

  async function getStandardFont(bold, italic) {
    const key = `${!!bold}-${!!italic}`;
    if (standardFontCache[key]) return standardFontCache[key];
    const fontEnum = STANDARD_FONT_MAP[key];
    const font = await pdfDoc.embedFont(fontEnum);
    standardFontCache[key] = font;
    return font;
  }

  async function getCustomFont(bold, italic) {
    const key = `${!!bold}-${!!italic}`;
    if (customFontCache[key]) return customFontCache[key];
    const path = getCustomFontPath(bold, italic);
    const bytes = await loadFontBytes(path);
    // Setting subset: false because subsetting Noto Sans TTF via fontkit
    // might drop Vietnamese glyphs unexpectedly, causing invisible text.
    const font = await pdfDoc.embedFont(bytes, { subset: false });
    customFontCache[key] = font;
    return font;
  }

  for (const [pageNumStr, edits] of Object.entries(pageEdits)) {
    const pageNum = parseInt(pageNumStr);
    const page = pages[pageNum - 1];
    if (!page) continue;

    const { width: pdfWidth, height: pdfHeight } = page.getSize();
    const dim = pageDimensions[pageNum] || { width: pdfWidth, height: pdfHeight };

    const scaleX = pdfWidth / dim.width;
    const scaleY = pdfHeight / dim.height;

    // Draw whiteout blocks first (white rectangles) — only confirmed ones
    if (edits.whiteoutBlocks) {
      for (const wb of edits.whiteoutBlocks.filter(b => b.confirmed !== false)) {
        page.drawRectangle({
          x: wb.x * scaleX,
          y: pdfHeight - (wb.y * scaleY) - (wb.height * scaleY),
          width: wb.width * scaleX,
          height: wb.height * scaleY,
          color: rgb(1, 1, 1),
        });
      }
    }

    // Draw text blocks
    if (edits.textBlocks) {
      for (const tb of edits.textBlocks) {
        if (!tb.text.trim()) continue;

        const fontSize = tb.fontSize * scaleY;
        const x = tb.x * scaleX;
        // Textarea visually places the first line's baseline around 0.85em from the top 
        const baseY = pdfHeight - (tb.y * scaleY) - (fontSize * 0.85);
        const color = hexToRgb(tb.color);

        const lines = tb.text.split('\n');
        for (let i = 0; i < lines.length; i++) {
          const line = lines[i];
          if (!line) continue;

          // line spacing is 1.0
          const y = baseY - (i * fontSize * 1.0);

          // Pick font: standard for ASCII, custom for Unicode
          let font;
          if (canUseStandardFont(line)) {
            font = await getStandardFont(tb.bold, tb.italic);
          } else {
            font = await getCustomFont(tb.bold, tb.italic);
          }

          if (tb.letterSpacing) {
            page.pushOperators(setCharacterSpacing(tb.letterSpacing * scaleX));
          }
          page.drawText(line, { x, y, size: fontSize, font, color, opacity: tb.opacity !== undefined ? tb.opacity : 1 });
          if (tb.letterSpacing) {
            page.pushOperators(setCharacterSpacing(0));
          }
        }
      }
    }

    // Draw freehand paths as connected line segments
    if (edits.drawPaths) {
      for (const path of edits.drawPaths) {
        if (!path.points || path.points.length < 2) continue;
        const color = hexToRgb(path.color || '#000000');
        const thickness = (path.strokeWidth || 2) * scaleX;
        for (let i = 0; i < path.points.length - 1; i++) {
          const p1 = path.points[i];
          const p2 = path.points[i + 1];
          page.drawLine({
            start: { x: p1.x * scaleX, y: pdfHeight - (p1.y * scaleY) },
            end: { x: p2.x * scaleX, y: pdfHeight - (p2.y * scaleY) },
            thickness,
            color,
            opacity: path.opacity !== undefined ? path.opacity : 1,
          });
        }
      }
    }

    // Draw highlight blocks (semi-transparent yellow rectangles)
    if (edits.highlightBlocks) {
      for (const hb of edits.highlightBlocks) {
        let rectColor = rgb(1, 1, 0); // fallback yellow
        if (hb.color && hb.color.startsWith('#')) {
          rectColor = hexToRgb(hb.color);
        }
        page.drawRectangle({
          x: hb.x * scaleX,
          y: pdfHeight - (hb.y * scaleY) - (hb.height * scaleY),
          width: hb.width * scaleX,
          height: hb.height * scaleY,
          color: rectColor,
          opacity: hb.opacity !== undefined ? hb.opacity : 0.35,
        });
      }
    }

    // Draw image blocks (signatures, images, stamps)
    if (edits.imageBlocks) {
      for (const ib of edits.imageBlocks) {
        try {
          const imgDataUrl = ib.dataUrl;
          let embeddedImage;
          if (imgDataUrl.includes('image/png')) {
            const imgBytes = Uint8Array.from(atob(imgDataUrl.split(',')[1]), c => c.charCodeAt(0));
            embeddedImage = await pdfDoc.embedPng(imgBytes);
          } else {
            const imgBytes = Uint8Array.from(atob(imgDataUrl.split(',')[1]), c => c.charCodeAt(0));
            embeddedImage = await pdfDoc.embedJpg(imgBytes);
          }
          page.drawImage(embeddedImage, {
            x: ib.x * scaleX,
            y: pdfHeight - (ib.y * scaleY) - (ib.height * scaleY),
            width: ib.width * scaleX,
            height: ib.height * scaleY,
            opacity: ib.opacity !== undefined ? ib.opacity : 1,
          });
        } catch (err) {
          console.error('Failed to embed image:', err);
        }
      }
    }

    // Draw link blocks (URL / Page jump)
    if (edits.linkBlocks) {
      for (const lb of edits.linkBlocks) {
        if (lb.linkType === 'url' && !lb.url) continue;
        
        const pdfY = pdfHeight - (lb.y * scaleY) - (lb.height * scaleY);
        
        const actionDict = lb.linkType === 'page' 
          ? pdfDoc.context.obj({
              Type: 'Action',
              S: 'GoTo',
              D: [ pdfDoc.getPages()[(lb.page || 1) - 1]?.ref || pdfDoc.getPages()[0]?.ref, PDFName.of('Fit') ]
            })
          : pdfDoc.context.obj({
              Type: 'Action',
              S: 'URI',
              URI: PDFString.of(lb.url || '')
            });
            
        const linkAnnotation = pdfDoc.context.obj({
          Type: 'Annot',
          Subtype: 'Link',
          Rect: [lb.x * scaleX, pdfY, (lb.x + lb.width) * scaleX, pdfY + lb.height * scaleY],
          Border: [0, 0, 0],
          C: [0, 0, 1],
          A: actionDict,
        });
        
        const annots = page.node.Annots();
        if (annots) {
          annots.push(linkAnnotation);
        } else {
          page.node.set(PDFName.of('Annots'), pdfDoc.context.obj([linkAnnotation]));
        }
      }
    }
  }

  return await pdfDoc.save({ useObjectStreams: false });
}

/**
 * Download a Uint8Array as a file
 */
export function downloadBlob(bytes, filename) {
  const blob = new Blob([bytes], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
