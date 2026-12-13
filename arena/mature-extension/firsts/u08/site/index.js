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

var hashto;

function update(e) {
    setOutput(e.getValue());

    //If a title is added to the document it will be the new document.title, otherwise use default
    var headerElements = document.getElementById('out').querySelectorAll('h1');
    if (headerElements.length > 0 && headerElements[0].textContent.length > 0) {
        title = headerElements[0].textContent;
    } else {
        title = 'Markdown Editor'
    }

    //To avoid to much title changing we check if is not the same as before
    oldTitle = document.title;
    if (oldTitle != title) {
        oldTitle = title;
        document.title = title;
    }
    //clearTimeout(hashto);
    //hashto = setTimeout(updateHash, 1000);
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
    // CodeMirror binds Tab to indentation. Escape moves to the toolbar.
    'Esc': function(cm) {
        if (cm.listSelections().length > 1) return CodeMirror.Pass;
        document.getElementById('versions-button').focus();
    },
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

editor.getInputField().setAttribute('aria-label', 'Markdown draft');

document.addEventListener('dragover', function(event) {
    if (event.dataTransfer.types.includes('Files')) event.preventDefault();
});
document.addEventListener('drop', function(event) {
    var file = event.dataTransfer.files[0];
    if (!file) return;
    event.preventDefault();
    event.stopPropagation();
    if (!document.querySelector('dialog[open]')) openDocument(file);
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
    var blob = new Blob([code], { type: type || 'text/plain;charset=utf-8' });
    if (window.saveAs) {
        window.saveAs(blob, name);
    } else if (navigator.saveBlob) {
        navigator.saveBlob(blob, name);
    } else {
        var link = document.createElement('a');
        var href = URL.createObjectURL(blob);
        link.href = href;
        link.download = name;
        document.body.appendChild(link);
        link.click();
        link.remove();
        setTimeout(function() { URL.revokeObjectURL(href); }, 30000);
    }
}

var menu = document.getElementById('menu');
function showMenu() {
    menu.showModal();
}
function hideMenu() {
    menu.close();
}

async function openDocument(file) {
    if (!file) return;
    if (/\.json$/i.test(file.name) || file.type === 'application/json') {
        openVersionsFile(file);
        return;
    }
    try {
        var text = await file.text();
        showEditor();
        editor.setValue(text);
        editor.focus();
    } catch (error) {
        swal('Could not open this file', 'Choose a readable Markdown or text file.', 'error');
    }
}

function openFile(evt) {
    openDocument(evt.target.files[0]);
    evt.target.value = '';
}

document.getElementById('close-menu').addEventListener('click', function() {
    hideMenu();
});

document.addEventListener('keydown', function(e) {
    if (e.keyCode === 83 && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        if (document.querySelector('dialog[open]')) return;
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
                title: "Existing Data Detected",
                text: "You will overwrite the data previously saved!",
                type: "warning",
                showCancelButton: true,
                confirmButtonColor: "#DD6B55",
                confirmButtonText: "Yes, overwrite!",
                closeOnConfirm: false
            },
            function(confirmed) {
                if (!confirmed) return;
                localStorage.setItem('content', text);
                swal("Saved", "Your Document has been saved.", "success");
            });
    } else {
        localStorage.setItem('content', text);
        swal("Saved", "Your Document has been saved.", "success");
    }
    console.log("Saved");
}

function toggleNightMode(button) {
    button.setAttribute('aria-pressed', button.classList.toggle('selected'));
    document.getElementById('toplevel').classList.toggle('nightmode');
}

function toggleReadMode(button) {
    button.setAttribute('aria-pressed', button.classList.toggle('selected'));
    document.getElementById('out').classList.toggle('focused');
    document.getElementById('in').classList.toggle('hidden');
    if (!button.classList.contains('selected')) editor.refresh();
}

function showEditor() {
    var button = document.getElementById('readbutton');
    if (button.classList.contains('selected')) toggleReadMode(button);
    document.body.classList.remove('view');
}

var moreOptions = document.getElementById('more-options');
var tools = document.getElementById('tools');
function setToolsOpen(open) {
    moreOptions.setAttribute('aria-expanded', open);
    tools.classList.toggle('open', open);
}
moreOptions.addEventListener('click', function() {
    setToolsOpen(!tools.classList.contains('open'));
});
document.addEventListener('click', function(event) {
    if (moreOptions.contains(event.target)) return;
    if (tools.classList.contains('open') && tools.contains(event.target)) moreOptions.focus();
    setToolsOpen(false);
});
document.addEventListener('focusin', function(event) {
    if (!moreOptions.contains(event.target) && !tools.contains(event.target)) setToolsOpen(false);
});
document.addEventListener('keydown', function(event) {
    if (event.key === 'Escape' && event.target.closest('#navbar') && !tools.classList.contains('open')) {
        if (!document.getElementById('in').classList.contains('hidden')) editor.focus();
        return;
    }
    if (event.key === 'Escape' && tools.classList.contains('open')) {
        setToolsOpen(false);
        moreOptions.focus();
    }
});

var noticeTimer;
var notice = document.getElementById('notice');
var undoButton = document.getElementById('undo-restore');
function notify(message, undoable) {
    clearTimeout(noticeTimer);
    notice.querySelector('span').textContent = message;
    undoButton.hidden = !undoable;
    notice.hidden = false;
    noticeTimer = setTimeout(function() { notice.hidden = true; }, undoable ? 8000 : 4000);
}
editor.on('change', function() { notice.hidden = true; });
undoButton.addEventListener('click', function() {
    editor.undo();
    editor.focus();
});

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
    notify('Share the link in your address bar.');
}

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
    if (!window.matchMedia('(pointer: coarse)').matches) editor.focus();
    document.getElementById('fileInput').addEventListener('change', openFile, false);
}

window.addEventListener("beforeunload", function (e) {
    var saved = localStorage.getItem('content');
    if (editor.getValue() === (saved === null ? document.getElementById('code').defaultValue : saved)) {
        return;
    }
    var confirmationMessage = 'It looks like you have been editing something. '
                            + 'If you leave before saving, your changes will be lost.';
    (e || window.event).returnValue = confirmationMessage; //Gecko + IE
    return confirmationMessage; //Gecko + Webkit, Safari, Chrome etc.
});

start();
