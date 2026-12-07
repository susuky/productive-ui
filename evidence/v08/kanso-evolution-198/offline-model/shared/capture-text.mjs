export function splitCaptureText(value, title = "") {
  const text = String(value ?? "").replace(/\r\n?/g, "\n");
  const lines = text.split("\n");
  const first = lines.findIndex(line => line.trim());
  const headline = first < 0 ? "" : lines[first].trim();
  const explicitTitle = String(title || "").trim();
  const characters = Array.from(headline);
  // Remove a headline only when its complete text is retained as the title.
  const useHeadline = headline && (explicitTitle ? explicitTitle === headline : characters.length <= 60);
  return {
    title: explicitTitle || characters.slice(0, 60).join("") || "快速筆記",
    body: useHeadline ? lines.slice(first + 1).join("\n").replace(/^\n+/, "") : text,
  };
}

export function captureTextBlocks(text) {
  return String(text).split("\n").map(content => ({ type: "paragraph", content }));
}
