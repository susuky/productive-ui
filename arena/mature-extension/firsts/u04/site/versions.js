const openVersionFile = (() => {
    const byId = id => document.getElementById(id);
    const panel = byId('versions');
    const list = byId('version-list');
    const name = byId('version-name');
    const error = byId('version-error');
    const restore = byId('restore-version');
    const confirm = byId('replace-document');
    const feedback = byId('feedback');
    const fileInput = byId('transfer-file');
    const small = window.matchMedia('(max-width: 700px)');
    const storageKey = 'markdown-editor.versions';
    let selected;
    let noticeTimer;

    function notify(message, undoable = false) {
        clearTimeout(noticeTimer);
        feedback.querySelector('span').textContent = message;
        feedback.querySelector('button').hidden = !undoable;
        feedback.hidden = false;
        noticeTimer = setTimeout(() => { feedback.hidden = true; }, undoable ? 7000 : 3500);
    }
    editor.on('change', () => { feedback.hidden = true; });
    feedback.querySelector('button').onclick = () => {
        editor.undo();
        editor.focus();
    };

    function warn(message) {
        if (!panel.open) return notify(message);
        error.textContent = message;
        error.hidden = false;
    }

    function read() {
        return JSON.parse(localStorage.getItem(storageKey) || '[]');
    }
    let versions = read();
    function count() {
        byId('version-count').textContent = versions.length || '';
        byId('versions-button').title = versions.length + ' saved versions';
    }
    function store(items) {
        try {
            localStorage.setItem(storageKey, JSON.stringify(items));
        } catch (e) {
            warn('Browser storage is full. Export JSON to keep a copy of your work.');
            return false;
        }
        versions = items;
        count();
        return true;
    }
    count();
    window.addEventListener('storage', event => {
        if (event.key === storageKey || event.key === null) {
            versions = read();
            count();
            if (panel.open) renderList();
        }
    });

    function choose(index) {
        selected = index;
        const entry = versions[index];
        const draft = editor.getValue();
        for (const row of list.children) {
            row.setAttribute('aria-current', row.value === entry.id);
        }
        const label = '#' + (index + 1) + ' ' + entry.name;
        byId('compared-version').textContent = label;
        byId('compared-version').title = label;
        restore.disabled = draft === entry.text;
        restore.title = restore.disabled ? 'Already matches the draft' : 'Restore ' + label;
        renderComparison(entry.text, draft);
    }

    function renderList() {
        panel.classList.remove('comparing');
        panel.classList.toggle('empty', !versions.length);
        list.replaceChildren();
        for (let index = versions.length - 1; index >= 0; index--) {
            const entry = versions[index];
            const row = document.createElement('button');
            row.value = entry.id;
            row.title = 'Compare #' + (index + 1) + ' ' + entry.name + ' with current draft';
            const number = document.createElement('span');
            number.className = 'ordinal';
            number.textContent = '#' + (index + 1);
            const label = document.createElement('span');
            label.textContent = entry.name;
            label.dir = 'auto';
            const arrow = document.createElement('i');
            arrow.className = 'material-icons';
            arrow.setAttribute('aria-hidden', 'true');
            arrow.textContent = 'chevron_right';
            row.append(number, label, arrow);
            row.onclick = () => {
                panel.classList.add('comparing');
                choose(index);
                if (small.matches) byId('show-list').focus();
            };
            list.appendChild(row);
        }
        list.scrollTop = 0;
        if (versions.length) choose(versions.length - 1);
    }
    function back() {
        panel.classList.remove('comparing');
        list.querySelector('[aria-current=true]').focus();
    }
    byId('show-list').onclick = back;
    panel.addEventListener('cancel', event => {
        if (small.matches && panel.classList.contains('comparing')) {
            event.preventDefault();
            back();
        }
    });
    byId('versions-button').onclick = () => {
        error.hidden = true;
        feedback.hidden = true;
        panel.showModal();
        renderList();
        if (!small.matches) name.focus();
        else byId('close-versions').focus();
    };
    byId('close-versions').onclick = () => panel.close();
    panel.addEventListener('close', () => {
        name.value = '';
        name.setCustomValidity('');
    });
    name.oninput = () => {
        name.setCustomValidity('');
        error.hidden = true;
    };
    byId('new-version').onsubmit = event => {
        event.preventDefault();
        if (!name.value.trim()) {
            name.setCustomValidity('Enter a version name.');
            name.reportValidity();
            return;
        }
        const taken = new Set(versions.map(v => v.id));
        let n = versions.length + 1;
        while (taken.has('v' + n)) n++;
        const entry = {id: 'v' + n, name: name.value.trim(), text: editor.getValue()};
        if (store([...versions, entry])) {
            error.hidden = true;
            name.value = '';
            name.blur();
            renderList();
            list.firstChild.focus();
        }
    };

    function replaceDraft(text) {
        if (panel.open) panel.close();
        if (byId('in').classList.contains('hidden')) toggleReadMode(byId('readbutton'));
        // CodeMirror 5 records setValue as one edit, separate from typing.
        editor.setValue(text);
        editor.focus();
    }
    restore.onclick = () => {
        replaceDraft(versions[selected].text);
        notify('Restored version #' + (selected + 1), true);
    };
    function download() {
        const transfer = {draft: editor.getValue(), versions};
        save(JSON.stringify(transfer, null, 2), 'markdown-versions.json', 'application/json;charset=utf-8');
    }
    byId('export-versions').onclick = download;
    byId('saveas-json').onclick = () => {
        download();
        hideMenu();
    };
    byId('import-versions').onclick = () => fileInput.click();
    fileInput.onchange = () => {
        if (fileInput.files.length) readFile(fileInput.files[0]);
        fileInput.value = '';
    };

    function parseTransfer(text) {
        const data = JSON.parse(text);
        if (!data || typeof data.draft !== 'string' || !Array.isArray(data.versions)) throw Error();
        const ids = new Set();
        const items = data.versions.map(item => {
            if (!item || typeof item.id !== 'string' || !item.id.trim() || ids.has(item.id) ||
                typeof item.name !== 'string' || !item.name.trim() || typeof item.text !== 'string') throw Error();
            ids.add(item.id);
            return {id: item.id, name: item.name, text: item.text};
        });
        return {draft: data.draft, versions: items};
    }

    const quantity = n => n + (n === 1 ? ' version' : ' versions');
    async function readFile(file) {
        error.hidden = true;
        let incoming;
        try {
            const raw = await file.arrayBuffer();
            incoming = parseTransfer(new TextDecoder('utf-8', {fatal: true}).decode(raw));
        } catch (e) {
            warn('Invalid JSON file. Choose a draft and versions exported from this editor.');
            return;
        }
        const form = confirm.querySelector('form');
        const previous = versions.length ? ' and ' + quantity(versions.length) : '';
        byId('replace-explanation').textContent = 'Replace your current draft' + previous +
            ' in this browser with the draft and ' + quantity(incoming.versions.length) +
            ' from “' + file.name + '”? Browser Save stays unchanged.';
        confirm.oncancel = () => { form.onsubmit = null; };
        form.onsubmit = event => {
            event.preventDefault();
            form.onsubmit = null;
            confirm.close();
            if (!event.submitter || event.submitter.value !== 'replace') return;
            if (store(incoming.versions)) {
                replaceDraft(incoming.draft);
                notify('Imported the draft and ' + quantity(versions.length));
            }
        };
        confirm.showModal();
    }
    return readFile;
})();
