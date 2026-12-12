// Named review ranges are metadata. WaveSurfer still owns one editable selection.
(function (app) {
	'use strict';
	const wave = app.engine.wavesurfer;
	const panel = document.getElementById('pk_reviews');
	const find = selector => panel.querySelector(selector);
	const form = find('form'), name = find('#rr_form input'), submit = find('.rr_add');
	const toggle = find('.rr_toggle'), undo = find('.rr_undo'), cancel = find('.rr_cancel');
	const list = find('ol'), row = find('template'), error = find('.rr_error');
	const picker = find('[type=file]'), output = find('.rr_export'), status = find('.rr_status');
	app.ui.reviewPanel = panel;
	app.el.insertBefore(panel, app.el.querySelector('.pk_dck'));
	new ResizeObserver(() => app.fireEvent('RequestResize')).observe(panel);

	let source, key, saved, items = [], history = [], editing, draft = '', active;
	const valid = r => r && Number.isFinite(r.start) && Number.isFinite(r.end) &&
		r.start >= 0 && r.start < r.end && r.end <= wave.getDuration();
	const selection = () => app.engine.is_ready && wave.regions.list[0];
	const named = text => typeof text === 'string' && text.trim().length > 0;
	const times = r => r.start.toFixed(3) + ' – ' + r.end.toFixed(3) + ' s';
	const fail = message => { error.textContent = message; };

	function sync() {
		const range = selection();
		const ready = valid(range);
		name.placeholder = editing ? 'Region name' : ready ? 'Region name' : 'Select audio first';
		submit.disabled = !named(name.value) || (!editing && !ready);
		name.title = ready && !editing ? 'Name selection ' + times(range) + ' (Alt+N)' : 'Region name';
		submit.title = editing ? 'Save name' : ready ? 'Add ' + times(range) : 'Select a passage on the waveform';
		if (active && active.start === range?.start && active.end === range?.end) return;
		active = ready && items.find(r => r.start === range.start && r.end === range.end);
		for (const [i, el] of Array.from(list.children).entries()) {
			el.firstElementChild.setAttribute('aria-pressed', String(items[i] === active));
		}
	}

	function render(target) {
		const scroll = list.scrollTop;
		list.replaceChildren();
		find('.rr_count').textContent = items.length;
		output.disabled = !items.length;
		undo.hidden = !history.length;
		const action = history[history.length - 1];
		undo.title = action?.removed ? 'Undo delete ' + action.removed.name : 'Undo import';
		undo.setAttribute('aria-label', undo.title);
		for (const r of items) {
			const li = row.content.firstElementChild.cloneNode(true);
			const select = li.querySelector('.rr_select');
			const rename = li.querySelector('.rr_rename'), remove = li.querySelector('.rr_delete');
			li.querySelector('.rr_name').textContent = r.name;
			li.querySelector('.rr_times').textContent = times(r);
			const bar = li.querySelector('i');
			const duration = wave.getDuration();
			bar.style.left = 100 * r.start / duration + '%';
			bar.style.width = 100 * (r.end - r.start) / duration + '%';
			select.title = r.name + '  ' + r.start + ' – ' + r.end + ' s';
			select.setAttribute('aria-label', 'Select ' + r.name + ', ' + times(r));
			rename.setAttribute('aria-label', rename.title = 'Rename ' + r.name);
			remove.setAttribute('aria-label', remove.title = 'Delete ' + r.name);
			select.disabled = !valid(r);
			if (select.disabled) select.title += ' (outside current audio)';
			select.onclick = () => {
				if (!valid(r)) return;
				fail('');
				if (wave.isPlaying()) app.fireEvent('RequestPause');
				app.fireEvent('RequestSelect', false, [r.start, r.end]);
				if (wave.ZoomFactor > 1 && (r.start < wave.LeftProgress ||
						r.end > wave.LeftProgress + wave.VisibleDuration)) wave.CursorCenter();
				active = r;
				for (const el of list.children) el.firstElementChild.setAttribute('aria-pressed', String(el === li));
			};
			rename.onclick = () => {
				if (!editing) draft = name.value;
				editing = r;
				name.value = r.name;
				name.setAttribute('aria-label', 'Rename region');
				submit.textContent = 'Save';
				cancel.hidden = false;
				fail('');
				sync();
				name.focus();
				name.select();
			};
			remove.onclick = () => {
				const index = items.indexOf(r);
				if (commit(items.filter(item => item !== r), 'Deleted ' + r.name, {removed:r, index})) undo.focus();
			};
			list.append(li);
		}
		list.scrollTop = scroll;
		active = null;
		sync();
		const el = list.children[items.indexOf(target)];
		if (el) el.firstElementChild.focus();
	}

	function resetName() {
		editing = null;
		name.value = draft;
		draft = '';
		name.setAttribute('aria-label', 'Region name');
		submit.textContent = '+ Add region';
		cancel.hidden = true;
		sync();
	}

	function commit(next, message, action, target) {
		try {
			const data = JSON.stringify(next);
			if (localStorage.getItem(key) !== saved) {
				fail('Regions changed in another tab. Reopen this audio to load them.');
				return false;
			}
			localStorage.setItem(key, data);
			saved = data;
		} catch {
			fail('Could not save regions. Free browser storage and try again.');
			return false;
		}
		if (action === 'undo') history.pop();
		else if (action) history.push(action);
		if (editing && !next.includes(editing)) resetName();
		items = next;
		fail('');
		status.textContent = message;
		render(target);
		return true;
	}

	form.onsubmit = e => {
		e.preventDefault();
		const range = editing || selection();
		if (!named(name.value) || (!editing && !valid(range))) return;
		const item = {name:name.value.trim(), start:range.start, end:range.end};
		if (editing) {
			if (item.name === editing.name) return cancel.click();
			commit(items.map(r => r === editing ? item : r), 'Renamed to ' + item.name, null, item);
		} else if (commit([...items, item], 'Added ' + item.name, null, item)) {
			name.value = '';
			sync();
		}
	};
	name.oninput = () => { fail(''); sync(); };
	cancel.onclick = () => {
		const el = list.children[items.indexOf(editing)];
		resetName();
		fail('');
		el?.querySelector('.rr_rename').focus();
	};
	undo.onclick = () => {
		const action = history[history.length - 1];
		if (!action) return;
		const next = action.previous || items.slice();
		if (action.removed) next.splice(action.index, 0, action.removed);
		if (commit(next, action.removed ? 'Restored ' + action.removed.name : 'Import undone',
				'undo', action.removed || next[0]) && !next.length) name.focus();
	};
	toggle.onclick = () => {
		const open = toggle.getAttribute('aria-expanded') !== 'true';
		toggle.setAttribute('aria-expanded', String(open));
		panel.classList.toggle('rr_closed', !open);
	};

	panel.addEventListener('keydown', e => {
		if (e.target === name || e.key === 'Enter' || e.key === ' ') e.stopPropagation();
		if (e.key === 'Escape' && !e.isComposing) {
			e.stopPropagation();
			if (editing) cancel.click();
			else { fail(''); document.activeElement.blur(); }
		}
	});
	panel.addEventListener('keypress', e => e.stopPropagation());
	document.addEventListener('keydown', e => {
		if (e.altKey && e.code === 'KeyN' && panel.offsetHeight && !app.ui.InteractionHandler.on) {
			e.preventDefault();
			e.stopPropagation();
			if (form.offsetHeight === 0) toggle.click();
			name.focus();
		}
	}, true);

	output.onclick = () => {
		const data = JSON.stringify({source, regions:items}, null, 2);
		const link = document.createElement('a');
		link.download = source + '.regions.json';
		link.href = URL.createObjectURL(new Blob([data], {type:'application/json'}));
		link.click();
		setTimeout(() => URL.revokeObjectURL(link.href), 1000);
	};
	find('.rr_import').onclick = () => picker.click();
	picker.onchange = async () => {
		const file = picker.files[0];
		if (!file) return;
		picker.value = '';
		const original = items;
		let data;
		try {
			data = JSON.parse(await file.text());
		} catch {
			if (items === original) fail('Could not read JSON. Choose a regions file.');
			return;
		}
		if (items !== original) return;
		if (data && 'object' === typeof data && 'source' in data && data.source !== source)
			return fail('This JSON belongs to another audio file.');
		const records = Array.isArray(data) ? data : data?.regions;
		if (!Array.isArray(records) || !records.every(r => valid(r) && named(r.name)))
			return fail('Check every name and time range (0–' + wave.getDuration().toFixed(3) + ' s).');
		const next = records.map(({name,start,end}) => ({name,start,end}));
		commit(next, 'Imported ' + next.length + ' regions', {previous:items}, next[0]);
	};

	app.listenFor('DidOpenSource', filename => {
		source = filename;
		panel.hidden = !source;
		if (!source) return;
		key = 'audiomass.review.regions:' + source;
		toggle.title = 'Regions for ' + source;
		find('.rr_source').title = find('.rr_source').textContent = source;
		items = [];
		history = [];
		draft = '';
		resetName();
		fail('');
		try {
			saved = localStorage.getItem(key);
			items = JSON.parse(saved || '[]');
		} catch {
			fail('Could not open saved regions for this file.');
		}
		render();
	});
	app.listenFor('DidUpdateLen', () => { if (source) render(); });
	app.listenFor('DidCreateRegion', sync);
	app.listenFor('DidDestroyRegion', sync);
})(PKAudioEditor);
