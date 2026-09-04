export const TOOLS = {
  SELECT: "select",
  TEXT: "text",
  WHITEOUT: "whiteout",
  DRAW: "draw",
  LINE: "line",
  HIGHLIGHT: "highlight",
  IMAGE: "image",
  SIGN: "sign",
  STAMP: "stamp",
  NOTE: "note",
  LINK: "link",
};

export const DEFAULT_TEXT_PROPS = {
  fontSize: 14,
  fontFamily: "Arial",
  color: "#000000",
  bold: false,
  italic: false,
};

export const FONT_OPTIONS = [
  "Arial",
  "Calibri",
  "Cambria",
  "Century Schoolbook",
  "Courier",
  "Courier New",
  "Georgia",
  "Helvetica",
  "Palatino Linotype",
  "Tahoma",
  "Times New Roman",
  "Times-Roman",
  "Trebuchet MS",
  "Verdana",
];

export function generateId() {
  return `id_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

export const buildFontStack = (fontName, cssFontFamily = "") => {
  if (!fontName) return "Arial, sans-serif";
  const n = fontName.toLowerCase();

  let stack = "";
  // Specific aliases for better cross-platform support
  if (n === "century schoolbook" || n === "centuryschoolbook") {
    stack = `"Century Schoolbook", "New Century Schoolbook", "Century Schoolbook L", Georgia, serif`;
  } else if (n.includes("times")) {
    stack = `"${fontName}", "Times New Roman", Times, serif`;
  } else if (n.includes("courier")) {
    stack = `"${fontName}", "Courier New", Courier, monospace`;
  } else if (n.includes("garamond")) {
    stack = `"${fontName}", "EB Garamond", Garamond, Georgia, serif`;
  } else if (n.includes("palatino")) {
    stack = `"${fontName}", "Palatino Linotype", "Book Antiqua", Palatino, serif`;
  } else if (n.includes("trebuchet")) {
    stack = `"${fontName}", "Trebuchet MS", "Lucida Grande", "Lucida Sans Unicode", "Lucida Sans", sans-serif`;
  } else if (n.includes("helvetica")) {
    stack = `"${fontName}", "Helvetica Neue", Helvetica, Arial, sans-serif`;
  } else if (
    /times|roman|georgia|palatino|garamond|schoolbook|bookman|cambria|baskerville|bodoni|caslon|didot|minion|charter|cochin|perpetua|rockwell|clarendon|merriweather|lora|playfair|crimson|constantia|sitka|sabon|utopia|century(?!\s*gothic)/i.test(
      n,
    ) &&
    !/sans/i.test(n)
  ) {
    // Detect serif fonts
    stack = `"${fontName}", Georgia, serif`;
  } else if (/courier|mono|consolas|menlo|source\s*code|fira\s*code|jetbrains|inconsolata|monaco/i.test(n)) {
    // Detect monospace fonts
    stack = `"${fontName}", "Courier New", monospace`;
  } else {
    // Sans-serif default
    stack = `"${fontName}", Arial, sans-serif`;
  }

  if (cssFontFamily) {
    // cssFontFamily might already contain fallback, e.g. "g_d0_f1, sans-serif"
    // we extract the primary name so we don't mess up our stack
    const primaryCssFont = cssFontFamily.split(",")[0].trim();
    const generics = ["sans-serif", "serif", "monospace", "cursive", "fantasy"];
    if (!generics.includes(primaryCssFont.toLowerCase().replace(/['"]/g, ""))) {
      return `${primaryCssFont}, ${stack}`;
    }
  }

  return stack;
};
