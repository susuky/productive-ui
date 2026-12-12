from pathlib import Path
s=Path("checks/index.html").read_text()
head = s[:s.index('    <div id="in"')].replace('<html>', '<html lang="en">').replace('<title>','<meta name="viewport" content="width=device-width, initial-scale=1">\n    <title>')
scripts=s[s.index('    <script'):].replace('    <script src = "lib/sweetalert.min.js"></script>','')
def i(name):return '<i class="material-icons" aria-hidden="true">'+name+'</i>'
def b(id,desc,icon,txt='',extra=''):
 return f'<button id="{id}" title="{desc}" aria-label="{desc}" {extra}>{i(icon)}{txt}</button>'
def x(id=''):return b(id,'Close','close',extra='type="button" class="close"')
body=f"""
<header id="navbar">
  <a id="logo" href="https://github.com/jbt/markdown-editor"><b>#</b> Markdown Editor</a>
  {b('browse','Chapters and bookmarks (Alt+O)','format_list_bulleted','<span>Chapters</span>', 'aria-controls="navigator"')}
  {b('mark','Add bookmark (Alt+B)','bookmark_border','<span>Bookmark</span>')}
  <span class="space"></span>
  <input id="fileInput" type="file" hidden accept=".md,.mdown,.txt,.markdown,.json">
  <div id="utilities" popover>
    {b('openbutton','Open file','folder_open','<span>Open file</span>')}
    {b('browsersavebutton','Save in browser (Ctrl+S)','save','<span>Save in browser</span>')}
    {b('nightbutton','Night mode','brightness_4','<span>Night mode</span>','aria-pressed="false"')}
    {b('spellbutton','Spell check','spellcheck','<span>Spell check</span>','aria-pressed="false"')}
    {b('sharebutton','Generate shareable link','share','<span>Share link</span>')}
  </div>
  {b('savebutton','Download (Ctrl+Shift+S)','file_download','<span>Download</span>')}
  {b('readbutton','Reading mode (Alt+R)','chrome_reader_mode','<span>Read</span>','aria-pressed="false"')}
  {b('more','More options','more_vert',extra='popovertarget="utilities"')}
</header>
<div id="work">
  <nav id="navigator" aria-label="Document navigation">
    <div class="tabs">
      <button id="chapters" aria-pressed="true">Chapters</button>
      <button id="bookmarks" aria-pressed="false">Bookmarks</button>
      {x('closeNav')}
    </div>
    <div class="search">{i('search')}<input id="filter" aria-label="Filter chapters" type="search" placeholder="Find a chapter" autocomplete="off"></div>
    <button id="addHere">{i('add')} Add bookmark</button>
    <div id="entries"></div>
  </nav>
  <main>
    <section id="in" aria-label="Markdown source"><textarea id="code"># New Document</textarea></section>
    <article id="out" class="markdown-body" tabindex="0" aria-label="Live preview"></article>
  </main>
</div>
<dialog id="drawer" aria-label="Chapters and bookmarks"></dialog>
<dialog id="menu" aria-labelledby="downloadTitle">
  <div class="head"><h2 id="downloadTitle">Download</h2>{x('close-menu')}</div>
  <button id="saveas-markdown">{i('short_text')}Markdown <small>.md</small></button>
  <button id="saveas-html">{i('code')}HTML <small>.html</small></button>
  <button id="saveas-workspace">{i('book')}<span>Workspace <small>Document and bookmarks</small></span><small>.json</small></button>
</dialog>
<dialog id="naming" aria-labelledby="operation">
  <form>
    <div class="head"><h2 id="operation">Add bookmark</h2>{x('cancelX')}</div>
    <div id="where"></div>
    <label for="name">Bookmark name</label>
    <input id="name" required autocomplete="off">
    <div class="actions">
      <button id="cancel" type="button">Cancel</button>
      <button id="apply" class="primary" type="submit">Save</button>
    </div>
  </form>
</dialog>
<div id="notice" role="status" hidden><span></span><button id="recover" hidden></button>{x('dismiss')}</div>
"""
Path("app/index.html").write_text(head+body+scripts)
