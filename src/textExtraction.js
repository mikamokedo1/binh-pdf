import { generateId } from './constants';

/**
 * Extract text items from a PDF page and group them into
 * logical line segments for editing.
 *
 * Call this AFTER the page has been rendered so that font objects
 * have begun loading in page.commonObjs.
 *
 * @param {Object} page - PDF.js page proxy (after render started)
 * @returns {Promise<Array>} grouped text items with style info
 */
export async function extractTextItems(page) {
  const baseViewport = page.getViewport({ scale: 1 });
  const textContent = await page.getTextContent();

  // Collect unique font names used on this page
  const fontNames = new Set();
  for (const item of textContent.items) {
    if (item.fontName) fontNames.add(item.fontName);
  }

  // Wait for each font object to resolve via the callback-based API.
  // commonObjs.get(id, callback) invokes callback once the object is ready.
  const fontInfoMap = {};
  await Promise.all(
    [...fontNames].map(
      (fn) =>
        new Promise((resolve) => {
          try {
            page.commonObjs.get(fn, (fontObj) => {
              if (fontObj && typeof fontObj === 'object') {
                fontInfoMap[fn] = {
                  bold: !!fontObj.bold,
                  italic: !!fontObj.italic,
                  name: String(fontObj.name || ''),
                };
              }
              resolve();
            });
          } catch {
            resolve(); // font not available, skip
          }
        })
    )
  );

  const rawItems = textContent.items
    .filter(
      (item) =>
        item.str &&
        item.str.trim().length > 0 &&
        item.transform &&
        item.width > 0
    )
    .map((item) => {
      const [a, b, c, d, tx, ty] = item.transform;
      const fontSize = Math.sqrt(c * c + d * d) || Math.abs(d) || 12;
      const [viewX, viewY] = baseViewport.convertToViewportPoint(tx, ty);
      const height = item.height || fontSize;

      // Resolve style from font object data
      const fi = fontInfoMap[item.fontName];
      const bold = fi ? fi.bold : false;
      const italic = fi ? fi.italic : false;
      const detectedFamily = fi?.name
        ? mapToStandardFont(fi.name)
        : 'Arial';

      return {
        str: item.str,
        x: viewX,
        y: viewY - height,
        width: item.width,
        height,
        fontSize,
        fontName: item.fontName,
        bold,
        italic,
        detectedFamily,
      };
    });

  return groupItems(rawItems);
}

// ── Font mapping ───────────────────────────────────────

function mapToStandardFont(name) {
  const n = name.toLowerCase();
  if (/times|roman/i.test(n) && !/sans/i.test(n)) return 'Times-Roman';
  if (/courier|mono|consolas|menlo/i.test(n)) return 'Courier';
  // Everything else maps to Arial (user's preferred default)
  return 'Arial';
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

    const sameBaseline =
      Math.abs(curr.y - first.y) < (first.height || 10) * 0.5;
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
    str,
    x,
    y,
    width: Math.max(maxX - x, 20),
    height: Math.max(maxY - y, items[0].fontSize || 14),
    fontSize: items[0].fontSize || 14,
    fontName: items[0].fontName,
    bold: items[0].bold || false,
    italic: items[0].italic || false,
    detectedFamily: items[0].detectedFamily || 'Arial',
  };
}
