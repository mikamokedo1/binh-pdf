import { generateId } from './constants';
import { PDFDocument, PDFName } from 'pdf-lib';
import {
  detectLegacyVietnameseEncoding,
  decodeLegacyVietnamese,
  mapLegacyFontToUnicodeFamily,
} from './vietnameseEncoding';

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

        const isSerif = (flags & 0x02) !== 0;       // bit 2 = Serif
        const isFixedPitch = (flags & 0x01) !== 0;  // bit 1 = FixedPitch

        const info = { bold: isBold, italic: isItalic, flags, weight, weightClass, fontName, fontFamily: realFontFamily, isSerif, isFixedPitch };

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
 * @param {HTMLCanvasElement} [canvas] - rendered canvas for color sampling
 * @param {number} [renderScale] - scale used for canvas rendering (default 1.5)
 * @returns {Promise<Array>} grouped text items with style info
 */

/**
 * Extract text colors from the PDF operator list.
 * Reads fill color operators (rg, g, k, sc, scn) from the page's content stream
 * and maps them to text show operators to determine each text item's color.
 * Returns an array of hex color strings, one per text item.
 */
async function extractTextColors(page) {
  const to255 = (v) => {
    const n = Number(v);
    if (isNaN(n)) return 0;
    return Math.max(0, Math.min(255, Math.round(n * 255)));
  };
  const toHex = (v) => v.toString(16).padStart(2, '0');

  try {
    const ops = await page.getOperatorList();
    const OPS = (await import('pdfjs-dist')).OPS;

    let currentColor = '#000000';
    const textColors = [];

    const parseRGB = (a) => {
      if (!a || a.length === 0) return null;
      if (typeof a[0] === 'string' && a[0].startsWith('#')) return a[0];
      if (typeof a[0] === 'number' && a.length >= 3) {
        const r = to255(a[0]), g = to255(a[1]), b = to255(a[2]);
        return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
      }
      if (typeof a[0] === 'number' && a.length >= 1) {
        const v = to255(a[0]);
        return `#${toHex(v)}${toHex(v)}${toHex(v)}`;
      }
      return null;
    };

    for (let i = 0; i < ops.fnArray.length; i++) {
      const fn = ops.fnArray[i];
      const args = ops.argsArray[i];

      if (fn === OPS.setFillRGBColor) {
        currentColor = parseRGB(args) || currentColor;
      } else if (fn === OPS.setFillGray) {
        if (typeof args[0] === 'string' && args[0].startsWith('#')) {
          currentColor = args[0];
        } else {
          const v = to255(args[0]);
          currentColor = `#${toHex(v)}${toHex(v)}${toHex(v)}`;
        }
      } else if (fn === OPS.setFillCMYKColor) {
        if (typeof args[0] === 'string' && args[0].startsWith('#')) {
          currentColor = args[0];
        } else {
          const c = Number(args[0]) || 0, m = Number(args[1]) || 0;
          const y = Number(args[2]) || 0, k = Number(args[3]) || 0;
          const r = Math.max(0, Math.min(255, Math.round(255 * (1 - c) * (1 - k))));
          const g = Math.max(0, Math.min(255, Math.round(255 * (1 - m) * (1 - k))));
          const b = Math.max(0, Math.min(255, Math.round(255 * (1 - y) * (1 - k))));
          currentColor = `#${toHex(r)}${toHex(g)}${toHex(b)}`;
        }
      } else if ((fn === OPS.setFillColor || fn === OPS.setFillColorN) && args) {
        currentColor = parseRGB(args) || currentColor;
      } else if (fn === OPS.showText || fn === OPS.showSpacedText) {
        textColors.push(currentColor);
      }
    }

    return textColors;
  } catch (e) {
    console.warn('Failed to extract text colors from operator list:', e);
    return [];
  }
}

