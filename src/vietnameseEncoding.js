/**
 * Legacy Vietnamese encoding detection and conversion (VNI-Windows & TCVN3/ABC → Unicode NFC).
 *
 * Older Vietnamese PDFs (especially construction reports, CAD exports, and government forms)
 * embed 8-bit legacy fonts such as VNI-Helve-Condense, VNI-Times, .VnTime, and .VnArial.
 * PDF.js extracts their raw WinAnsi characters (e.g. "Coâng ty Coå phaàn") instead of Unicode.
 * Converting those strings at extraction time allows editing and exporting clean Unicode text.
 */

// ── VNI-Windows 2-character sequences (base vowel + combining mark) ──
// Order matters: 2-char sequences MUST be converted before 1-char fallbacks (ô→ơ, ö→ư).
// Each base vowel handles both matching-case and mixed-case combining marks (e.g. AÙ and Aù).
const VNI_PAIRS = [
  // Lowercase a
  ['aù', 'á'], ['aø', 'à'], ['aû', 'ả'], ['aõ', 'ã'], ['aï', 'ạ'],
  ['aê', 'ă'], ['aé', 'ắ'], ['aè', 'ằ'], ['aú', 'ẳ'], ['aü', 'ẵ'], ['aë', 'ặ'],
  ['aâ', 'â'], ['aá', 'ấ'], ['aà', 'ầ'], ['aå', 'ẩ'], ['aã', 'ẫ'], ['aä', 'ậ'],
  // Uppercase A (with uppercase or lowercase VNI mark)
  ['AÙ', 'Á'], ['AØ', 'À'], ['AÛ', 'Ả'], ['AÕ', 'Ã'], ['AÏ', 'Ạ'],
  ['Aù', 'Á'], ['Aø', 'À'], ['Aû', 'Ả'], ['Aõ', 'Ã'], ['Aï', 'Ạ'],
  ['AÊ', 'Ă'], ['AÉ', 'Ắ'], ['AÈ', 'Ằ'], ['AÚ', 'Ẳ'], ['AÜ', 'Ẵ'], ['AË', 'Ặ'],
  ['Aê', 'Ă'], ['Aé', 'Ắ'], ['Aè', 'Ằ'], ['Aú', 'Ẳ'], ['Aü', 'Ẵ'], ['Aë', 'Ặ'],
  ['AÂ', 'Â'], ['AÁ', 'Ấ'], ['AÀ', 'Ầ'], ['AÅ', 'Ẩ'], ['AÃ', 'Ẫ'], ['AÄ', 'Ậ'],
  ['Aâ', 'Â'], ['Aá', 'Ấ'], ['Aà', 'Ầ'], ['Aå', 'Ẩ'], ['Aã', 'Ẫ'], ['Aä', 'Ậ'],

  // Lowercase e
  ['eù', 'é'], ['eø', 'è'], ['eû', 'ẻ'], ['eõ', 'ẽ'], ['eï', 'ẹ'],
  ['eâ', 'ê'], ['eá', 'ế'], ['eà', 'ề'], ['eå', 'ể'], ['eã', 'ễ'], ['eä', 'ệ'],
  // Uppercase E
  ['EÙ', 'É'], ['EØ', 'È'], ['EÛ', 'Ẻ'], ['EÕ', 'Ẽ'], ['EÏ', 'Ẹ'],
  ['Eù', 'É'], ['Eø', 'È'], ['Eû', 'Ẻ'], ['Eõ', 'Ẽ'], ['Eï', 'Ẹ'],
  ['EÂ', 'Ê'], ['EÁ', 'Ế'], ['EÀ', 'Ề'], ['EÅ', 'Ể'], ['EÃ', 'Ễ'], ['EÄ', 'Ệ'],
  ['Eâ', 'Ê'], ['Eá', 'Ế'], ['Eà', 'Ề'], ['Eå', 'Ể'], ['Eã', 'Ễ'], ['Eä', 'Ệ'],

  // Lowercase o
  ['où', 'ó'], ['oø', 'ò'], ['oû', 'ỏ'], ['oõ', 'õ'], ['oï', 'ọ'],
  ['oâ', 'ô'], ['oá', 'ố'], ['oà', 'ồ'], ['oå', 'ổ'], ['oã', 'ỗ'], ['oä', 'ộ'],
  // Uppercase O
  ['OÙ', 'Ó'], ['OØ', 'Ò'], ['OÛ', 'Ỏ'], ['OÕ', 'Õ'], ['OÏ', 'Ọ'],
  ['Où', 'Ó'], ['Oø', 'Ò'], ['Oû', 'Ỏ'], ['Oõ', 'Õ'], ['Oï', 'Ọ'],
  ['OÂ', 'Ô'], ['OÁ', 'Ố'], ['OÀ', 'Ồ'], ['OÅ', 'Ổ'], ['OÃ', 'Ỗ'], ['OÄ', 'Ộ'],
  ['Oâ', 'Ô'], ['Oá', 'Ố'], ['Oà', 'Ồ'], ['Oå', 'Ổ'], ['Oã', 'Ỗ'], ['Oä', 'Ộ'],

  // Horn ơ (encoded as ô = \u00F4 / Ô = \u00D4 + tone)
  ['ôù', 'ớ'], ['ôø', 'ờ'], ['ôû', 'ở'], ['ôõ', 'ỡ'], ['ôï', 'ợ'],
  ['ÔÙ', 'Ớ'], ['ÔØ', 'Ờ'], ['ÔÛ', 'Ở'], ['ÔÕ', 'Ỡ'], ['ÔÏ', 'Ợ'],
  ['Ôù', 'Ớ'], ['Ôø', 'Ờ'], ['Ôû', 'Ở'], ['Ôõ', 'Ỡ'], ['Ôï', 'Ợ'],

  // Lowercase u
  ['uù', 'ú'], ['uø', 'ù'], ['uû', 'ủ'], ['uõ', 'ũ'], ['uï', 'ụ'],
  // Uppercase U
  ['UÙ', 'Ú'], ['UØ', 'Ù'], ['UÛ', 'Ủ'], ['UÕ', 'Ũ'], ['UÏ', 'Ụ'],
  ['Uù', 'Ú'], ['Uø', 'Ù'], ['Uû', 'Ủ'], ['Uõ', 'Ũ'], ['Uï', 'Ụ'],

  // Horn ư (encoded as ö = \u00F6 / Ö = \u00D6 + tone)
  ['öù', 'ứ'], ['öø', 'ừ'], ['öû', 'ử'], ['öõ', 'ữ'], ['öï', 'ự'],
  ['ÖÙ', 'Ứ'], ['ÖØ', 'Ừ'], ['ÖÛ', 'Ử'], ['ÖÕ', 'Ữ'], ['ÖÏ', 'Ự'],
  ['Öù', 'Ứ'], ['Öø', 'Ừ'], ['Öû', 'Ử'], ['Öõ', 'Ữ'], ['Öï', 'Ự'],

  // Lowercase y & Uppercase Y
  ['yù', 'ý'], ['yø', 'ỳ'], ['yû', 'ỷ'], ['yõ', 'ỹ'], ['yï', 'ỵ'],
  ['YÙ', 'Ý'], ['YØ', 'Ỳ'], ['YÛ', 'Ỷ'], ['YÕ', 'Ỹ'], ['YÏ', 'Ỵ'],
  ['Yù', 'Ý'], ['Yø', 'Ỳ'], ['Yû', 'Ỷ'], ['Yõ', 'Ỹ'], ['Yï', 'Ỵ'],

  // Rare 2-char i fallback (standard VNI uses 1-char codes below)
  ['iù', 'í'], ['iø', 'ì'], ['iû', 'ỉ'], ['iõ', 'ĩ'], ['iï', 'ị'],
  ['IÙ', 'Í'], ['IØ', 'Ì'], ['IÛ', 'Ỉ'], ['IÕ', 'Ĩ'], ['IÏ', 'Ị'],
  ['Iù', 'Í'], ['Iø', 'Ì'], ['Iû', 'Ỉ'], ['Iõ', 'Ĩ'], ['Iï', 'Ị'],
];

