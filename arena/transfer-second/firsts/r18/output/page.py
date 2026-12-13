from pathlib import Path
p=Path('input/product/index.html').read_text()
def part(a,b):return p[p.index(a):p.index(b,p.index(a))]
def button(id,icon,label='',title=''):
    title=title or label
    return f'<button id="{id}" aria-label="{title}" title="{title}"><i data-icon="{icon}"></i>{f"<span>{label}</span>" if label else ""}</button>'
def close():return '<button class="close" aria-label="Close dialog" onclick="this.closest(\'dialog\').close()"><i data-icon="x"></i></button>'
Path('site/index.html').write_text(f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1,interactive-widget=resizes-content">
<title>Graphviz Online</title>
<link rel="stylesheet" href="style.css">
</head>
<body>
<header id="options">
<div class="brand"><svg aria-hidden="true" width="28" height="28" viewBox="0 0 30 30"><rect width="30" height="30" rx="8" fill="#2855cc"/><path stroke="white" stroke-width="2" fill="none" d="M8 8h7q7 0 7 7M8 8v7q0 7 7 7h7"/><g fill="white"><circle cx="8" cy="8" r="3.3"/><circle cx="22" cy="15" r="3.3"/><circle cx="22" cy="22" r="2.1"/></g></svg><b>Graphviz <span>Online</span></b></div>
<div id="editor-toggle">{button('toggle-btn','code','Editor','Toggle DOT editor')}</div>
{button('settings','sliders','','Layout and output settings')}
<div id="controls">
{part('<label id="engine">','<label>\n        <a').replace('Engine:','Engine').replace('Format:','Format').replace('Show raw output','Raw').replace('<input type="checkbox"','<input aria-label="Show raw output" type="checkbox"')}
<a id="github-link" aria-label="Graphviz Online on GitHub" title="Graphviz Online on GitHub" target="_blank" href="https://github.com/dreampuf/GraphvizOnline"></a>
</div>
<div id="actions">
<a id="download" title="Download" aria-label="Download"><i data-icon="download"></i><span>Download</span></a>
{button('share','share','Share')}
</div>
</header>
<div id="workspace">
<aside id="editor-pane" aria-label="DOT editor">
<div class="filebar"><i data-icon="file"></i><b id="fileName">exhibit.dot</b><span id="linecount"></span>{button('saveDot','download','','Download DOT source')}</div>
<pre id="editor">{Path('input/exhibit.dot').read_text()}</pre>
<div class="codefoot"><span id="status" role="status"></span><span id="cursor"></span><span>DOT</span></div>
</aside>
<div id="splitter" tabindex="0" aria-label="Editor width" role="separator" aria-orientation="vertical" aria-valuenow="32"></div>
<main id="review-pane">
<div id="graphbar">
<button id="browse" aria-label="Find a node" title="Find a node"><i data-icon="search"></i><span>Find node</span></button>
<span id="graphname"></span><span id="counts"></span>
<button id="notes" title="Browse all notes"><i data-icon="note"></i>Notes <b id="noteCount">0</b></button>
</div>
<div id="canvas">
<div id="review"></div>
<div id="error" role="alert" hidden></div>
<div id="zoom">
{button('minus','minus','','Zoom out')}<button id="scale" title="Reset zoom" aria-label="Reset zoom">100%</button>{button('plus','plus','','Zoom in')}{button('fit','fit','','Fit graph')}{button('reveal','locate','','Center selected node')}
</div>
</div>
<section id="inspector" aria-label="Selected node" hidden>
<div id="identity">
<div id="history">{button('previous','left','','Previous node')}{button('next','right','','Next node')}</div>
<div id="who"><h1></h1><code id="nodeId"></code><span id="group"></span></div>
{button('source','code','','Find in DOT')}{button('clear','x','','Clear selection')}
</div>
<div id="panel">
<section id="links">
<div class="row"><h2>Connections</h2>
<select aria-label="Trace direction" id="direction"><option value="both">Both ways</option><option value="in">Upstream</option><option value="out">Downstream</option></select>
<select aria-label="Trace depth" id="depth"><option value="1">Direct</option><option value="2">2 hops</option><option value="3">3 hops</option><option value="all">All hops</option></select>
</div>
<div id="paths"></div>
</section>
<section id="journal">
<div class="row"><h2>Notes <span id="localCount"></span></h2><span id="recordState" role="status"></span></div>
<div id="entries"></div>
<form id="compose">
<textarea rows="2" id="note" aria-label="Node note" placeholder="Write a note…" spellcheck="true"></textarea>
<div class="row"><span id="draftState"></span><button type="button" id="cancel" hidden>Cancel</button><button id="save" class="primary">Save note</button></div>
</form>
</section>
</div>
</section>
</main>
</div>
<dialog id="picker" aria-labelledby="pickerTitle"><div class="row"><h2 id="pickerTitle">Find a node</h2>{close()}</div><input type="search" aria-label="Search nodes" placeholder="Search label or DOT ID…" id="query"><div id="results"></div></dialog>
<dialog id="handoff" aria-labelledby="shareTitle">
<div class="row"><h2 id="shareTitle">Share graph</h2>{close()}</div>
<p id="summary"></p>
<fieldset><legend>Include in link</legend>
<label><input type="radio" name="scope" value="workspace" checked>Workspace</label>
<label><input type="radio" name="scope" value="dot">DOT only</label></fieldset>
<p id="scopeInfo"></p><div class="row"><input id="shareurl" readonly aria-label="Share URL"><button id="copy" class="primary">Copy link</button></div>
<div class="row"><span id="copyState" role="status"></span><button id="short" hidden>Shorten via is.gd</button></div>
<hr><h3>Workspace file</h3><p>Move the graph, notes, drafts and current view to another device.</p>
<div class="row wrap">{button('export','download','Export workspace')}{button('import','upload','Import workspace')}<input type="file" accept=".json,application/json" id="openFile" hidden></div>
<div id="importMessage" role="alert"></div><button id="replace" class="primary" hidden>Replace workspace</button>
</dialog>
<div id="notice" role="status" hidden><span></span><button hidden></button></div>
{p[p.index('<script src="ace/ace.js"'):]}""")
