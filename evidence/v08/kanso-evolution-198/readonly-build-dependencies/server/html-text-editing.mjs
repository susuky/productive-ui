// A text session shares one native editing host across adjacent paragraphs.
// DOM changes stay local until the session commits, so Enter never waits for
// a source/iframe round trip before accepting the next character.
export function installTextEditing({canEdit, cleanMarkup, rememberChildren, generatedInfo, generatedTarget, idForGenerated, tabStops}) {
  const leafSelector = "p,h1,h2,h3,h4,h5,h6,blockquote,li";
  const editorAttrs = ["contenteditable", "role", "aria-label", "aria-multiline", "tabindex", "data-kanso-editing", "data-kanso-text-root"];
  const plain = el => el && el.matches(leafSelector) && !el.closest("[data-kanso-widget]") &&
    !el.querySelector("p,h1,h2,h3,h4,h5,h6,blockquote,ul,ol,button,input,select,textarea,script,style,iframe,canvas,svg,video,audio,[data-kanso-widget]") && (!el.querySelector("img")||Boolean(el.textContent.trim()));
  const block = el => plain(el) || el?.matches("ul,ol") && el.children.length && [...el.children].every(child => child.matches("li") && plain(child));
  const strip = el => {
    for (const node of [el, ...el.querySelectorAll("*")]) {
      for (const attr of [...node.attributes]) if (/^data-kanso-(node|editable|empty|editing|source|visual-key|visual-created|text-root)$/.test(attr.name)) node.removeAttribute(attr.name);
    }
    return el;
  };
  const neighbor = (el, direction) => {
    let node = el[direction];
    while (node && (node.nodeType === 8 || node.nodeType === 3 && !node.textContent.trim())) node = node[direction];
    return node?.nodeType === 1 ? node : null;
  };
  const start = element => {
    if (!plain(element) || generatedInfo.get(element)?.rich === false) return null;
    const origin = element.matches("li") ? element.parentElement : element;
    const root = origin.parentElement;
    if (!root || !block(origin) || root.closest("[data-kanso-widget],button,a,summary,nav,[role=navigation]")) return null;
    const isGenerated = el => Boolean(generatedInfo.has(el) || !el.dataset.kansoNode ||
      el.matches("ul,ol") && [...el.children].some(child=>generatedInfo.has(child)));
    const eligible = el => block(el) && (isGenerated(el) || [...(el.matches("ul,ol") ? el.children : [el])].every(canEdit)) &&
      [...(el.matches("ul,ol") ? el.children : [el])].every(child=>generatedInfo.get(child)?.rich !== false);
    let first = origin, last = origin;
    while (eligible(neighbor(first, "previousSibling"))) first = neighbor(first, "previousSibling");
    while (eligible(neighbor(last, "nextSibling"))) last = neighbor(last, "nextSibling");
    const before = first.previousSibling, after = last.nextSibling;
    const region = () => {
      const nodes = [];
      for (let node = before ? before.nextSibling : root.firstChild; node && node !== after; node = node.nextSibling) nodes.push(node);
      return nodes;
    };
    const originalNodes = region();
    const roots = () => region().filter(node => node.nodeType === 1);
    const initialRoots = roots();
    const hasGenerated=initialRoots.some(isGenerated);
    const leaves = () => roots().flatMap(el => el.matches("ul,ol") ? [...el.querySelectorAll("li")] : [el]);
    const originals = new Map(), attributes = new Map(), identities = new Map(), nodeOwners = new Map();
    const rememberAttrs = el => { if (!attributes.has(el)) attributes.set(el, Object.fromEntries(editorAttrs.map(name => [name, el.getAttribute(name)]))); };
    const restoreAttrs = () => {
      for (const [el, values] of attributes) for (const [name, value] of Object.entries(values)) value == null ? el.removeAttribute(name) : el.setAttribute(name, value);
    };
    const restoreSemantics = el => {
      const values=attributes.get(el);if(!values)return;
      for(const name of ["role","aria-label","aria-multiline","data-kanso-editing"])
        values[name]==null?el.removeAttribute(name):el.setAttribute(name,values[name]);
    };
    for (const el of initialRoots) {
      const generated=isGenerated(el);
      for (const node of [el, ...el.querySelectorAll("*")]) {
        if (node.id && !identities.has(node.id)) identities.set(node.id, node);
        if (!node.dataset.kansoNode && (node === el || node.matches(leafSelector))) node.dataset.kansoNode = idForGenerated(node);
        if(node.dataset.kansoNode)nodeOwners.set(node.dataset.kansoNode,node);
        if (tabStops.has(node)) {
          const previous = tabStops.get(node);
          rememberAttrs(node);
          attributes.get(node).tabindex = previous;
        }
      }
      const target = hasGenerated ? generatedTarget(el) : null;
      originals.set(el, {id:el.dataset.kansoNode, html:strip(el.cloneNode(true)).outerHTML, generated, target, restore:rememberChildren(el)});
    }
    // Every generated sibling in the shared host needs its own locator for
    // subsequent edits and the content outline, including untouched siblings.
    for(const root of initialRoots)if(originals.get(root).generated)
      for(const el of [root,...(root.matches("ul,ol")?[...root.querySelectorAll("li")]:[])])if(!generatedInfo.has(el))
        generatedInfo.set(el,{target:{...generatedTarget(el),rendered:true},rich:true,rendered:true});
    const leafState = leaves().map(el => ({el, html:cleanMarkup(el), id:el.dataset.kansoNode,
      generated:generatedInfo.get(el)?.target || null}));
    const serialize = el => {
      const copy = el.cloneNode(true), nodes = [el, ...el.querySelectorAll("*")], copies = [copy, ...copy.querySelectorAll("*")];
      nodes.forEach((node, index) => {
        const attrs = attributes.get(node);
        if (attrs) for (const [name, value] of Object.entries(attrs)) value == null ? copies[index].removeAttribute(name) : copies[index].setAttribute(name,value);
        else {
          copies[index].removeAttribute("contenteditable");
          if (copies[index].getAttribute("aria-label") === "編輯文字") for (const name of ["role","aria-label","aria-multiline","tabindex"]) copies[index].removeAttribute(name);
        }
      });
      return {html:strip(copy).outerHTML, nodeIds:nodes.map(node => node.dataset.kansoNode || null), key:originals.get(el)?.target?.visual?.key};
    };
    // Capture the clean originals after restoring the editor's temporary tab stops.
    for (const [el, original] of originals) original.html = serialize(el).html;
    const contains = node => node === root || roots().some(el => el === node || el.contains(node));
    const normalize = () => {
      for(const [id,original] of identities) {
        const owner=original.isConnected ? original : roots().flatMap(top=>[top,...top.querySelectorAll("*")]).find(el=>el.dataset.kansoNode && el.dataset.kansoNode===original.dataset.kansoNode);
        if(owner && !owner.id)owner.id=id;
      }
      const seen = new Map();
      for (const top of roots()) for (const el of [top, ...top.querySelectorAll("*")]) {
        if (el.id) {
          const owner = identities.get(el.id);
          if (owner?.isConnected && owner !== el || seen.has(el.id)) el.removeAttribute("id");
          else seen.set(el.id, el);
        }
      }
      const nodeIds = new Set();
      for (const top of roots()) for (const el of [top, ...top.querySelectorAll("*")]) {
        const owner=nodeOwners.get(el.dataset.kansoNode);
        if (el.dataset.kansoNode && (owner?.isConnected && owner!==el || nodeIds.has(el.dataset.kansoNode))) {
          el.removeAttribute("data-kanso-node");el.removeAttribute("data-kanso-visual-key");el.removeAttribute("data-kanso-visual-created");
          el.removeAttribute("data-kanso-source");el.removeAttribute("data-kanso-editing");el.removeAttribute("contenteditable");
          if(el.getAttribute("aria-label")==="編輯文字")for(const name of ["role","aria-label","aria-multiline","tabindex"])el.removeAttribute(name);
        }
        if (el.dataset.kansoNode) nodeIds.add(el.dataset.kansoNode);
      }
      for (const el of leaves()) {
        if (!el.dataset.kansoNode) el.dataset.kansoNode = idForGenerated(el);
        el.dataset.kansoEditable = "true";
        el.removeAttribute("data-kanso-empty");
        // New leaves are classified when the structural transaction commits.
      }
    };
    const restore = () => {
      for (const node of region()) node.remove();
      for (const node of originalNodes) root.insertBefore(node, after);
      for (const state of originals.values()) state.restore();
    };
    const changed = () => {
      const current = roots();
      return current.length !== initialRoots.length || current.some((el,index) => el !== initialRoots[index] || serialize(el).html !== originals.get(el).html);
    };
    const bounds = () => {
      const items=roots();if(!items.length)return null;
      const range=document.createRange();range.setStartBefore(items[0]);range.setEndAfter(items.at(-1));return range;
    };
    const clampSelection = () => {
      const selection=getSelection(),limit=bounds();if(!selection?.rangeCount||!limit)return;
      const range=selection.getRangeAt(0);
      if(!root.contains(range.startContainer)||!root.contains(range.endContainer))return;
      const start=limit.comparePoint(range.startContainer,range.startOffset),end=limit.comparePoint(range.endContainer,range.endOffset);
      if(!start&&!end)return;
      const next=range.cloneRange();
      if(start<0)next.setStart(limit.startContainer,limit.startOffset);
      if(end>0)next.setEnd(limit.endContainer,limit.endOffset);
      if(start>0||end<0){next.selectNodeContents(start>0?roots().at(-1):roots()[0]);next.collapse(start<0);}
      selection.removeAllRanges();selection.addRange(next);
    };
    const beforeInput = event => {
      clampSelection();
      const selection=getSelection();if(!selection?.isCollapsed||!selection.rangeCount)return;
      const type=event.inputType||"";
      if(!/^delete.*(?:Backward|Forward)$/.test(type))return;
      const limit=bounds(),caret=selection.getRangeAt(0);if(!limit||!contains(caret.startContainer))return;
      const part=limit.cloneRange(),backward=type.endsWith("Backward");
      if(backward)part.setEnd(caret.startContainer,caret.startOffset);else part.setStart(caret.endContainer,caret.endOffset);
      const leaf=(caret.startContainer.nodeType===1?caret.startContainer:caret.startContainer.parentElement)?.closest(leafSelector);
      const items=leaves(),edge=backward?items[0]:items.at(-1);
      if(leaf===edge && !part.toString() && !part.cloneContents().querySelector("br") && !(backward&&leaf?.matches("li")))event.preventDefault();
    };
    const plan = selection => {
      normalize();
      const current = roots(), output = current.map(serialize);
      if (current.length === initialRoots.length && current.every((el,index) => el === initialRoots[index])) {
        const nowLeaves = leaves();
        if (nowLeaves.length === leafState.length && nowLeaves.every((el,index) => el === leafState[index].el)) {
          const operations = leafState.filter(item => cleanMarkup(item.el) !== item.html).map(item => ({kind:"rich-text",id:item.id,value:cleanMarkup(item.el),
            linkIds:[...item.el.querySelectorAll("a")].map(a => a.dataset.kansoNode || null), ...(item.generated ? {generated:item.generated} : {})}));
          if (operations.length || output.every((item,index) => item.html === originals.get(initialRoots[index]).html)) return {operations};
        }
      }
      let left = 0, oldRight = initialRoots.length, newRight = current.length;
      while (left < oldRight && left < newRight && current[left] === initialRoots[left] && output[left].html === originals.get(initialRoots[left]).html) left++;
      while (oldRight > left && newRight > left && current[newRight-1] === initialRoots[oldRight-1] && output[newRight-1].html === originals.get(initialRoots[oldRight-1]).html) {oldRight--;newRight--;}
      if (left === oldRight && left === newRight) return {operations:[]};
      if (left === oldRight) { if (left) left--; else {oldRight++;newRight++;} }
      const replacedRoots=initialRoots.slice(left,oldRight), replaced = replacedRoots.map(el => originals.get(el));
      const generated=replaced.some(item=>item.generated);
      const operation = {kind:"text-range",selection,id:replaced[0].id,ids:replaced.map(item => item.id),blocks:output.slice(left,newRight),
        ...(generated ? {generated:{...replaced[0].target,rendered:true},targets:replaced.map(item => item.target.visual)} : {})};
      return {operations:[operation],generated,replacedRoots};
    };
    const finish = (commit,selection) => {
      if(!commit){restoreAttrs();restore();return [];}
      const result=plan(selection);
      restoreAttrs();
      if(result.generated) {
        // The rendered runtime replays the structural operation on original
        // nodes, including any authored sibling involved in this transaction.
        restore();
        for(const el of result.replacedRoots)if(!generatedInfo.has(el))
          generatedInfo.set(el,{target:{...originals.get(el).target,rendered:true},rich:true,rendered:true});
      }
      // Authored changes are already visible. Keep the actual edited nodes
      // in place; the live source patch reconciles their source identities.
      return result.operations;
    };
    rememberAttrs(root); root.setAttribute("contenteditable","true");root.setAttribute("data-kanso-text-root","");
    root.setAttribute("role","textbox");root.setAttribute("aria-label","編輯文字");root.setAttribute("aria-multiline","true");
    for (const child of root.children) if (!initialRoots.includes(child)) {rememberAttrs(child);child.setAttribute("contenteditable","false");}
    document.execCommand("defaultParagraphSeparator",false,"p");
    return {root,contains,normalize,plan,finish,changed,rememberAttrs,restoreSemantics,leaves,roots,clampSelection,beforeInput};
  };
  return {start};
}
