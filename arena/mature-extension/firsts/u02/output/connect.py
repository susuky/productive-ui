from pathlib import Path
p=Path("site/index.js")
s=Path("input/app/index.js").read_text().replace("document.querySelectorAll('h1')","document.querySelectorAll('#out h1')")
s=s.replace("    console.log(out.innerHTML);","")
start=s.index("document.addEventListener('drop'")
end=s.index("//Print",start)
s=s[:start]+'''// Intercept file drops before CodeMirror treats a transfer file as text.
document.addEventListener('dragover', function(e) {
    if (e.dataTransfer.types.includes("Files")) e.preventDefault();
});
document.addEventListener('drop', function(e) {
    if (!e.dataTransfer.files.length) return;
    e.preventDefault();
    e.stopPropagation();
    if (!document.querySelector('dialog[open]')) readDocument(e.dataTransfer.files[0]);
}, true);

'''+s[end:]
s=s.replace("function save(code, name) {","function save(code, name, type) {").replace("type: 'text/plain'","type: type || 'text/plain'").replace("        url = URL.createObjectURL(blob);","        var url = URL.createObjectURL(blob);").replace("        link.dispatchEvent(event);","        link.dispatchEvent(event);\n        setTimeout(function() { URL.revokeObjectURL(url); }, 1000);")
s=s.replace("    menu.style.display = 'block';","    menu.style.display = 'block';\n    document.getElementById('saveas-markdown').focus();")
start=s.index("function openFile(")
end=s.index("document.getElementById('close-menu')",start)
s=s[:start]+'''function readDocument(file) {
    if (!file) return;
    if (/\\.json$/i.test(file.name) || file.type === 'application/json') {
        openTransfer(file);
        return;
    }
    var reader = new FileReader();
    reader.onload = function() { editor.setValue(reader.result); };
    reader.readAsText(file);
}

function openFile(evt) {
    readDocument(evt.target.files[0]);
    evt.target.value = '';
}

menu.addEventListener('keydown', function(e) {
    if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        e.target.click();
    }
});

'''+s[end:]
s=s.replace("    if (e.keyCode == 83 && (e.ctrlKey || e.metaKey)) {","    if (e.keyCode == 83 && (e.ctrlKey || e.metaKey)) {\n        e.preventDefault();\n        if (document.querySelector('dialog[open]')) return;").replace("if ( localStorage.getItem('content') == editor.getValue() )","if (!e.shiftKey && localStorage.getItem('content') === editor.getValue())")
s=s.replace("if (localStorage.getItem('content'))","if (localStorage.getItem('content') !== null)")
s=s.replace("    button.classList.toggle('selected');","    button.setAttribute('aria-pressed', button.classList.toggle('selected'));")
s=s.replace("    document.getElementById('in').classList.toggle('hidden');","    document.getElementById('in').classList.toggle('hidden');\n    if (!button.classList.contains('selected')) editor.refresh();")
s=s.replace("    document.getElementById('fileInput').addEventListener('change', openFile, false);","""    document.getElementById('fileInput').addEventListener('change', openFile, false);
    editor.getInputField().setAttribute('aria-label', 'Markdown');
    var more = document.getElementById('more');
    function closeTools() { more.setAttribute('aria-expanded', 'false'); }
    more.onclick = function() {
        more.setAttribute('aria-expanded', more.getAttribute('aria-expanded') !== 'true');
    };
    document.addEventListener('click', function(event) {
        if (!more.contains(event.target)) closeTools();
        if (menuVisible && !document.getElementById('savebutton').contains(event.target) &&
            !menu.contains(event.target)) hideMenu();
    });
    document.addEventListener('keydown', function(event) {
        if (event.key === 'Escape' && more.getAttribute('aria-expanded') === 'true') {
            closeTools();
            more.focus();
        }
    });
    // Apply spell markings to documents opened while the dictionaries loaded.
    CodeMirrorSpellChecker.onReady = function() {
        editor.setOption('mode', 'spell-checker');
    };""")
p.write_text(s)
p=Path("site/lib/spell-checker.min.js")
s=p.read_text().replace('n.typo=new i("en_US",n.aff_data,n.dic_data,{platform:"any"})','n.typo=new i("en_US",n.aff_data,n.dic_data,{platform:"any"}),n.onReady&&n.onReady()')
p.write_text(s)
