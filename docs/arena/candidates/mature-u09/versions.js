(() => {
    const byId = id => document.getElementById(id);
    const panel = byId('versions');
    const list = byId('version-list');
    const nameField = byId('version-name');
    const diff = byId('diff');
    const choose = byId('json-file');
    const confirm = byId('replace');
    const small = matchMedia('(max-width: 700px)');
    const storageKey = 'markdown-editor.versions';
    let versions = [];
    let selected = null;
    let selectedNumber = 0;
    let incoming = null;
    let changes = [];
    let changeIndex = 0;
    let noticeTimer;

    function report(id, message) {
        const target = byId(id);
        target.textContent = message;
        target.hidden = !message;
    }

    function notify(message) {
        clearTimeout(noticeTimer);
        byId('notice').textContent = message;
        noticeTimer = setTimeout(() => { byId('notice').textContent = ''; }, 4000);
    }

    function store(next) {
        localStorage.setItem(storageKey, JSON.stringify(next));
        versions = next;
    }

    function load() {
        versions = JSON.parse(localStorage.getItem(storageKey) || '[]');
    }

    function element(tag, text, className) {
        const node = document.createElement(tag);
        node.textContent = text;
        if (className) node.className = className;
        return node;
    }

    function showChange(index) {
        changeIndex = (index + changes.length) % changes.length;
        const desired = changes[changeIndex].getBoundingClientRect().top;
        const margin = Math.min(diff.clientHeight / 4, 52);
        diff.scrollTop += desired - diff.getBoundingClientRect().top - margin;
    }

    function renderDiff(saved) {
        const rows = lineDiff(saved, editor.getValue());
        const fragment = document.createDocumentFragment();
        let added = 0;
        let removed = 0;
        let changing = false;
        changes = [];
        for (const row of rows) {
            const line = document.createElement('div');
            line.className = 'line';
            const sign = !row.old ? '+' : !row.now ? '−' : '';
            if (sign) {
                if (!changing) changes.push(line);
                if (row.now) {
                    line.classList.add('plus');
                    added++;
                } else {
                    line.classList.add('minus');
                    removed++;
                }
            }
            changing = Boolean(sign);
            const old = element('span', row.old || '');
            const now = element('span', row.now || '');
            old.title = 'Saved line';
            now.title = 'Draft line';
            const text = element('code', row.text);
            if (!row.text) text.setAttribute('aria-label', 'Blank line');
            const trailing = sign && row.text.match(/[ \t]+$/);
            if (trailing) {
                text.textContent = row.text.slice(0, -trailing[0].length);
                const spaces = element('em', trailing[0]);
                spaces.title = 'Trailing whitespace';
                text.append(spaces);
            }
            line.append(old, now, element('strong', sign), text);
            fragment.append(line);
        }
        diff.style.setProperty('--digits', (String(rows.length).length + 1.45) + 'ch');
        diff.replaceChildren(fragment);
        byId('removed').hidden = !changes.length;
        byId('removed').textContent = '−' + removed + ' removed';
        byId('added').textContent = changes.length ? '+' + added + ' added' : 'Matches the current draft';
        byId('restore-version').disabled = !changes.length;
        byId('navigate').hidden = changes.length < 2;
        diff.scrollTop = 0;
        if (changes.length) showChange(0);
    }

    function compare(index, explicit) {
        selected = versions[index];
        selectedNumber = index + 1;
        for (const button of list.children) {
            button.setAttribute('aria-pressed', button.dataset.id === selected.id);
        }
        if (explicit) panel.classList.add('comparing');
        const name = 'v' + (index + 1) + ' · ' + selected.name;
        byId('source-name').textContent = name;
        byId('source-name').title = name;
        renderDiff(selected.text);
        if (explicit && small.matches) byId('back-to-list').focus();
    }

    function renderList() {
        const count = versions.length;
        byId('history').hidden = !count;
        byId('empty-versions').hidden = !!count;
        byId('saved-heading').textContent = count === 1 ? '1 saved version' : count + ' saved versions';
        panel.classList.remove('comparing');
        selected = null;
        list.replaceChildren();
        for (let i = count - 1; i >= 0; i--) {
            const version = versions[i];
            const button = document.createElement('button');
            button.dataset.id = version.id;
            button.title = 'Compare v' + (i + 1) + ' ' + version.name + ' with current draft';
            button.setAttribute('aria-label', 'Compare v' + (i + 1) + ' ' + version.name + ' with current draft');
            const arrow = element('i', 'chevron_right', 'material-icons');
            arrow.setAttribute('aria-hidden', 'true');
            button.append(element('span', 'v' + (i + 1), 'ordinal'), element('span', version.name), arrow);
            button.onclick = () => compare(i, true);
            list.append(button);
        }
        list.scrollTop = 0;
        if (count && !small.matches) compare(count - 1, false);
    }

    function showVersions() {
        load();
        report('version-error', '');
        byId('save-status').textContent = '';
        panel.classList.remove('comparing');
        nameField.autofocus = !small.matches || !versions.length;
        panel.showModal();
        renderList();
    }

    byId('versions-button').onclick = showVersions;
    byId('close-versions').onclick = () => panel.close();
    byId('previous-change').onclick = () => showChange(changeIndex - 1);
    byId('next-change').onclick = () => showChange(changeIndex + 1);
    function back() {
        panel.classList.remove('comparing');
        const active = list.querySelector('[aria-pressed=true]');
        if (active) active.focus();
    }
    byId('back-to-list').onclick = back;
    panel.addEventListener('cancel', event => {
        if (small.matches && panel.classList.contains('comparing')) {
            event.preventDefault();
            back();
        }
    });
    small.addEventListener('change', () => {
        if (!panel.open || !versions.length) return;
        if (!small.matches && !selected) compare(versions.length - 1, false);
        if (small.matches && panel.classList.contains('comparing')) byId('back-to-list').focus();
    });

    byId('new-version').onsubmit = event => {
        event.preventDefault();
        const name = nameField.value.trim();
        if (!name) {
            report('version-error', 'Enter a version name.');
            nameField.focus();
            return;
        }
        load();
        const ids = new Set(versions.map(v => v.id));
        let number = versions.length + 1;
        while (ids.has('v' + number)) number++;
        const entry = { id: 'v' + number, name, text: editor.getValue() };
        try {
            store(versions.concat(entry));
        } catch {
            report('version-error', 'Version could not be saved. Check available browser storage.');
            return;
        }
        nameField.value = '';
        report('version-error', '');
        renderList();
        byId('save-status').textContent = 'Saved v' + versions.length + ' ' + name;
        list.firstElementChild.focus();
    };

    function applyDraft(text, message) {
        if (panel.open) panel.close();
        if (byId('in').classList.contains('hidden')) byId('readbutton').click();
        // A single setValue creates one independent CodeMirror history event.
        if (text !== editor.getValue()) editor.setValue(text);
        editor.focus();
        notify(message);
    }

    byId('restore-version').onclick = () => {
        const undo = /Mac|iPhone|iPad/.test(navigator.platform) ? '⌘Z' : 'Ctrl+Z';
        applyDraft(selected.text, 'Restored v' + selectedNumber + '. ' + undo + ' to undo.');
    };
    editor.on('change', () => { byId('notice').textContent = ''; });

    function exportJSON() {
        load();
        const transfer = { draft: editor.getValue(), versions };
        save(JSON.stringify(transfer, null, 2), 'draft-and-versions.json', 'application/json;charset=utf-8');
    }
    byId('export-json').onclick = exportJSON;
    byId('saveas-json').onclick = () => {
        exportJSON();
        hideMenu();
    };

    function parseTransfer(json) {
        const transfer = JSON.parse(json);
        if (!transfer || typeof transfer.draft !== 'string' || !Array.isArray(transfer.versions)) {
            throw new Error('Missing draft or versions');
        }
        const ids = new Set();
        const entries = transfer.versions.map(({ id, name, text }) => {
            if (typeof id !== 'string' || !id.length || ids.has(id) ||
                typeof name !== 'string' || !name.trim() || typeof text !== 'string') {
                throw new Error('Invalid version');
            }
            ids.add(id);
            return { id, name, text };
        });
        return { draft: transfer.draft, versions: entries };
    }

    function countLabel(n) {
        return n + (n === 1 ? ' version' : ' versions');
    }
    window.importVersions = async file => {
        try {
            incoming = parseTransfer(await file.text());
        } catch {
            if (!panel.open) showVersions();
            report('version-error', 'Invalid JSON file. Choose an export with a draft and valid versions.');
            byId('import-json').focus();
            return;
        }
        report('version-error', '');
        report('replace-error', '');
        load();
        byId('replace-detail').textContent = 'Your current draft and ' + countLabel(versions.length) +
            ' will be replaced by the draft and ' + countLabel(incoming.versions.length) + ' from “' + file.name + '”.';
        confirm.showModal();
    };

    byId('import-json').onclick = () => choose.click();
    choose.onchange = () => {
        const file = choose.files[0];
        choose.value = '';
        if (file) window.importVersions(file);
    };
    byId('cancel-import').onclick = () => confirm.close();
    confirm.onclose = () => { incoming = null; };
    byId('accept-import').onclick = () => {
        try {
            store(incoming.versions);
        } catch {
            report('replace-error', 'The versions did not fit in browser storage. Your draft is unchanged.');
            return;
        }
        const draft = incoming.draft;
        confirm.close();
        nameField.value = '';
        applyDraft(draft, 'Imported draft and ' + countLabel(versions.length) + '.');
    };
})();
