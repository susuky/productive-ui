// Route a native Excalidraw scene through the existing editable-canvas importer.
export async function importableCanvasFile(file: File): Promise<File> {
  if (!/\.excalidraw$/i.test(file.name)) return file;
  const scene = JSON.parse(await file.text());
  if (scene?.type !== "excalidraw" || !Array.isArray(scene.elements)) {
    throw new Error("白板檔案格式不正確");
  }
  const title = file.name.replace(/\.excalidraw$/i, "");
  return new File([JSON.stringify({
    title,
    kind: "canvas",
    content: {
      elements: scene.elements,
      files: scene.files || {},
      appState: scene.appState || {},
    },
  })], title + ".json", { type: "application/json", lastModified: file.lastModified });
}
