// Adapt the pinned Excalidraw locale and its page lifecycle to Kanso.
export function excalidrawTaiwanese() {
  const additions = {
    labels: {
      changeStroke: "線條顏色", changeBackground: "背景顏色", duplicateSelection: "製作副本",
      addToLibrary: "加入圖形庫", removeFromLibrary: "從圖形庫移除",
      libraryLoadingMessage: "載入圖形庫…", libraries: "瀏覽圖形庫",
      personalLib: "個人圖形庫", excalidrawLib: "Excalidraw 圖形庫",
      canvasBackground: "白板背景", drawingCanvas: "白板", code: "程式碼",
      copyAsPng: "複製為 PNG", copyAsSvg: "複製為 SVG",
      arrowhead_crowfoot_many: "多", arrowhead_crowfoot_one: "一",
      arrowhead_crowfoot_one_or_many: "一或多", more_options: "更多選項",
      arrowtypes: "箭頭類型", arrowtype_sharp: "直線箭頭", arrowtype_round: "曲線箭頭",
      arrowtype_elbowed: "折線箭頭", clearCanvas: "清空白板", toggleGrid: "顯示格線",
      loadScene: "從檔案開啟白板", showFonts: "選擇字型", theme: "外觀",
      followUs: "追蹤 Excalidraw", discordChat: "Discord 社群", zoomToFitViewport: "符合視窗",
      zoomToFitSelection: "縮放至所選物件", zoomToFit: "顯示所有物件", installPWA: "安裝 Excalidraw",
      autoResize: "文字自動調整大小", imageCropping: "裁切圖片", unCroppedDimension: "原始尺寸",
      copyElementLink: "複製物件連結", linkToElement: "連結至物件", wrapSelectionInFrame: "加入框架",
    },
    "labels.lineEditor": { edit: "編輯線條", editArrow: "編輯箭頭" },
    headings: { canvasActions: "白板選單", selectedShapeActions: "所選物件", shapes: "繪圖工具" },
    stats: { shapes: "物件", fullTitle: "白板與物件屬性", title: "屬性", generalStats: "一般", elementProperties: "物件屬性" },
    buttons: { copyLink: "複製連結", systemMode: "跟隨系統", clearReset: "清空白板", resetLibrary: "重設圖形庫" },
    toolBar: { library: "圖形庫" },
    library: {
      noItems: "尚未加入物件", hint_emptyLibrary: "選取白板上的物件加入，或瀏覽公開圖形庫。",
      hint_emptyPrivateLibrary: "選取白板上的物件加入圖形庫。",
    },
    alerts: {
      errorAddingToLibrary: "無法將物件加入圖形庫", errorRemovingFromLibrary: "無法從圖形庫移除物件",
      confirmAddLibrary: "將 {{numShapes}} 個圖形加入圖形庫？", resetLibrary: "清空圖形庫？",
      removeItemsFromsLibrary: "從圖形庫刪除 {{count}} 個項目？",
    },
    errors: { importLibraryError: "無法載入圖形庫" },
    "errors.libraryElementTypeError": {
      embeddable: "嵌入物件無法加入圖形庫", iframe: "網頁框架無法加入圖形庫", image: "圖形庫尚未支援圖片",
    },
    publishDialog: {
      title: "發布圖形庫", libraryName: "圖形庫名稱", libraryDesc: "圖形庫說明",
      noteDescription: "送出的圖形庫會收錄於<link>公開圖形庫</link>，讓其他人使用。",
      noteGuidelines: "發布圖形庫需經人工審查，請先閱讀<link>說明文件</link>。如需溝通或修改，可使用 GitHub 帳號。",
      noteLicense: "送出即同意以 <link>MIT 授權</link>發布圖形庫，供任何人使用。",
      noteItems: "每個圖形庫項目都有獨立名稱，可用來篩選。這次會發布以下項目：",
      atleastOneLibItem: "請選取至少一個圖形庫項目",
      republishWarning: "部分物件已發布或送出。需要更新時再重新送出。",
    },
    "publishDialog.placeholder": {
      libraryName: "圖形庫名稱", libraryDesc: "說明圖形庫用途",
      githubHandle: "GitHub 帳號（選填），供修改送出後的圖形庫",
    },
    publishSuccessDialog: { title: "圖形庫已送出", content: "{{authorName}}，圖形庫已送出審查。<link>查看審查狀態</link>" },
    confirmDialog: { resetLibrary: "重設圖形庫", removeItemsFromLib: "從圖形庫移除所選項目" },
    toast: { addedToLibrary: "已加入圖形庫" },
    hints: {
      dismissSearch: "按 Esc 關閉搜尋", publishLibrary: "發布個人圖形庫",
      arrowTool: "點按加入轉折點，拖曳畫直線。再按 {{arrowShortcut}} 切換箭頭類型。",
      createFlowchart: "按住 CtrlOrCmd 加方向鍵建立流程圖",
      enterCropEditor: "連按兩下圖片或按 Enter 裁切",
      leaveCropEditor: "按圖片外、Enter 或 Esc 完成裁切",
    },
  };
  return {
    name: "kanso-excalidraw-adapter",
    enforce: "pre",
    transform(code, id) {
      const filename = id.split("?")[0];
      const original = code;
      if (/@excalidraw\/excalidraw\/dist\/(?:dev|prod)\/(?:index|chunk-[^/]+)\.js$/.test(filename)) {
        // Palette for native link affordances; saved scene strokes remain untouched.
        code = code.replaceAll('stroke="#1971c2"', 'stroke="#2f6b58"');
      }
      if (/@excalidraw\/excalidraw\/dist\/(?:dev|prod)\/index\.js$/.test(filename)) {
        // Excalidraw's onUnload only resets held keys. pagehide also covers
        // back/forward caching and works with the app's unload policy.
        const next = code.replace(/"unload"(\s*(?:\/\*\s*UNLOAD\s*\*\/)?\s*,\s*this\.onUnload\b)/g, '"pagehide"$1');
        const localized = next.replace('"Excalidraw links"', '"Excalidraw 連結"');
        if (localized !== original) return { code: localized, map: null };
        return;
      }
      if (!/@excalidraw\/excalidraw\/dist\/(?:dev|prod)\/locales\/zh-TW-[^/]+\.js$/.test(filename)) return code !== original ? { code, map: null } : undefined;
      const dictionary = /([\w$]+)\s+as\s+default\b/.exec(code)?.[1];
      if (!dictionary) return;
      const patch = Object.entries(additions).map(([section, values]) =>
        "Object.assign(" + dictionary + "." + section + " ||= {}," + JSON.stringify(values) + ");").join("\n");
      return { code: code + "\n" + patch + '\nexport const search = { title: "搜尋白板", noMatch: "沒有符合的文字", singleResult: "筆結果", multipleResults: "筆結果", placeholder: "搜尋白板文字" };', map: null };
    },
  };
}