const VNI_PAIR_MAP = new Map(VNI_PAIRS);

// ── VNI-Windows 1-character codes ──
const VNI_SINGLE_MAP = new Map([
  ['\u00F1', 'đ'], // ñ
  ['\u00D1', 'Đ'], // Ñ
  ['\u00F4', 'ơ'], // ô
  ['\u00D4', 'Ơ'], // Ô
  ['\u00F6', 'ư'], // ö
  ['\u00D6', 'Ư'], // Ö
  ['\u00ED', 'í'], // í
  ['\u00CD', 'Í'], // Í
  ['\u00EC', 'ì'], // ì
  ['\u00CC', 'Ì'], // Ì
  ['\u00E6', 'ỉ'], // æ
  ['\u00C6', 'Ỉ'], // Æ
  ['\u00F3', 'ĩ'], // ó
  ['\u00D3', 'Ĩ'], // Ó
  ['\u00F2', 'ị'], // ò
  ['\u00D2', 'Ị'], // Ò
  ['\u00EE', 'ỵ'], // î
  ['\u00CE', 'Ỵ'], // Î
]);

// ── TCVN3 (ABC / TCVN 5712:1993) 1-character map (74 codepoints) ──
const TCVN3_MAP = new Map([
  // Uppercase base vowels & Đ (0xA1..0xA7)
  ['\u00A1', 'Ă'], ['\u00A2', 'Â'], ['\u00A3', 'Ê'], ['\u00A4', 'Ô'],
  ['\u00A5', 'Ơ'], ['\u00A6', 'Ư'], ['\u00A7', 'Đ'],
  // Lowercase base vowels & đ (0xA8..0xAE)
  ['\u00A8', 'ă'], ['\u00A9', 'â'], ['\u00AA', 'ê'], ['\u00AB', 'ô'],
  ['\u00AC', 'ơ'], ['\u00AD', 'ư'], ['\u00AE', 'đ'],
  // a
  ['\u00B5', 'à'], ['\u00B6', 'ả'], ['\u00B7', 'ã'], ['\u00B8', 'á'], ['\u00B9', 'ạ'],
  // ă
  ['\u00BB', 'ằ'], ['\u00BC', 'ẳ'], ['\u00BD', 'ẵ'], ['\u00BE', 'ắ'], ['\u00C6', 'ặ'],
  // â
  ['\u00C7', 'ầ'], ['\u00C8', 'ẩ'], ['\u00C9', 'ẫ'], ['\u00CA', 'ấ'], ['\u00CB', 'ậ'],
  // e
  ['\u00CC', 'è'], ['\u00CE', 'ẻ'], ['\u00CF', 'ẽ'], ['\u00D0', 'é'], ['\u00D1', 'ẹ'],
  // ê
  ['\u00D2', 'ề'], ['\u00D3', 'ể'], ['\u00D4', 'ễ'], ['\u00D5', 'ế'], ['\u00D6', 'ệ'],
  // i
  ['\u00D7', 'ì'], ['\u00D8', 'ỉ'], ['\u00DC', 'ĩ'], ['\u00DD', 'í'], ['\u00DE', 'ị'],
  // o
  ['\u00DF', 'ò'], ['\u00E1', 'ỏ'], ['\u00E2', 'õ'], ['\u00E3', 'ó'], ['\u00E4', 'ọ'],
  // ô
  ['\u00E5', 'ồ'], ['\u00E6', 'ổ'], ['\u00E7', 'ỗ'], ['\u00E8', 'ố'], ['\u00E9', 'ộ'],
  // ơ
  ['\u00EA', 'ờ'], ['\u00EB', 'ở'], ['\u00EC', 'ỡ'], ['\u00ED', 'ớ'], ['\u00EE', 'ợ'],
  // u
  ['\u00EF', 'ù'], ['\u00F1', 'ủ'], ['\u00F2', 'ũ'], ['\u00F3', 'ú'], ['\u00F4', 'ụ'],
  // ư
  ['\u00F5', 'ừ'], ['\u00F6', 'ử'], ['\u00F7', 'ữ'], ['\u00F8', 'ứ'], ['\u00F9', 'ự'],
  // y
  ['\u00FA', 'ỳ'], ['\u00FB', 'ỷ'], ['\u00FC', 'ỹ'], ['\u00FD', 'ý'], ['\u00FE', 'ỵ'],
]);

