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

var blocks = [];
var headings = [];

function update(e) {
    setOutput(e.getValue());
    var first = document.querySelector('#out h1');
    document.title = first && first.textContent || 'Markdown Editor';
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
    val = val.replace(/<equation>((.*?\n)*?.*?)<\/equation>/ig, function(a, b) {
        return '<img src="https://latex.codecogs.com/png.latex?' + encodeURIComponent(b) + '" />' + '\n'.repeat(b.split('\n').length - 1);
    });

    // Use the same token stream for navigation, preview and export.
    var out = document.getElementById('out');
    var env = {};
    var tokens = md.parse(val, env);
    tokens.forEach(function (token, index) {
        if (token.map && (token.nesting === 1 || token.type === 'fence' ||
                token.type === 'hr' || token.type === 'code_block')) {
            token.attrPush(['data-md-source', String(index)]);
        }
    });
    out.innerHTML = md.renderer.render(tokens, md.options, env);
    emojify.run(out);
    if (out.querySelector('li')) out.innerHTML = render_tasklist(out.innerHTML);
    blocks = [];
    headings = [];
    out.querySelectorAll('[data-md-source]').forEach(function (node) {
        var token = tokens[node.getAttribute('data-md-source')];
        node.removeAttribute('data-md-source');
        if (!token || !token.map || token.tag !== node.localName) return;
        var block = {node: node, line: token.map[0], end: token.map[1]};
        blocks.push(block);
        if (token.type === 'heading_open') {
            block.level = Number(token.tag[1]);
            block.name = node.textContent.trim() || node.querySelector('img')?.alt || 'Untitled heading';
            headings.push(block);
        }
    });
}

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

editor.on('change', update);

function selectionChanger(selection,operator,endoperator){
    if(selection == ""){
        return operator;
    }
    if(!endoperator){
        endoperator = operator
    }
    var isApplied = selection.slice(0, 2) === operator && selection.slice(-2) === endoperator;
    var finaltext = isApplied ? selection.slice(2, -2) : operator + selection + endoperator;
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

//Print the document named as the document title encoded to avoid strange chars and spaces
function saveAsMarkdown() {
    save(sourceText(), document.title.replace(/[`~!@#$%^&*()_|+\-=?;:'",.<>\{\}\[\]\\\/\s]/gi, '') + ".md");
}

//Print the document named as the document title encoded to avoid strange chars and spaces
function saveAsHtml() {
    save(document.getElementById('out').innerHTML, document.title.replace(/[`~!@#$%^&*()_|+\-=?;:'",.<>\{\}\[\]\\\/\s]/gi, '') + ".html");
}

document.getElementById('saveas-markdown').addEventListener('click', function() {
    saveAsMarkdown();
    hideMenu();
});

document.getElementById('saveas-html').addEventListener('click', function() {
    saveAsHtml();
    hideMenu();
});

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

var menu = document.getElementById('menu');
function showMenu() { menu.showModal(); }
function hideMenu() { menu.close(); }
document.getElementById('close-menu').onclick = hideMenu;

function toggleNightMode(button) {
    const enabled = document.body.classList.toggle('nightmode');
    button.setAttribute('aria-pressed', enabled);
}

function toggleSpellCheck(button) {
    const enable = editor.getOption('mode') !== 'spell-checker';
    editor.setOption('mode', enable ? 'spell-checker' : 'gfm');
    button.setAttribute('aria-pressed', enable);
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

