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
  const toggleBtn = document.getElementById('toggle-btn');
  const splitter = document.getElementById('splitter');

  // Splitter drag and double-click functionality

  splitter.addEventListener('dblclick', (e) => {
    document.documentElement.style.setProperty('--editor-width', `calc(50% - var(--splitter-width))`);
  });
  splitter.addEventListener('mousedown', (e) => {
    document.documentElement.classList.add('splitter-is-dragging');
    // overlay to prevent mouse pointer flickering when dragging the splitter to the left
    const overlayElement = editorPaneElement.appendChild(document.createElement('div'));
    Object.assign(overlayElement.style, { position: 'absolute', inset: 0, zIndex: 10 });
    document.addEventListener('mousemove', handleMouseMoveWhileDraggingSplitter);
    document.addEventListener('mouseup', () => {
      document.documentElement.classList.remove('splitter-is-dragging');
      overlayElement.remove();
      document.removeEventListener('mousemove', handleMouseMoveWhileDraggingSplitter);
      resizeSVG();
    }, { once: true });
    e.preventDefault();
  });

  function handleMouseMoveWhileDraggingSplitter(e) {
    const windowWidth = window.innerWidth;
    const newLeft = e.clientX;
    const percentage = (newLeft / windowWidth) * 100;

    // Limit the splitter to reasonable bounds (10% to 90%)
    if (percentage >= 10 && percentage <= 90) {
      document.documentElement.style.setProperty('--editor-width', `${percentage}%`);
      resizeSVG({ throttle: 100 });
    }
  }

  // Keep the same viewport when switching panes. Fit is sticky until a manual gesture.
  let camera = null, manual = false, prevReviewRect, savedCamera, lastEngine
  function resizeSVG() {
    if (!camera) return
    const svg = reviewer.querySelector(':scope > a > svg')
    if (!svg || !svg.clientWidth || !svg.clientHeight) return
    const rect = svg.getBoundingClientRect()
    const dw = rect.width - prevReviewRect.width
    const dh = rect.height - prevReviewRect.height
    if (dw || dh) {
      camera.resize()
      if (manual) camera.panBy({x: dw/2, y: dh/2})
      else camera.fit().center()
      prevReviewRect = svg.getBoundingClientRect()
    }
  }
  function fit() {
    manual = false
    savedCamera = null
    if (camera) camera.resize().fit().center()
  }
  function zoom(delta) {
    if (!camera) return
    manual = true
    if (delta>0) camera.zoomIn()
    else camera.zoomOut()
  }
  function unmountCamera() {
    if (manual && camera) {
      savedCamera={zoom:camera.getZoom(),pan:camera.getPan(),width:prevReviewRect.width,height:prevReviewRect.height}
    }
    if (lastEngine !== engineEl.value) { manual = false; savedCamera = null }
    lastEngine = engineEl.value
    if (camera) camera.destroy()
    camera=null
  }
  window.addEventListener('resize', resizeSVG)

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

  // if the editor is initally hidden in presentation mode,
  // we need to trigger a resize once
  const boundEditorResize = editor.resize.bind(editor, true);
  editorPaneElement.addEventListener('transitionstart', boundEditorResize, { once: true });
  editorPaneElement.addEventListener('transitionend', boundEditorResize, { once: true });

  function show_status(text, hide) {
    hide = hide || 0;
    clearTimeout(t_stetus);
    el_stetus.innerHTML = text;
    if (hide) {
      t_stetus = setTimeout(function () {
        el_stetus.innerHTML = "";
      }, hide);
    }
  }

  function show_error(e) {
    document.getElementById('canvas-tools').hidden = true
    downloadBtn.removeAttribute("href")
    downloadBtn.setAttribute("aria-disabled","true")
    show_status("error", 500);
    reviewer.classList.remove("working");
    reviewer.classList.add("error");
    var message = e.message === undefined ? "An error occurred while processing the graph input." : e.message;
    while (errorEl.firstChild) {
      errorEl.removeChild(errorEl.firstChild);
    }
    errorEl.appendChild(document.createTextNode(message));
    const notice = document.getElementById('editor-error')
    notice.hidden = false
    notice.textContent = message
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

  function copyShareURL() { review.share() }

  let generation=0, layout
  function invalidate() {
    ++generation
    reviewer.classList.add('working')
    downloadBtn.removeAttribute('href')
    downloadBtn.setAttribute('aria-disabled','true')
  }

  function enableDownload(url,filename) {
    downloadBtn.href = url
    downloadBtn.download = 'graphviz.'+filename
    downloadBtn.removeAttribute('aria-disabled')
  }

  function renderGraph() {
    clearTimeout(lastHD)
    invalidate()
    const version = generation
    const dotContent = editor.getValue()
    const options = {format: formatEl.value, engine: engineEl.value}
    show_status("Rendering…")
    // Use one Viz instance for the native renderer and the relationship model.
    if (!layout) layout=Viz.instance()
    layout.then(function(viz) {
      if (version!==generation) return
      const image = options.format==='png' || options.format==='svg'
      const result = image ? viz.renderSVGElement(dotContent,options) : viz.render(dotContent,options)
      if (result.status && result.status!=='success') throw result.errors?.[0] || result
      const model = options.format==='json' ? result : viz.render(dotContent,{format:'json',engine:options.engine})
      if (model.status!=='success') throw model.errors?.[0] || model
      updateOutput(result,JSON.parse(model.output),version)
    }).catch(err => {
      if (version!==generation) return
      show_error(err)
      updateState()
    }).finally(() => {
      if (version===generation) {
        reviewer.classList.remove('working')
        show_status('')
      }
    })
  }

  function updateState() {
    const updateStateEvent = new Event('updateState', { cancelable: true } );
    GraphvizOnline.dispatchEvent(updateStateEvent);
    if (updateStateEvent.defaultPrevented) { return; }

    review.remember()
  }

  function updateOutput(result,graph,version) {
    unmountCamera()
    document.getElementById('editor-error').hidden = true
    errorEl.textContent = ''
    const updateOutputEvent = new CustomEvent('updateOutput', { detail: { result } } );
    GraphvizOnline.dispatchEvent(updateOutputEvent);

    if (formatEl.value === "svg") {
      document.querySelector("#raw").classList.remove("disabled");
      rawEl.disabled = false;
    } else {
      document.querySelector("#raw").classList.add("disabled");
      rawEl.disabled = true;
    }

    var text = reviewer.querySelector("#text");
    if (text) {
      reviewer.removeChild(text);
    }

    var a = reviewer.querySelector(":scope > a");
    if (a) {
      reviewer.removeChild(a);
    }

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
      enableDownload(url,"svg");
      var a = document.createElement("a");
      a.appendChild(result);
      reviewer.appendChild(a);
      result.addEventListener('wheel', () => manual = true, {passive:true})
      result.addEventListener('dblclick', () => manual = true)
      result.addEventListener('pointermove', e => { if (e.buttons) manual = true })
      result.setAttribute('aria-label','Dependency diagram')
      camera = svgPanZoom(result, {
        zoomEnabled: true,
        controlIconsEnabled: false,
        onUpdatedCTM: () => review.positionLabels(),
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
              manual = true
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
      prevReviewRect = result.getBoundingClientRect()
      if (manual && savedCamera) {
        camera.zoom(savedCamera.zoom).pan({
          x:savedCamera.pan.x+(prevReviewRect.width-savedCamera.width)/2,
          y:savedCamera.pan.y+(prevReviewRect.height-savedCamera.height)/2
        })
      }
    } else if (formatEl.value == "png") {
      var serializer = new XMLSerializer();
      var source = serializer.serializeToString(result);
      let resultWithPNGHeader = "data:image/svg+xml;base64," + btoa(unescape(encodeURIComponent(source)));
      svgXmlToImage(resultWithPNGHeader, function (err, image) {
        if (version !== generation) return
        if (err) {
          show_error(err)
          return
        }
        image.setAttribute("title", "graphviz");
        image.alt = "Graphviz diagram"
        enableDownload(image.src,"png")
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
      const mime = {svg:'image/svg+xml',json:'application/json',ps:'application/postscript'}[formatEl.value] || 'text/plain'
      enableDownload('data:'+mime+';charset=utf-8,'+encodeURIComponent(result),formatEl.value)
      text.tabIndex = 0
      text.appendChild(document.createTextNode(result));
      reviewer.appendChild(text);
    }

    review.mount(graph, camera ? result : null)
    updateState()
  }

  let renderGraphImmediately = false;
  editor.setTheme("ace/theme/tomorrow_night")
  editor.getSession().setMode("ace/mode/dot")
  editor.setOptions({fontSize:"15px",showPrintMargin:false,wrap:true,tabSize:2})
  editor.renderer.setScrollMargin(16,24,0,0)
  editor.renderer.setPadding(12)
  ace.require("ace/ext/settings_menu").init(editor)
  const review = createReview({editor,engineEl,formatEl,rawEl,renderGraph,updateState,resizeSVG,zoom,fit,show_error})
  editor.getSession().setValueAndRenderGraphImmediately = (value) => {
    renderGraphImmediately = true
    editor.getSession().setValue(value)
    renderGraphImmediately = false
    renderGraph()
  }
  editor.getSession().on("change", function (delta) {
    clearTimeout(lastHD)
    if (renderGraphImmediately) return
    invalidate()
    lastHD = setTimeout(renderGraph,280)
  })

  ;(function initEditorStableWidthGutterRenderer() {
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
    review.setMode('diagram')
    classList.add('presentation', 'hide-editor-toggle')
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
    const url = new URL(params.get('url'),location.href);
    let ok = false;
    fetch(url,{mode:'same-origin'})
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
  } else if (location.hash.length > 1 && !location.hash.startsWith("#review=")) {
    editor.getSession().setValueAndRenderGraphImmediately(decodeURIComponent(location.hash.substring(1)));
  } else if (editor.getValue()) { // Init
    renderGraph();
  }

  document.documentElement.classList.add('ready');
  editor.resize(true)

})(document);
