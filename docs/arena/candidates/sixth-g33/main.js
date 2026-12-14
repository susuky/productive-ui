'use strict';

(function (document) {
  const GraphvizOnline = globalThis.GraphvizOnline ?? (globalThis.GraphvizOnline = new EventTarget());

  const editorPaneElement = document.getElementById('editor-pane');
  const reviewElement = document.getElementById('review');
  const splitter = document.getElementById('splitter');

  let panZoom = null;
  let revision = 0;

  function setEditorWidth(width) {
    const px = Math.max(220, Math.min(innerWidth - 330, width));
    document.documentElement.style.setProperty('--editor-width', px + 'px');
    splitter.setAttribute('aria-valuenow', Math.round(100 * px / innerWidth));
  }
  splitter.addEventListener('dblclick', () => setEditorWidth(innerWidth / 2));
  splitter.addEventListener('pointerdown', e => {
    splitter.setPointerCapture(e.pointerId);
    e.preventDefault();
  });
  splitter.addEventListener('pointermove', e => {
    if (splitter.hasPointerCapture(e.pointerId)) setEditorWidth(e.clientX);
  });
  splitter.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      setEditorWidth(editorPaneElement.offsetWidth + (e.key === 'ArrowLeft' ? -20 : 20));
      e.preventDefault();
    }
  });
  const resize = new ResizeObserver(() => {
    editor.resize(true);
    if (!panZoom || !reviewElement.clientWidth || !reviewElement.clientHeight) return;
    const { width, height, viewBox, realZoom } = panZoom.getSizes();
    const dx = reviewElement.clientWidth - width;
    const dy = reviewElement.clientHeight - height;
    if (!dx && !dy) return;
    const {x, y} = panZoom.getPan();
    const centered = Math.abs(x + (viewBox.x + viewBox.width / 2) * realZoom - width / 2) < 1 &&
                     Math.abs(y + (viewBox.y + viewBox.height / 2) * realZoom - height / 2) < 1;
    const fitted = Math.abs(realZoom - Math.min(width / viewBox.width, height / viewBox.height)) < 0.001;
    panZoom.resize();
    if (centered && fitted) {
      panZoom.fit().center();
    } else {
      panZoom.panBy({x: dx / 2, y: dy / 2});
    }
  });
  resize.observe(editorPaneElement);
  resize.observe(reviewElement);

  //http://stackoverflow.com/a/10372280/398634
  window.URL = window.URL || window.webkitURL;
  var el_stetus = document.getElementById("status"),
    t_stetus = -1,
    reviewer = document.getElementById("review"),
    scale = window.devicePixelRatio || 1,
    downloadBtn = document.getElementById("download"),
    editor = ace.edit("editor"),
    lastHD = -1,
    parser = new DOMParser(),
    formatEl = document.querySelector("#format select"),
    engineEl = document.querySelector("#engine select"),
    rawEl = document.querySelector("#raw input"),
    shareEl = document.querySelector("#share"),
    shareURLEl = document.querySelector("#shareurl"),
    errorEl = document.querySelector("#error");

  const review = createGraphReview({
    editor, engineEl, formatEl, rawEl, shareURLEl, updateState, renderGraph,
    show_status, panZoom: () => panZoom
  });

  function show_status(text, hide) {
    hide = hide || 0;
    clearTimeout(t_stetus);
    el_stetus.textContent = text;
    if (hide) {
      t_stetus = setTimeout(function () {
        el_stetus.textContent = "";
      }, hide);
    }
  }

  function show_error(e) {
    show_status("");
    errorEl.hidden = false;
    downloadBtn.removeAttribute('href');
    downloadBtn.setAttribute('aria-disabled', 'true');
    reviewer.classList.remove("working");
    reviewer.classList.add("error");
    var message = e.message === undefined ? "An error occurred while processing the graph input." : e.message;
    while (errorEl.firstChild) {
      errorEl.removeChild(errorEl.firstChild);
    }
    errorEl.appendChild(document.createTextNode(message + (reviewer.childElementCount ? ' · Showing previous output' : '')));
  }

  function svgXmlToImage(svgXml, callback) {
    var pngImage = new Image(), svgImage = new Image();

    svgImage.onload = function () {
      var canvas = document.createElement("canvas");
      canvas.width = svgImage.width * scale;
      canvas.height = svgImage.height * scale;

      var context = canvas.getContext("2d");
      context.drawImage(svgImage, 0, 0, canvas.width, canvas.height);

      pngImage.src = canvas.toDataURL("image/png");
      pngImage.width = svgImage.width;
      pngImage.height = svgImage.height;

      if (callback !== undefined) {
        callback(null, pngImage);
      }
    }

    svgImage.onerror = function (e) {
      if (callback !== undefined) {
        callback(e);
      }
    }
    svgImage.src = svgXml;
  }

  // Local compressed URL from the upstream Share fallback.
  function copyShareURL() {
    const rawContent = editor.getSession().getDocument().getValue();
    const compressedContent = LZString.compressToEncodedURIComponent(rawContent);
    const compressedUrl = new URL(location.href);
    for (const key of ["raw", "url", "compressed"]) compressedUrl.searchParams.delete(key);
    compressedUrl.searchParams.set("engine", engineEl.value);
    compressedUrl.searchParams.set("compressed", compressedContent);
    review.share(compressedUrl);
  }

  const vizReady = Viz.instance();
  function renderGraph() {
    clearTimeout(lastHD);
    const current = ++revision;
    reviewer.classList.add("working");
    show_status("Rendering…");
    downloadBtn.removeAttribute('href');
    downloadBtn.setAttribute('aria-disabled', 'true');
    vizReady.then(viz => {
      if (current !== revision) return;
      const format = formatEl.value === "png" ? "svg" : formatEl.value;
      const source = editor.getValue();
      const result = viz.renderFormats(source, [format, "dot_json"], { engine: engineEl.value });
      if (result.status !== "success") {
        show_error(result.errors.find(e => e.level === "error") || result.errors[0] || result);
        return;
      }
      const graph = JSON.parse(result.output.dot_json);
      const output = format === "svg"
        ? parser.parseFromString(result.output.svg, "image/svg+xml").documentElement
        : {...result, output: result.output[format]};
      if (format === 'svg' && output.localName !== 'svg') throw Error('Invalid SVG output');
      updateOutput(output, current);
      review.bind(graph);
      updateState();
    }).catch(show_error).finally(() => {
      if (current === revision) {
        reviewer.classList.remove('working');
        show_status("");
      }
    });
  }

  function updateState(replace = false) {
    const updateStateEvent = new Event('updateState', {cancelable: true});
    GraphvizOnline.dispatchEvent(updateStateEvent);
    if (updateStateEvent.defaultPrevented) return;
    const updatedUrl = new URL(location.href);
    const content = encodeURIComponent(editor.getValue());
    const meta = review.meta();
    updatedUrl.hash = content + (meta ? '#review=' + meta : '');
    for (const key of ['raw', 'url', 'compressed']) updatedUrl.searchParams.delete(key);
    updatedUrl.searchParams.set('engine', engineEl.value);
    if (updatedUrl.searchParams.has('format')) updatedUrl.searchParams.set('format', formatEl.value);
    updatedUrl.search = updatedUrl.searchParams.toString().replaceAll('%2C', ',');
    const method = replace || !history.state || updatedUrl.href === location.href ? 'replaceState' : 'pushState';
    history[method]({content, engine: engineEl.value, meta}, '', updatedUrl);
  }

  function updateOutput(result, current) {
    const updateOutputEvent = new CustomEvent('updateOutput', { detail: { result } } );
    GraphvizOnline.dispatchEvent(updateOutputEvent);

    if (formatEl.value === "svg") {
      document.querySelector("#raw").classList.remove("disabled");
      rawEl.disabled = false;
    } else {
      document.querySelector("#raw").classList.add("disabled");
      rawEl.disabled = true;
    }

    if (panZoom) {
      panZoom.destroy();
      panZoom = null;
    }
    reviewer.replaceChildren();
    errorEl.hidden = true;
    errorEl.textContent = "";
    downloadBtn.removeAttribute('aria-disabled');
    if (!result) {
      return;
    }

    reviewer.classList.remove("working");
    reviewer.classList.remove("error");

    if (formatEl.value == "svg" && !rawEl.checked) {
      var serializer = new XMLSerializer();
      var source = serializer.serializeToString(result);
      // https://stackoverflow.com/questions/18925210/download-blob-content-using-specified-charset
      //const blob = new Blob(["\ufeff", svg], {type: 'image/svg+xml;charset=utf-8'});
      const url = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(source);
      downloadBtn.href = url;
      downloadBtn.download = "graphviz.svg";
      var a = document.createElement("a");
      a.appendChild(result);
      reviewer.appendChild(a);
      panZoom = svgPanZoom(result, {
        zoomEnabled: true,
        controlIconsEnabled: false,
        fit: true,
        center: true,
        // based on https://github.com/bumbu/svg-pan-zoom/blob/master/demo/mobile.html
        // added stuff around svgElement.getBoundingClientRect()
        customEventsHandler: {
          haltEventListeners: ['touchstart', 'touchend', 'touchmove', 'touchleave', 'touchcancel']
          , init: function (options) {
            var instance = options.instance
              , initialScale = 1
              , pannedX = 0
              , pannedY = 0
              , clientX = 0
              , clientY = 0
            // Init Hammer
            // Listen only for pointer and touch events
            this.hammer = Hammer(options.svgElement, {
              inputClass: Hammer.SUPPORT_POINTER_EVENTS ? Hammer.PointerEventInput : Hammer.TouchInput
            })
            // Enable pinch
            this.hammer.get('pinch').set({ enable: true })
            // Handle double tap
            this.hammer.on('doubletap', function (ev) {
              instance.zoomIn()
            })
            // Handle pan
            this.hammer.on('panstart panmove', function (ev) {
              // On pan start reset panned variables
              if (ev.type === 'panstart') {
                pannedX = 0
                pannedY = 0
              }
              // Pan only the difference
              instance.panBy({ x: ev.deltaX - pannedX, y: ev.deltaY - pannedY })
              pannedX = ev.deltaX
              pannedY = ev.deltaY
            })
            // Handle pinch
            this.hammer.on('pinchstart pinchmove', function (ev) {
              // On pinch start remember initial zoom
              if (ev.type === 'pinchstart') {
                ({x: clientX, y: clientY } = options.svgElement.getBoundingClientRect());
                initialScale = instance.getZoom()
              }
              instance.zoomAtPoint(initialScale * ev.scale, {
                x: ev.center.x - clientX,
                y: ev.center.y - clientY,
              });
            })
            // Prevent moving the page on some devices when panning over SVG
            options.svgElement.addEventListener('touchmove', function (e) { e.preventDefault(); });
          }
          , destroy: function () {
            this.hammer.destroy()
          }
        },
      });
    } else if (formatEl.value == "png") {
      var serializer = new XMLSerializer();
      var source = serializer.serializeToString(result);
      let resultWithPNGHeader = "data:image/svg+xml;base64," + btoa(unescape(encodeURIComponent(source)));
      svgXmlToImage(resultWithPNGHeader, function (err, image) {
        if (current !== revision) return;
        if (err) {
          show_error(err)
          return
        }
        image.setAttribute("title", "graphviz");
        downloadBtn.href = image.src;
        downloadBtn.download = "graphviz.png";
        var a = document.createElement("a");
        a.appendChild(image);
        reviewer.appendChild(a);
      })
    } else {
      var text = document.createElement("div");
      text.id = "text";
      if (formatEl.value == "svg") {
        let serializer = new XMLSerializer();
        result = serializer.serializeToString(result);
      } else {
        result = result.output;
      }
      const type = {svg:"image/svg+xml", json:"application/json", ps:"application/postscript"}[formatEl.value] || "text/plain";
      downloadBtn.href = "data:" + type + ";charset=utf-8," + encodeURIComponent(result);
      downloadBtn.download = "graphviz." + formatEl.value;
      text.appendChild(document.createTextNode(result));
      reviewer.appendChild(text);
    }

  }

  editor.setTheme("ace/theme/twilight");
  editor.getSession().setMode("ace/mode/dot");
  editor.setFontSize(14);
  editor.session.setUseWrapMode(true);
  editor.setOption('showPrintMargin', false);
  editor.renderer.setPadding(12);
  editor.renderer.setScrollMargin(12, 12);
  editor.getSession().setValueAndRenderGraphImmediately = (value) => {
    editor.getSession().setValue(value);
    renderGraph();
  }
  editor.getSession().on("change", () => {
    clearTimeout(lastHD);
    ++revision;
    downloadBtn.removeAttribute("href");
    downloadBtn.setAttribute("aria-disabled","true");
    lastHD = setTimeout(renderGraph, 320);
  });

  window.onpopstate = ({ state }) => {
    if (state?.content !== undefined) {
      engineEl.value = state.engine;
      review.restore(state.meta);
      editor.getSession().setValueAndRenderGraphImmediately(decodeURIComponent(state.content));
    }
  };

  (function initEditorStableWidthGutterRenderer() {
    let numberOfLines;
    let gutterChars;
    let gutterWidth;
    let gutterPad;
    function ensureGutterPad(session) {
      const n = session.doc.$lines.length;
      if (n !== numberOfLines) {
        numberOfLines = n;
        gutterChars = String(n).length;
        gutterPad = ' '.repeat(gutterChars < 3 ? 3 : gutterChars);
        gutterWidth = undefined;
      }
    }
    function ensureGutterWidth(session, config) {
      ensureGutterPad(session);
      if (gutterWidth === undefined) {
        gutterWidth = gutterChars * config.characterWidth;
      }
      return gutterWidth;
    }
    editor.session.gutterRenderer = {
      getText: function (session, row) {
        ensureGutterPad(session);
        return (gutterPad + (row + 1)).slice(-gutterChars);
      },
      getWidth: function (session, lastLineNumber, config) {
        ensureGutterWidth(session, config);
        return gutterWidth;
      },
    };
  }).call();

  formatEl.addEventListener("change", renderGraph);
  engineEl.addEventListener("change", renderGraph);
  rawEl.addEventListener("change", renderGraph);
  shareEl.addEventListener("click", copyShareURL);

  // Since apparently HTMLCollection does not implement the oh so convenient array functions
  HTMLOptionsCollection.prototype.indexOf = function (name) {
    for (let i = 0; i < this.length; i++) {
      if (this[i].value == name) {
        return i;
      }
    }

    return -1;
  };

  Object.assign(GraphvizOnline, {
    editor,
    reviewElement,
    show_error,
  });
  const startupEvent = new Event('startup', { cancelable: true } );
  GraphvizOnline.dispatchEvent(startupEvent);
  if (startupEvent.defaultPrevented) { return; }

  /* parsing from URL sharing */
  const params = new URLSearchParams(location.search.substring(1));
  if (params.has('engine')) {
    const engine = params.get('engine');
    const index = engineEl.options.indexOf(engine);
    if (index > -1) { // if index exists
      engineEl.selectedIndex = index;
    } else {
      show_error({ message: `invalid engine ${engine} selected` });
    }
  }

  if (params.has('format')) {
    const format = params.get('format');
    const index = formatEl.options.indexOf(format);
    if (index > -1) {
      formatEl.selectedIndex = index;
    } else {
      show_error({ message: `Invalid format ${format} selected` });
    }
  }

  if (params.has('presentation')) {
    const classList = document.documentElement.classList;
    classList.add('editor-collapsed', 'hide-editor-toggle');
    const options = params.get('presentation').split(',');
    if (options.indexOf('editable') !== -1) {
      classList.remove('hide-editor-toggle');
    }
    for (const option of options) {
      if (option.startsWith('show-') || option.startsWith('hide-')) {
        classList.add(option);
      }
    }
  }

  review.init(params);
  document.documentElement.classList.add('ready');
  const [prefix, metadata] = location.hash.split('#review=');
  const encodedSource = prefix.substring(1);
  if (metadata) {
    try {
      review.restore(metadata);
    } catch {
      show_status('The review data in this link is unreadable.', 4500);
    }
  }
  if (params.has('raw')) {
    editor.getSession().setValueAndRenderGraphImmediately(params.get('raw'));
  } else if (params.has('compressed')) {
    const compressed = params.get('compressed');
    editor.getSession().setValueAndRenderGraphImmediately(LZString.decompressFromEncodedURIComponent(compressed));
  } else if (params.has('url')) {
    const url = params.get('url');
    let ok = false;
    if (new URL(url, location.href).origin !== location.origin) {
      show_error(new Error("Only local graph URLs are available. Use Open review to load a DOT file."));
      return;
    }
    fetch(url)
      .then(res => {
        ok = res.ok;
        return res.text();
      })
      .then(res => {
        if (!ok) {
          throw { message: res };
        }

        editor.getSession().setValueAndRenderGraphImmediately(res);
      }).catch(e => {
        show_error(e);
      });
  } else if (encodedSource) {
    editor.getSession().setValueAndRenderGraphImmediately(decodeURIComponent(encodedSource));
  } else if (editor.getValue()) { // Init
    renderGraph();
  }

})(document);