function stripSubsetPrefix(name) {
  return String(name || '').replace(/^[A-Z]{6}\+/, '').trim();
}

/**
 * Detect whether a PDF font uses legacy VNI-Windows or TCVN3 (ABC) encoding.
 * Returns `{ encoding: 'vni' | 'tcvn3', uppercaseOnly: boolean }` or `null`.
 */
export function detectLegacyVietnameseEncoding(fontName, descFontFamily = '') {
  const candidates = [stripSubsetPrefix(fontName), stripSubsetPrefix(descFontFamily)].filter(Boolean);

  for (const name of candidates) {
    // VNI-Windows fonts: VNI-Times, VNI-Helve, VNI-Helve-Condense, VNI-Aptima, VNI-Brush, etc.
    if (/^vni[-_\s]/i.test(name)) {
      return { encoding: 'vni', uppercaseOnly: false };
    }

    // TCVN3 / ABC fonts: .VnTime, .VnTimeH, .VnArial, .VnArialH, .VnCourier, VnTime, etc.
    const isTcvn3 =
      /^\.vn/i.test(name) ||
      /^vn(time|arial|helvet|courier|avant|book|century|universe|bahamas|present|bodoni|clarendon|gothic|lucida|koala|lincoln|mystical|park|revue|shelley|southern|stamp|tekton|vogue)/i.test(name);

    if (isTcvn3) {
      // Strip style suffixes like -Bold, -Italic, ,Bold before checking for trailing "H"
      const base = name.replace(/[-_, ](Bold|Italic|BoldItalic|Regular|Oblique|Light|Medium|Narrow).*$/i, '');
      const uppercaseOnly = /H$/.test(base);
      return { encoding: 'tcvn3', uppercaseOnly };
    }
  }

  return null;
}

