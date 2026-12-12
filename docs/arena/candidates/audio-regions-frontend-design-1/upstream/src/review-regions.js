// Named review regions are snapshots of WaveSurfer's single editable selection.
(function (app) {
	'use strict';
	const wave = app.engine.wavesurfer;
	const dock = document.createElement('section');
	dock.className = 'review';
	dock.setAttribute('aria-label', 'Review regions');
	app.el.querySelector('.pk_ftr').prepend(dock);

	const icons = {
		toggle: 'M5 9l7 7 7-7', add: 'M5 12h14 M12 5v14',
		range: 'M7 4H3v16h4 M17 4h4v16h-4 M7 12h10 M12 8v8',
		undo: 'M9 4L3 10l6 6 M4 10h10q7 0 7 7v2',
		export: 'M12 3v12 M7 10l5 5 5-5 M3 15v5h18v-5',
		import: 'M12 15V3 M7 8l5-5 5 5 M3 15v5h18v-5',
		rename: 'M4 15L16 3l5 5L9 20l-6 1z M13 6l5 5',
		delete: 'M3 6h18 M9 6V3h6v3 M6 6l1 15h10l1-15 M10 10v7 M14 10v7'
	};
	function icon(key) {
		return '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="' + icons[key] + '"/></svg>';
	}
	dock.innerHTML = `
		<div class="rr-tools">
			<button class="rr-toggle" aria-expanded="true" aria-controls="review-sheet">${icon('toggle')}Regions <span class="rr-count"></span></button>
			<span class="rr-source"></span>
			<button class="rr-undo" hidden>${icon('undo')}<span>Undo delete</span></button>
			<button class="rr-import" aria-label="Import regions from JSON" title="Import regions from JSON">${icon('import')}<span>Import</span></button>
			<button class="rr-export" aria-label="Export regions as JSON" title="Export regions as JSON">${icon('export')}<span>Export</span></button>
			<button class="rr-range" aria-label="Set selection range" title="Set selection range in seconds">${icon('range')}<span>Set range</span></button>
			<button class="rr-add primary" aria-label="Add region" title="Add region from selection">${icon('add')}Add<span> region</span></button>
		</div>
		<div class="rr-status" role="status"></div>
		<div id="review-sheet">
			<p class="rr-empty"></p>
			<ul aria-label="Saved regions"></ul>
		</div>`;
	const find = selector => dock.querySelector(selector);
	const toggle = find('.rr-toggle'), undo = find('.rr-undo'), add = find('.rr-add');
	const range = find('.rr-range'), load = find('.rr-import'), save = find('.rr-export');
	const list = find('ul'), sheet = find('#review-sheet'), status = find('.rr-status');
	let source = '', regions = [], history = [], currentSource = 0;

	// Keep the editor's own height calculation in charge, including on phones.
	let previousHeight = 0;
	new ResizeObserver(() => {
		if (dock.offsetHeight !== previousHeight) {
			previousHeight = dock.offsetHeight;
			app.fireEvent('RequestResize');
		}
	}).observe(dock);
	function expand(open) {
		sheet.hidden = !open;
		toggle.setAttribute('aria-expanded', String(open));
	}
	toggle.onclick = () => expand(sheet.hidden);

	const duration = () => app.engine.is_ready ? wave.getDuration() : 0;
	const selection = () => wave.regions && wave.regions.list[0];
	function validRange(item) {
		return item && Number.isFinite(item.start) && Number.isFinite(item.end) &&
			item.start >= 0 && item.start < item.end && item.end <= duration();
	}
	function select(item) {
		if (!validRange(item)) return;
		if (wave.isPlaying()) app.fireEvent('RequestPause');
		if (item.start < wave.LeftProgress || item.end > wave.LeftProgress + wave.VisibleDuration)
			app.fireEvent('RequestZoomUI', 0);
		// RequestSelect accepts exact endpoints without resnapping to zero crossings.
		app.fireEvent('RequestSelect', false, [item.start, item.end]);
	}
	function syncSelection() {
		const current = selection();
		add.disabled = !validRange(current);
		list.querySelectorAll('.rr-select').forEach((button, i) => {
			const row = regions[i];
			button.setAttribute('aria-pressed', String(!!current && current.start === row.start && current.end === row.end));
		});
	}
	function format(item) {
		return item.start.toFixed(3) + ' – ' + item.end.toFixed(3) + ' s';
	}
	function paint(focus) {
		const ready = duration() > 0;
		range.disabled = load.disabled = !ready;
		save.disabled = !ready || !regions.length;
		find('.rr-source').textContent = source || (ready ? 'Unsaved audio' : '');
		find('.rr-source').title = source;
		find('.rr-count').textContent = regions.length;
		find('.rr-empty').hidden = !!regions.length;
		const hint = find('.rr-empty');
		if (ready) hint.textContent = 'Drag on the waveform or set a range.';
		else {
			hint.innerHTML = '<button class="rr-open">Open audio</button> to mark a passage.';
			hint.firstElementChild.onclick = () => app.fireEvent('RequestLoadLocalFile');
		}
		undo.hidden = !history.length;
		if (history.length) {
			const label = history.at(-1).all ? 'Undo import' : 'Undo delete';
			undo.querySelector('span').textContent = label;
			undo.title = label;
			undo.setAttribute('aria-label', label);
		}
		list.replaceChildren();
		for (const item of regions) {
			const li = document.createElement('li');
			li.innerHTML = `
				<button class="rr-select">
					<strong></strong><span class="rr-track" aria-hidden="true"><i></i></span>
					<span class="rr-times"></span>
				</button>
				<button class="rr-rename">${icon('rename')}</button>
				<button class="rr-delete">${icon('delete')}</button>`;
			const [jump, rename, remove] = li.querySelectorAll('button');
			const valid = validRange(item);
			li.querySelector('strong').textContent = item.name;
			const times = li.querySelector('.rr-times');
			times.textContent = valid ? format(item) : 'Outside current clip';
			jump.disabled = !valid;
			jump.title = item.name + ' (' + item.start + ' – ' + item.end + ' s)';
			jump.setAttribute('aria-label', 'Select ' + jump.title);
			if (valid) {
				const bar = li.querySelector('i');
				bar.style.left = 100 * item.start / duration() + '%';
				bar.style.width = 100 * (item.end - item.start) / duration() + '%';
			}
			jump.onclick = () => { status.textContent = ''; select(item); };
			rename.title = 'Rename ' + item.name;
			rename.setAttribute('aria-label', rename.title);
			rename.onclick = () => edit('rename', item);
			remove.title = 'Delete ' + item.name;
			remove.setAttribute('aria-label', remove.title);
			remove.onclick = () => {
				const index = regions.indexOf(item);
				history.push({index, item});
				regions.splice(index, 1);
				commit();
				undo.focus({preventScroll:true});
			};
			list.append(li);
		}
		syncSelection();
		if (focus) {
			expand(true);
			const target = list.children[regions.indexOf(focus)]?.firstElementChild;
			target?.focus({preventScroll:true});
			target?.scrollIntoView({block:'nearest'});
		}
	}
	const key = () => 'audiomass.review.regions:' + source;
	function commit(focus) {
		status.textContent = '';
		if (source) {
			try { localStorage.setItem(key(), JSON.stringify(regions)); }
			catch { status.textContent = 'Storage unavailable. Export JSON to keep your changes.'; }
		}
		paint(focus);
	}
	function openSource(name) {
		currentSource++;
		source = name || '';
		history = [];
		regions = [];
		status.textContent = '';
		if (source) {
			try { regions = JSON.parse(localStorage.getItem(key()) || '[]'); }
			catch { status.textContent = 'Could not read saved regions.'; }
		}
		paint();
	}
	undo.onclick = () => {
		const entry = history.pop();
		if (entry.all) regions = entry.all;
		else regions.splice(entry.index, 0, entry.item);
		commit(entry.item || regions[0]);
		if (!regions.length) toggle.focus();
	};

	const dialog = document.createElement('dialog');
	dialog.className = 'review-dialog';
	dialog.setAttribute('aria-labelledby', 'review-title');
	document.body.append(dialog);
	function edit(mode, item) {
		const selecting = mode === 'range', renaming = mode === 'rename';
		const title = selecting ? 'Set selection range' : renaming ? 'Rename region' : 'Add region';
		dialog.innerHTML = `
			<form>
				<h2 id="review-title">${title}</h2>
				${selecting ? `<p>Clip length: ${duration().toFixed(3)} s</p>
				<div class="rr-fields">
					<label>Start (s)<input type="number" name="start" step="any" inputmode="decimal" required></label>
					<label>End (s)<input type="number" name="end" step="any" inputmode="decimal" required></label>
				</div>` : `<p>${format(item)}</p>
				<label>Region name<input name="region" autocomplete="off" required></label>`}
				<div role="alert"></div>
				<footer><button type="button">Cancel</button>
				<button type="submit" class="primary">${selecting ? 'Select range' : renaming ? 'Save name' : title}</button></footer>
			</form>`;
		const form = dialog.firstElementChild, fields = form.elements;
		if (selecting) {
			fields.start.value = item?.start ?? 0;
			fields.end.value = item?.end ?? duration();
		} else if (renaming) fields.region.value = item.name;
		form.querySelector('[type=button]').onclick = () => dialog.close();
		form.onsubmit = event => {
			event.preventDefault();
			const error = form.querySelector('[role=alert]');
			if (selecting) {
				const values = {start:fields.start.valueAsNumber, end:fields.end.valueAsNumber};
				if (!validRange(values)) {
					error.textContent = 'Start before the end and keep both times inside the clip.';
					return;
				}
				dialog.close();
				select(values);
				add.focus();
				return;
			}
			const name = fields.region.value;
			if (!name.trim()) {
				error.textContent = 'Enter a region name.';
				fields.region.focus();
				return;
			}
			if (!renaming && !validRange(item)) return;
			dialog.close();
			item.name = name;
			if (!renaming) regions.push(item);
			commit(item);
		};
		dialog.showModal();
		form.querySelector('input').select();
	}
	// Protect text edits and native button activation from global audio shortcuts.
	for (const event of ['keydown','keypress']) {
		dialog.addEventListener(event, e => e.stopPropagation());
		dock.addEventListener(event, e => {
			if ([' ','Enter','Backspace','Delete','Tab'].includes(e.key)) e.stopPropagation();
		});
	}
	range.onclick = () => edit('range', selection());
	add.onclick = () => {
		const item = selection();
		if (validRange(item)) edit('add', {start:item.start, end:item.end});
	};
	save.onclick = () => {
		const json = JSON.stringify({source, regions}, null, 2);
		const link = document.createElement('a');
		link.download = (source || 'audio') + '.regions.json';
		link.href = URL.createObjectURL(new Blob([json], {type:'application/json'}));
		link.click();
		setTimeout(() => URL.revokeObjectURL(link.href), 1000);
	};
	load.onclick = () => {
		const picker = document.createElement('input');
		picker.type = 'file';
		picker.accept = '.json,application/json';
		picker.setAttribute('aria-label', 'Import regions JSON file');
		const session = currentSource;
		picker.onchange = async () => {
			const file = picker.files[0];
			if (!file) return;
			let data;
			try { data = JSON.parse(await file.text()); }
			catch {
				if (currentSource === session) status.textContent = 'Choose a valid JSON file.';
				return;
			}
			if (currentSource !== session) return;
			const rows = Array.isArray(data) ? data : data?.regions;
			if (!Array.isArray(rows)) {
				status.textContent = 'Expected a JSON list of regions.';
				return;
			}
			if (data.source !== undefined && data.source !== source) {
				status.textContent = 'Choose regions for the current audio file.';
				return;
			}
			const bad = rows.findIndex(row => !validRange(row) || typeof row.name !== 'string' || !row.name.trim());
			if (bad !== -1) {
				status.textContent = 'Region ' + (bad + 1) + ' needs a name and valid start and end seconds inside this clip.';
				return;
			}
			history.push({all:regions});
			regions = rows.map(({name,start,end}) => ({name,start,end}));
			expand(true);
			commit(regions[0]);
		};
		picker.click();
	};

	app.listenFor('DidLoadFile', openSource);
	app.listenFor('DidOpenDraft', () => openSource(''));
	app.listenFor('DidUpdateLen', paint);
	app.listenFor('DidCreateRegion', syncSelection);
	app.listenFor('DidDestroyRegion', syncSelection);
	paint();
})(PKAudioEditor);

