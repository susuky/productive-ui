from pathlib import Path
from shutil import copyfile
source=Path('input/app')
site=Path('site')
doc=(source/'index.html').read_text().replace('<html>', '<html lang="en">').replace('<meta charset="UTF-8">','<meta charset="UTF-8">\n    <meta name="viewport" content="width=device-width, initial-scale=1, interactive-widget=resizes-content">').replace('href="index.css">','href="index.css">\n    <link rel="stylesheet" href="versions.css">')
doc=doc[:doc.index('    <div id="in"')]+'''    <nav id="navbar" aria-label="Editor">
      <div id="navcontent">
        <a id="logo" href="https://github.com/jbt/markdown-editor" title="Markdown Editor on GitHub"><span>#</span> Markdown Editor</a>
        <button id="openbutton" title="Open from Disk" aria-label="Open from Disk" onclick="document.getElementById('fileInput').click()"><i class="material-icons" aria-hidden="true">open_in_browser</i></button>
        <input id="fileInput" type="file" hidden accept=".md,.mdown,.txt,.markdown,.json">
        <button id="savebutton" title="Download" aria-label="Download" onclick="showMenu()"><i class="material-icons" aria-hidden="true">file_download</i></button>
        <button id="browsersavebutton" title="Browser Save (Experimental)" aria-label="Browser Save" onclick="saveInBrowser()"><i class="material-icons" aria-hidden="true">save</i><span class="desktop-label">Browser Save</span></button>
        <button id="versions-button" title="Save or compare versions" aria-haspopup="dialog"><i class="material-icons" aria-hidden="true">history</i>Versions</button>
        <button id="readbutton" aria-label="Reading Mode" title="Reading Mode" aria-pressed="false" onclick="toggleReadMode(this)"><i class="material-icons" aria-hidden="true">chrome_reader_mode</i></button>
        <button id="more" aria-label="More tools" title="More tools" aria-expanded="false" aria-controls="tools"><i class="material-icons" aria-hidden="true">more_vert</i></button>
        <div id="tools">
          <button id="sharebutton" title="Generate Shareable Link" aria-label="Generate Shareable Link" onclick="updateHash()"><i class="material-icons" aria-hidden="true">share</i><span>Share link</span></button>
          <button id="nightbutton" title="Night Mode" aria-label="Night Mode" aria-pressed="false" onclick="toggleNightMode(this)"><i class="material-icons" aria-hidden="true">invert_colors</i><span>Night Mode</span></button>
          <button id="spellbutton" title="Spell Check" aria-label="Spell Check" aria-pressed="true" class="selected" onclick="toggleSpellCheck(this)"><i class="material-icons" aria-hidden="true">spellcheck</i><span>Spell Check</span></button>
        </div>
      </div>
    </nav>

    <main id="workspace">
      <div id="in"><form><textarea id="code"># New Document</textarea></form></div>
      <div id="out" role="region" aria-label="Live preview" class="markdown-body" tabindex="0"></div>
    </main>

    <dialog id="menu" aria-labelledby="download-title">
      <header><h2 id="download-title">Download</h2><button id="close-menu" aria-label="Close downloads"><i class="material-icons" aria-hidden="true">close</i></button></header>
      <button id="saveas-markdown"><i class="material-icons" aria-hidden="true">description</i>Markdown <code>.md</code></button>
      <button id="saveas-html"><i class="material-icons" aria-hidden="true">code</i>HTML <code>.html</code></button>
      <button id="saveas-json"><i class="material-icons" aria-hidden="true">history</i>Draft &amp; versions <code>.json</code></button>
    </dialog>

    <dialog id="versions" aria-labelledby="versions-title">
      <header>
        <button class="back" id="back" aria-label="Back to versions"><i class="material-icons" aria-hidden="true">arrow_back</i></button>
        <h2 id="versions-title">Versions</h2>
        <div id="transfer">
          <button id="import" title="Import draft and versions from JSON" aria-label="Import JSON"><i class="material-icons" aria-hidden="true">file_upload</i>Import<span> JSON</span></button>
          <input type="file" id="json-input" hidden accept=".json,application/json">
          <button id="export" title="Export draft and all versions as JSON" aria-label="Export JSON"><i class="material-icons" aria-hidden="true">file_download</i>Export<span> JSON</span></button>
        </div>
        <button id="close-versions" aria-label="Close versions" title="Close"><i class="material-icons" aria-hidden="true">close</i></button>
      </header>
      <div id="version-body">
        <section id="history-pane" aria-label="Saved versions">
          <form id="snapshot">
            <label for="version-name">Save current draft</label>
            <div>
              <input id="version-name" aria-label="Version name" placeholder="Version name" autocomplete="off" aria-describedby="version-error">
              <button class="primary" type="submit">Save version</button>
            </div>
            <span id="version-error" role="alert"></span>
          </form>
          <div id="history" tabindex="-1"></div>
        </section>
        <section id="comparison" aria-label="Compare with current draft">
          <div id="target">
            <h3 id="compared-name" tabindex="-1"></h3>
            <button id="restore" class="primary" title="Restore this version into the editor"><i class="material-icons" aria-hidden="true">restore</i>Restore</button>
          </div>
          <div id="summary">
            <span id="stats" role="status"></span>
            <div id="jump">
              <button id="previous-change" title="Previous change" aria-label="Previous change"><i class="material-icons" aria-hidden="true">keyboard_arrow_up</i></button>
              <button id="next-change" title="Next change" aria-label="Next change"><i class="material-icons" aria-hidden="true">keyboard_arrow_down</i></button>
            </div>
          </div>
          <div id="diff" tabindex="0" role="region" aria-label="Line comparison"></div>
        </section>
      </div>
    </dialog>

    <dialog id="import-review" aria-labelledby="review-title" aria-describedby="review-description">
      <h2 id="review-title"></h2>
      <div id="review-description"></div>
      <div id="review-error" role="alert"></div>
      <footer><button id="cancel" autofocus>Cancel</button><button id="replace">Replace draft &amp; versions</button></footer>
    </dialog>
    <div id="notice" hidden>
      <span role="status"></span>
      <button id="undo"></button>
      <button id="dismiss" aria-label="Dismiss"><i class="material-icons" aria-hidden="true">close</i></button>
    </div>

'''+doc[doc.index('    <script src="lib/markdown-it.js">'):]
doc=doc.replace('<script src="index.js"></script>','<script src="index.js"></script>\n    <script src="versions.js"></script>')
(site/'index.html').write_text(doc)
js=(source/'index.js').read_text()
js=js.replace("var headerElements = document.querySelectorAll('h1');","var headerElements = document.querySelectorAll('#out h1');\n    var title, oldTitle;")
js=js.replace('    console.log(out.innerHTML);\n','')
js=js[:js.index("document.addEventListener('drop'")]+js[js.index('//Print the document named'):]
js=js.replace('function save(code, name)', 'function save(code, name, mime)').replace("type: 'text/plain'","type: mime || 'text/plain'").replace('        url = URL', '        var url = URL').replace('link.dispatchEvent(event);','link.dispatchEvent(event);\n        setTimeout(function() { URL.revokeObjectURL(url); }, 30000);')
js=js[:js.index('var menuVisible')] + '''var menu = document.getElementById('menu');

function showMenu() {
    menu.showModal();
}

function hideMenu() {
    menu.close();
}

''' + js[js.index("document.getElementById('close-menu')"):]
js=js[:js.index("        if ( localStorage.getItem('content')")] + '''        e.preventDefault();
        if (!document.querySelector('dialog[open]')) {
            if (e.shiftKey) showMenu();
            else if (localStorage.getItem('content') !== editor.getValue()) saveInBrowser();
        }
    }
});

''' + js[js.index('function clearEditor'):]
js=js.replace("if (localStorage.getItem('content'))", "if (localStorage.getItem('content') !== null)")
js=js.replace('            function() {\\n'.replace('\\\\n','\\n'), '            function() {\\n'.replace('\\\\n','\\n')) if False else js
js=js.replace('            function() {\n                localStorage', '            function(confirmed) {\n                if (!confirmed) return;\n                localStorage')
js=js.replace("button.classList.toggle('selected');", """button.setAttribute('aria-pressed', button.classList.toggle('selected'));""")
js=js.replace("    document.getElementById('in').classList.toggle('hidden');","""    if (!document.getElementById('in').classList.toggle('hidden')) {
        editor.refresh();
        editor.focus();
    }""")
js=js.replace("    document.getElementById('fileInput').addEventListener('change', openFile, false);","    editor.getInputField().setAttribute('aria-label', 'Markdown source');")
(site/'index.js').write_text(js)
for file in ['early-license','spell-license','en_US.aff','en_US.dic']:
    filename={'early-license':'en_US-LICENSE.txt','spell-license':'spell-checker-LICENSE.txt'}.get(file,file)
    src=Path('output')/file
    if file=='en_US.dic':(site/'lib'/filename).write_text(src.read_text('latin1'))
    else: copyfile(src,site/'lib'/filename)
spell=(source/'lib/spell-checker.min.js').read_text().replace('https://cdn.jsdelivr.net/codemirror.spell-checker/latest/','lib/')
(site/'lib/spell-checker.min.js').write_text(spell)

