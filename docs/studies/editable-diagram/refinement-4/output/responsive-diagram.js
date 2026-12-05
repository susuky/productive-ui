(() => {
  const model = {"title": "From PDF to cited answer", "description": "A document-reading app with two views of the same services. Readers sign in with Google, upload PDFs, search the library and ask about a selected document. Ingestion stores metadata and the original PDF, then queues extraction and indexes page passages. Questions retrieve those passages through the API; the LLM returns citations through the API to the web app. Citations open the original PDF at its source page.", "nodes": [{"id": "reader", "component": "reader", "label": "Reader", "kind": "person", "detail": [], "flows": ["upload", "ask"], "x": 40, "y": 110, "w": 200, "h": 90}, {"id": "web", "component": "web", "label": "Web app", "kind": "app", "detail": ["Upload \u00b7 search \u00b7 ask"], "flows": ["upload", "ask"], "x": 370, "y": 110, "w": 250, "h": 90}, {"id": "google", "component": "google", "label": "Google", "kind": "external", "detail": ["Sign-in provider"], "flows": ["upload", "ask"], "x": 750, "y": 110, "w": 210, "h": 90}, {"id": "api", "component": "api", "label": "API", "kind": "app", "detail": ["Document ops"], "flows": ["upload"], "x": 40, "y": 330, "w": 200, "h": 90}, {"id": "original", "component": "original", "label": "Object storage", "kind": "document", "detail": ["Original PDF"], "flows": ["upload", "ask"], "x": 370, "y": 330, "w": 250, "h": 90}, {"id": "postgres", "component": "postgres", "label": "PostgreSQL", "kind": "store", "detail": ["PDF metadata"], "flows": ["upload"], "x": 750, "y": 330, "w": 210, "h": 90}, {"id": "queue", "component": "queue", "label": "Job queue", "kind": "service", "detail": ["Parsing jobs"], "flows": ["upload"], "x": 40, "y": 540, "w": 200, "h": 80}, {"id": "worker", "component": "worker", "label": "Worker", "kind": "service", "detail": ["Extract PDF text"], "flows": ["upload"], "x": 370, "y": 540, "w": 250, "h": 80}, {"id": "index", "component": "index", "label": "Search index", "kind": "store", "detail": ["Page passages"], "flows": ["upload"], "x": 750, "y": 540, "w": 210, "h": 80}, {"id": "api-ask", "component": "api", "label": "API", "kind": "app", "detail": ["Selected PDF"], "flows": ["ask"], "x": 40, "y": 770, "w": 200, "h": 120}, {"id": "llm", "component": "llm", "label": "LLM", "kind": "external", "detail": ["External model"], "flows": ["ask"], "x": 750, "y": 770, "w": 210, "h": 120}, {"id": "index-ask", "component": "index", "label": "Search index", "kind": "store", "detail": ["Page passages"], "flows": ["ask"], "x": 40, "y": 1030, "w": 200, "h": 90}, {"id": "web-answer", "component": "web", "label": "Web app", "kind": "app", "detail": ["Answer + citations"], "flows": ["ask"], "x": 370, "y": 1030, "w": 250, "h": 90}, {"id": "sources", "component": "sources", "dataSource": "original", "label": "PDF pages", "kind": "artifact", "detail": ["Original PDF"], "flows": ["ask"], "x": 750, "y": 1030, "w": 210, "h": 90}], "edges": [{"id": "use", "from": "reader", "to": "web", "label": ["Use"], "points": [[240, 155], [370, 155]], "flows": ["upload", "ask"], "role": "neutral"}, {"id": "auth", "from": "web", "to": "google", "label": ["Sign in"], "points": [[620, 155], [750, 155]], "flows": ["upload", "ask"], "role": "neutral", "both": true}, {"id": "requests", "from": "web", "to": "api", "label": ["Requests"], "points": [[495, 200], [495, 240], [350, 240], [10, 240], [10, 375], [40, 375]], "flows": ["upload"], "role": "neutral"}, {"id": "metadata", "from": "api", "to": "postgres", "label": ["Save metadata"], "points": [[140, 330], [140, 305], [855, 305], [855, 330]], "flows": ["upload"], "role": "upload"}, {"id": "store", "from": "api", "to": "original", "label": ["Save PDF"], "points": [[240, 375], [370, 375]], "flows": ["upload"], "role": "upload"}, {"id": "enqueue", "from": "api", "to": "queue", "label": ["Enqueue"], "points": [[140, 420], [140, 540]], "flows": ["upload"], "role": "upload"}, {"id": "consume", "from": "queue", "to": "worker", "label": ["Consume"], "points": [[240, 580], [370, 580]], "flows": ["upload"], "role": "upload"}, {"id": "read", "from": "original", "to": "worker", "label": ["Read PDF"], "points": [[495, 420], [495, 540]], "flows": ["upload"], "role": "upload"}, {"id": "indexing", "from": "worker", "to": "index", "label": ["Index", "pages"], "points": [[620, 580], [750, 580]], "flows": ["upload"], "role": "upload"}, {"id": "retrieve", "from": "api-ask", "to": "index-ask", "label": ["Retrieve", "passages"], "points": [[105, 890], [105, 1030]], "flows": ["ask"], "role": "ask", "both": true}, {"id": "question", "from": "api-ask", "to": "llm", "label": ["Question + passages"], "points": [[240, 805], [750, 805]], "flows": ["ask"], "role": "ask"}, {"id": "answer", "from": "llm", "to": "api-ask", "label": ["Answer + citations"], "points": [[750, 865], [240, 865]], "flows": ["ask"], "role": "ask"}, {"id": "deliver", "from": "api-ask", "to": "web-answer", "label": ["Answer + links"], "points": [[190, 890], [190, 965], [495, 965], [495, 1030]], "flows": ["ask"], "role": "ask"}, {"id": "open-source", "from": "web-answer", "to": "sources", "label": ["Open page"], "points": [[620, 1075], [750, 1075]], "flows": ["ask"], "role": "ask"}], "groups": [{"id": "ingestion", "label": "Upload & parse", "members": ["api", "postgres", "original", "queue", "worker", "index"]}, {"id": "answering", "label": "Ask & cite", "members": ["api-ask", "index-ask", "llm", "web-answer", "sources"]}], "canvas": {"width": 1000, "height": 1180}, "viewNote": "API, web app and search index are repeated in the question view; each instance identifies the same component.", "legend": {"upload": "Upload & parse", "ask": "Ask & cite", "neutral": "Reader, identity and API traffic"}};
  const canvas = document.querySelector('.canvas');
  const svg = canvas ? canvas.querySelector('svg') : document.documentElement;
  if (!svg || svg.localName !== 'svg') return;
  const ns = 'http://www.w3.org/2000/svg';
  const measureCanvas = document.createElementNS('http://www.w3.org/1999/xhtml', 'canvas');
  const context = measureCanvas.getContext('2d');
  const texts = new Map([...svg.querySelectorAll('text')].map(el => [el.id, {
    el, original: [...el.querySelectorAll('tspan')].map(t => t.textContent).join('\n') || el.textContent
  }]));
  const byId = id => svg.querySelector('#' + id);
  const attr = (el, values) => Object.entries(values).forEach(([key, value]) => {
    if (el.getAttribute(key) !== String(value)) el.setAttribute(key, value);
  });
  function metrics(id) {
    const entry = texts.get(id), style = getComputedStyle(entry.el);
    const font = parseFloat(style.fontSize);
    const line = style.lineHeight === 'normal' ? font * 1.5 : parseFloat(style.lineHeight);
    return {entry, font, line, style};
  }
  function widthOf(id, value) {
    const m = metrics(id);
    context.font = m.style.fontStyle + ' ' + m.style.fontWeight + ' ' + m.font + 'px ' + m.style.fontFamily;
    return context.measureText(value).width;
  }
  function wrapped(id, width) {
    const m = metrics(id), lines = [];
    for (const paragraph of m.entry.original.split('\n')) {
      let line = '';
      for (const word of paragraph.split(/\s+/).filter(Boolean)) {
        const next = line ? line + ' ' + word : word;
        if (line && widthOf(id, next) > width) { lines.push(line); line = word; }
        else line = next;
      }
      lines.push(line);
    }
    return {...m, lines, width: Math.max(...lines.map(line => widthOf(id, line))), height: lines.length * m.line};
  }
  function text(id, x, y, width, center = false) {
    const m = wrapped(id, width);
    attr(m.entry.el, {x, y: y + m.font, 'text-anchor': center ? 'middle' : 'start', 'aria-label': m.entry.original.replace(/\n/g, ' ')});
    const spans = m.lines.map((line, i) => {
      const span = document.createElementNS(ns, 'tspan');
      attr(span, {x, dy: i ? m.line : 0});
      span.textContent = line;
      return span;
    });
    m.entry.el.replaceChildren(...spans);
    return m;
  }
  function longestWord(id) {
    return Math.max(...texts.get(id).original.split(/\s+/).map(word => widthOf(id, word)));
  }
  const rows = [
    ['reader', 'web', 'google'],
    ['api', 'original', 'postgres'],
    ['queue', 'worker', 'index'],
    ['api-ask', null, 'llm'],
    ['index-ask', 'web-answer', 'sources']
  ];
  const nodes = new Map(model.nodes.map(node => [node.id, node]));
  let revision = 0, scheduled = false, currentLayout;
  function layout() {
    scheduled = false;
    const pad = 24, inset = 18;
    const labelGap = ids => Math.max(112, ...ids.map(id => Math.max(...texts.get(id + '-label').original.split('\n').map(line => widthOf(id + '-label', line))) + 32));
    const gaps = [labelGap(['use', 'store', 'consume']), Math.max(112, ...['auth', 'indexing', 'open-source'].map(id => longestWord(id + '-label') + 32))];
    const minWidths = [0, 0, 0];
    rows.forEach(row => row.forEach((id, col) => {
      if (!id) return;
      if (id === 'reader') minWidths[col] = Math.max(minWidths[col], 72 + widthOf('reader-label', 'Reader') + inset);
      else {
        const ids = [id + '-title', ...nodes.get(id).detail.map((_, i) => id + '-detail-' + i)];
        minWidths[col] = Math.max(minWidths[col], ...ids.map(tid => longestWord(tid) + inset * 2));
      }
    }));
    const header = document.querySelector('header');
    const available = canvas && canvas.clientWidth ? canvas.clientWidth - 48 : Math.max(1000, innerWidth - 48);
    const minimum = pad * 2 + gaps[0] + gaps[1] + minWidths.reduce((a, b) => a + b, 0);
    const target = canvas?.classList.contains('actual') ? 1000 : available;
    const W = Math.ceil(Math.max(minimum, target));
    const extra = (W - minimum) / 3;
    const widths = minWidths.map(w => w + extra);
    const xs = [pad, pad + widths[0] + gaps[0], pad + widths[0] + gaps[0] + widths[1] + gaps[1]];
    function nodeHeight(id, col) {
      if (!id) return 0;
      if (id === 'reader') return Math.max(96, metrics('reader-label').line + inset * 2);
      return inset * 2 + wrapped(id + '-title', widths[col] - inset * 2).height +
        nodes.get(id).detail.reduce((height, _, i) => height + wrapped(id + '-detail-' + i, widths[col] - inset * 2).height + 3, 0);
    }
    const heights = rows.map(row => Math.max(...row.map((id, col) => nodeHeight(id, col))));
    const title = text('title', pad, 20, W - pad * 2);
    const headerY = 20 + title.height + 16;
    attr(byId('header-line'), {points: pad + ',' + headerY + ' ' + (W - pad) + ',' + headerY});
    const y0 = headerY + 24;
    const requestY = y0 + heights[0] + 24 + metrics('requests-label').line / 2;
    const ingestionY = requestY + metrics('requests-label').line / 2 + 24;
    const ingestionHeading = text('ingest-step', pad + 12, ingestionY + 16, W - pad * 2 - 24);
    const metadataY = ingestionY + 16 + ingestionHeading.height + 18 + metrics('metadata-label').line / 2;
    const y1 = metadataY + metrics('metadata-label').line / 2 + 20;
    const ingestGap = Math.max(76, metrics('enqueue-label').line + 36, metrics('read-label').line + 36);
    const y2 = y1 + heights[1] + ingestGap;
    const ingestionBottom = y2 + heights[2] + 22;
    const answerY = ingestionBottom + 36;
    const answerHeading = text('answer-step', pad + 12, answerY + 16, W - pad * 2 - 24);
    heights[3] = Math.max(heights[3], metrics('question-label').line + metrics('answer-label').line + 48);
    const y3 = answerY + 16 + answerHeading.height + 22;
    const retrieveWidth = widths[0] * .64;
    const askGap = Math.max(104, wrapped('retrieve-label', retrieveWidth).height + 48, metrics('deliver-label').line + 64);
    const y4 = y3 + heights[3] + askGap;
    const answerBottom = y4 + heights[4] + 22;
    const footer = text('footer-text', pad, answerBottom + 22, W - pad * 2);
    const H = Math.ceil(answerBottom + 22 + footer.height + 20);
    attr(svg, {width: W, height: H, viewBox: '0 0 ' + W + ' ' + H});
    attr(byId('canvas'), {width: W, height: H});
    attr(byId('ingestion-panel'), {x: pad - 12, y: ingestionY, width: W - pad * 2 + 24, height: ingestionBottom - ingestionY});
    attr(byId('answer-panel'), {x: pad - 12, y: answerY, width: W - pad * 2 + 24, height: answerBottom - answerY});
    const positions = new Map();
    const ys = [y0, y1, y2, y3, y4];
    rows.forEach((row, r) => row.forEach((id, c) => {
      if (!id) return;
      const x = xs[c], y = ys[r], w = widths[c], h = heights[r];
      positions.set(id, {x, y, w, h, right: x + w, bottom: y + h, cx: x + w / 2, cy: y + h / 2});
      attr(byId(id), {x, y, width: w, height: h});
      if (id === 'reader') {
        attr(byId('reader-head'), {cx: x + 31, cy: y + h / 2 - 18, rx: 12.5, ry: 12.5});
        attr(byId('reader-shoulders'), {points: [[x+7,y+h/2+20],[x+7,y+h/2+12],[x+14,y+h/2+2],[x+48,y+h/2+2],[x+55,y+h/2+12],[x+55,y+h/2+20]].map(p=>p.join(',')).join(' ')});
        text('reader-label', x + 72, y + (h - metrics('reader-label').line) / 2, w - 72);
      } else {
        let top = y + inset;
        top += text(id + '-title', x + inset, top, w - inset * 2).height + 3;
        nodes.get(id).detail.forEach((_, i) => { top += text(id + '-detail-' + i, x + inset, top, w - inset * 2).height + 3; });
      }
    }));
    const p = id => positions.get(id);
    function edge(id, points, cx, cy, width) {
      attr(byId(id), {points: points.map(p => p.join(',')).join(' ')});
      const label = wrapped(id + '-label', width);
      text(id + '-label', cx, cy - label.height / 2, width, true);
      const mask = byId('label-mask-' + id);
      attr(mask, {width: W, height: H});
      attr(mask.children[0], {width: W, height: H});
      attr(mask.children[1], {x: cx - label.width / 2 - 6, y: cy - label.height / 2 - 4, width: label.width + 12, height: label.height + 8});
    }
    function horizontal(id, from, to, width) {
      edge(id, [[from.right, from.cy],[to.x,to.cy]], (from.right + to.x)/2, from.cy, width);
    }
    horizontal('use', p('reader'), p('web'), gaps[0] - 20);
    horizontal('auth', p('web'), p('google'), gaps[1] - 20);
    edge('requests', [[p('web').cx,p('web').bottom],[p('web').cx,requestY],[4,requestY],[4,p('api').cy],[p('api').x,p('api').cy]], (p('web').cx+4)/2, requestY, p('web').cx - 28);
    edge('metadata', [[p('api').cx,p('api').y],[p('api').cx,metadataY],[p('postgres').cx,metadataY],[p('postgres').cx,p('postgres').y]], (p('api').cx+p('postgres').cx)/2, metadataY, W/2);
    horizontal('store', p('api'), p('original'), gaps[0] - 20);
    edge('enqueue', [[p('api').cx,p('api').bottom],[p('queue').cx,p('queue').y]], p('api').cx, (p('api').bottom+p('queue').y)/2, widths[0] - 24);
    edge('read', [[p('original').cx,p('original').bottom],[p('worker').cx,p('worker').y]], p('original').cx, (p('original').bottom+p('worker').y)/2, widths[1] - 24);
    horizontal('consume', p('queue'), p('worker'), gaps[0] - 20);
    horizontal('indexing', p('worker'), p('index'), gaps[1] - 20);
    const ask = p('api-ask'), llm = p('llm');
    const relationWidth = llm.x - ask.right - 28;
    edge('question', [[ask.right,ask.y+ask.h/3],[llm.x,llm.y+llm.h/3]], (ask.right+llm.x)/2, ask.y+ask.h/3, relationWidth);
    edge('answer', [[llm.x,llm.y+llm.h*2/3],[ask.right,ask.y+ask.h*2/3]], (ask.right+llm.x)/2, ask.y+ask.h*2/3, relationWidth);
    const retrieveX = ask.x + ask.w * .32;
    edge('retrieve', [[retrieveX,ask.bottom],[retrieveX,p('index-ask').y]], retrieveX, (ask.bottom+p('index-ask').y)/2, retrieveWidth);
    const deliverX = ask.x + ask.w * .84, deliverY = ask.bottom + askGap * .6;
    edge('deliver', [[deliverX,ask.bottom],[deliverX,deliverY],[p('web-answer').cx,deliverY],[p('web-answer').cx,p('web-answer').y]], (deliverX+p('web-answer').cx)/2, deliverY, p('web-answer').cx - deliverX - 24);
    horizontal('open-source', p('web-answer'), p('sources'), gaps[1] - 20);
    currentLayout = {width: W, height: H, ingestionY, answerY, nodes: Object.fromEntries(positions)};
    revision++;
    if (canvas) {
      canvas.dataset.layoutRevision = String(revision);
      canvas.dataset.diagramWidth = String(W);
      if (header) {
        const value = header.getBoundingClientRect().height + 'px';
        if (canvas.style.getPropertyValue('--header-height') !== value) canvas.style.setProperty('--header-height', value);
      }
    } else svg.dataset.layoutRevision = String(revision);
    svg.dispatchEvent(new CustomEvent('diagramlayout', {detail: currentLayout}));
  }
  function schedule() { if (!scheduled) { scheduled = true; requestAnimationFrame(layout); } }
  new MutationObserver(records => {
    if (records.some(record => record.attributeName === 'style')) schedule();
  }).observe(document.documentElement, {attributes:true, subtree:true, attributeFilter:['style']});
  window.addEventListener('resize', schedule);
  window.addEventListener('diagramlayoutchange', schedule);
  if (canvas) {
    new ResizeObserver(schedule).observe(canvas);
    document.querySelectorAll('[data-path]').forEach(button => button.addEventListener('click', () => {
      const flow = button.dataset.path;
      const top = flow === 'ask' ? currentLayout.answerY - 12 : flow === 'upload' ? currentLayout.ingestionY - 12 : 0;
      canvas.scrollTo({top, left:0, behavior:'instant'});
    }));
  }
  layout();
  document.fonts?.ready.then(schedule);
})();
