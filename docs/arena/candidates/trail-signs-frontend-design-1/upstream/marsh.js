"use strict";

(() => {
  const byId = id => document.getElementById(id);
  const signs = byId("signs");
  const editor = byId("editor");
  const caption = byId("caption");
  const payload = byId("payload");
  const sheet = byId("download-sheet");
  const storageKey = id => "heron-marsh:sign:" + id;
  let trail;
  let activeIndex;
  let messageTimer;

  // The saved sign image is also the one embedded in the printable document.
  function makeCode(text) {
    const {QrCode, QrSegment} = qrcodegen;
    const segments = QrSegment.makeSegments(text);
    // Explicit UTF-8 prevents scanners guessing a regional character set.
    if (/[^\x00-\x7F]/.test(text)) segments.unshift(QrSegment.makeEci(26));
    const code = QrCode.encodeSegments(segments, QrCode.Ecc.MEDIUM);
    const canvas = document.createElement("canvas");
    const border = 4;
    const scale = 16;
    canvas.width = canvas.height = (code.size + border * 2) * scale;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#000";
    for (let row = 0; row < code.size; row++) {
      for (let col = 0; col < code.size; col++) {
        if (code.getModule(col, row)) {
          ctx.fillRect((col + border) * scale, (row + border) * scale, scale, scale);
        }
      }
    }
    return canvas.toDataURL("image/png");
  }

  function render(index, src) {
    const {id, caption, payload} = trail.stops[index];
    const sign = signs.children[index];
    sign.querySelector(".marker").textContent = id;
    sign.querySelector("h2").textContent = caption;
    sign.querySelector(".edit").setAttribute("aria-label", "Edit " + id);
    const image = sign.querySelector("img");
    image.alt = "QR code for " + id;
    image.src = src;
    sign.querySelector(".payload span").textContent = payload;
    const type = /^https?:\/\//i.test(payload) ? "link" : "note";
    sign.querySelector(".payload use").setAttribute("href", "#" + type);
  }

  async function load() {
    const response = await fetch("signs.json");
    if (!response.ok) throw new Error("Could not load signs");
    trail = await response.json();
    trail.stops.forEach((stop, index) => {
      const saved = localStorage.getItem(storageKey(stop.id));
      if (saved) trail.stops[index] = JSON.parse(saved);
      const sign = byId("sign").content.firstElementChild.cloneNode(true);
      sign.querySelector(".edit").addEventListener("click", () => edit(index));
      signs.append(sign);
      render(index, makeCode(trail.stops[index].payload));
    });
    sheet.disabled = false;
  }

  function fieldError(field, message) {
    field.setAttribute("aria-invalid", String(Boolean(message)));
    byId(field.id + "-error").textContent = message;
  }

  function edit(index) {
    activeIndex = index;
    const stop = trail.stops[index];
    byId("edit-title").textContent = "Edit " + stop.id;
    caption.value = stop.caption;
    payload.value = stop.payload;
    fieldError(caption, "");
    fieldError(payload, "");
    editor.showModal();
    caption.select();
  }

  byId("cancel").addEventListener("click", () => editor.close());
  for (const field of [caption, payload]) {
    field.addEventListener("input", () => fieldError(field, ""));
  }

  byId("change").addEventListener("submit", event => {
    event.preventDefault();
    const stop = {
      id: trail.stops[activeIndex].id,
      caption: caption.value,
      payload: payload.value
    };
    fieldError(caption, stop.caption.trim() ? "" : "Enter a caption.");
    fieldError(payload, stop.payload.trim() ? "" : "Enter a link or field note.");
    if (!stop.caption.trim() || !stop.payload.trim()) {
      (stop.caption.trim() ? payload : caption).focus();
      return;
    }
    let src;
    try {
      src = makeCode(stop.payload);
    } catch {
      fieldError(payload, "This text is too long for a QR code. Shorten it and save again.");
      payload.focus();
      return;
    }
    try {
      localStorage.setItem(storageKey(stop.id), JSON.stringify(stop));
    } catch {
      fieldError(payload, "Allow storage for this page to save changes.");
      return;
    }
    trail.stops[activeIndex] = stop;
    render(activeIndex, src);
    editor.close();
    const feedback = byId("feedback");
    feedback.textContent = stop.id + " saved";
    clearTimeout(messageTimer);
    messageTimer = setTimeout(() => feedback.textContent = "", 2200);
  });

  function switchMode(single) {
    byId("experiment").hidden = !single;
    byId("trail").hidden = single;
    (single ? byId("text-input") : byId("single")).focus();
    window.scrollTo(0, 0);
  }
  byId("single").addEventListener("click", () => switchMode(true));
  byId("back").addEventListener("click", () => switchMode(false));

  // No scripts, fonts or remote resources are needed to reopen the sheet.
  const sheetStyle = `
    @page { size: A4 portrait; margin: 10mm }
    * { box-sizing: border-box }
    body { margin: 0; color: #123e39; font-family: Arial, sans-serif }
    main { display: grid; grid-template-columns: repeat(2, minmax(0,1fr));
      gap: 6mm; max-width: 188mm; margin: auto }
    article { border: .35mm solid #47695e; height: 134mm; padding: 7mm;
      display: flex; flex-direction: column; align-items: center;
      text-align: center; break-inside: avoid }
    header { display: flex; width: 100%; justify-content: space-between; align-items: center;
      font-size: 12pt; font-weight: bold }
    b { border: .5mm solid; border-radius: 1.3mm; font-size: 15pt; padding: 1mm 3mm }
    h2 { width: 100%; font: bold 21pt/1.16 "P052", Palatino, Georgia, serif;
      white-space: pre-wrap; overflow-wrap: anywhere; margin: auto 0 0; padding: 4mm 0 1mm }
    h2.long { font-size: 16pt }
    img { width: 68mm; max-width: 100%; height: 68mm; min-height: 0;
      object-fit: contain; margin: 0 auto auto; image-rendering: pixelated }
    @media screen {
      body { padding: 12px; background: #e6efec }
      article { background: white }
    }
    @media screen and (max-width: 640px) {
      main { grid-template-columns: minmax(0,1fr); max-width: 92mm }
    }
  `;

  sheet.addEventListener("click", () => {
    const doc = document.implementation.createHTMLDocument(trail.trail + " trail signs");
    doc.documentElement.lang = "en";
    const charset = doc.createElement("meta");
    charset.setAttribute("charset", "utf-8");
    doc.head.prepend(charset);
    const view = doc.createElement("meta");
    view.name = "viewport";
    view.content = "width=device-width, initial-scale=1";
    const style = doc.createElement("style");
    style.textContent = sheetStyle;
    doc.head.append(view, style);
    const main = doc.createElement("main");
    doc.body.append(main);
    trail.stops.forEach(({id, caption}, index) => {
      const panel = doc.createElement("article");
      const header = doc.createElement("header");
      const marker = doc.createElement("b");
      marker.textContent = id;
      header.append(marker, trail.trail);
      const title = doc.createElement("h2");
      title.textContent = caption;
      if (caption.length > 36 || caption.split("\n").length > 2) title.className = "long";
      panel.append(header, title, signs.children[index].querySelector("img").cloneNode());
      main.append(panel);
    });
    const file = new Blob(["<!DOCTYPE html>\n", doc.documentElement.outerHTML], {type:"text/html;charset=utf-8"});
    const download = document.createElement("a");
    download.href = URL.createObjectURL(file);
    download.download = "heron-marsh-signs.html";
    download.click();
    setTimeout(() => URL.revokeObjectURL(download.href), 10000);
  });

  load().catch(() => {
    byId("load-error").textContent = "Could not load the trail signs. Reload this page to try again.";
  });
})();
