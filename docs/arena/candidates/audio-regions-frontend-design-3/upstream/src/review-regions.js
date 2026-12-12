// AudioMass review notes keep their own timeline. WaveSurfer still owns the
// one editable selection and AudioMass still owns the audio undo history.
function initReviewRegions(app) {
    'use strict';
    const wave = app.engine.wavesurfer;
    const panel = document.createElement('section');
    panel.className = 'pk_review';
    panel.hidden = true;
    panel.setAttribute('aria-label', 'Review regions');

    const paths = {
        expand: 'm4 7 6 6 6-6',
        undo: 'M3 9h9a5 5 0 0 1 0 10H8M8 4 3 9l5 5',
        import: 'M10 2v10M6 8l4 4 4-4M3 13v4h14v-4',
        export: 'M10 12V2M6 6l4-4 4 4M3 13v4h14v-4',
        add: 'M10 3v14M3 10h14',
        rename: 'M3 17l1-5 10-10 4 4L8 16zM11 5l4 4',
        delete: 'M3 5h14M7 5V2h6v3M5 5l1 13h8l1-13M9 9v5M11 9v5',
        close: 'm4 4 12 12M4 16 16 4'
    };
    function icon(id) {
        return '<svg aria-hidden="true" width="17" height="17" viewBox="0 0 20 20"><path d="' + paths[id] + '"/></svg>';
    }
    panel.innerHTML =
        '<div class="rr_tools">' +
            '<button class="rr_toggle" aria-expanded="true" aria-controls="rr_list" title="Show or hide regions">' +
                icon('expand') + 'Regions <b>0</b></button>' +
            '<span class="rr_file"></span>' +
            '<button class="rr_undo" aria-label="Undo delete" title="Undo delete" hidden>' + icon('undo') + '<span>Undo delete</span></button>' +
            '<button class="rr_import" aria-label="Import regions JSON" title="Import regions JSON">' + icon('import') + '<span>Import JSON</span></button>' +
            '<button class="rr_export" aria-label="Export regions JSON" title="Export regions JSON">' + icon('export') + '<span>Export JSON</span></button>' +
            '<button class="rr_add">' + icon('add') + 'Add region</button>' +
        '</div>' +
        '<form hidden>' +
            '<label for="rr_name"></label><output></output>' +
            '<input id="rr_name" type="text" aria-label="Region name" placeholder="Region name" autocomplete="off">' +
            '<button class="rr_save" type="submit">Save</button>' +
            '<button class="rr_cancel" type="button" title="Cancel" aria-label="Cancel">' + icon('close') + '</button>' +
        '</form>' +
        '<div class="rr_notice" role="alert" hidden></div>' +
        '<div id="rr_list"><div class="rr_hint"></div><ol aria-label="Saved regions"></ol></div>' +
        '<input class="rr_json" type="file" accept=".json,application/json" aria-label="Import regions JSON" hidden>';
    app.el.querySelector('.pk_ftr').appendChild(panel);
    const get = selector => panel.querySelector(selector);
    const toggle = get('.rr_toggle'), list = get('ol'), form = get('form');
    const field = get('#rr_name'), file = get('.rr_json'), undo = get('.rr_undo');
    const add = get('.rr_add'), notice = get('.rr_notice');
    let source, regions, removed, editing, selected;
    const selectHint = 'Select a range on the waveform first.';
    const key = () => 'audiomass.review.regions.' + source;
    const duration = () => wave.getDuration();
    const selection = () => wave.regions.list[0];
    const inClip = r => r && Number.isFinite(r.start) && Number.isFinite(r.end) &&
        r.start >= 0 && r.start < r.end && r.end <= duration();
    const valid = r => inClip(r) && typeof r.name === 'string' && r.name.trim().length > 0;
    const time = r => r.start.toFixed(3) + ' – ' + r.end.toFixed(3) + ' s';

    // The existing footer is included in MainHeight. Resize only if the
    // dock's actual height changes, including after a viewport change.
    new ResizeObserver(() => {
        if (!panel.hidden && !app.multitrack.IsOn()) app.fireEvent('RequestResize');
    }).observe(panel);

    function message(text) {
        notice.hidden = !text;
        notice.textContent = text || '';
    }
    function save() {
        try {
            localStorage.setItem(key(), JSON.stringify(regions));
        } catch {
            message('Local storage is full or unavailable. Export JSON to keep your changes.');
        }
    }
    function expand(show) {
        get('#rr_list').hidden = !show;
        toggle.setAttribute('aria-expanded', String(show));
    }
    toggle.onclick = () => expand(get('#rr_list').hidden);

    // Keep the input above a short phone's on-screen keyboard when the
    // waveform has already reached its minimum height.
    function positionForm() {
        const viewport = window.visualViewport;
        const lift = viewport && viewport.height < 380 && !form.hidden;
        panel.classList.toggle('rr_lift', !!lift);
        panel.style.top = lift ? viewport.offsetTop + 'px' : '';
    }
    if (window.visualViewport) {
        visualViewport.addEventListener('resize', positionForm);
        visualViewport.addEventListener('scroll', positionForm);
    }

    function syncSelection() {
        if (!source) return;
        const current = selection();
        const hasRange = !!inClip(current);
        if (hasRange && notice.textContent === selectHint) message();
        add.title = hasRange ? 'Add region at ' + time(current) : 'Select part of the waveform first';
        get('.rr_hint').textContent = hasRange
            ? 'Selection  ' + time(current)
            : 'Drag across the waveform to mark a region.';
        if (!form.hidden && !editing) get('output').textContent = hasRange ? time(current) : 'Select a range';
        const matches = r => hasRange && current.start === r.start && current.end === r.end;
        if (selected && !matches(selected)) selected = null;
        if (!selected && hasRange) selected = regions.find(matches);
        for (let i = 0; i < regions.length; i++) {
            const button = list.children[i].firstChild;
            const pressed = String(regions[i] === selected);
            if (button.getAttribute('aria-pressed') !== pressed) button.setAttribute('aria-pressed', pressed);
        }
    }

    function focusRow(r) {
        const row = list.children[regions.indexOf(r)];
        if (!row) {
            add.focus();
            return;
        }
        row.firstChild.focus({preventScroll:true});
        const y = row.offsetTop;
        if (y < list.scrollTop) list.scrollTop = y;
        else if (y + row.offsetHeight > list.scrollTop + list.clientHeight)
            list.scrollTop = y + row.offsetHeight - list.clientHeight;
    }
    function recall(r) {
        if (!inClip(r)) {
            message('This region extends past the clip. Undo the cut or reopen the original file.');
            return;
        }
        message();
        if (wave.isPlaying()) wave.pause();
        if (wave.ZoomFactor > 1 && (r.start < wave.LeftProgress || r.end > wave.LeftProgress + wave.VisibleDuration))
            app.fireEvent('RequestZoomUI', 0);
        // RequestSelect accepts precise seconds without snapping to a new zero crossing.
        app.fireEvent('RequestSelect', false, [r.start, r.end]);
        selected = r;
        syncSelection();
    }
    function placeBar(row, r) {
        const bar = row.querySelector('i');
        bar.style.left = (100 * r.start / duration()) + '%';
        bar.style.width = (100 * (r.end - r.start) / duration()) + '%';
    }
    function rowFor(r) {
        const row = document.createElement('li');
        row.innerHTML =
            '<button class="rr_pick"><strong></strong><span class="rr_time"></span>' +
            '<span class="rr_track" aria-hidden="true"><i></i></span><span class="rr_length"></span></button>' +
            '<button class="rr_rename">' + icon('rename') + '<span>Rename</span></button>' +
            '<button class="rr_delete">' + icon('delete') + '<span>Delete</span></button>';
        const [pick, rename, del] = row.children;
        pick.querySelector('strong').textContent = r.name;
        pick.querySelector('.rr_time').textContent = time(r);
        pick.querySelector('.rr_length').textContent = (r.end - r.start).toFixed(3) + ' s';
        pick.title = r.name + '  ·  ' + r.start + ' – ' + r.end + ' s';
        pick.setAttribute('aria-label', 'Select region ' + r.name + ', ' + time(r));
        for (const [button, action] of [[rename,'Rename'],[del,'Delete']]) {
            button.title = action + ' region ' + r.name;
            button.setAttribute('aria-label', button.title);
        }
        placeBar(row, r);
        pick.onclick = () => recall(r);
        rename.onclick = () => edit(r);
        del.onclick = () => {
            const index = regions.indexOf(r);
            removed.push({index, region:r});
            regions.splice(index, 1);
            render();
            save();
            undo.focus({preventScroll:true});
        };
        return row;
    }
    function render() {
        message();
        form.hidden = true;
        positionForm();
        get('.rr_tools').hidden = false;
        editing = null;
        list.replaceChildren(...regions.map(rowFor));
        get('.rr_toggle b').textContent = regions.length;
        get('.rr_hint').hidden = !!regions.length;
        get('.rr_export').disabled = !regions.length;
        undo.hidden = !removed.length;
        if (removed.length) undo.title = 'Undo delete of ' + removed.at(-1).region.name;
        if (!regions.includes(selected)) selected = null;
        syncSelection();
    }

    function edit(r) {
        message();
        editing = r;
        field.value = r ? r.name : '';
        get('label').textContent = r ? 'Rename region' : 'Add region';
        get('output').textContent = time(r || selection());
        get('.rr_tools').hidden = true;
        form.hidden = false;
        positionForm();
        expand(false);
        field.focus();
        field.select();
    }
    add.onclick = () => {
        if (!app.engine.is_ready || !inClip(selection())) {
            expand(true);
            message(selectHint);
            return;
        }
        edit(null);
    };
    get('.rr_cancel').onclick = () => {
        const target = editing;
        expand(true);
        render();
        focusRow(target);
    };
    form.onsubmit = event => {
        event.preventDefault();
        const name = field.value.trim();
        if (!name) {
            message('Enter a region name.');
            field.focus();
            return;
        }
        let target = editing;
        if (target) target.name = name;
        else {
            const range = selection();
            if (!app.engine.is_ready || !inClip(range)) {
                message('Select a range inside this recording.');
                return;
            }
            target = {name, start:range.start, end:range.end};
            regions.push(target);
            selected = target;
        }
        expand(true);
        render();
        save();
        focusRow(target);
    };
    undo.onclick = () => {
        const {index, region} = removed.pop();
        regions.splice(index, 0, region);
        expand(true);
        render();
        save();
        focusRow(region);
    };
    // Keep text entry and native keyboard activation out of the editor shortcuts.
    panel.addEventListener('keydown', e => {
        if (e.key === 'Escape' && !form.hidden) {
            e.preventDefault();
            get('.rr_cancel').click();
        }
        if (e.target === field || ['Enter',' ','Escape'].includes(e.key)) e.stopPropagation();
    });
    panel.addEventListener('keypress', e => {
        if (e.target === field || e.key === ' ') e.stopPropagation();
    });
    panel.addEventListener('touchmove', e => e.stopPropagation());

    get('.rr_export').onclick = () => {
        const data = JSON.stringify({source, regions}, null, 2);
        const link = document.createElement('a');
        link.href = URL.createObjectURL(new Blob([data], {type:'application/json'}));
        link.download = source + '.regions.json';
        link.click();
        setTimeout(() => URL.revokeObjectURL(link.href), 1000);
    };
    get('.rr_import').onclick = () => file.click();
    file.onchange = async () => {
        const input = file.files[0];
        file.value = '';
        if (!input) return;
        const original = source;
        let data;
        try {
            data = JSON.parse(await input.text());
        } catch {
            if (original === source) message('Invalid JSON. Choose a regions JSON file.');
            return;
        }
        if (original !== source) return;
        if (data && data.source !== undefined && data.source !== source) {
            message('This list belongs to a different file. Open the matching audio.');
            return;
        }
        const items = Array.isArray(data) ? data : data?.regions;
        if (!Array.isArray(items) || !items.every(valid)) {
            message('Invalid regions. Each needs a name and numeric start < end within the clip.');
            return;
        }
        regions = items.map(({name,start,end}) => ({name,start,end}));
        removed = [];
        expand(true);
        render();
        save();
        list.scrollTop = 0;
    };

    app.listenFor('DidOpenAudioSource', name => {
        source = name;
        panel.hidden = !source;
        if (!source) return;
        selected = null;
        removed = [];
        regions = [];
        get('.rr_file').textContent = source;
        get('.rr_file').title = source;
        let issue;
        try {
            const stored = JSON.parse(localStorage.getItem(key()) || '[]');
            if (Array.isArray(stored)) regions = stored;
        } catch {
            issue = 'Could not read saved regions. Import a JSON copy.';
        }
        expand(true);
        render();
        if (issue) message(issue);
        list.scrollTop = 0;
    });
    app.listenFor('DidCreateRegion', syncSelection);
    app.listenFor('DidDestroyRegion', syncSelection);
    app.listenFor('DidUpdateLen', () => {
        if (!source) return;
        regions.forEach((r, index) => placeBar(list.children[index], r));
        syncSelection();
    });
}