/**
 * Convert a VNI-Windows encoded string to standard Unicode (NFC).
 */
export function vniToUnicode(str) {
  if (!str) return str;
  let out = '';
  for (let i = 0; i < str.length; i++) {
    if (i + 1 < str.length) {
      const pair = str[i] + str[i + 1];
      const mappedPair = VNI_PAIR_MAP.get(pair);
      if (mappedPair !== undefined) {
        out += mappedPair;
        i++;
        continue;
      }
    }
    const ch = str[i];
    out += VNI_SINGLE_MAP.get(ch) ?? ch;
  }
  return out;
}

/**
 * Convert a TCVN3 (ABC) encoded string to standard Unicode (NFC).
 */
export function tcvn3ToUnicode(str, uppercaseOnly = false) {
  if (!str) return str;
  let out = '';
  for (let i = 0; i < str.length; i++) {
    const ch = str[i];
    out += TCVN3_MAP.get(ch) ?? ch;
  }
  return uppercaseOnly ? out.toLocaleUpperCase('vi-VN') : out;
}

/**
 * Decode text from a detected legacy Vietnamese encoding into Unicode.
 */
export function decodeLegacyVietnamese(str, legacyInfo) {
  if (!str || !legacyInfo) return str;
  if (legacyInfo.encoding === 'vni') return vniToUnicode(str);
  if (legacyInfo.encoding === 'tcvn3') return tcvn3ToUnicode(str, legacyInfo.uppercaseOnly);
  return str;
}

/**
 * Map a legacy VNI / TCVN3 font name to a clean Unicode web font family.
 */
export function mapLegacyFontToUnicodeFamily(fontName, desc = null) {
  const clean = stripSubsetPrefix(fontName).toLowerCase();

  if (/courier|mono|console/i.test(clean) || desc?.isFixedPitch) {
    return 'Courier New';
  }
  if (/times|book|century|bodoni|garamond|palatino|georgia|serif/i.test(clean) && !/sans/i.test(clean)) {
    return 'Times New Roman';
  }
  if (/helve|arial|avant|tahoma|verdana|universe|gothic|calibri|sans|aptima/i.test(clean)) {
    return 'Arial';
  }
  if (desc?.isSerif) {
    return 'Times New Roman';
  }
  return 'Arial';
}
