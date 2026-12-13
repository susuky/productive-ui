from pathlib import Path
p=Path('site/index.html')
h=p.read_text().replace('<html>','<html lang="en">').replace('<meta charset="UTF-8">','<meta charset="UTF-8">\n    <meta name="viewport" content="width=device-width, initial-scale=1, interactive-widget=resizes-content">')
h=h.replace('<link rel="stylesheet" href="index.css">','<link rel="stylesheet" href="index.css">\n    <link rel="stylesheet" href="versions.css">')
h=h.replace('<div id="in">','<main id="in" aria-label="Markdown editor">').replace('</textarea></form></div>','</textarea></form></main>').replace('<div id="out"','<div role="region" aria-label="Live preview" tabindex="0" id="out"')
h=h.replace('<div id="menu">','<dialog id="menu" aria-label="Download">').replace('<span>Save As</span>','<h2>Download</h2>').replace('<div id="saveas-','<button id="saveas-').replace('</span>\n      </div>','</span>\n      </button>')
h=h[:h.index('      <a id="close-menu"')] + '''      <button id="download-json"><i class="material-icons" aria-hidden="true">history</i><span>Draft + versions (JSON)</span></button>
      <button id="close-menu" aria-label="Close"><i class="material-icons" aria-hidden="true">close</i></button>
    </dialog>
    <nav id="navbar" aria-label="Editor tools">
      <div id="navcontent">
        <a id="logo" href="https://github.com/jbt/markdown-editor" title="View source on GitHub"># Markdown Editor</a>
        <button id="openbutton" title="Open from Disk" aria-label="Open from Disk" onclick="document.getElementById('fileInput').click()"><i class="material-icons" aria-hidden="true">open_in_browser</i></button>
        <input id="fileInput" type="file" hidden accept=".md,.mdown,.txt,.markdown,.json">
        <button id="savebutton" title="Download" aria-label="Download" onclick="showMenu()"><i class="material-icons" aria-hidden="true">file_download</i></button>
        <button id="browsersavebutton" title="Browser Save (Experimental)" aria-label="Browser Save" onclick="saveInBrowser()"><i class="material-icons" aria-hidden="true">save</i></button>
        <button id="versions-button" aria-haspopup="dialog"><i class="material-icons" aria-hidden="true">history</i>Versions</button>
        <button id="readbutton" title="Reading Mode" aria-label="Reading Mode" aria-pressed="false" onclick="toggleReadMode(this)"><i class="material-icons" aria-hidden="true">chrome_reader_mode</i></button>
        <button id="morebutton" popovertarget="options" title="More tools" aria-label="More tools"><i class="material-icons" aria-hidden="true">more_vert</i></button>
        <div id="options">
          <button id="sharebutton" title="Generate Shareable Link" aria-label="Generate Shareable Link" onclick="updateHash()"><i class="material-icons" aria-hidden="true">share</i><span>Share link</span></button>
          <button id="nightbutton" title="Night Mode" aria-label="Night Mode" aria-pressed="false" onclick="toggleNightMode(this)"><i class="material-icons" aria-hidden="true">invert_colors</i><span>Night mode</span></button>
          <button id="spellbutton" title="Spell Check" class="selected" aria-label="Spell Check" aria-pressed="true" onclick="toggleSpellCheck(this)"><i class="material-icons" aria-hidden="true">spellcheck</i><span>Spell check</span></button>
        </div>
      </div>
    </nav>
    <dialog id="versions" aria-labelledby="versions-title">
      <header>
        <button id="versions-back" aria-label="Back to versions"><i aria-hidden="true" class="material-icons">arrow_back</i></button>
        <h2 id="versions-title">Versions</h2>
        <button id="export-json" aria-label="Export JSON with draft and all versions" title="Download current draft and all versions as JSON"><i class="material-icons" aria-hidden="true">file_download</i>Export<span> JSON</span></button>
        <button id="import-json" aria-label="Import JSON with draft and versions" title="Import draft and versions from JSON"><i class="material-icons" aria-hidden="true">file_upload</i>Import<span> JSON</span></button>
        <input type="file" hidden id="json-file" accept=".json,application/json">
        <button id="versions-close" aria-label="Close versions"><i aria-hidden="true" class="material-icons">close</i></button>
      </header>
      <div class="versions-body">
        <section class="library" aria-label="Saved versions">
          <form id="version-form">
            <label for="version-name">Version name</label>
            <div class="name-row">
              <input type="text" id="version-name" aria-describedby="name-error" placeholder="e.g. Approved" autocomplete="off" enterkeyhint="done">
              <button class="primary" aria-label="Save version">Save</button>
            </div>
            <div id="name-error" role="alert"></div>
            <p class="scope">Save a copy of the current draft in this browser. Browser Save controls what opens on reload.</p>
          </form>
          <div id="saved-list" aria-label="Compare a version" role="group"></div>
        </section>
        <section class="comparison" aria-label="Compare with current draft">
          <div class="compare-header">
            <div class="compare-title">
              <h3 id="chosen"></h3>
              <button id="restore" class="primary" aria-label="Restore version">Restore</button>
            </div>
            <div class="summary">
              <span id="counts" role="status"></span>
              <span id="change-controls">
                <button id="prev-change" aria-label="Previous change" title="Previous change"><i class="material-icons" aria-hidden="true">keyboard_arrow_up</i></button>
                <button id="next-change" aria-label="Next change" title="Next change"><i class="material-icons" aria-hidden="true">keyboard_arrow_down</i></button>
              </span>
            </div>
          </div>
          <div id="lines" role="region" aria-label="Line comparison" tabindex="0"></div>
        </section>
      </div>
    </dialog>
    <dialog id="transfer" aria-labelledby="transfer-title" aria-describedby="transfer-message">
      <h2 id="transfer-title"></h2>
      <p id="transfer-message"></p>
      <div id="transfer-error" role="alert"></div>
      <div class="actions">
        <button id="cancel-transfer" autofocus>Cancel</button>
        <button id="accept-transfer" class="primary"></button>
      </div>
    </dialog>
    <div id="feedback" hidden><span role="status" id="message"></span><button id="undo-version" hidden></button></div>
    ''' + h[h.index('<script src="lib/markdown-it.js'):].replace('<script src="index.js"></script>','<script src="index.js"></script>\n    <script src="versions.js"></script>')
