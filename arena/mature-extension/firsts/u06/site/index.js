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

function update(e) {
    setOutput(e.getValue());
    var heading = document.getElementById('out').querySelector('h1');
    document.title = (heading && heading.textContent) || 'Markdown Editor';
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
        return '<img src="http://latex.codecogs.com/png.latex?' + encodeURIComponent(b) + '" />';
    });

    var out = document.getElementById('out');
    var old = out.cloneNode(true);
    out.innerHTML = md.render(val);
    emojify.run(out);
    // Checks if there are any task-list present in out.innerHTML
    out.innerHTML = render_tasklist(out.innerHTML);

    var allold = old.getElementsByTagName("*");
    if (allold === undefined) return;

    var allnew = out.getElementsByTagName("*");
    if (allnew === undefined) return;

    for (var i = 0, max = Math.min(allold.length, allnew.length); i < max; i++) {
        if (!allold[i].isEqualNode(allnew[i])) {
            out.scrollTop = allnew[i].offsetTop;
            return;
        }
    }
}

CodeMirrorSpellChecker({
    codeMirrorInstance: CodeMirror,
});

var editor = CodeMirror.fromTextArea(document.getElementById('code'), {
    mode: "spell-checker",
    // Keep multiline input intact on mobile with this CodeMirror release.
    inputStyle: "textarea",
    backdrop: "gfm",
    lineNumbers: window.innerWidth >= 740,
    matchBrackets: true,
    lineWrapping: true,
    theme: 'base16-light',
    extraKeys: {
        "Esc": function () { document.getElementById('openbutton').focus(); },
        "Shift-Tab": function (cm) {
            if (cm.somethingSelected()) return CodeMirror.Pass;
            document.getElementById('versions-button').focus();
        },
        "Enter": "newlineAndIndentContinueMarkdownList"
    }
});

editor.getInputField().setAttribute('aria-label', 'Markdown editor');
editor.on('change', update);
window.matchMedia('(min-width: 740px)').addEventListener('change', function(e) {
    editor.setOption('lineNumbers', e.matches);
});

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

document.addEventListener('dragover', function(e) {
    if (e.dataTransfer.types.includes('Files')) e.preventDefault();
});
document.addEventListener('drop', function(e) {
    if (!e.dataTransfer.files.length) return;
    e.preventDefault();
    e.stopPropagation();
    if (!document.querySelector('dialog[open]')) readDocument(e.dataTransfer.files[0]);
}, true);

