'use strict';

(function adjustGithubRepositoryUrl(a) {
  if (!(a && location.host.match('^([^.]+)\.github\.io$'))) { return; }
  const ghuser = RegExp.$1;
  const url = new URL(a.href);
  const pathSplit = url.pathname.split('/');
  pathSplit[1] = ghuser;
  url.pathname = pathSplit.join('/');
  a.href = url.href;
})(document.querySelector('#github-link'));

(function (document) {
  const GraphvizOnline = globalThis.GraphvizOnline ?? (globalThis.GraphvizOnline = new EventTarget());

  const editorPaneElement = document.getElementById('editor-pane');
  const reviewElement = document.getElementById('review');
  const splitter = document.getElementById('splitter');
  const root = document.documentElement;
  const resizePanel = width => {
    width = Math.min(75, Math.max(20, width));
    root.style.setProperty('--editor-width', width + '%');
    splitter.setAttribute('aria-valuenow', Math.round(width));
  };
  splitter.addEventListener('dblclick', () => resizePanel(50));
  splitter.addEventListener('pointerdown', e => splitter.setPointerCapture(e.pointerId));
  splitter.addEventListener('pointermove', e => {
    if (splitter.hasPointerCapture(e.pointerId)) resizePanel(100 * e.clientX / innerWidth);
  });
  splitter.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      resizePanel(+splitter.getAttribute('aria-valuenow') + (e.key === 'ArrowRight' ? 3 : -3));
    }
  });

  //http://stackoverflow.com/a/10372280/398634
  window.URL = window.URL || window.webkitURL;
  var el_stetus = document.getElementById("status"),
    t_stetus = -1,
    reviewer = document.getElementById("review"),
    scale = window.devicePixelRatio || 1,
    downloadBtn = document.getElementById("download"),
    editor = ace.edit("editor"),
    lastHD = -1,
    worker = null,
    parser = new DOMParser(),
    showError = null,
    formatEl = document.querySelector("#format select"),
    engineEl = document.querySelector("#engine select"),
    rawEl = document.querySelector("#raw input"),
    shareEl = document.querySelector("#share"),
    shareURLEl = document.querySelector("#shareurl"),
    errorEl = document.querySelector("#error");

  const work = createReview({editor, engineEl, formatEl, rawEl, renderGraph, show_status});
  const vizReady = Viz.instance();
  let ticket = 0;
  function show_status(text, hide = 2500) {
    clearTimeout(t_stetus);
    el_stetus.textContent = text;
    t_stetus = setTimeout(() => { el_stetus.textContent = ''; }, hide);
  }

  function show_error(e) {
    reviewer.classList.remove('working');
    errorEl.textContent = e.message || 'Unable to render this graph.';
    errorEl.hidden = false;
    downloadBtn.removeAttribute('href');
    work.error(errorEl.textContent);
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

  function copyShareURL() {
    // Use upstream's local compressed URL without contacting a shortening service.
    const compressedUrl = new URL(location.href);
    compressedUrl.hash = '';
    compressedUrl.search = '';
    compressedUrl.searchParams.set('engine', engineEl.value);
    compressedUrl.searchParams.set('compressed', LZString.compressToEncodedURIComponent(editor.getValue()));
    compressedUrl.searchParams.set('review', work.serialize());
    shareURLEl.value = compressedUrl.toString();
    work.share();
  }

  function copyToClipboard(str) {
    const el = document.createElement('textarea');
    el.value = str;
    el.setAttribute('readonly', '');
    el.style.position = 'absolute';
    el.style.left = '-9999px';
    document.body.appendChild(el);
    const selected =
      document.getSelection().rangeCount > 0
        ? document.getSelection().getRangeAt(0)
        : false;
    el.select();
    var result = document.execCommand('copy')
    document.body.removeChild(el);
    if (selected) {
      document.getSelection().removeAllRanges();
      document.getSelection().addRange(selected);
    }
    return result;
  };

  async function renderGraph() {
    clearTimeout(lastHD);
    const current = ++ticket;
    reviewer.classList.add('working');
    try {
      const viz = await vizReady;
      if (current !== ticket) return;
      const dotContent = editor.getValue();
      const options = { format: formatEl.value, engine: engineEl.value };
      const result = ['svg', 'png'].includes(options.format)
        ? viz.renderSVGElement(dotContent, options)
        : viz.render(dotContent, options);
      if (result.status && result.status !== 'success') throw result.errors[0];
      const graph = viz.render(dotContent, {engine: options.engine, format: 'dot_json'});
      if (graph.status !== 'success') throw graph.errors[0];
      work.graph(JSON.parse(graph.output));
      errorEl.hidden = true;
      updateOutput(result, current);
    } catch (err) {
      if (ticket === current) show_error(err);
    } finally {
      if (ticket === current) {
        reviewer.classList.remove('working');
        work.updateState();
      }
    }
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

    work.detach();
    reviewer.replaceChildren();
    downloadBtn.removeAttribute('href');
    work.preview(formatEl.value === 'svg' && !rawEl.checked);

    if (formatEl.value == "svg" && !rawEl.checked) {
      var serializer = new XMLSerializer();
      var source = serializer.serializeToString(result);
      // https://stackoverflow.com/questions/18925210/download-blob-content-using-specified-charset
      //const blob = new Blob(["\ufeff", svg], {type: 'image/svg+xml;charset=utf-8'});
      const url = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(source);
      downloadBtn.href = url;
      downloadBtn.download = "graphviz.svg";
      var a = document.createElement("div");
      a.appendChild(result);
      reviewer.appendChild(a);
      const pan = svgPanZoom(result, {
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
      work.attach(result, pan);
    } else if (formatEl.value == "png") {
      var serializer = new XMLSerializer();
      var source = serializer.serializeToString(result);
      let resultWithPNGHeader = "data:image/svg+xml;base64," + btoa(unescape(encodeURIComponent(source)));
      svgXmlToImage(resultWithPNGHeader, function (err, image) {
        if (current !== ticket) return;
        if (err) {
          show_error(err)
          return
        }
        image.alt = "Graphviz PNG output";
        downloadBtn.href = image.src;
        downloadBtn.download = "graphviz.png";
        var a = document.createElement("div");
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
      text.appendChild(document.createTextNode(result));
      reviewer.appendChild(text);
      const type = formatEl.value === 'svg' ? 'image/svg+xml' : formatEl.value === 'json' ? 'application/json' : 'text/plain';
      downloadBtn.href = 'data:' + type + ';charset=utf-8,' + encodeURIComponent(result);
      downloadBtn.download = 'graphviz.' + formatEl.value;
    }

  }

  editor.setTheme('ace/theme/twilight');
  editor.session.setMode('ace/mode/dot');
  editor.session.setValueAndRenderGraphImmediately = value => {
    editor.session.setValue(value);
    renderGraph();
  };
  editor.session.on('change', () => {
    ++ticket;
    clearTimeout(lastHD);
    downloadBtn.removeAttribute('href');
    lastHD = setTimeout(renderGraph, 250);
  });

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
        return (gutterPad + (row+1)).slice(-gutterChars);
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

  work.start(params, copyToClipboard);
  if (params.has('raw')) {
    editor.getSession().setValueAndRenderGraphImmediately(params.get('raw'));
  } else if (params.has('compressed')) {
    const compressed = params.get('compressed');
    editor.getSession().setValueAndRenderGraphImmediately(LZString.decompressFromEncodedURIComponent(compressed));
  } else if (params.has('url')) {
    const url = params.get('url');
    let ok = false;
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
  } else if (location.hash.length > 1) {
    editor.getSession().setValueAndRenderGraphImmediately(decodeURIComponent(location.hash.substring(1)));
  } else if (editor.getValue()) { // Init
    renderGraph();
  }

  document.documentElement.classList.add('ready');

})(document);
