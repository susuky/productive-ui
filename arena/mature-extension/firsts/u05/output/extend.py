from pathlib import Path
s=Path('site')
p=s/'index.html'
doc=p.read_text().replace('<html>', '<html lang="en">').replace('<meta charset="UTF-8">','<meta charset="UTF-8">\n    <meta name="viewport" content="width=device-width, initial-scale=1, interactive-widget=resizes-content">').replace('<link rel="stylesheet" href="index.css">','<link rel="stylesheet" href="index.css">\n    <link rel="stylesheet" href="versions.css">')
doc=doc[:doc.index('    <div id="navbar"')]+'''    <nav id="navbar" aria-label="Markdown editor">
      <div id="navcontent">
        <a id="logo" href="https://github.com/jbt/markdown-editor" title="Check out the code on GitHub!">
          <span id="title"># Markdown Editor</span>
        </a>
        <button id="openbutton" title="Open from Disk" aria-label="Open from Disk" onclick="document.getElementById('fileInput').click()"><i class="material-icons" aria-hidden="true">open_in_browser</i></button>
        <input id="fileInput" type="file" class="hidden" accept=".md,.mdown,.txt,.markdown,.json">
        <button id="savebutton" title="Download" aria-label="Download" onclick="showMenu()"><i class="material-icons" aria-hidden="true">file_download</i></button>
        <button id="browsersavebutton" title="Browser Save (Experimental)" aria-label="Browser Save" onclick="saveInBrowser()"><i class="material-icons" aria-hidden="true">save</i></button>
        <button id="versionsButton" aria-haspopup="dialog" title="Save and compare versions"><i class="material-icons" aria-hidden="true">history</i><span>Versions</span><span id="versionCount"></span></button>
        <button id="readbutton" title="Reading Mode" aria-label="Reading Mode" aria-pressed="false" onclick="toggleReadMode(this)"><i class="material-icons" aria-hidden="true">chrome_reader_mode</i></button>
        <button id="moreButton" aria-controls="moreTools" aria-expanded="false" aria-label="More tools"><i class="material-icons" aria-hidden="true">more_vert</i></button>
        <div id="moreTools">
          <button id="sharebutton" title="Generate Shareable Link" aria-label="Generate Shareable Link" onclick="updateHash()"><i class="material-icons" aria-hidden="true">share</i><span>Share link</span></button>
          <button id="nightbutton" title="Night Mode" aria-label="Night Mode" aria-pressed="false" onclick="toggleNightMode(this)"><i class="material-icons" aria-hidden="true">invert_colors</i><span>Night mode</span></button>
          <button id="spellbutton" title="Spell Check" aria-label="Spell Check" class="selected" aria-pressed="true" onclick="toggleSpellCheck(this)"><i class="material-icons" aria-hidden="true">spellcheck</i><span>Spell check</span></button>
        </div>
        <button id="newbutton" class="hidden" onclick="clearEditor()">Clear</button>
      </div>
    </nav>
    <dialog id="versions" class="sheet" aria-labelledby="versionsTitle">
      <header class="sheetBar">
        <h2 id="versionsTitle"><i class="material-icons" aria-hidden="true">history</i>Versions</h2>
        <button id="backToList" class="quiet"><i class="material-icons" aria-hidden="true">arrow_back</i>Versions</button>
        <button id="exportJSON" class="quiet" title="Download draft and all versions as JSON" aria-label="Export JSON"><i class="material-icons" aria-hidden="true">file_download</i><span>Export<span class="format"> JSON</span></span></button>
        <button id="importJSON" class="quiet" title="Open draft and versions from JSON" aria-label="Import JSON"><i class="material-icons" aria-hidden="true">file_upload</i><span>Import<span class="format"> JSON</span></span></button>
        <input type="file" hidden id="versionFile" accept=".json,application/json">
        <button id="closeVersions" class="quiet" aria-label="Close versions" title="Close versions"><i class="material-icons" aria-hidden="true">close</i></button>
      </header>
      <div class="workbench">
        <section class="versionIndex" aria-label="Saved versions">
          <form id="saveVersion">
            <label for="versionName">Version name</label>
            <div class="saveRow">
              <input type="text" id="versionName" placeholder="e.g. Approved" autocomplete="off" autofocus>
              <button class="primary" type="submit">Save version</button>
            </div>
            <p id="versionError" role="alert"></p>
          </form>
          <div id="listHeading"><span>Saved in this browser</span><span id="savedCount"></span></div>
          <div id="versionList" aria-labelledby="listHeading"></div>
          <p id="emptyList">Save the current draft to compare it with your next edit.</p>
        </section>
        <section id="comparison" aria-label="Compare with current draft">
          <div class="comparisonBar">
            <div class="relationship"><div id="comparedName"></div><div id="againstDraft"></div></div>
            <button id="restoreVersion" class="secondary">Restore</button>
          </div>
          <div id="changes" role="status"></div>
          <div id="diff" tabindex="0" role="region" aria-label="Line comparison"></div>
        </section>
      </div>
    </dialog>
    <dialog id="transfer" class="sheet" aria-labelledby="transferTitle" aria-describedby="transferDescription">
      <h2 id="transferTitle">Replace draft and versions?</h2>
      <p id="transferDescription"></p>
      <p id="transferError" role="alert"></p>
      <div class="transferActions">
        <button id="cancelTransfer" class="secondary" autofocus>Cancel</button>
        <button id="replace" class="primary">Replace</button>
      </div>
    </dialog>
    <div id="editorNotice" hidden>
      <span role="status" id="noticeText"></span>
      <button id="undoRestore">Undo</button>
      <button id="dismissNotice" aria-label="Dismiss"><i class="material-icons" aria-hidden="true">close</i></button>
    </div>
''' +doc[doc.index('    <script src="lib/markdown-it.js"'):]
doc=doc.replace('<script src="index.js"></script>', '<script src="index.js"></script>\n    <script src="versions.js"></script>')
p.write_text(doc)
p=s/'index.js'
js=p.read_text().replace("document.querySelectorAll('h1')", "document.querySelectorAll('#out h1')").replace("editor.on('change', update);", """editor.getInputField().setAttribute('aria-label', 'Markdown');
editor.on('change', update);""")
js=js.replace("    var reader = new FileReader();\n    reader.onload = function(e) {", """    var file = e.dataTransfer.files[0];
    if (!file || document.querySelector('dialog[open]')) return;
    if (/\\.json$/i.test(file.name)) return importVersions(file);
    var reader = new FileReader();
    reader.onload = function(e) {""")
js=js.replace('reader.readAsText(e.dataTransfer.files[0]);','reader.readAsText(file);')
js=js.replace("""        var files = evt.target.files;
        console.log(files);""","""        var selected = evt.target.files[0];
        evt.target.value = '';
        if (!selected) return;
        if (/\\.json$/i.test(selected.name)) return importVersions(selected);""").replace('reader.readAsText(files[0]);','reader.readAsText(selected);')
js=js.replace("    if (e.keyCode == 83", """    if (document.querySelector('dialog[open]')) {
        if ((e.ctrlKey || e.metaKey) && e.keyCode === 83) e.preventDefault();
        return;
    }
    if (e.keyCode == 83""").replace("} else if (localStorage.getItem('content')) {","} else if (localStorage.getItem('content') !== null) {")
js=js.replace("button.classList.toggle('selected');","button.setAttribute('aria-pressed', button.classList.toggle('selected'));")
js=js.replace("document.getElementById('in').classList.toggle('hidden');","""if (!document.getElementById('in').classList.toggle('hidden')) {
        editor.refresh();
        editor.focus();
    }""")
js=js.replace("    console.log(out.innerHTML);","").replace("            console.log(file.target.result);","")
p.write_text(js)