p.write_text(h)
p=Path('site/index.js')
s=p.read_text().replace("document.querySelectorAll('h1')","document.querySelectorAll('#out h1')").replace("    console.log(out.innerHTML);","")
s=s[:s.index("document.addEventListener('drop'")] + """document.addEventListener('drop', function(event) {
    var file = event.dataTransfer.files[0];
    if (!file) return;
    event.preventDefault();
    event.stopPropagation();
    if (!document.querySelector('dialog[open]')) readDocument(file);
}, true);

""" + s[s.index('//Print the document'):]
s=s.replace('function save(code, name)', 'function save(code, name, type)').replace("type: 'text/plain'", "type: type || 'text/plain'").replace("        url = URL.createObjectURL(blob);","        var url = URL.createObjectURL(blob);").replace('        link.dispatchEvent(event);','        link.dispatchEvent(event);\n        setTimeout(function() { URL.revokeObjectURL(url); }, 10000);')
s=s[:s.index('var menuVisible')] + """var menu = document.getElementById('menu');

function showMenu() {
    menu.showModal();
}

function hideMenu() {
    menu.close();
}

function openFile(evt) {
    var file = evt.target.files[0];
    evt.target.value = '';
    if (file) readDocument(file);
}

async function readDocument(file) {
    if (/\\.json$/i.test(file.name) || file.type === 'application/json') {
        return openTransfer(file);
    }
    editor.setValue(await file.text());
}

""" + s[s.index("document.getElementById('close-menu')"):]
s=s.replace('if ( localStorage.getItem(\'content\') == editor.getValue() )', "if (document.querySelector('dialog[open]') || (!e.shiftKey && localStorage.getItem('content') == editor.getValue()))")
s=s[:s.index('    if (e.keyCode === 27')] + s[s.index('});\n\nfunction clearEditor'):]
s=s.replace("if (localStorage.getItem('content'))", "if (localStorage.getItem('content') !== null)")
s=s.replace("    button.classList.toggle('selected');","    button.setAttribute('aria-pressed', button.classList.toggle('selected'));")
s=s.replace("document.getElementById('in').classList.toggle('hidden');","""if (document.getElementById('in').classList.toggle('hidden')) {
        document.getElementById('out').focus();
    } else {
        editor.refresh();
        editor.focus();
    }""")
s=s.replace("    update(editor);\n    editor.focus();", """    update(editor);
    editor.getInputField().setAttribute('aria-label', 'Markdown draft');
    if (!document.getElementById('in').classList.contains('hidden')) editor.focus();""")
p.write_text(s)
