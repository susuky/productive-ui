// Named review regions are bookmarks. Only the active selection belongs to WaveSurfer.
function initReviewRegions(app) {
	'use strict';
	const wave = app.engine.wavesurfer;
	const audio = app.el.querySelector('.pk_av_cont');
	const workspace = document.createElement('div');
	workspace.className = 'pk_review_workspace';
	audio.before(workspace);
	workspace.append(audio);

	const panel = document.createElement('aside');
	panel.className = 'pk_regions';
	panel.setAttribute('aria-label', 'Review regions');
	panel.hidden = true;
	workspace.append(panel);

	const paths = {
		fold: 'M5 3l5 5-5 5',
		rename: 'M3 10L11 2l3 3-8 8-4 1z M9 4l3 3',
		delete: 'M2 4h12 M6 4V2h4v2 M4 4l1 10h6l1-10 M7 7v4 M9 7v4',
		import: 'M8 2v8 M4 6l4 4 4-4 M2 10v4h12v-4',
		export: 'M8 10V2 M4 6l4-4 4 4 M2 10v4h12v-4',
		add: 'M2 8h12 M8 2v12',
		cancel: 'M3 3l10 10 M13 3L3 13',
		select: 'M5 2H2v12h3 M11 2h3v12h-3 M5 7v2 M8 5v6 M11 7v2'
	};
	function icon(id) {
		return '<svg aria-hidden="true" viewBox="0 0 16 16" width="16" height="16"><path d="' +
			paths[id] + '" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
	}

	panel.innerHTML = `
		<div class="rr_head">
			<button class="rr_toggle" aria-expanded="true" aria-controls="rr_body" title="Collapse regions">
				${icon('fold')} Regions <span class="rr_count"></span>
			</button>
			<button class="rr_import" aria-label="Import regions JSON" title="Import regions JSON">${icon('import')} Import</button>
			<input type="file" accept=".json,application/json" aria-label="Regions JSON file" hidden>
			<button class="rr_export" aria-label="Export regions JSON" title="Export regions JSON">${icon('export')} Export</button>
		</div>
		<div id="rr_body">
			<div class="rr_source">
				<bdi class="rr_filename"></bdi>
				<span class="rr_time"></span>
				<button class="rr_all" title="Select all audio">Select all</button>
			</div>
			<form class="rr_form">
				<input class="rr_name" type="text" aria-label="Region name" placeholder="Region name" autocomplete="off">
				<button type="submit" class="rr_save"></button>
				<button type="button" class="rr_cancel" aria-label="Cancel rename" title="Cancel rename">${icon('cancel')}</button>
			</form>
			<div class="rr_feedback" hidden>
				<span role="status" aria-live="polite"></span>
				<button class="rr_undo" aria-label="Undo region deletion">Undo delete</button>
			</div>
			<ol class="rr_list" aria-label="Saved regions"></ol>
			<div class="rr_empty">${icon('select')}<span></span></div>
		</div>`;
	const get = sel => panel.querySelector(sel);
	const toggle = get('.rr_toggle');
	const file = get('input[type=file]');
	const title = get('.rr_name');
	const save = get('.rr_save');
	const cancel = get('.rr_cancel');
	const list = get('.rr_list');
	const feedback = get('.rr_feedback');
	const undo = get('.rr_undo');
	const empty = get('.rr_empty');
	const all = get('.rr_all');
	const time = get('.rr_time');
	let source = '', regions = [], deleted = [], editing = null;
	const key = () => 'audiomass.reviewRegions:' + source;
	const validRange = (r, duration) => r && Number.isFinite(r.start) && Number.isFinite(r.end)
		&& r.start >= 0 && r.start < r.end && r.end <= duration;
	const validName = name => typeof name === 'string' && name.trim().length > 0;
	const selection = () => {
		const r = wave.regions.list[0];
		return app.engine.is_ready && validRange(r, wave.getDuration()) ? r : null;
	};
	const seconds = r => r.start.toFixed(3) + ' – ' + r.end.toFixed(3) + ' s';
	const exact = r => r.start + ' – ' + r.end + ' s';

	function message(text = '', error = false) {
		const last = deleted[deleted.length - 1];
		feedback.hidden = !last && !text;
		feedback.classList.toggle('rr_error', error);
		get('[role=status]').textContent = text || (last ? 'Deleted “' + last.region.name + '”' : '');
		undo.hidden = !last;
		undo.title = last ? 'Restore ' + last.region.name : '';
	}

	function syncSelection() {
		const active = selection();
		const range = editing || active;
		save.disabled = !range;
		all.hidden = !!range;
		time.textContent = range ? seconds(range) : '';
		time.title = range ? exact(range) : '';
		get('.rr_empty span').textContent = active ? 'Name the selection to save it.' : 'Drag across the waveform to select audio.';
		for (let i = 0; i < regions.length; i++) {
			const r = regions[i];
			const selected = !!active && r.start === active.start && r.end === active.end;
			const jump = list.children[i].firstElementChild;
			jump.setAttribute('aria-pressed', String(selected));
			jump.disabled = !validRange(r, wave.getDuration());
			jump.title = jump.disabled ? 'Outside the current audio' : r.name + ' · ' + exact(r);
		}
	}

	function edit(region = null) {
		editing = region;
		cancel.hidden = !region;
		title.value = region ? region.name : '';
		title.removeAttribute('aria-invalid');
		title.setAttribute('aria-label', region ? 'Rename region' : 'Region name');
		save.innerHTML = region ? 'Save name' : icon('add') + ' Add region';
		syncSelection();
		if (region) {
			message();
			title.focus();
			title.select();
		}
	}

	function button(action, label, onClick) {
		const btn = document.createElement('button');
		btn.className = 'rr_' + action;
		btn.title = label;
		btn.setAttribute('aria-label', label);
		if (paths[action]) btn.innerHTML = icon(action);
		btn.onclick = onClick;
		return btn;
	}

	function render() {
		get('.rr_count').textContent = regions.length;
		get('.rr_export').disabled = !regions.length;
		empty.hidden = !!regions.length;
		list.hidden = !regions.length;
		list.replaceChildren();
		for (const [index, region] of regions.entries()) {
			const item = document.createElement('li');
			const jump = button('jump', 'Select region ' + region.name + ', ' + exact(region), () => {
				if (!validRange(region, wave.getDuration())) return;
				if (editing) edit();
				if (wave.isPlaying()) app.fireEvent('RequestPause');
				if (region.start < wave.LeftProgress || region.end > wave.LeftProgress + wave.VisibleDuration)
					app.fireEvent('RequestZoomUI', 0);
				// RequestSelect restores exact seconds, bypassing the zero-crossing snap used for mouse edits.
				app.fireEvent('RequestSelect', false, [region.start, region.end]);
				message();
			});
			const name = document.createElement('bdi');
			name.textContent = region.name;
			const timing = document.createElement('span');
			timing.textContent = seconds(region);
			jump.append(name, timing);
			const rename = button('rename', 'Rename ' + region.name, () => edit(region));
			const remove = button('delete', 'Delete ' + region.name, () => {
				deleted.push({index, region});
				regions.splice(index, 1);
				update();
				undo.focus();
			});
			item.append(jump, rename, remove);
			list.append(item);
		}
		edit();
	}

	function update(text) {
		render();
		try {
			localStorage.setItem(key(), JSON.stringify(regions));
			message(text);
		} catch {
			message('Could not save locally. Export JSON to keep changes.', true);
		}
	}

	function focusRow(index) {
		const jump = list.children[index].firstElementChild;
		jump.focus({preventScroll:true});
		jump.scrollIntoView({block:'nearest'});
	}

	get('.rr_form').onsubmit = e => {
		e.preventDefault();
		const r = editing || selection();
		if (!r) return message('Select a passage first.', true);
		if (!validName(title.value)) {
			title.setAttribute('aria-invalid', 'true');
			title.focus();
			return message('Enter a region name.', true);
		}
		const index = editing ? regions.indexOf(editing) : regions.length;
		regions[index] = {name:title.value, start:r.start, end:r.end};
		update();
		focusRow(index);
	};
	title.oninput = () => {
		title.removeAttribute('aria-invalid');
		message();
	};
	cancel.onclick = () => {
		const index = regions.indexOf(editing);
		edit();
		message();
		if (index >= 0) focusRow(index);
	};
	all.onclick = () => {
		app.fireEvent('RequestSelect');
		title.focus();
	};
	undo.onclick = () => {
		const {region, index} = deleted.pop();
		regions.splice(index, 0, region);
		update();
		focusRow(index);
	};
	toggle.onclick = () => {
		const closed = workspace.classList.toggle('rr_closed');
		toggle.setAttribute('aria-expanded', String(!closed));
		toggle.title = (closed ? 'Expand' : 'Collapse') + ' regions';
		app.fireEvent('RequestResize');
	};

	get('.rr_export').onclick = () => {
		const json = JSON.stringify({source, regions}, null, 2);
		const link = document.createElement('a');
		link.href = URL.createObjectURL(new Blob([json], {type:'application/json'}));
		link.download = source + '.regions.json';
		link.click();
		setTimeout(() => URL.revokeObjectURL(link.href), 1000);
	};

	// Parse the entire incoming list before changing the current one.
	function parseList(data, duration) {
		if (!Array.isArray(data)) {
			if (!data || !Array.isArray(data.regions)) throw Error('Expected a JSON regions array.');
			if (data.source !== undefined && data.source !== source) throw Error('This list belongs to another audio file.');
			data = data.regions;
		}
		return data.map((r, i) => {
			if (!validRange(r, duration) || !validName(r.name)) throw Error('Invalid name or time in region ' + (i+1) + '.');
			return {name:r.name, start:r.start, end:r.end};
		});
	}

	get('.rr_import').onclick = () => file.click();
	file.onchange = async () => {
		const incoming = file.files[0];
		if (!incoming) return;
		const target = source;
		file.value = '';
		try {
			const raw = await incoming.text();
			if (source !== target) return;
			const parsed = parseList(JSON.parse(raw), wave.getDuration());
			regions = parsed;
			deleted = [];
			update('Imported ' + regions.length + (regions.length === 1 ? ' region.' : ' regions.'));
			list.scrollTop = 0;
		} catch (error) {
			message(error instanceof SyntaxError ? 'Invalid JSON. Check the file.' : error.message, true);
		}
	};

	// Keep typing, native button activation and region undo out of the audio shortcut handler.
	panel.addEventListener('keydown', e => {
		if (e.target === title || ['Enter', ' ', 'Delete', 'Backspace'].includes(e.key)) e.stopPropagation();
		if (e.key === 'Escape') {
			e.stopPropagation();
			if (editing) cancel.click();
			else { edit(); message(); toggle.focus(); }
		}
		if (e.target !== title && deleted.length && (e.metaKey || e.ctrlKey || e.shiftKey) && e.key.toLowerCase() === 'z') {
			e.preventDefault();
			e.stopPropagation();
			undo.click();
		}
	});
	panel.addEventListener('keypress', e => {
		if (e.target === title || e.key === ' ' || e.key === 'Enter') e.stopPropagation();
	});
	panel.addEventListener('touchmove', e => e.stopPropagation(), {passive:true});

	app.listenFor('DidOpenAudioSource', name => {
		source = name;
		regions = [];
		deleted = [];
		panel.hidden = !source;
		get('.rr_filename').textContent = source || '';
		get('.rr_filename').title = source || '';
		message();
		if (source) {
			try {
				const saved = localStorage.getItem(key());
				// Audio edits can temporarily shorten a clip. Keep those original bookmarks for undo.
				if (saved) regions = parseList(JSON.parse(saved), Infinity);
			} catch {
				message('Could not read saved regions.', true);
			}
		}
		render();
		list.scrollTop = 0;
		// Repaint after WaveSurfer finishes ready and AudioMass switches channel layout.
		queueMicrotask(() => app.fireEvent('RequestResize'));
	});
	for (const event of ['DidCreateRegion', 'DidDestroyRegion', 'DidUpdateLen']) app.listenFor(event, syncSelection);

	const start = app.el.querySelector('.pk_ed_empty');
	start.innerHTML = '<div>Drop an audio file here</div><button>Open audio</button><button>Use sample</button>';
	start.querySelector('button').onclick = () => app.fireEvent('RequestLoadLocalFile');
	start.lastChild.onclick = () => app.engine.LoadSample();
}

