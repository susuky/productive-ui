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

  const reviewer = document.querySelector('#review');
  const engineEl = document.querySelector('#engine select');
  const formatEl = document.querySelector('#format select');
  const rawEl = document.querySelector('#raw input');
  const downloadBtn = document.querySelector('#download');
  const errorEl = document.querySelector('#error');
  const editor = ace.edit('editor');
  const scale = window.devicePixelRatio || 1;
  const vizReady = Viz.instance();
  let statusTimer, lastHD, panZoom, lastSize, renderNumber = 0;
  let autoFit = true;

  function show_status(message, delay) {
    const status = document.querySelector('#status');
    clearTimeout(statusTimer);
    status.textContent = message;
    if (delay) statusTimer = setTimeout(() => { status.textContent = ''; }, delay);
  }
  function show_error(error) {
    reviewer.classList.add('error');
    errorEl.textContent = error.message || 'Unable to render the graph.';
    const message = document.querySelector('#source-error');
    message.textContent = errorEl.textContent;
    message.hidden = false;
    downloadBtn.removeAttribute('href');
    downloadBtn.setAttribute('aria-disabled',true);
  }
  function fit() {
    if (!panZoom) return;
    panZoom.resize().fit().center();
    autoFit = true;
    lastSize = reviewer.getBoundingClientRect();
  }
  new ResizeObserver(() => {
    if (!panZoom || !reviewer.clientWidth || !reviewer.clientHeight) return;
    if (autoFit) return fit();
    const size = reviewer.getBoundingClientRect();
    panZoom.resize().panBy({x:(size.width - lastSize.width) / 2, y:(size.height - lastSize.height) / 2});
    lastSize = size;
  }).observe(reviewer);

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


  function download(url, format) {
    downloadBtn.href = url;
    downloadBtn.download = 'graphviz.' + format;
    downloadBtn.removeAttribute('aria-disabled');
  }

  async function renderGraph() {
    clearTimeout(lastHD);
    const current = ++renderNumber;
    const dot = editor.getValue();
    const engine = engineEl.value;
    const format = formatEl.value;
    rawEl.disabled = format !== 'svg';
    document.querySelector('#raw').classList.toggle('disabled',rawEl.disabled);
    try {
      const viz = await vizReady;
      if (current !== renderNumber) return;
      const image = format === 'svg' || format === 'png';
      const result = image ? viz.renderSVGElement(dot,{engine}) : viz.render(dot,{format,engine});
      if (result.status === 'failure') throw result.errors[0];
      const topology = viz.render(dot,{format:'dot_json',engine});
      if (topology.status === 'failure') throw topology.errors[0];
      const graph = JSON.parse(topology.output);
      GraphvizOnline.dispatchEvent(new CustomEvent('updateOutput',{detail:{result}}));

      reviewer.classList.remove('error');
      document.querySelector('#source-error').hidden = true;
      if (panZoom) {
        panZoom.destroy();
        panZoom = null;
      }
      reviewer.replaceChildren(errorEl);
      const source = image ? new XMLSerializer().serializeToString(result) : result.output;
      const svgURL = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(source);
      const diagram = format === 'svg' && !rawEl.checked;
      if (format === 'svg') download(svgURL,format);
      if (diagram) {
        const wrapper = document.createElement('a');
        wrapper.appendChild(result);
        reviewer.appendChild(wrapper);
        panZoom = svgPanZoom(result, {
          zoomEnabled:true, fit:true, center:true, controlIconsEnabled:false,
          beforePan: () => { autoFit = false; },
          beforeZoom: () => { autoFit = false; },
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

        fit();
      } else if (format === 'png') {
        downloadBtn.removeAttribute('href');
        downloadBtn.setAttribute('aria-disabled',true);
        svgXmlToImage(svgURL, (err, image) => {
          if (current !== renderNumber) return;
          if (err) return show_error(err);
          image.title = 'graphviz';
          image.alt = 'Graphviz PNG preview';
          download(image.src,'png');
          const wrapper = document.createElement('a');
          wrapper.appendChild(image);
          reviewer.appendChild(wrapper);
        });
      } else {
        if (!image) download('data:text/plain;charset=utf-8,' + encodeURIComponent(source),format);
        const text = document.createElement('div');
        text.id = 'text';
        text.tabIndex = 0;
        text.textContent = source;
        reviewer.appendChild(text);
      }
      review.update(graph,diagram ? result : null);
    } catch (error) {
      show_error(error);
    }
  }

  editor.setTheme('ace/theme/twilight');
  editor.session.setMode('ace/mode/dot');
  editor.setOptions({fontSize:matchMedia('(max-width:760px)').matches ? 16 : 14, showPrintMargin:false, wrap:true});
  editor.renderer.setScrollMargin(10,10);
  editor.textInput.getElement().setAttribute('aria-label','DOT source');
  editor.session.setValueAndRenderGraphImmediately = value => {
    editor.session.setValue(value);
    renderGraph();
  };
  editor.session.on('change', () => {
    clearTimeout(lastHD);
    lastHD = setTimeout(renderGraph,320);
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
        return (gutterPad + row).slice(-gutterChars);
      },
      getWidth: function (session, lastLineNumber, config) {
        ensureGutterWidth(session, config);
        return gutterWidth;
      },
    };
  }).call();


  const review = createReview({
    editor, engine:engineEl, format:formatEl, raw:rawEl, renderGraph,
    zoom:() => panZoom, fit, showStatus:show_status
  });
  formatEl.addEventListener('change', () => {
    rawEl.checked = false;
    review.revealOutput();
    renderGraph();
  });
  engineEl.addEventListener('change',renderGraph);
  rawEl.addEventListener('change', () => {
    review.revealOutput();
    renderGraph();
  });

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
    reviewElement: reviewer,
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
