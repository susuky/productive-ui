/* AudioMass review regions. Only the current selection lives in WaveSurfer. */
function initReviewRegions(app) {
	'use strict';

	const ws = app.engine.wavesurfer;
	const dock = app.ui.reviewDock = document.createElement('section');
	dock.className = 'pk_review';
	dock.setAttribute('aria-label', 'Review regions');
	app.el.querySelector('.pk_ftr').after(dock);
	const paths = {
		toggle: 'M5 9l7 7 7-7',
		add: 'M5 12h14M12 5v14',
		range: 'M8 4H4v16h4M16 4h4v16h-4M8 12h8',
		undo: 'M8 5L3 10l5 5M3 10h12a6 6 0 010 12h-3',
		import: 'M5 8V4h14v4M12 20V8M7 13l5-5 5 5',
		export: 'M5 16v4h14v-4M12 3v12M7 10l5 5 5-5',
		rename: 'M4 20l1-5L16 4a2.83 2.83 0 014 4L9 19zM14 6l4 4',
		delete: 'M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7M14 10v7'
	};
	function icon(id) {
		return '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="' + paths[id] + '"/></svg>';
	}

	dock.innerHTML = `
		<div class="rv_tools">
			<button class="rv_toggle" aria-expanded="true" aria-controls="rv_content">
				${icon('toggle')} <span>Regions <span class="rv_count">0</span></span>
				<span class="rv_file"></span>
			</button>
			<button class="rv_open">Open audio</button>
			<button class="rv_range" aria-label="Set selection range" title="Set selection range">
				${icon('range')}<span class="rv_full">Set range</span><span class="rv_short">Range</span>
			</button>
			<button class="rv_add rv_primary" aria-label="Add region" title="Add region from selection">
				${icon('add')}<span>Add<span class="rv_full"> region</span></span>
			</button>
			<button class="rv_undo" aria-label="Undo delete" title="Undo delete" hidden>
				${icon('undo')}<span>Undo<span class="rv_full"> delete</span></span>
			</button>
			<button class="rv_import" aria-label="Import regions JSON" title="Import regions JSON">
				${icon('import')}<span>Import<span class="rv_full"> JSON</span></span>
			</button>
			<button class="rv_export" aria-label="Export regions JSON" title="Export regions JSON">
				${icon('export')}<span>Export<span class="rv_full"> JSON</span></span>
			</button>
		</div>
		<div id="rv_content">
			<div class="rv_message" role="status"></div>
			<p class="rv_empty"></p>
			<ol aria-label="Saved regions"></ol>
		</div>
		<dialog aria-labelledby="rv_title">
			<form novalidate>
				<h2 id="rv_title"></h2>
				<label class="rv_name">Region name<input name="label" autocomplete="off" type="text"></label>
				<div class="rv_fields">
					<label>Start (seconds)<input name="start" type="number" inputmode="decimal" step="any" min="0"></label>
					<label>End (seconds)<input name="end" type="number" inputmode="decimal" step="any" min="0"></label>
				</div>
				<p class="rv_note"></p>
				<div class="rv_error" role="alert"></div>
				<div class="rv_actions">
					<button type="button">Cancel</button>
					<button type="submit" class="rv_primary"></button>
				</div>
			</form>
		</dialog>`;

	const find = selector => dock.querySelector(selector);
	const list = find('ol'), toggle = find('.rv_toggle'), content = find('#rv_content');
	const add = find('.rv_add'), range = find('.rv_range'), undo = find('.rv_undo');
	const open = find('.rv_open'), read = find('.rv_import'), write = find('.rv_export');
	const message = find('.rv_message'), empty = find('.rv_empty');
	const dialog = find('dialog'), form = find('form'), fields = form.elements;
	const error = find('.rv_error');
	let file = '', regions = [], deleted = [];
	const duration = () => ws.getDuration();
	const selection = () => ws.regions.list[0];
	const inClip = r => r && Number.isFinite(r.start) && Number.isFinite(r.end) &&
		r.start >= 0 && r.start < r.end && r.end <= duration();
	const key = () => 'AudioMass.reviewRegions.' + file;

	function time(s) {
		const ms = Math.round(s * 1000);
		return Math.floor(ms / 60000) + ':' + String(Math.floor(ms / 1000) % 60).padStart(2, '0') +
			'.' + String(ms % 1000).padStart(3, '0');
	}
	const interval = r => time(r.start) + ' – ' + time(r.end);
	function expand(show) {
		content.hidden = !show;
		toggle.setAttribute('aria-expanded', String(show));
	}
	function notify(text) {
		message.textContent = text;
		if (text) expand(true);
	}
	function save() {
		notify('');
		try {
			localStorage.setItem(key(), JSON.stringify(regions));
		} catch (e) {
			notify('Storage full. Export JSON to keep your changes.');
		}
	}

	// Preserve fractional seconds. RequestRegionSet snaps both ends to zero crossings.
	function select(r) {
		app.fireEvent('RequestPause');
		if (r.start < ws.LeftProgress || r.end > ws.LeftProgress + ws.VisibleDuration)
			app.fireEvent('RequestZoomUI', 0);
		app.fireEvent('RequestSelect', false, [r.start, r.end]);
	}

	function syncSelection() {
		const s = selection(), valid = !!(file && app.engine.is_ready && inClip(s));
		add.disabled = !valid;
		range.querySelector('.rv_full').textContent = valid ? interval(s) : 'Set range';
		range.title = valid ? 'Set range (' + s.start + ' – ' + s.end + ' s)' : 'Set selection range';
		empty.textContent = valid ? 'Choose Add to name this selection.' :
			'Drag on the waveform or set a range to begin.';
		regions.forEach((r, i) => {
			const active = !!(valid && r.start === s.start && r.end === s.end);
			list.children[i].firstElementChild.setAttribute('aria-pressed', String(active));
		});
	}

	function row(r) {
		const li = document.createElement('li');
		li.innerHTML = `
			<button class="rv_select">
				<b dir="auto"></b><span class="rv_times"></span>
				<span class="rv_track" aria-hidden="true"><i></i></span>
				<span class="rv_length"></span>
			</button>
			<button class="rv_rename" title="Rename region">${icon('rename')}</button>
			<button class="rv_delete" title="Delete region">${icon('delete')}</button>`;
		const [jump, rename, remove] = li.children;
		jump.querySelector('b').textContent = r.name;
		jump.querySelector('.rv_times').textContent = interval(r);
		jump.querySelector('.rv_length').textContent = (r.end - r.start).toFixed(3) + ' s';
		jump.setAttribute('aria-label', 'Select region ' + r.name + ', ' + interval(r));
		jump.title = r.name + ' (' + r.start + ' – ' + r.end + ' s)';
		rename.setAttribute('aria-label', 'Rename region ' + r.name);
		remove.setAttribute('aria-label', 'Delete region ' + r.name);
		if (inClip(r)) {
			const mark = jump.querySelector('i');
			mark.style.left = 100 * r.start / duration() + '%';
			mark.style.width = 100 * (r.end - r.start) / duration() + '%';
		} else {
			jump.disabled = true;
			jump.querySelector('.rv_times').textContent = 'Outside current clip';
		}
		jump.onclick = () => select(r);
		rename.onclick = () => edit('rename', r);
		remove.onclick = () => {
			const index = regions.indexOf(r);
			deleted.push({index, region: r});
			regions.splice(index, 1);
			save();
			render();
			undo.focus({preventScroll:true});
		};
		return li;
	}

	function render(focusRegion) {
		const loaded = !!file;
		find('.rv_file').textContent = file;
		find('.rv_file').title = file;
		find('.rv_count').textContent = regions.length;
		toggle.disabled = !loaded;
		toggle.title = loaded ? 'Regions for ' + file : 'Open audio to review regions';
		open.hidden = loaded;
		for (const button of [range, add, read, write]) button.hidden = !loaded;
		undo.hidden = !deleted.length;
		undo.title = deleted.length ? 'Undo delete ' + deleted[deleted.length - 1].region.name : '';
		undo.setAttribute('aria-label', undo.title || 'Undo delete');
		write.disabled = !regions.length;
		empty.hidden = !loaded || !!regions.length || !!message.textContent;
		list.replaceChildren(...regions.map(row));
		syncSelection();
		if (focusRegion) {
			expand(true);
			const item = list.children[regions.indexOf(focusRegion)];
			if (item.offsetTop < list.scrollTop) list.scrollTop = item.offsetTop;
			else if (item.offsetTop + item.offsetHeight > list.scrollTop + list.clientHeight)
				list.scrollTop = item.offsetTop + item.offsetHeight - list.clientHeight;
			item.firstElementChild.focus({preventScroll:true});
		}
	}

	function edit(mode, r) {
		const setting = mode === 'range', renaming = mode === 'rename';
		find('#rv_title').textContent = setting ? 'Set selection range' : renaming ? 'Rename region' : 'Add region';
		find('.rv_name').hidden = setting;
		find('.rv_fields').hidden = !setting;
		find('.rv_note').textContent = setting ? 'Clip length ' + duration() + ' s' : interval(r);
		find('button[type="submit"]').textContent = setting ? 'Select range' : renaming ? 'Save name' : 'Save region';
		error.textContent = '';
		fields.label.value = renaming ? r.name : '';
		fields.start.value = r ? r.start : 0;
		fields.end.value = r ? r.end : duration();
		form.onsubmit = event => {
			event.preventDefault();
			if (setting) {
				const candidate = {start:fields.start.valueAsNumber, end:fields.end.valueAsNumber};
				if (!inClip(candidate)) {
					error.textContent = 'Start must precede end, both within 0 – ' + duration() + ' s.';
					return;
				}
				dialog.close();
				select(candidate);
				add.focus({preventScroll:true});
				return;
			}
			const name = fields.label.value;
			if (!name.trim()) {
				error.textContent = 'Enter a region name.';
				fields.label.focus();
				return;
			}
			if (renaming) r.name = name;
			else {
				if (!inClip(r) || selection() !== r) {
					error.textContent = 'Select a range in the current clip.';
					return;
				}
				r = {name, start:r.start, end:r.end};
				regions.push(r);
			}
			dialog.close();
			save();
			render(r);
		};
		dialog.showModal();
		const input = setting ? fields.start : fields.label;
		input.focus();
		input.select();
	}

	function importList(data) {
		const items = Array.isArray(data) ? data : data && data.regions;
		if (!Array.isArray(items)) throw Error('Choose JSON containing an array of regions.');
		if (data.source !== undefined && data.source !== file)
			throw Error('This list belongs to a different audio file.');
		return items.map((r, i) => {
			if (!r || typeof r.name !== 'string' || !r.name.trim())
				throw Error('Enter a name for region ' + (i + 1) + '.');
			if (!inClip(r))
				throw Error('Check region ' + (i + 1) + '. Use a range within 0 – ' + duration() + ' s.');
			return {name:r.name, start:r.start, end:r.end};
		});
	}
	read.onclick = () => {
		const picker = document.createElement('input');
		picker.type = 'file';
		picker.accept = '.json,application/json';
		picker.setAttribute('aria-label', 'Import regions JSON');
		const target = file;
		picker.onchange = async () => {
			const input = picker.files[0];
			if (!input) return;
			try {
				const data = JSON.parse(await input.text());
				if (file !== target || !app.engine.is_ready) return;
				regions = importList(data);
				deleted = [];
			} catch (e) {
				notify(e instanceof SyntaxError ? 'Invalid JSON. Choose a regions JSON file.' : e.message);
				empty.hidden = true;
				return;
			}
			save();
			expand(true);
			render();
			list.scrollTop = 0;
		};
		picker.click();
	};
	write.onclick = () => {
		const json = JSON.stringify({source:file, regions}, null, 2);
		const url = URL.createObjectURL(new Blob([json], {type:'application/json'}));
		const link = document.createElement('a');
		link.href = url;
		link.download = file + '.regions.json';
		link.click();
		setTimeout(() => URL.revokeObjectURL(url), 1000);
	};

	toggle.onclick = () => expand(content.hidden);
	open.onclick = () => app.fireEvent('RequestLoadLocalFile');
	range.onclick = () => edit('range', selection());
	add.onclick = () => {
		const r = selection();
		if (inClip(r)) edit('add', r);
	};
	undo.onclick = () => {
		const last = deleted.pop();
		regions.splice(last.index, 0, last.region);
		save();
		render(last.region);
	};
	find('.rv_actions button').onclick = () => dialog.close();

	// Let native controls own Space and Enter. Keep editing shortcuts out of text fields.
	for (const type of ['keydown', 'keypress']) {
		dock.addEventListener(type, e => {
			if (dialog.open || e.key === ' ' || e.key === 'Enter') e.stopPropagation();
		});
	}
	dock.addEventListener('touchmove', e => e.stopPropagation(), {passive:true});
	app.listenFor('DidLoadFile', name => {
		file = name || '';
		deleted = [];
		regions = [];
		notify('');
		if (file) {
			try {
				regions = JSON.parse(localStorage.getItem(key()) || '[]');
			} catch (e) {
				notify('Could not read saved regions for this file.');
			}
		}
		render();
	});
	app.listenFor('DidCreateRegion', syncSelection);
	app.listenFor('DidDestroyRegion', syncSelection);
	app.listenFor('DidUpdateLen', () => {
		if (!app.multitrack.IsOn()) render();
	});
	new ResizeObserver(() => app.fireEvent('RequestResize')).observe(dock);
	render();
}
