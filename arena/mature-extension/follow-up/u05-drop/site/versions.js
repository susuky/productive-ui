'use strict';

// All Markdown comes from CodeMirror. Browser Save continues to own 'content'.
const importVersions = (() => {
    const $ = id => document.getElementById(id);
    const sheet = $('versions');
    const name = $('versionName');
    const list = $('versionList');
    const transfer = $('transfer');
    const key = 'markdown-editor.versions';
    const compact = matchMedia('(max-width: 720px)');
    let versions = [];
    let selectedId;
    let incoming;
    let noticeTimer;
    let saveTimer;

    function element(tag, css, text) {
        const node = document.createElement(tag);
        if (css) node.className = css;
        if (text !== undefined) node.textContent = text;
        return node;
    }

    function parseList(items) {
        if (!Array.isArray(items)) throw Error('Missing version list.');
        const ids = new Set();
        return items.map(item => {
            if (!item || typeof item.id !== 'string' || !item.id.trim() ||
                typeof item.name !== 'string' || !item.name.trim() ||
                typeof item.text !== 'string') throw Error('Each version needs an ID, a name and Markdown text.');
            if (ids.has(item.id)) throw Error('Two versions have the same ID.');
            ids.add(item.id);
            return {id:item.id, name:item.name, text:item.text};
        });
    }

    function showCount() {
        $('versionCount').textContent = versions.length || '';
        $('savedCount').textContent = versions.length;
    }

    function readVersions() {
        try {
            const raw = localStorage.getItem(key);
            versions = raw === null ? [] : parseList(JSON.parse(raw));
            showCount();
            return true;
        } catch {
            $('versionError').textContent = 'Could not read saved versions. Check browser storage and reopen Versions.';
            return false;
        }
    }

    function writeVersions(items, error) {
        try {
            localStorage.setItem(key, JSON.stringify(items));
        } catch {
            error.textContent = 'Could not save versions. Free some browser storage and try again.';
            return false;
        }
        versions = items;
        error.textContent = '';
        showCount();
        return true;
    }

    function hideNotice() {
        clearTimeout(noticeTimer);
        $('editorNotice').hidden = true;
    }
    function notice(message, undo) {
        hideNotice();
        $('editorNotice').hidden = false;
        $('noticeText').textContent = message;
        $('undoRestore').hidden = !undo;
        noticeTimer = setTimeout(hideNotice, undo ? 10000 : 5000);
    }
    editor.on('change', hideNotice);
    $('dismissNotice').onclick = () => { hideNotice(); editor.focus(); };
    $('undoRestore').onclick = () => { editor.undo(); editor.focus(); };

    function applyText(text, message, restoring) {
        if (sheet.open) sheet.close();
        if ($('readbutton').classList.contains('selected')) $('readbutton').click();
        // Keep replacement and caret placement in one independent undo event.
        const changed = editor.getValue() !== text;
        if (changed) {
            // Supplying lines directly also preserves CR characters from a transfer.
            editor.operation(() => {
                const last = editor.lastLine();
                editor.replaceRange(text.split('\n'), {line:0, ch:0},
                    {line:last, ch:editor.getLine(last).length}, 'version');
                editor.setCursor(0, 0);
            });
        }
        editor.focus();
        notice(message, changed && restoring);
    }

    // Keep terminators on the lines they belong to so a missing final LF is visible.
    function lines(text) {
        return text.match(/[^\n]*\n|[^\n]+$/g) || [];
    }

    // Hirschberg's longest common subsequence. Only one row of scores per pass.
    function scores(a, b) {
        const row = new Uint32Array(b.length + 1);
        for (const line of a) {
            let diagonal = 0;
            for (let j = 0; j < b.length; j++) {
                const previous = row[j + 1];
                row[j + 1] = line === b[j] ? diagonal + 1 : Math.max(previous, row[j]);
                diagonal = previous;
            }
        }
        return row;
    }

    function align(oldLines, newLines, result) {
        let first = 0, m = oldLines.length, n = newLines.length;
        while (first < m && first < n && oldLines[first] === newLines[first]) {
            result.push(['same', oldLines[first++]]);
        }
        while (m > first && n > first && oldLines[m-1] === newLines[n-1]) { m--; n--; }
        const a = oldLines.slice(first, m), b = newLines.slice(first, n);
        if (a.length === 1 && b.includes(a[0])) {
            const i = b.indexOf(a[0]);
            b.forEach((line, j) => result.push([j === i ? 'same' : 'add', line]));
        } else if (a.length > 1 && b.length) {
            const middle = a.length >> 1;
            const left = scores(a.slice(0, middle), b);
            const right = scores(a.slice(middle).reverse(), b.slice().reverse());
            let best = -1, split = 0;
            for (let j = 0; j <= b.length; j++) {
                const size = left[j] + right[b.length-j];
                if (size > best) { best = size; split = j; }
            }
            align(a.slice(0, middle), b.slice(0, split), result);
            align(a.slice(middle), b.slice(split), result);
        } else {
            for (const line of a) result.push(['remove', line]);
            for (const line of b) result.push(['add', line]);
        }
        for (; m < oldLines.length; m++) result.push(['same', oldLines[m]]);
    }

    function writeLine(code, line, paired) {
        const str = line.replace(/\n$/, '');
        if (paired !== undefined && str !== '') {
            const a = Array.from(str), b = Array.from(paired.replace(/\n$/, ''));
            let start = 0, end = 0;
            const size = Math.min(a.length, b.length);
            while (start < size && a[start] === b[start]) start++;
            while (end < size-start && a[a.length-end-1] === b[b.length-end-1]) end++;
            if (start || end) {
                code.append(a.slice(0, start).join(''), element('mark', '', a.slice(start, a.length-end).join('')), a.slice(a.length-end).join(''));
            } else code.textContent = str;
        } else code.textContent = str;

    }

    function drawDiff(saved, draft, comparing) {
        const rows = [], target = $('diff'), status = $('changes');
        align(lines(saved), lines(draft), rows);
        const frag = document.createDocumentFragment();
        let oldNumber = 0, newNumber = 0, adds = 0, removes = 0;
        const missingLF = saved.endsWith('\n') !== draft.endsWith('\n');
        function row(kind, line, paired) {
            const removed = kind === 'remove', added = kind === 'add';
            if (removed) removes++;
            if (added) adds++;
            const node = element('div', 'diffLine ' + kind);
            const code = element('code');
            const sign = element('span', 'symbol', removed ? '−' : added ? '+' : '');
            if (kind !== 'same') sign.setAttribute('aria-label', removed ? 'Removed' : 'Added');
            node.append(element('span', 'num', added ? '' : ++oldNumber),
                        element('span', 'num', removed ? '' : ++newNumber), sign, code);
            writeLine(code, line, paired);
            if (kind !== 'same') {
                if (line === '\n') code.append(element('span', 'whitespace', '↵'));
                const tail = line.match(/[ \t]+(?=\n?$)/);
                if (tail) code.append(element('small', 'whitespace', tail[0].replace(/ /g,'·').replace(/\t/g,'→')));
                if (missingLF && !line.endsWith('\n')) code.append(element('small', 'eof', 'No final newline'));
            }
            frag.append(node);
        }
        for (let pos = 0; pos < rows.length;) {
            if (rows[pos][0] === 'same') {
                row(...rows[pos++]);
                continue;
            }
            const before = [], after = [];
            while (pos < rows.length && rows[pos][0] !== 'same') {
                const [type, line] = rows[pos++];
                (type === 'remove' ? before : after).push(line);
            }
            before.forEach((line, i) => row('remove', line, after[i]));
            after.forEach((line, i) => row('add', line, before[i]));
        }
        if (!rows.length) frag.append(element('p', 'blank', 'Empty draft'));
        target.replaceChildren(frag);
        target.classList.toggle('single', !adds && !removes);
        target.style.setProperty('--digits', String(Math.max(oldNumber, newNumber)).length);
        status.replaceChildren();
        status.hidden = !comparing;
        if (!adds && !removes) {
            status.append(element('span','match','✓ Matches current draft'));
        } else {
            status.append(element('span','removedCount','− ' + removes + ' removed'),
                          element('span','addedCount','+ ' + adds + ' added'));
        }
        target.scrollTop = 0;
        const firstChange = target.querySelector('.remove, .add');
        if (firstChange) target.scrollTop = Math.max(0, firstChange.offsetTop - 58);
    }

    function showSelected() {
        const index = versions.findIndex(v => v.id === selectedId);
        const item = versions[index];
        const draft = editor.getValue();
        const restore = $('restoreVersion');
        const title = $('comparedName');
        title.replaceChildren();
        for (const [i, button] of Array.from(list.children).entries()) {
            button.setAttribute('aria-pressed', versions.length - i - 1 === index);
        }
        $('stepVersions').hidden = versions.length < 2;
        $('olderVersion').disabled = index <= 0;
        $('newerVersion').disabled = index >= versions.length - 1;
        if (item) {
            title.append(element('span','ordinal','#'+(index+1)), element('b','snapshotName',item.name));
            $('againstDraft').textContent = 'Compared with current draft';
            restore.textContent = 'Restore #' + (index + 1);
            restore.hidden = false;
            restore.disabled = item.text === draft;
            drawDiff(item.text, draft, true);
        } else {
            title.textContent = 'Current draft';
            $('againstDraft').textContent = '';
            restore.hidden = true;
            drawDiff(draft, draft, false);
        }
    }

    function populate() {
        const buttons = document.createDocumentFragment();
        if (!versions.some(v => v.id === selectedId)) selectedId = versions.at(-1)?.id;
        for (let index = versions.length-1; index >= 0; index--) {
            const v = versions[index];
            const button = element('button','versionRow');
            const prefix = '#' + (index+1);
            button.title = 'Compare ' + prefix + ' ' + v.name + ' with current draft';
            const summary = element('span','summary');
            const excerpt = v.text.split('\n').map(l => l.trim()).filter(Boolean);
            const preview = (excerpt.find(l => !l.startsWith('#')) || excerpt[0] || 'Empty draft').slice(0, 180);
            summary.append(element('strong','snapshotName',v.name), element('span','excerpt',preview));
            const arrow = element('i', 'material-icons', 'chevron_right');
            arrow.setAttribute('aria-hidden', 'true');
            button.append(element('span','ordinal',prefix), summary, arrow);
            const compare = element('span','compareLabel','Compare');
            button.insertBefore(compare, arrow);
            button.onclick = () => {
                selectedId = v.id;
                sheet.classList.add('inspecting');
                showSelected();
                if (compact.matches) $('backToList').focus();
            };
            buttons.append(button);
        }
        list.replaceChildren(buttons);
        $('emptyList').hidden = versions.length > 0;
        if (!versions.length) sheet.classList.remove('inspecting');
        showSelected();
    }

    $('versionsButton').onclick = () => {
        hideMenu();
        hideNotice();
        $('versionError').textContent = '';
        readVersions();
        sheet.classList.remove('inspecting');
        name.autofocus = !compact.matches;
        sheet.showModal();
        populate();
        const current = list.querySelector('[aria-pressed="true"]');
        if (compact.matches) list.parentElement.scrollTop = 0;
        else if (current) current.scrollIntoView({block:'nearest'});
    };
    function step(by) {
        const index = versions.findIndex(v => v.id === selectedId);
        selectedId = versions[index + by].id;
        showSelected();
        if ($('olderVersion').disabled) $('newerVersion').focus();
        else if ($('newerVersion').disabled) $('olderVersion').focus();
    }
    $('olderVersion').onclick = () => step(-1);
    $('newerVersion').onclick = () => step(1);
    $('backToList').onclick = () => {
        sheet.classList.remove('inspecting');
        list.querySelector('[aria-pressed="true"]').focus();
    };
    function returnToDraft() {
        sheet.close();
        if (!$('readbutton').classList.contains('selected')) editor.focus();
    }
    $('closeVersions').onclick = returnToDraft;
    sheet.oncancel = event => {
        event.preventDefault();
        returnToDraft();
    };
    name.oninput = () => {
        $('versionError').textContent = '';
        name.removeAttribute('aria-invalid');
    };
    name.addEventListener('keydown', e => { if (e.isComposing && e.key === 'Enter') e.preventDefault(); });
    $('saveVersion').onsubmit = event => {
        event.preventDefault();
        if (!name.value.trim()) {
            name.setAttribute('aria-invalid', 'true');
            $('versionError').textContent = 'Enter a version name.';
            name.focus();
            return;
        }
        if (!readVersions()) return;
        let number = versions.length + 1;
        while (versions.some(item => item.id === 'v' + number)) number++;
        const version = {id:'v'+number, name:name.value, text:editor.getValue()};
        if (!writeVersions([...versions, version], $('versionError'))) return;
        name.value = '';
        selectedId = version.id;
        sheet.classList.remove('inspecting');
        populate();
        list.parentElement.scrollTop = 0;
        const count = $('savedCount');
        clearTimeout(saveTimer);
        count.textContent = 'Saved #' + versions.length;
        saveTimer = setTimeout(showCount, 3500);
        if (compact.matches) list.firstChild.focus({preventScroll:true});
        else name.focus();
    };
    $('restoreVersion').onclick = () => {
        const index = versions.findIndex(v => v.id === selectedId);
        if (index >= 0) applyText(versions[index].text, 'Restored version #' + (index + 1), true);
    };

    $('exportJSON').onclick = () => {
        if (!readVersions()) return;
        const json = JSON.stringify({draft:editor.getValue(), versions}, null, 2);
        const link = element('a');
        link.href = URL.createObjectURL(new Blob([json], {type:'application/json;charset=utf-8'}));
        link.download = 'markdown-versions.json';
        link.click();
        setTimeout(() => URL.revokeObjectURL(link.href), 1000);
    };

    $('importJSON').onclick = () => $('versionFile').click();
    $('versionFile').onchange = event => {
        const file = event.target.files[0];
        event.target.value = '';
        if (file) openFile(file);
    };

    function size(items) {
        return items.length + (items.length === 1 ? ' version' : ' versions');
    }
    async function openFile(file) {
        incoming = null;
        const description = $('transferDescription');
        const title = $('transferTitle');
        $('transferError').textContent = '';
        try {
            const json = new TextDecoder('utf-8', {fatal:true}).decode(await file.arrayBuffer());
            const payload = JSON.parse(json);
            if (!payload || typeof payload.draft !== 'string') throw Error('The draft must be Markdown text.');
            incoming = {draft:payload.draft, versions:parseList(payload.versions)};
            title.textContent = 'Replace draft and versions?';
            description.replaceChildren(
                element('strong','',file.name),
                ' will replace your draft and ' + size(versions) + ' in this browser with the draft and ' + size(incoming.versions) + ' from the file.',
                element('span','separate','Browser Save stays unchanged.')
            );
        } catch (error) {
            title.textContent = 'Invalid versions file';
            description.textContent = (error instanceof SyntaxError || error instanceof TypeError ?
                'Choose a UTF-8 JSON file exported from Versions.' : error.message) + ' Your draft and versions are unchanged.';
        }
        $('replace').hidden = !incoming;
        $('cancelTransfer').textContent = incoming ? 'Cancel' : 'Close';
        transfer.showModal();
    }
    $('cancelTransfer').onclick = () => transfer.close();
    transfer.onclose = () => { incoming = null; };
    $('replace').onclick = () => {
        if (!incoming || !writeVersions(incoming.versions, $('transferError'))) return;
        const text = incoming.draft;
        selectedId = versions.at(-1)?.id;
        transfer.close();
        applyText(text, 'Imported draft and ' + size(versions), false);
    };

    // Keep the editor clear of the toolbar when larger text forces a wrap.
    new ResizeObserver(([entry]) => {
        document.documentElement.style.setProperty('--bar-height', entry.contentRect.height + 'px');
    }).observe($('navbar'));

    const more = $('moreButton');
    function closeMenu() { more.setAttribute('aria-expanded', 'false'); }
    more.onclick = () => more.setAttribute('aria-expanded', more.getAttribute('aria-expanded') !== 'true');
    document.addEventListener('click', e => { if (!more.contains(e.target)) closeMenu(); });
    document.addEventListener('keydown', e => {
        if (e.key === 'Escape' && more.getAttribute('aria-expanded') === 'true') {
            closeMenu();
            more.focus();
        }
    });

    readVersions();
    window.addEventListener('storage', event => {
        if (event.key !== key && event.key !== null) return;
        if (readVersions() && sheet.open) populate();
    });
    return openFile;
})();