//Print the document named as the document title encoded to avoid strange chars and spaces
function saveAsMarkdown() {
    save(editor.getValue(), document.title.replace(/[`~!@#$%^&*()_|+\-=?;:'",.<>\{\}\[\]\\\/\s]/gi, '') + ".md");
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

function save(code, name, type) {
    var blob = new Blob([code], {
        type: type || 'text/plain;charset=utf-8'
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
        link.click();
        setTimeout(function() { URL.revokeObjectURL(url); }, 1000);
    }
}

var menu = document.getElementById('menu');

function showMenu() {
    menu.showModal();
}

function hideMenu() {
    menu.close();
}

async function readDocument(file, transfer) {
    if (!file) return;
    var isJSON = transfer || /\.json$/i.test(file.name) || file.type === 'application/json';
    try {
        if (isJSON) {
            var text = new TextDecoder('utf-8', {fatal: true}).decode(await file.arrayBuffer());
            reviewTransfer(file.name, JSON.parse(text));
        } else {
            loadDraft(await file.text());
        }
    } catch (error) {
        if (isJSON) {
            showMessage('Invalid versions file', 'Choose a UTF-8 JSON file with a draft and a list of versions. Each version needs a unique ID, a name and Markdown text.');
        } else {
            showMessage('Unable to open file', 'Choose a readable Markdown or text file.');
        }
    }
}

function openFile(e) {
    var file = e.target.files[0];
    e.target.value = '';
    readDocument(file);
}

function loadDraft(text) {
    var reading = document.getElementById('readbutton');
    if (reading.classList.contains('selected')) toggleReadMode(reading);
    // A single CodeMirror operation keeps the previous draft one Undo away.
    editor.setValue(text);
    editor.focus();
}

document.getElementById('close-menu').addEventListener('click', function() {
    hideMenu();
});

document.addEventListener('keydown', function(e) {
    if (document.querySelector('dialog[open]') || document.querySelector('.sweet-alert')?.getClientRects().length) return;
    if (e.altKey && e.code === 'KeyV') {
        e.preventDefault();
        document.getElementById('versions-button').click();
    }
    if (e.keyCode === 83 && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        if (e.shiftKey) showMenu();
        else if (localStorage.getItem('content') !== editor.getValue()) saveInBrowser();
    }
});

function clearEditor() {
    editor.setValue("");
}

function saveInBrowser() {
    var text = editor.getValue();
    if (localStorage.getItem('content') !== null) {
        swal({
                title: "Replace the saved draft?",
                text: "Browser Save replaces the draft that opens on reload. Your versions stay unchanged.",
                type: "warning",
                showCancelButton: true,
                confirmButtonColor: "#DD6B55",
                confirmButtonText: "Yes, overwrite!",
                closeOnConfirm: false
            },
            function() {
                localStorage.setItem('content', text);
                swal("Saved", "This draft will open when you reload the editor.", "success");
            });
    } else {
        localStorage.setItem('content', text);
        swal("Saved", "This draft will open when you reload the editor.", "success");
    }
}

function toggleNightMode(button) {
    button.setAttribute('aria-pressed', button.classList.toggle('selected'));
    document.getElementById('toplevel').classList.toggle('nightmode');
}

function toggleReadMode(button) {
    button.setAttribute('aria-pressed', button.classList.toggle('selected'));
    document.getElementById('out').classList.toggle('focused');
    var hidden = document.getElementById('in').classList.toggle('hidden');
    button.querySelector('i').textContent = hidden ? 'edit' : 'visibility';
    if (!hidden) editor.refresh();
}

function toggleSpellCheck(button) {
    button.setAttribute('aria-pressed', button.classList.toggle('selected'));
    document.body.classList.toggle('no-spellcheck');
}

function updateHash() {
    window.location.hash = btoa( // base64 so url-safe
        RawDeflate.deflate( // gzip
            unescape(encodeURIComponent( // convert to utf8
                editor.getValue()
            ))
        )
    );
    showNotice('Share link ready in the address bar');
}

var noticeTimer;
function clearNotice() {
    clearTimeout(noticeTimer);
    document.getElementById('notice').replaceChildren();
}
editor.on('change', clearNotice);
function showNotice(text, undo) {
    clearNotice();
    var notice = document.getElementById('notice');
    notice.textContent = text;
    if (undo) {
        var button = document.createElement('button');
        button.textContent = 'Undo';
        button.onclick = function() {
            editor.undo();
            editor.focus();
        };
        notice.append(button);
    }
    noticeTimer = setTimeout(clearNotice, undo ? 7500 : 3400);
}

function showMessage(title, detail) {
    document.getElementById('message-title').textContent = title;
    document.getElementById('message-detail').textContent = detail;
    document.getElementById('message').showModal();
}

var more = document.getElementById('more');
var tools = document.getElementById('tools');
function toggleTools(open) {
    more.setAttribute('aria-expanded', open);
    tools.classList.toggle('expanded', open);
}
more.addEventListener('click', function() {
    toggleTools(more.getAttribute('aria-expanded') !== 'true');
});
document.addEventListener('click', function(e) {
    if (more.contains(e.target) || !tools.classList.contains('expanded')) return;
    if (tools.contains(e.target)) more.focus();
    toggleTools(false);
});
document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape' && tools.classList.contains('expanded')) {
        toggleTools(false);
        more.focus();
    }
});
document.addEventListener('focusin', function(e) {
    if (!tools.contains(e.target) && e.target !== more) toggleTools(false);
});

function processQueryParams() {
    var params = window.location.search.split('?')[1];
    if (window.location.hash) {
        document.getElementById('readbutton').click(); // Show reading view
    }
    if (params) {
        var obj = {};
        params.split('&').forEach(function(elem) {
            obj[elem.split('=')[0]] = elem.split('=')[1];
        });
        if (obj.reading === 'false') {
            document.getElementById('readbutton').click(); // Hide reading view
        }
        if (obj.dark === 'true') {
            document.getElementById('nightbutton').click(); // Show night view
        }
    }
}

function start() {
    processQueryParams();
    if (window.location.hash) {
        var h = window.location.hash.replace(/^#/, '');
        if (h.slice(0, 5) == 'view:') {
            editor.setValue(decodeURIComponent(escape(RawDeflate.inflate(atob(h.slice(5))))));
        } else {
            editor.setValue(
                decodeURIComponent(escape(
                    RawDeflate.inflate(
                        atob(
                            h
                        )
                    )
                ))
            );
        }
    } else if (localStorage.getItem('content') !== null) {
        editor.setValue(localStorage.getItem('content'));
    }
    update(editor);
    if (window.matchMedia('(pointer: fine)').matches) editor.focus();
    document.getElementById('fileInput').addEventListener('change', openFile, false);
}

window.addEventListener("beforeunload", function (e) {
    if (!editor.getValue() || editor.getValue() == localStorage.getItem('content')) {
        return;
    }
    var confirmationMessage = 'It looks like you have been editing something. '
                            + 'If you leave before saving, your changes will be lost.';
    (e || window.event).returnValue = confirmationMessage; //Gecko + IE
    return confirmationMessage; //Gecko + Webkit, Safari, Chrome etc.
});

start();
