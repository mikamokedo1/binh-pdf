import { generateId } from './constants';
import { PDFDocument, PDFName } from 'pdf-lib';

// ── Read bold/italic/fontFamily from embedded TrueType font binary ──
// OS/2 table: usWeightClass (≥600 = bold), fsSelection
// head table: macStyle (bit 0 = bold)
// name table: nameID 1 = font family, nameID 4 = full name

function parseFontBinary(data) {
  if (!data || data.length < 12) return null;

  try {
    const view = new DataView(data.buffer, data.byteOffset, data.byteLength);
    const numTables = view.getUint16(4);

    let os2Offset = -1;
    let headOffset = -1;
    let nameOffset = -1;
    let nameLength = 0;

    // Read table directory entries (each 16 bytes, starting at offset 12)
    for (let i = 0; i < numTables; i++) {
      const off = 12 + i * 16;
      if (off + 16 > data.length) break;

      const tag = String.fromCharCode(data[off], data[off + 1], data[off + 2], data[off + 3]);
      const tableOffset = view.getUint32(off + 8);
      const tableLength = view.getUint32(off + 12);

      if (tag === 'OS/2') os2Offset = tableOffset;
      else if (tag === 'head') headOffset = tableOffset;
      else if (tag === 'name') { nameOffset = tableOffset; nameLength = tableLength; }
    }

    let bold = false;
    let italic = false;
    let weightClass = 0;
    let fontFamily = '';

    // OS/2 table: usWeightClass at +4, fsSelection at +62
    if (os2Offset >= 0 && os2Offset + 6 <= data.length) {
      weightClass = view.getUint16(os2Offset + 4);
      if (weightClass >= 600) bold = true;

      if (os2Offset + 64 <= data.length) {
        const fsSelection = view.getUint16(os2Offset + 62);
        if (fsSelection & 0x0020) bold = true;   // bit 5 = BOLD
        if (fsSelection & 0x0001) italic = true;  // bit 0 = ITALIC
      }
    }

    // head table: macStyle at +44
    if (headOffset >= 0 && headOffset + 46 <= data.length) {
      const macStyle = view.getUint16(headOffset + 44);
      if (macStyle & 0x0001) bold = true;   // bit 0 = Bold
      if (macStyle & 0x0002) italic = true; // bit 1 = Italic
    }

    // name table: read font family (nameID 1) and full name (nameID 4)
    if (nameOffset >= 0 && nameOffset + 6 <= data.length) {
      const count = view.getUint16(nameOffset + 2);
      const stringOffset = nameOffset + view.getUint16(nameOffset + 4);

      for (let i = 0; i < count; i++) {
        const recOff = nameOffset + 6 + i * 12;
        if (recOff + 12 > data.length) break;

        const platformID = view.getUint16(recOff);
        const nameID = view.getUint16(recOff + 6);
        const length = view.getUint16(recOff + 8);
        const offset = view.getUint16(recOff + 10);

        // nameID 1 = Font Family, nameID 4 = Full Name
        if (nameID === 1 || (nameID === 4 && !fontFamily)) {
          const strStart = stringOffset + offset;
          if (strStart + length <= data.length) {
            let str;
            if (platformID === 3 || platformID === 0) {
              // Windows/Unicode: UTF-16BE
              const chars = [];
              for (let j = 0; j < length; j += 2) {
                chars.push(view.getUint16(strStart + j));
              }
              str = String.fromCharCode(...chars);
            } else {
              // Mac: single-byte
              const bytes = data.slice(strStart, strStart + length);
              str = new TextDecoder('ascii').decode(bytes);
            }
            if (str && str.trim()) {
              if (nameID === 1) fontFamily = str.trim();
              else if (!fontFamily) fontFamily = str.trim();
            }
          }
        }
      }
    }

    return { bold, italic, weightClass, fontFamily };
  } catch (e) {
    console.warn('[parseFontBinary] Error:', e);
    return null;
  }
}

// ── Decompress FlateDecode stream data ──

async function decompressFlate(data) {
  try {
    const ds = new DecompressionStream('deflate');
    const writer = ds.writable.getWriter();
    writer.write(data);
    writer.close();

    const chunks = [];
    const reader = ds.readable.getReader();
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      chunks.push(value);
    }

    const totalLen = chunks.reduce((s, c) => s + c.length, 0);
    const result = new Uint8Array(totalLen);
    let off = 0;
    for (const c of chunks) { result.set(c, off); off += c.length; }
    return result;
  } catch {
    return null;
  }
}

