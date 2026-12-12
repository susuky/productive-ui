var URL = window.URL || window.webkitURL || window.mozURL || window.msURL;
navigator.saveBlob = navigator.saveBlob || navigator.msSaveBlob || navigator.mozSaveBlob || navigator.webkitSaveBlob;
window.saveAs = window.saveAs || window.webkitSaveAs || window.mozSaveAs || window.msSaveAs;

// Because highlight.js is a bit awkward at times
var languageOverrides = {
    js: 'javascript',
    html: 'xml'
};

var livestyles;

emojify.setConfig({
    img_dir: 'emoji'
});

var md = markdownit({
        html: true,
        highlight: function(code, lang) {
            if (languageOverrides[lang]) lang = languageOverrides[lang];
            if (lang && hljs.getLanguage(lang)) {
                try {
                    return hljs.highlight(lang, code).value;
                } catch (e) {}
            }
            return '';
        }
    })
    .use(markdownitFootnote);

// The navigator and preview share one markdown-it parse, including Setext
// headings, nested blocks, inline formatting and fenced code.
function update(cm) {
    setOutput(cm.getValue());
    var first = document.querySelector('#out h1');
    document.title = first && first.textContent.trim() || 'Markdown Editor';
}

/*
This function is used to check for task list notation.
If regex matches the string to task-list markdown format,
then the task-list is rendered to its correct form.
User: @austinmm
*/
var render_tasklist = function(str){
    // Checked task-list box match
	if(str.match(/<li>\[x\]\s+\w+/gi)){
        str = str.replace(/(<li)(>\[x\]\s+)(\w+)/gi, 
          `$1 style="list-style-type: none;"><input type="checkbox" 
          checked style="list-style-type: none; 
          margin: 0 0.2em 0 -1.3em;" disabled> $3`);
    }
    // Unchecked task-list box match
    if (str.match(/<li>\[ \]\s+\w+/gi)){
        str = str.replace(/(<li)(>\[ \]\s+)(\w+)/gi, 
          `$1 style="list-style-type: none;"><input type="checkbox" 
            style="list-style-type: none; 
            margin: 0 0.2em 0 -1.3em;" disabled> $3`);
    }
    return str
}

function setOutput(val) {
    var out = document.getElementById('out');
    var env = {};
    var tokens = md.parse(val, env);
    var locations = [];
    tokens.forEach(function(token) {
        if (!token.map || token.hidden || token.nesting < 0 ||
            token.type === 'inline' || token.type === 'html_block') return;
        token.attrPush(['data-location', String(locations.push(token) - 1)]);
    });
    var html = md.renderer.render(tokens, md.options, env);
    out.innerHTML = render_tasklist(html);
    emojify.run(out);
    indexDocument(out, locations);
}

var renderCodeBlock = md.renderer.rules.code_block;
md.renderer.rules.code_block = function(tokens, index, options, env, renderer) {
    return renderCodeBlock(tokens, index, options, env, renderer)
        .replace('<pre>', '<pre' + renderer.renderAttrs(tokens[index]) + '>');
};

CodeMirrorSpellChecker({
    codeMirrorInstance: CodeMirror,
});

var editor = CodeMirror.fromTextArea(document.getElementById('code'), {
    mode: "gfm",
    backdrop: "gfm",
    lineNumbers: false,
    matchBrackets: true,
    lineWrapping: true,
    theme: 'base16-light',
    extraKeys: {
        "Enter": "newlineAndIndentContinueMarkdownList"
    }
});

editor.getInputField().setAttribute('aria-label', 'Markdown editor');

function selectionChanger(selection,operator,endoperator){
    if(selection == ""){
        return operator;
    }
    if(!endoperator){
        endoperator = operator
    }
    var isApplied = selection.length >= operator.length + endoperator.length && selection.startsWith(operator) && selection.endsWith(endoperator);
    var finaltext = isApplied ? selection.slice(operator.length, -endoperator.length) : operator + selection + endoperator;
    return finaltext;
}

editor.addKeyMap({
    // bold
    'Ctrl-B': function(cm) {
        cm.replaceSelection(selectionChanger(cm.getSelection(),'**'));
    },
    // italic
    'Ctrl-I': function(cm) {
        cm.replaceSelection(selectionChanger(cm.getSelection(),'_'));
    },
    // code
    'Ctrl-K': function(cm) {
        cm.replaceSelection(selectionChanger(cm.getSelection(),'`'));
    },
    // keyboard shortcut
    'Ctrl-L': function(cm) {
        cm.replaceSelection(selectionChanger(cm.getSelection(),'<kbd>','</kbd>'));
    }
});

// Export from source, never from the visible scroll range or selected section.
function downloadName(extension) {
    return (document.title.replace(/[^a-z0-9_\-\u0080-\uffff]+/gi,'') || 'Document') + extension;
}

function saveAsMarkdown() {
    save(markdownSource(), downloadName(".md"));
}

function saveAsHtml() {
    var copy = document.getElementById('out').cloneNode(true);
    copy.querySelectorAll('[data-location]').forEach(function(el) {
        el.removeAttribute('data-location');
        el.classList.remove('landed');
    });
    save(copy.innerHTML, downloadName(".html"));
}

function save(code, name) {
    var blob = new Blob([code], {
        type: 'text/plain'
    });
    if (window.saveAs) {
        window.saveAs(blob, name);
    } else if (navigator.saveBlob) {
        navigator.saveBlob(blob, name);
    } else {
        var url = URL.createObjectURL(blob);
        var link = document.createElement("a");
        link.setAttribute("href", url);
        link.setAttribute("download", name);
        var event = document.createEvent('MouseEvents');
        event.initMouseEvent('click', true, true, window, 1, 0, 0, 0, 0, false, false, false, false, 0, null);
        link.dispatchEvent(event);
        setTimeout(function() { URL.revokeObjectURL(url); }, 1000);
    }
}

function showMenu() {
    document.getElementById('menu').showModal();
}

function hideMenu() {
    document.getElementById('menu').close();
}

function toggleNightMode(button) {
    button.classList.toggle('selected');
    document.getElementById('toplevel').classList.toggle('nightmode');
}

function toggleSpellCheck(button) {
    var enabled = button.getAttribute('aria-pressed') !== 'true';
    button.setAttribute('aria-pressed', String(enabled));
    editor.setOption('mode', enabled ? 'spell-checker' : 'gfm');
}

function updateHash() {
    window.location.hash = btoa( // base64 so url-safe
        RawDeflate.deflate( // gzip
            unescape(encodeURIComponent( // convert to utf8
                editor.getValue()
            ))
        )
    );
}

