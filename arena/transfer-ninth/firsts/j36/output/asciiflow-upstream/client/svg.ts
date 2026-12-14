// Supplied at build time, so the SVG is portable and uses the same glyphs offline.
declare const SVG_FONT: string;
declare const SVG_FONT_LICENSE: string;

const NS = "http://www.w3.org/2000/svg";
const fontSize = 20;
const column = 12; // Source Code Pro advances 0.6 em.
const row = 24;
const margin = 16;

function xmlText(text: string) {
  // Keep surrogate pairs, replace characters XML 1.0 cannot represent.
  return text.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ud800-\udfff\ufffe\uffff]/gu, "\ufffd");
}

export function makeSvg(text: string, title: string) {
  const lines = xmlText(text).split("\n");
  const width = Math.max(...lines.map(line => line.length)) * column + 2 * margin;
  const height = lines.length * row + 2 * margin;
  const svg = document.createElementNS(NS, "svg");
  svg.setAttribute("width", String(width));
  svg.setAttribute("height", String(height));
  svg.setAttribute("viewBox", "0 0 " + width + " " + height);
  svg.setAttributeNS("http://www.w3.org/XML/1998/namespace", "xml:space", "preserve");

  const name = document.createElementNS(NS, "title");
  name.textContent = xmlText(title);
  const license = document.createElementNS(NS, "metadata");
  license.textContent = SVG_FONT_LICENSE;
  const font = document.createElementNS(NS, "style");
  font.textContent = "@font-face{font-family:ASCIIFlowExport;src:url(data:font/woff2;base64," +
    SVG_FONT + ") format('woff2')}";
  const paper = document.createElementNS(NS, "rect");
  paper.setAttribute("width", "100%");
  paper.setAttribute("height", "100%");
  paper.setAttribute("fill", "#ffffff");
  svg.append(name, license, font, paper);

  // Preserve spaces and the grid, including empty rows and fallback glyphs.
  // Set the font directly on each line so the host app's CSS cannot override it.
  lines.forEach((line, index) => {
    const label = document.createElementNS(NS, "text");
    label.setAttribute("x", String(margin));
    label.setAttribute("y", String(margin + 18 + index * row));
    label.setAttribute("fill", "#2e3440");
    label.setAttribute("font-size", String(fontSize));
    label.style.fontFamily = "ASCIIFlowExport, monospace";
    label.style.fontVariantLigatures = "none";
    label.style.whiteSpace = "pre";
    label.style.userSelect = "text";
    if (line.length) {
      label.setAttribute("textLength", String(line.length * column));
      label.setAttribute("lengthAdjust", "spacingAndGlyphs");
    }
    label.textContent = line;
    svg.append("\n", label);
  });
  const source = new XMLSerializer().serializeToString(svg);
  const filename = (title.replace(/[\\/:*?"<>|\x00-\x1f]/g, "-").trim().replace(/\.svg$/i, "") || "asciiflow") + ".svg";
  return { svg, source, filename, width, height };
}
