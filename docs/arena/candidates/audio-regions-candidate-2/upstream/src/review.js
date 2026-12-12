/* Named ranges are metadata. Only the active range lives in WaveSurfer. */
function PKReviewRegions(app) {
    'use strict';
    const root = app.el, engine = app.engine, wave = engine.wavesurfer;
    const view = root.querySelector('.pk_av_cont');
    const panel = document.createElement('section');
    panel.id = 'review-regions';
    panel.className = 'pk_review';
    panel.setAttribute('aria-label', 'Review regions');
    panel.hidden = true;
    view.after(panel);

    const paths = {
        regions: 'M7 4H4v16h3 M17 4h3v16h-3 M9 10v4 M12 7v10 M15 9v6',
        undo: 'M9 5l-6 6 6 6 M4 11h10a6 6 0 0 1 6 6v2',
        down: 'M12 3v12 M7 10l5 5 5-5 M4 16v4h16v-4',
        up: 'M12 15V3 M7 8l5-5 5 5 M4 16v4h16v-4',
        close: 'M6 6l12 12 M18 6L6 18',
        edit: 'M4 16L16 4l4 4L8 20H4z M13 7l4 4',
        trash: 'M3 6h18 M9 6V3h6v3 M6 6l1 15h10l1-15 M10 10v7 M14 10v7'
    };
    function icon(name) {
        return '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="' + paths[name] + '"/></svg>';
    }
    const toggle = document.createElement('button');
    toggle.className = 'pk_regions';
    toggle.innerHTML = icon('regions') + 'Regions<b aria-hidden="true"></b>';
    toggle.setAttribute('aria-controls', panel.id);
    toggle.setAttribute('aria-expanded', 'false');
    root.querySelector('.pk_mt_topbtn').before(toggle);
    panel.innerHTML =
        '<div class="rr-tools"><strong></strong>' +
        '<button class="rr-undo" title="Undo region change" aria-label="Undo region change">' + icon('undo') + '<span>Undo</span></button>' +
        '<button class="rr-import" title="Import regions JSON" aria-label="Import regions JSON">' + icon('up') + '<span>Import</span></button>' +
        '<button class="rr-export" title="Export regions JSON" aria-label="Export regions JSON">' + icon('down') + '<span>Export</span></button>' +
        '<button class="rr-close" aria-label="Close regions" title="Close regions">' + icon('close') + '</button></div>' +
        '<form><input type="text" placeholder="Region name" autocomplete="off" aria-label="Region name">' +
        '<button type="submit">Add region</button><button type="button" hidden>Cancel</button></form>' +
        '<div class="rr-feedback" role="status"></div><ol aria-label="Saved regions"></ol>';
    const get = selector => panel.querySelector(selector);
    const name = get('input'), save = get('[type=submit]'), cancel = get('[type=button]');
    const list = get('ol'), feedback = get('.rr-feedback'), undo = get('.rr-undo');
    let file, items = [], previous = null, editing = null, draft = '', importNumber = 0;
    const key = () => 'audiomass:review-regions:' + file;
    const valid = r => r && Number.isFinite(r.start) && Number.isFinite(r.end) &&
        r.start >= 0 && r.start < r.end && r.end <= wave.getDuration();
    const selection = () => engine.is_ready && wave.regions.list[0];
    const times = r => r.start.toFixed(3) + ' – ' + r.end.toFixed(3) + ' s';
    function say(message, error = false) {
        feedback.textContent = message;
        feedback.classList.toggle('rr-error', error);
    }
    function update() {
        const current = selection();
        save.disabled = !file || !name.value.trim() || (!editing && !valid(current));
        name.disabled = !file;
        get('.rr-import').disabled = !file || !!editing;
        get('.rr-export').disabled = !file || !items.length;
        undo.disabled = !previous || !!editing;
        if (!feedback.classList.contains('rr-error')) {
            say(!file ? 'Open an audio file to mark regions.' :
                editing ? 'Rename · ' + times(editing) :
                valid(current) ? times(current) : 'Select a passage on the waveform.');
        }
        items.forEach((item,i) => {
            const pick = list.children[i].firstChild;
            pick.setAttribute('aria-pressed', String(!!current && item.start === current.start && item.end === current.end));
            pick.disabled = !valid(item);
        });
    }
    function setEditing(region) {
        if (region && !editing) draft = name.value;
        editing = region;
        name.value = editing ? editing.name : draft;
        name.setAttribute('aria-label', editing ? 'Rename region' : 'Region name');
        save.textContent = editing ? 'Save' : 'Add region';
        cancel.hidden = !editing;
        say('');
        update();
    }
    function select(item) {
        if (!valid(item)) return;
        app.fireEvent('RequestPause');
        // RequestRegionSet snaps the endpoints again. Recall the original values exactly.
        wave.regions.add({start:item.start, end:item.end, id:'t'});
        if (item.start < wave.LeftProgress || item.end > wave.LeftProgress + wave.VisibleDuration) {
            const offset = Math.min(item.start, wave.getDuration() - wave.VisibleDuration);
            app.fireEvent('RequestPan', offset * wave.drawer.width / wave.getDuration(), 2);
        }
        say('');
        update();
    }
    function row(item) {
        const li = document.createElement('li');
        li.innerHTML = '<button class="rr-pick"><bdi></bdi><small></small><i aria-hidden="true"></i></button>' +
            '<button>' + icon('edit') + '</button><button>' + icon('trash') + '</button>';
        const [pick, rename, remove] = li.children;
        pick.querySelector('bdi').textContent = item.name;
        pick.querySelector('small').textContent = times(item) + (valid(item) ? '' : ' · Outside clip');
        const bar = pick.querySelector('i');
        bar.style.left = (item.start / wave.getDuration() * 100) + '%';
        bar.style.width = ((item.end - item.start) / wave.getDuration() * 100) + '%';
        pick.title = item.name + ' · ' + item.start + ' – ' + item.end + ' s';
        pick.setAttribute('aria-description', 'Select region on waveform');
        rename.title = 'Rename region ' + item.name;
        remove.title = 'Delete region ' + item.name;
        rename.setAttribute('aria-label', rename.title);
        remove.setAttribute('aria-label', remove.title);
        pick.onclick = () => select(item);
        rename.onclick = () => {
            setEditing(item);
            name.focus();
            name.select();
        };
        remove.onclick = () => {
            if (commit(items.filter(r => r !== item), 'deletion')) {
                say('Deleted “' + item.name + '”.');
                undo.focus();
            }
        };
        return li;
    }
    function render() {
        const count = toggle.querySelector('b');
        count.textContent = items.length || '';
        get('strong').textContent = file || 'Regions';
        get('strong').title = file || '';
        list.replaceChildren(...items.map(row));
        if (!items.length && file) {
            const empty = document.createElement('li');
            empty.className = 'rr-empty';
            empty.textContent = 'No saved regions';
            list.append(empty);
        }
        undo.title = previous ? 'Undo region ' + previous.action : 'Undo region change';
        undo.setAttribute('aria-label',undo.title);
        update();
    }
    function commit(next, action) {
        try {
            localStorage.setItem(key(), JSON.stringify(next));
        } catch {
            say('Save failed. Free browser storage and retry.', true);
            return false;
        }
        ++importNumber;
        previous = action ? {items, action} : null;
        items = next;
        if (!editing) draft = name.value;
        editing = null;
        // Rebuild the list before updating the controls that reference its rows.
        say('');
        render();
        setEditing(null);
        return true;
    }
    function openSource() {
        const source = engine.sourceName || null;
        if (file === source) { render(); return; }
        ++importNumber;
        file = source;
        previous = editing = null;
        draft = '';
        items = [];
        say('');
        if (file) {
            try {
                items = JSON.parse(localStorage.getItem(key()) || '[]');
            } catch {
                render();
                setEditing(null);
                say('Could not read saved regions.', true);
                return;
            }
        }
        render();
        setEditing(null);
    }
    function show(open) {
        panel.hidden = !open;
        toggle.setAttribute('aria-expanded', String(open));
        root.classList.toggle('pk_review_open', open);
        app.fireEvent('RequestResize');
        if (open) update();
        else toggle.focus();
    }
    function fit() {
        if (panel.hidden) return;
        panel.style.setProperty('--review-top', view.offsetTop + 'px');
        panel.style.setProperty('--review-height', view.offsetHeight + 'px');
    }
    new ResizeObserver(fit).observe(view);
    toggle.onclick = () => {
        show(panel.hidden);
        fit();
        if (!panel.hidden && !app.isMobile && valid(selection())) name.focus();
    };
    get('.rr-close').onclick = () => show(false);
    name.oninput = () => { say(''); update(); };
    get('form').onsubmit = event => {
        event.preventDefault();
        const title = name.value.trim(), current = editing || selection();
        if (!title || !file || (!editing && !valid(current))) return;
        const item = {name:title, start:current.start, end:current.end};
        const index = editing ? items.indexOf(editing) : items.length;
        if (editing && editing.name === title) { cancel.click(); return; }
        const next = items.slice();
        next[index] = item;
        if (!editing) name.value = '';
        if (commit(next, editing ? 'rename' : 'addition')) {
            list.children[index].firstChild.focus();
        } else if (!editing) name.value = title;
    };
    cancel.onclick = () => {
        const index = items.indexOf(editing);
        setEditing(null);
        list.children[index].children[1].focus();
    };
    undo.onclick = () => {
        if (previous && commit(previous.items, null)) {
            say('Region change undone.');
            name.focus();
        }
    };
    get('.rr-export').onclick = () => {
        const blob = new Blob([JSON.stringify({filename:file, regions:items}, null, 2)], {type:'application/json'});
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = file + '.regions.json';
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    };
    get('.rr-import').onclick = () => {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = '.json,application/json';
        input.setAttribute('aria-label', 'Import regions JSON');
        input.onchange = async () => {
            const chosen = input.files[0];
            if (!chosen) return;
            const request = ++importNumber;
            try {
                const data = JSON.parse(await chosen.text());
                if (request !== importNumber) return;
                if (data && data.filename !== undefined && data.filename !== file) {
                    say('This list belongs to a different audio file.', true);
                    return;
                }
                const ranges = Array.isArray(data) ? data : data && data.regions;
                if (!Array.isArray(ranges) || !ranges.every(r => valid(r) && typeof r.name === 'string' && r.name.trim())) {
                    say('Invalid regions. Check names and start/end seconds.', true);
                    return;
                }
                const clean = ranges.map(({name,start,end}) => ({name,start,end}));
                if (commit(clean, 'import')) say('Imported ' + clean.length + ' regions.');
            } catch {
                if (request === importNumber) say('Could not read this JSON file.', true);
            }
        };
        input.click();
    };
    for (const el of [toggle,panel]) {
        el.addEventListener('keydown', event => {
            if (event.target === name || ['Enter',' ','Escape'].includes(event.key)) event.stopPropagation();
            if (event.key === 'Escape' && !event.isComposing && !panel.hidden) {
                event.preventDefault();
                if (editing) cancel.click();
                else show(false);
            }
        });
        el.addEventListener('keypress', event => event.stopPropagation());
    }
    panel.addEventListener('touchmove', event => event.stopPropagation(), {passive:true});
    app.listenFor('DidCreateRegion', update);
    app.listenFor('DidDestroyRegion', update);
    app.listenFor('DidLoadFile', openSource);
    app.listenFor('DidOpenDraft', openSource);
    app.listenFor('DidUpdateLen', render);
    openSource();
}