export async function extractTextItems(page, pdfBytes, pageIndex, canvas, renderScale) {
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

                // Detect legacy Vietnamese encodings (VNI-Windows, TCVN3/ABC)
                const legacyEncoding = detectLegacyVietnameseEncoding(name, desc?.fontFamily);

                // Detect font family: legacy Unicode map > descriptor binary > font name > flags-based fallback
                const detectedFamily = legacyEncoding
                  ? mapLegacyFontToUnicodeFamily(desc?.fontFamily || name, desc)
                  : (desc?.fontFamily ? mapToStandardFontWithFlags(desc.fontFamily, desc) : null)
                    || mapToStandardFontWithFlags(name, desc);

                fontInfoMap[fn] = { bold, italic, name, detectedFamily, legacyEncoding };
              } else {
                // fontObj is not available — try to detect family from the font key name
                const legacyEncoding = detectLegacyVietnameseEncoding(fn);
                fontInfoMap[fn] = {
                  bold: isBoldFromName(fn),
                  italic: isItalicFromName(fn),
                  name: fn,
                  detectedFamily: legacyEncoding
                    ? mapLegacyFontToUnicodeFamily(fn, null)
                    : mapToStandardFontWithFlags(fn, null),
                  legacyEncoding,
                };
              }
              resolve();
            });
          } catch {
            const legacyEncoding = detectLegacyVietnameseEncoding(fn);
            fontInfoMap[fn] = {
              bold: isBoldFromName(fn),
              italic: isItalicFromName(fn),
              name: fn,
              detectedFamily: legacyEncoding
                ? mapLegacyFontToUnicodeFamily(fn, null)
                : mapToStandardFontWithFlags(fn, null),
              legacyEncoding,
            };
            resolve();
          }
        })
    )
  );

  // Extract text colors from PDF operator list (reads directly from PDF stream)
  const textColors = await extractTextColors(page);

  // Build color runs from operator list: consecutive ops with the same color
  // are grouped into runs. Then items are proportionally mapped to these runs.
  const colorRuns = [];
  if (textColors.length > 0) {
    let runColor = textColors[0];
    let runCount = 1;
    for (let i = 1; i < textColors.length; i++) {
      if (textColors[i] === runColor) {
        runCount++;
      } else {
        colorRuns.push({ color: runColor, count: runCount });
        runColor = textColors[i];
        runCount = 1;
      }
    }
    colorRuns.push({ color: runColor, count: runCount });
  }

  // Build a function to get color for a text item based on proportional position
  const totalOps = textColors.length;
  const visibleItems = textContent.items.filter(
    (item) => item.str && item.str.trim() && item.transform && item.width && item.width > 0
  );
  const totalVisible = visibleItems.length;

  const getColorForItem = (itemIndex) => {
    if (totalOps === 0 || colorRuns.length === 0) return '#000000';
    // Map item index proportionally to operator index
    const opIndex = Math.round((itemIndex / Math.max(totalVisible - 1, 1)) * (totalOps - 1));
    // Find which color run this op falls into
    let cumulative = 0;
    for (const run of colorRuns) {
      cumulative += run.count;
      if (opIndex < cumulative) return run.color;
    }
    return colorRuns[colorRuns.length - 1].color;
  };

  // Process text items
  const rawItems = [];
  let visibleIndex = 0;

  for (const item of textContent.items) {
    if (!item.str || !item.str.trim() || !item.transform || !item.width || item.width <= 0) continue;

    const [a, b, c, d, tx, ty] = item.transform;
    let fontSize = Math.sqrt(c * c + d * d) || Math.abs(d) || 12;
    fontSize = Math.round(fontSize); // Làm tròn kích thước font để loại bỏ số thập phân (ví dụ 11.2 -> 11)
    const [viewX, viewY] = baseViewport.convertToViewportPoint(tx, ty);

    const style = textContent.styles?.[item.fontName];
    const ascent = style?.ascent ?? 0.85;
    const descent = style?.descent ?? -0.15;

    // Use a fixed visual ascent of 0.85 to perfectly round-trip with pdfExport.js
    // and to match HTML textarea rendering.
    const visualAscent = 0.85;
    const y = viewY - fontSize * visualAscent;
    const height = fontSize; // standard 1.0em height

    const fi = fontInfoMap[item.fontName];
    const bold = fi ? fi.bold : false;
    const italic = fi ? fi.italic : false;
    const legacyEncoding = fi?.legacyEncoding || null;
    // Clear embedded pdfjs font family when decoded from legacy VNI/TCVN3 so textarea renders with a Unicode font
    const cssFontFamily = legacyEncoding ? '' : (style?.fontFamily || '');
    const detectedFamily = fi?.detectedFamily
      || mapToStandardFontWithFlags(fi?.name || item.fontName, null)
      || mapFromCssFamily(cssFontFamily)
      || 'Arial';

    const color = getColorForItem(visibleIndex);
    visibleIndex++;

    rawItems.push({
      str: item.str, x: viewX, y,
      width: item.width, height, fontSize,
      fontName: item.fontName, bold, italic, detectedFamily,
      cssFontFamily, legacyEncoding,
      color, ascent, visualAscent,
    });
  }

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

