from pathlib import Path
p=Path('site/index.js')
s=p.read_text().replace('function hideMenu() {\n    menuVisible = false;', """function hideMenu() {
    if (menuVisible && !document.getElementById('in').classList.contains('hidden')) editor.focus();
    menuVisible = false;""")
p.write_text(s)
p=Path('site/index.html')
s=p.read_text().replace('<button id="exportJSON"', '''<div id="stepVersions">
          <button id="olderVersion" class="quiet" aria-label="Older version"><i aria-hidden="true" class="material-icons">chevron_left</i></button>
          <button id="newerVersion" class="quiet" aria-label="Newer version"><i aria-hidden="true" class="material-icons">chevron_right</i></button>
        </div>
        <button id="exportJSON"''').replace('id="savedCount"', 'id="savedCount" role="status"').replace('aria-label="Generate Shareable Link"', 'aria-label="Share link"')
p.write_text(s)
p=Path('site/versions.js')
s=p.read_text().replace("        if (item) {", """        $('stepVersions').hidden = versions.length < 2;
        $('olderVersion').disabled = index <= 0;
        $('newerVersion').disabled = index >= versions.length - 1;
        if (item) {""")
s=s.replace("            button.setAttribute('aria-label', button.title + '. ' + preview.slice(0, 120));", """            const compare = element('span','compareLabel','Compare');
            button.insertBefore(compare, arrow);""")
s=s.replace("    $('backToList').onclick = () => {", """    function step(by) {
        const index = versions.findIndex(v => v.id === selectedId);
        selectedId = versions[index + by].id;
        showSelected();
        if ($('olderVersion').disabled) $('newerVersion').focus();
        else if ($('newerVersion').disabled) $('olderVersion').focus();
    }
    $('olderVersion').onclick = () => step(-1);
    $('newerVersion').onclick = () => step(1);
    $('backToList').onclick = () => {""")
s=s.replace("        list.scrollTop = 0;", "        list.parentElement.scrollTop = 0;")
s=s.replace("                ' will replace the current draft and all ' + size(versions) + ' in this browser with its draft and ' + size(incoming.versions) + '.',", """                ' contains a draft and ' + size(incoming.versions) + '. These will replace your current draft and ' +
                (versions.length ? size(versions) + ' saved in this browser.' : 'the empty version list.'),""")
s=s.replace("    const more = $('moreButton');","""    // Keep the editor clear of the toolbar when larger text forces a wrap.
    new ResizeObserver(([entry]) => {
        document.documentElement.style.setProperty('--bar-height', entry.contentRect.height + 'px');
    }).observe($('navbar'));

    const more = $('moreButton');""")
s=s.replace("        if (!str) code.append(element('span', 'whitespace', '↵'));", "        if (!str && code.closest('.same') === null) code.append(element('span', 'whitespace', '↵'));")
s=s.replace("        if (!str && code.closest('.same') === null) code.append(element('span', 'whitespace', '↵'));", "")
s=s.replace("                const tail = line.match", "                if (line === '\\n') code.append(element('span', 'whitespace', '↵'));\n                const tail = line.match")
p.write_text(s)
p=Path('site/versions.css')
s=p.read_text().replace("background:#141618;","background:#141618;").replace('#navbar { height:var(--toolbar);','#navbar { height:auto;').replace('#navcontent {height:100%; padding:0 14px;', '#navcontent {min-height:var(--toolbar); padding:0 14px; flex-wrap:wrap;').replace('#navbar button {width:40px;', '#navbar button {width:auto; min-width:40px;').replace('#in, #out {top:var(--toolbar)}', '#in, #out {top:var(--bar-height, var(--toolbar))}').replace('#navbar #versionsButton {width:auto;', '#navbar #versionsButton {width:auto; flex-shrink:0;')
s=s.replace('.relationship {min-width:0; flex:1 1 160px; max-height:23dvh; overflow:auto}', '.relationship {min-width:0; flex:1 1 160px}\n#comparedName {max-height:max(3em,22dvh); overflow:auto}')
s=s.replace('.sheet button.versionRow:hover {background:var(--paper)}', '.sheet button.versionRow[aria-pressed="false"]:hover {background:var(--paper)}')
s=s.replace('.sheet button.versionRow {\n    display:grid;', '.sheet button.versionRow {\n    display:grid;')
s=s.replace('#backToList {display:none}', '''#backToList, #stepVersions, .compareLabel {display:none}
#stepVersions button {min-width:40px; padding:0}
#stepVersions i {font-size:24px}
#stepVersions button:disabled {opacity:.45; background:transparent}
#closeVersions {flex-shrink:0}
.sheet button, #navbar button {-webkit-tap-highlight-color:transparent}
.sheet button:active:not(:disabled), #navbar button:active {filter:brightness(.91)}
#logo {overflow-wrap:anywhere}
#moreTools {flex-wrap:wrap}''')
s=s.replace('#versionsTitle i, .format {display:none}', '''#versionsTitle i, #exportJSON i, #importJSON i {display:none}
    .inspecting #stepVersions {display:flex}
    .sheet .versionRow .material-icons {display:none}
    .compareLabel {display:inline; color:var(--action); font-size:13px; font-weight:600; align-self:center}''')
s=s.replace('    .sheetBar {padding:5px 8px 5px 14px; gap:0; flex-wrap:wrap}', '    .sheetBar {padding:5px 8px 5px 14px; gap:0; flex-wrap:wrap}')
s=s.replace('    #versions .quiet {font-size:13px; padding-inline:5px}', '''    #versions .quiet {font-size:13px; padding-inline:5px}
    #versions .format {display:none}''')
s=s.replace('.sheetBar {\n    display:flex;', '.sheetBar {\n    display:flex; flex-wrap:wrap;')
s=s.replace('    .saveRow .primary {padding:10px 12px}', '    .saveRow .primary {padding:10px 12px}')
s=s.replace('.saveRow .primary {flex:1 0 auto;', '.saveRow .primary {flex:0 0 auto;')
s=s.replace('    #navbar button {min-width:36px}', '    #navbar button {min-width:38px}')
s=s.replace('    .diffLine {padding:4px 10px 4px 0;', '    .diffLine {padding:3px 10px 3px 0;')
s=s.replace('    .versionIndex {border:0}', '    .versionIndex {border:0}\n    #versionsTitle {margin-right:auto}\n    .sheetBar {align-content:flex-start}\n    #closeVersions {margin-left:auto}\n    #exportJSON {margin-left:auto}')
s=s.replace('.transferActions {display:flex;', '.transferActions {position:sticky; bottom:-18px; background:var(--paper); padding-block:6px; display:flex;')
s=s.replace('#transferDescription {color:var(--muted); line-height:1.6}', '#transferDescription {color:var(--muted); line-height:1.45; margin:12px 0}')
s += """
.cm-s-base16-light span.cm-variable-2, .cm-s-base16-light span.cm-link {color:#356987}
.cm-s-base16-light span.cm-variable, .cm-s-base16-light span.cm-attribute {color:#526d25}
.cm-s-base16-light span.cm-string {color:#895018}
@media (max-width:720px) {
    #versions #closeVersions {width:auto; min-width:38px}
    .versionIndex {container-type:inline-size}
    @container (width < 17em) {
        .sheet button.versionRow {grid-template-columns:auto minmax(0,1fr)}
        .compareLabel {grid-column:2}
        .saveRow .primary {flex-grow:1}
    }
}
"""
p.write_text(s)