// ── Extract font bold/italic from PDF structure via pdf-lib ──

async function extractFontDescriptors(pdfBytes, pageIndex) {
  try {
    const pdfDoc = await PDFDocument.load(pdfBytes, { ignoreEncryption: true });
    const page = pdfDoc.getPage(pageIndex);
    const ctx = pdfDoc.context;

    const resolve = (obj) => {
      if (!obj) return null;
      if (typeof obj === 'object' && typeof obj.objectNumber === 'number') {
        return ctx.lookup(obj);
      }
      return obj;
    };

    const getNum = (dict, key) => {
      const val = resolve(dict?.get(PDFName.of(key)));
      if (!val) return 0;
      if (typeof val.asNumber === 'function') return val.asNumber();
      if (typeof val.numberValue === 'number') return val.numberValue;
      return 0;
    };

    const getStr = (dict, key) => {
      const val = resolve(dict?.get(PDFName.of(key)));
      if (!val) return '';
      let s = '';
      if (typeof val.decodeText === 'function') s = val.decodeText();
      else if (typeof val.asString === 'function') s = val.asString();
      else if (val.encodedName != null) s = String(val.encodedName);
      else s = String(val);
      // Strip leading "/" from PDF name values
      return s.replace(/^\//, '');
    };

    const resources = resolve(page.node.get(PDFName.of('Resources')));
    if (!resources) return {};

    const fonts = resolve(resources.get(PDFName.of('Font')));
    if (!fonts || typeof fonts.entries !== 'function') return {};

    const result = {};

    for (const [, value] of fonts.entries()) {
      try {
        const fontDict = resolve(value);
        if (!fontDict) continue;

        const baseFont = getStr(fontDict, 'BaseFont');

        // Find FontDescriptor — for Type0 CID fonts it's inside DescendantFonts
        let descriptor = null;
        const descendantFonts = resolve(fontDict.get(PDFName.of('DescendantFonts')));
        if (descendantFonts && typeof descendantFonts.get === 'function') {
          const firstDesc = resolve(descendantFonts.get(0));
          if (firstDesc) {
            descriptor = resolve(firstDesc.get(PDFName.of('FontDescriptor')));
          }
        }
        if (!descriptor) {
          descriptor = resolve(fontDict.get(PDFName.of('FontDescriptor')));
        }

        if (!descriptor || typeof descriptor.get !== 'function') continue;

        const flags = getNum(descriptor, 'Flags');
        const weight = getNum(descriptor, 'FontWeight');
        const fontName = getStr(descriptor, 'FontName');

        // PDF spec flag bits (1-indexed): bit 7 = Italic, bit 19 = ForceBold
        let isBold = (flags & (1 << 18)) !== 0 || weight >= 600
          || /bold|heavy|black/i.test(fontName) || /bold|heavy|black/i.test(baseFont);
        let isItalic = (flags & (1 << 6)) !== 0
          || /italic|oblique/i.test(fontName) || /italic|oblique/i.test(baseFont);

        // ── Read embedded font binary for OS/2 + head + name table data ──
        let weightClass = 0;
        let realFontFamily = '';
        const fontFile2 = resolve(descriptor.get(PDFName.of('FontFile2')));
        if (fontFile2 && fontFile2.contents) {
          let fontData = fontFile2.contents;

          // Decompress if FlateDecode
          const filter = fontFile2.dict?.get(PDFName.of('Filter'));
          if (filter && String(filter).includes('FlateDecode')) {
            fontData = await decompressFlate(fontData);
          }

          if (fontData) {
            const binary = parseFontBinary(fontData);
            if (binary) {
              if (binary.bold) isBold = true;
              if (binary.italic) isItalic = true;
              weightClass = binary.weightClass;
              if (binary.fontFamily) realFontFamily = binary.fontFamily;
            }
          }
        }

        const info = { bold: isBold, italic: isItalic, flags, weight, weightClass, fontName, fontFamily: realFontFamily };

        if (baseFont) result[baseFont] = info;
        if (fontName && fontName !== baseFont) result[fontName] = info;
      } catch (e) {
        console.warn('[FontDescriptor] Error reading font entry:', e);
      }
    }

    return result;
  } catch (e) {
    console.warn('[FontDescriptor] Error parsing PDF:', e);
    return {};
  }
}

/**
 * Extract text items from a PDF page and group them into
 * logical line segments for editing.
 *
 * @param {Object} page - PDF.js page proxy (after render started)
 * @param {Uint8Array} [pdfBytes] - raw PDF bytes for FontDescriptor reading
 * @param {number} [pageIndex] - 0-based page index
 * @returns {Promise<Array>} grouped text items with style info
 */
export async function extractTextItems(page, pdfBytes, pageIndex) {
  const baseViewport = page.getViewport({ scale: 1 });
  const textContent = await page.getTextContent();

  // Read font descriptors + embedded font binary data from PDF structure
  const fontDescriptors = pdfBytes != null && pageIndex != null
    ? await extractFontDescriptors(pdfBytes, pageIndex)
    : {};

  // Collect unique font names used on this page
  const fontNames = new Set();
  for (const item of textContent.items) {
    if (item.fontName) fontNames.add(item.fontName);
  }

  // Resolve font info from pdfjs commonObjs + cross-reference with PDF descriptors
  const fontInfoMap = {};
  await Promise.all(
    [...fontNames].map(
      (fn) =>
        new Promise((resolve) => {
          try {
            page.commonObjs.get(fn, (fontObj) => {
              if (fontObj && typeof fontObj === 'object') {
                const name = String(fontObj.name || '');

                // 1. Try pdfjs font object flags
                let bold = detectBold(fontObj, name, fn);
                let italic = detectItalic(fontObj, name, fn);

                // 2. Cross-reference with PDF FontDescriptor + font binary
                const desc = fontDescriptors[name]
                  || fontDescriptors[name.replace(/^[A-Z]{6}\+/, '')]
                  || null;
                if (desc) {
                  bold = bold || desc.bold;
                  italic = italic || desc.italic;
                }

                // Detect font family: descriptor binary > font name > fallback
                const detectedFamily = (desc?.fontFamily ? mapToStandardFont(desc.fontFamily) : null)
                  || mapToStandardFont(name);

                fontInfoMap[fn] = { bold, italic, name, detectedFamily };
              } else {
                fontInfoMap[fn] = { bold: isBoldFromName(fn), italic: isItalicFromName(fn), name: fn };
              }
              resolve();
            });
          } catch {
            fontInfoMap[fn] = { bold: isBoldFromName(fn), italic: isItalicFromName(fn), name: fn };
            resolve();
          }
        })
    )
  );

  const rawItems = textContent.items
    .filter((item) => item.str && item.str.trim().length > 0 && item.transform && item.width > 0)
    .map((item) => {
      const [a, b, c, d, tx, ty] = item.transform;
      const fontSize = Math.sqrt(c * c + d * d) || Math.abs(d) || 12;
      const [viewX, viewY] = baseViewport.convertToViewportPoint(tx, ty);
      const height = item.height || fontSize;

      // Use font ascent from styles to calculate correct top position.
      // PDF positions text by baseline; the top of the text is at
      // baseline - (fontSize * ascent), not baseline - fullHeight.
      const style = textContent.styles?.[item.fontName];
      const ascent = style?.ascent ?? 0.85;
      const y = viewY - fontSize * ascent;

      const fi = fontInfoMap[item.fontName];
      const bold = fi ? fi.bold : false;
      const italic = fi ? fi.italic : false;
      // Font family priority: font binary name > pdfjs style > heuristic > Arial
      const cssFontFamily = style?.fontFamily || '';
      const detectedFamily = fi?.detectedFamily
        || mapFromCssFamily(cssFontFamily)
        || 'Arial';

      return {
        str: item.str, x: viewX, y,
        width: item.width, height, fontSize,
        fontName: item.fontName, bold, italic, detectedFamily,
      };
    });

  return groupItems(rawItems);
}

// ── Font style detection (pdfjs font object) ───────────

function detectBold(fontObj, name, fontKey) {
  if (fontObj.bold) return true;
  if (isBoldFromName(name) || isBoldFromName(fontKey)) return true;
  if (fontObj.weight) {
    const w = String(fontObj.weight).toLowerCase();
    if (w === 'bold' || w === 'bolder') return true;
    if (Number(fontObj.weight) >= 600) return true;
  }
  if (fontObj.cssFontInfo?.fontWeight) {
    const cw = fontObj.cssFontInfo.fontWeight;
    if (Number(cw) >= 600 || String(cw).toLowerCase() === 'bold') return true;
  }
  return false;
}

function detectItalic(fontObj, name, fontKey) {
  if (fontObj.italic) return true;
  if (isItalicFromName(name) || isItalicFromName(fontKey)) return true;
  if (fontObj.cssFontInfo?.fontStyle && /italic|oblique/i.test(fontObj.cssFontInfo.fontStyle)) return true;
  return false;
}

function isBoldFromName(name) {
  if (!name) return false;
  return /bold|heavy|black/i.test(name);
}

function isItalicFromName(name) {
  if (!name) return false;
  return /italic|oblique/i.test(name);
}

// ── Font mapping ───────────────────────────────────────

// Map a real font name (from font binary or PDF) to a standard web font
function mapToStandardFont(name) {
  if (!name) return '';
  const n = name.toLowerCase();
  // Serif fonts
  if (/times|roman/i.test(n) && !/sans/i.test(n)) return 'Times New Roman';
  if (/georgia/i.test(n)) return 'Georgia';
  if (/palatino|book antiqua/i.test(n)) return 'Georgia';
  if (/garamond/i.test(n)) return 'Georgia';
  // Monospace fonts
  if (/courier|mono|consolas|menlo|lucida\s*console/i.test(n)) return 'Courier New';
  // Sans-serif fonts
  if (/arial/i.test(n)) return 'Arial';
  if (/helvetica/i.test(n)) return 'Helvetica';
  if (/verdana/i.test(n)) return 'Verdana';
  if (/tahoma/i.test(n)) return 'Arial';
  if (/calibri|segoe/i.test(n)) return 'Arial';
  if (/roboto|noto|open\s*sans|lato|inter/i.test(n)) return 'Arial';
  // CIDFont or generic names → empty (let caller decide fallback)
  if (/^cidfont/i.test(n)) return '';
  // Default: return the name itself if it looks like a real font name
  return name;
}

// Map CSS generic font family (from pdfjs textContent.styles) to web font
function mapFromCssFamily(cssFamily) {
  if (!cssFamily) return '';
  const f = cssFamily.toLowerCase().trim();
  if (f === 'serif') return 'Times New Roman';
  if (f === 'sans-serif') return 'Arial';
  if (f === 'monospace') return 'Courier New';
  if (f === 'cursive') return 'Georgia';
  if (f === 'fantasy') return 'Arial';
  return '';
}

// ── Grouping ───────────────────────────────────────────

function groupItems(items) {
  if (items.length === 0) return [];

  const sorted = [...items].sort((a, b) => {
    const yDiff = a.y - b.y;
    if (Math.abs(yDiff) < (a.height || 10) * 0.5) return a.x - b.x;
    return yDiff;
  });

  const groups = [];
  let currentGroup = [sorted[0]];

  for (let i = 1; i < sorted.length; i++) {
    const curr = sorted[i];
    const first = currentGroup[0];
    const last = currentGroup[currentGroup.length - 1];

    const sameBaseline = Math.abs(curr.y - first.y) < (first.height || 10) * 0.5;
    const gap = curr.x - (last.x + last.width);
    const closeEnough = gap < first.fontSize * 1.5;
    const sameStyle = curr.bold === first.bold && curr.italic === first.italic;

    if (sameBaseline && closeEnough && sameStyle) {
      currentGroup.push(curr);
    } else {
      groups.push(mergeGroup(currentGroup));
      currentGroup = [curr];
    }
  }
  groups.push(mergeGroup(currentGroup));

  return groups;
}

function mergeGroup(items) {
  let str = items[0].str;
  for (let i = 1; i < items.length; i++) {
    const gap = items[i].x - (items[i - 1].x + items[i - 1].width);
    if (gap > items[0].fontSize * 0.15) str += ' ';
    str += items[i].str;
  }

  const x = Math.min(...items.map((i) => i.x));
  const y = Math.min(...items.map((i) => i.y));
  const maxX = Math.max(...items.map((i) => i.x + i.width));
  const maxY = Math.max(...items.map((i) => i.y + i.height));

  return {
    id: generateId(),
    str, x, y,
    width: Math.max(maxX - x, 20),
    height: Math.max(maxY - y, items[0].fontSize || 14),
    fontSize: items[0].fontSize || 14,
    fontName: items[0].fontName,
    bold: items[0].bold || false,
    italic: items[0].italic || false,
    detectedFamily: items[0].detectedFamily || 'Arial',
  };
}