/**
 * Normalize a PDF font name into a CSS-friendly font family name.
 * - Strips subset prefix: "ABCDEF+CenturySchoolbook" → "CenturySchoolbook"
 * - Removes style suffixes: "CenturySchoolbook-Bold" → "CenturySchoolbook"
 * - Inserts spaces in CamelCase: "CenturySchoolbook" → "Century Schoolbook"
 */
function normalizeFontName(name) {
  if (!name) return '';
  // 1. Strip PDF subset prefix (e.g. "ABCDEF+")
  let cleaned = name.replace(/^[A-Z]{6}\+/, '');
  // 2. Remove style suffixes (-Bold, -Italic, -BoldItalic, -Regular, -Light, -Medium, etc.)
  cleaned = cleaned.replace(/-(Bold|Italic|BoldItalic|Regular|Light|Medium|SemiBold|ExtraBold|Black|Thin|Heavy|Condensed|Narrow|Book|Roman|Oblique|Demi)(Italic|MT)?$/i, '');
  // 3. Insert spaces between CamelCase boundaries (e.g. CenturySchoolbook → Century Schoolbook)
  //    But don't split well-known names like "DejaVu" or single-word names
  cleaned = cleaned.replace(/([a-z])([A-Z])/g, '$1 $2');
  // Also handle sequences like "ITC" or "PT" followed by lowercase
  cleaned = cleaned.replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2');
  return cleaned.trim();
}

// Map a real font name (from font binary or PDF) to a clean font family name.
// Returns just the primary font name, not a CSS font stack.
function mapToStandardFont(name) {
  if (!name) return '';

  const cleaned = normalizeFontName(name);
  if (!cleaned) return '';

  // If the cleaned name IS already a web-safe font, just return it
  if (isWebSafeFont(cleaned)) return cleaned;

  // Classify the font to determine a web-safe equivalent
  const category = classifyFont(cleaned);

  // Return the cleaned original name — it may be installed on the system
  // The category helps TextBlock add proper CSS fallback later
  return cleaned;
}

/**
 * Classify a font name into serif, sans-serif, or monospace based on name patterns.
 * Returns 'serif', 'sans-serif', or 'monospace'.
 */
function classifyFont(name) {
  const n = name.toLowerCase();

  // ── Monospace ──
  if (/courier|mono|consolas|menlo|lucida\s*console|source\s*code|fira\s*code|jetbrains|inconsolata|monaco|andale/i.test(n)) {
    return 'monospace';
  }

  // ── Serif ──
  if (/times|roman/i.test(n) && !/sans/i.test(n)) return 'serif';
  if (/georgia|palatino|book\s*antiqua|garamond/i.test(n)) return 'serif';
  if (/century\s*schoolbook|schoolbook|bookman|itc\s*bookman/i.test(n)) return 'serif';
  if (/cambria|constantia|baskerville|minion|caslon/i.test(n)) return 'serif';
  if (/bodoni|didot|sabon|utopia|charter|cochin/i.test(n)) return 'serif';
  if (/sitka|perpetua|rockwell|clarendon/i.test(n)) return 'serif';
  if (/new\s*century|lucida\s*bright/i.test(n)) return 'serif';
  if (/dejavu\s*serif|liberation\s*serif|noto\s*serif/i.test(n)) return 'serif';
  if (/source\s*serif|pt\s*serif|merriweather|lora/i.test(n)) return 'serif';
  if (/playfair|crimson/i.test(n)) return 'serif';

  // ── Sans-serif ──
  if (/arial|helvetica|verdana|tahoma|calibri|segoe/i.test(n)) return 'sans-serif';
  if (/roboto|noto\s*sans|open\s*sans|lato|inter/i.test(n)) return 'sans-serif';
  if (/trebuchet|century\s*gothic|franklin\s*gothic|futura/i.test(n)) return 'sans-serif';
  if (/gill\s*sans|optima|candara|corbel|myriad/i.test(n)) return 'sans-serif';
  if (/dejavu\s*sans|liberation\s*sans|frutiger|univers|avenir/i.test(n)) return 'sans-serif';
  if (/proxima\s*nova|montserrat|raleway|poppins|nunito/i.test(n)) return 'sans-serif';
  if (/source\s*sans|pt\s*sans|ubuntu|barlow|mulish|manrope|work\s*sans/i.test(n)) return 'sans-serif';

  // Unknown — return null (let caller use flags or default)
  return null;
}

