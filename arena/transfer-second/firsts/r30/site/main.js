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
    show_status("Check DOT");
    downloadBtn.removeAttribute('href');
    notes.error();
    reviewer.classList.remove("working");
    reviewer.classList.add("error");
    var message = e.message === undefined ? "An error occurred while processing the graph input." : e.message;
    while (errorEl.firstChild) {
      errorEl.removeChild(errorEl.firstChild);
    }
    errorEl.appendChild(document.createTextNode(message));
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

  const vizPromise = Viz.instance()
  let generation = 0
  const notes = createNotebook({editor, engineEl, formatEl, rawEl, renderGraph, vizPromise, downloadBtn, show_error, toggleBtn, reviewer})
  const engineOptions = () => ({engine: engineEl.value,format: formatEl.value})
  function resizeSVG(){editor.resize(true); notes.resize()}

  async function renderGraph({historic = false} = {}) {
    clearTimeout(lastHD)
    const ticket = ++generation
    reviewer.classList.add('working')
    show_status("Rendering…")
    try {
      const viz = await vizPromise
      if (ticket !== generation) return
      const source = editor.getValue()
      const cfg = engineOptions()
      const result = ['png','svg'].includes(cfg.format) ? viz.renderSVGElement(source, cfg) : viz.render(source,cfg)
      if (result.status && result.status !== 'success') throw result.errors[0]
      const graph = notes.parse(viz, source, cfg.engine)
      GraphvizOnline.dispatchEvent(new CustomEvent('updateOutput', {detail:{result}}))
      rawEl.disabled = cfg.format !== 'svg'
      document.querySelector('#raw').classList.toggle('disabled',rawEl.disabled)
      notes.unmount()
      reviewer.replaceChildren(errorEl)
      reviewer.classList.remove('working','error')
      downloadBtn.removeAttribute('href')
      let svg = null
      if (cfg.format === 'svg' || cfg.format === 'png') {
        const xml = new XMLSerializer().serializeToString(result)
        const url = 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(xml)
        if (cfg.format==='png') {
          svgXmlToImage(url, (err,img)=>{
            if (ticket!==generation) return
            if(err) return show_error(err)
            img.alt = graph.name || "Graph"
            downloadBtn.href=img.src
            downloadBtn.download='graphviz.png'
            reviewer.append(img)
          })
        } else {
          downloadBtn.href=url
          downloadBtn.download='graphviz.svg'
          if (rawEl.checked) appendText(xml)
          else {
            svg=result
            reviewer.append(svg)
          }
        }
      } else {
        appendText(result.output)
        downloadBtn.href="data:text/plain;charset=utf-8,"+encodeURIComponent(result.output)
        downloadBtn.download="graphviz."+cfg.format
      }
      notes.mount(graph, svg)
      show_status("")
      const event = new Event("updateState", {cancelable:true})
      GraphvizOnline.dispatchEvent(event)
      if (!event.defaultPrevented) notes.updateURL(historic)
    } catch (error) {
      if (ticket===generation) show_error(error)
    }
  }

  function appendText(value) {
    const pre = document.createElement("pre")
    pre.id='text'
    pre.textContent=value
    reviewer.append(pre)
  }

  editor.setTheme("ace/theme/twilight")
  editor.getSession().setMode("ace/mode/dot")
  editor.setOptions({fontSize:14,showPrintMargin:false,showFoldWidgets:true})
  editor.renderer.setPadding(12)
  editor.renderer.setScrollMargin(14,14)
  editor.getSession().setValueAndRenderGraphImmediately = value => {
    editor.setValue(value,-1)
    renderGraph()
  }
  editor.getSession().on("change", ()=>{
    clearTimeout(lastHD)
    generation++
    downloadBtn.removeAttribute('href')
    lastHD = setTimeout(renderGraph,350)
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
        return (gutterPad + row).slice(-gutterChars);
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

  document.documentElement.classList.add('ready');

  editor.resize(true)
  notes.start(params)
})(document);