/**
 * Enhanced font mapping that uses PDF FontDescriptor flags as fallback
 * when the font category can't be determined from the name alone.
 */
function mapToStandardFontWithFlags(name, desc) {
  if (!name) return '';

  const cleaned = normalizeFontName(name);
  if (!cleaned) return '';

  // If it's already a web-safe font, return as-is
  if (isWebSafeFont(cleaned)) return cleaned;

  // Try to classify by name first
  let category = classifyFont(cleaned);

  // If name-based classification failed, use PDF FontDescriptor flags
  if (!category && desc) {
    if (desc.isFixedPitch) category = 'monospace';
    else if (desc.isSerif) category = 'serif';
    else category = 'sans-serif';
  }

  // Return the cleaned original name — TextBlock will add CSS fallback
  return cleaned;
}

// Check if a font name is a web-safe font that browsers can render
// Normalizes by removing spaces so 'CenturySchoolbook' matches 'Century Schoolbook'
function isWebSafeFont(name) {
  const webSafe = new Set([
    'arial', 'helvetica', 'verdana', 'tahoma', 'trebuchetms',
    'timesnewroman', 'georgia', 'palatinolinotype', 'garamond',
    'couriernew', 'lucidaconsole', 'centuryschoolbook',
  ]);
  return webSafe.has(name.toLowerCase().replace(/\s+/g, ''));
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
    const sameEncoding =
      (curr.legacyEncoding?.encoding || '') === (first.legacyEncoding?.encoding || '') &&
      Boolean(curr.legacyEncoding?.uppercaseOnly) === Boolean(first.legacyEncoding?.uppercaseOnly);

    if (sameBaseline && closeEnough && sameStyle && sameEncoding) {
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
  let totalGap = 0;
  let gapCount = 0;

  for (let i = 1; i < items.length; i++) {
    const gap = items[i].x - (items[i - 1].x + items[i - 1].width);
    if (gap > items[0].fontSize * 0.15) {
      str += ' ';
    } else {
      totalGap += gap;
      gapCount++;
    }
    str += items[i].str;
  }

  // Convert legacy Vietnamese encodings (VNI-Windows / TCVN3) to Unicode AFTER merging
  // so kerning-split character sequences (e.g. "Co" + "âng") decode cleanly.
  if (items[0].legacyEncoding) {
    str = decodeLegacyVietnamese(str, items[0].legacyEncoding);
  }

  let letterSpacing = 0;
  if (gapCount > 0) {
    // Làm tròn 1 chữ số thập phân, bỏ qua sai số quá nhỏ
    letterSpacing = Math.round((totalGap / gapCount) * 10) / 10;
    // Do not allow negative letter-spacing because browser fonts already have their own kerning.
    // Applying PDF kerning as negative letter-spacing squishes the text too much.
    if (letterSpacing < 0.2) letterSpacing = 0;
  }

  const x = Math.min(...items.map((i) => i.x));
  const y = Math.min(...items.map((i) => i.y));
  const maxX = Math.max(...items.map((i) => i.x + i.width));
  const maxY = Math.max(...items.map((i) => i.y + i.height));

  return {
    id: generateId(),
    str, x, y,
    width: Math.max(maxX - x, 4),
    height: items[0].fontSize || 14,
    fontSize: items[0].fontSize || 14,
    fontName: items[0].fontName,
    bold: items[0].bold || false,
    italic: items[0].italic || false,
    detectedFamily: items[0].detectedFamily || 'Arial',
    cssFontFamily: items[0].cssFontFamily || '',
    color: items[0].color || '#000000',
    letterSpacing: letterSpacing || 0,
  };
}
