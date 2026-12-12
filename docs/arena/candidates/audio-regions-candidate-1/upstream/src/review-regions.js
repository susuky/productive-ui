// Named passages refer to seconds in the original file. AudioMass owns the
// one active WaveSurfer selection and its audio history independently.
function initReviewRegions (app) {
	'use strict';

	const ws = app.engine.wavesurfer;
	const footer = app.el.querySelector('.pk_ftr');
	const overview = footer.querySelector('.pk_wavescroll');
	const toggle = document.createElement('button');
	toggle.className = 'pk_reviews_toggle';
	toggle.setAttribute('aria-controls', 'pk_reviews');
	toggle.setAttribute('aria-expanded', 'false');
	toggle.setAttribute('aria-keyshortcuts', 'Alt+R');
	toggle.title = 'Review regions (Alt+R)';
	toggle.innerHTML = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M6 3H3v14h3M14 3h3v14h-3M7 8v4m3-7v10m3-7v4"/></svg>Regions <b>0</b>';
	footer.insertBefore(toggle, overview);
	const marks = document.createElement('div');
	marks.className = 'pk_review_marks';
	overview.append(marks);

	const panel = document.createElement('section');
	panel.id = 'pk_reviews';
	panel.hidden = true;
	panel.setAttribute('aria-label', 'Review regions');
	panel.innerHTML = `
		<div class="rv_tools">
			<div class="rv_info">
				<span class="rv_file"></span>
				<button class="rv_range" title="Set selection in seconds"></button>
			</div>
			<form class="rv_new">
				<input aria-label="Region name" placeholder="Region name" autocomplete="off" dir="auto">
				<button class="rv_primary" aria-label="Add region">+ Add region</button>
			</form>
			<div class="rv_actions">
				<button class="rv_undo" aria-label="Undo delete" title="Undo delete">Undo<span> delete</span></button>
				<button class="rv_import" aria-label="Import regions JSON" title="Import regions JSON">Import</button>
				<button class="rv_export" aria-label="Export regions JSON" title="Export regions JSON">Export</button>
				<input type="file" accept=".json,application/json" aria-label="Import regions file" hidden>
			</div>
		</div>
		<form class="rv_bounds" hidden>
			<input aria-label="Selection start in seconds" placeholder="Start (s)" type="number" step="any" inputmode="decimal">
			<input aria-label="Selection end in seconds" placeholder="End (s)" type="number" step="any" inputmode="decimal">
			<button class="rv_primary">Select</button>
			<button type="button" aria-label="Cancel selection edit">×</button>
		</form>
		<div class="rv_feedback" role="status"></div>
		<div class="rv_scroll">
			<div class="rv_empty"></div>
			<ol aria-label="Saved regions"></ol>
		</div>`;
	footer.append(panel);

	const get = selector => panel.querySelector(selector);
	const list = get('ol'), empty = get('.rv_empty'), file = get('.rv_file');
	const entry = get('.rv_new'), input = entry.querySelector('input');
	const range = get('.rv_range'), bounds = get('.rv_bounds');
	const undo = get('.rv_undo'), picker = get('[type=file]');
	const feedback = get('.rv_feedback');
	const key = () => 'audiomass.review.regions:' + source;
	let source, rows = [], removed = [], editing, active;
	let pending = 0;
	const icons = {
		Rename: 'M3 17l4-1 10-10-3-3L4 13zM12 5l3 3',
		Delete: 'M3 5h14M7 5V3h6v2M5 5l1 12h8l1-12M9 8v6m2-6v6'
	};

	function time(r) {
		return r.start.toFixed(3) + ' – ' + r.end.toFixed(3) + ' s';
	}
	function fits(r) {
		return r && Number.isFinite(r.start) && Number.isFinite(r.end) &&
			r.start >= 0 && r.end > r.start && r.end <= ws.getDuration();
	}
	function selected() {
		const r = ws.regions && ws.regions.list[0];
		return app.engine.is_ready && fits(r) ? r : null;
	}
	function message(text, error) {
		feedback.textContent = text;
		feedback.classList.toggle('rv_error', !!error);
	}
	function expand(open) {
		panel.hidden = !open;
		toggle.setAttribute('aria-expanded', String(open));
		app.fireEvent('RequestResize');
		if (!open) toggle.focus();
	}
	toggle.onclick = () => expand(panel.hidden);

	function sync() {
		const r = selected();
		range.textContent = r ? time(r) : 'Set range…';
		range.setAttribute('aria-label', 'Set selection in seconds' + (r ? ', ' + time(r) : ''));
		const matches = item => r && item && item.start === r.start && item.end === r.end;
		if (!matches(active)) active = rows.find(matches);
		const previous = list.querySelector('[aria-current]');
		const current = active && list.children[rows.indexOf(active)]?.querySelector('.rv_pick');
		if (previous !== current) {
			previous?.removeAttribute('aria-current');
			current?.setAttribute('aria-current', 'true');
		}
	}
	function choose(r) {
		if (!fits(r)) return message('Range exceeds the clip. Restore the audio to select it.', true);
		// RequestRegionSet snaps to zero crossings. Saved endpoints are exact.
		if (ws.isPlaying()) app.fireEvent('RequestPause');
		ws.regions.add({start:r.start, end:r.end, id:'t'});
		if (ws.ZoomFactor > 1 && (r.start < ws.LeftProgress || r.end > ws.LeftProgress + ws.VisibleDuration)) {
			const left = Math.max(0, r.start - Math.max(0, ws.VisibleDuration - (r.end - r.start)) / 2);
			app.fireEvent('RequestPan', (left - ws.LeftProgress) * ws.drawer.width / ws.VisibleDuration);
		}
		active = rows.includes(r) ? r : null;
		sync();
		message('');
	}
	function action(label, item, fn) {
		const btn = document.createElement('button');
		btn.type = 'button';
		btn.title = label;
		btn.setAttribute('aria-label', label + ' ' + item.name);
		btn.innerHTML = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="' + icons[label] + '"/></svg>';
		btn.onclick = fn;
		return btn;
	}
	function recall(i) {
		const pick = list.children[i]?.querySelector('.rv_pick');
		if (pick) {
			pick.focus({preventScroll:true});
			pick.scrollIntoView({block:'nearest'});
		}
	}
	function rename(i) {
		const item = rows[i];
		if (editing) editing.cancel();
		const row = list.children[i];
		const form = document.createElement('form');
		form.innerHTML = '<input aria-label="Rename region" dir="auto" autocomplete="off"><button class="rv_primary">Save</button><button type="button">Cancel</button>';
		const field = form.firstChild;
		field.value = item.name;
		const cancel = () => {
			row.classList.remove('rv_edit');
			form.remove();
			editing = null;
			message('');
			recall(i);
		};
		editing = {cancel};
		form.lastChild.onclick = cancel;
		form.onsubmit = e => {
			e.preventDefault();
			const name = field.value.trim();
			if (!name) {
				message('Enter a region name.', true);
				return field.focus();
			}
			if (item.name === name) return cancel();
			const next = rows.slice();
			next[i] = {...item, name};
			if (commit(next, removed)) recall(i);
		};
		row.classList.add('rv_edit');
		row.append(form);
		field.select();
	}
	function render() {
		list.replaceChildren();
		marks.replaceChildren();
		editing = null;
		toggle.querySelector('b').textContent = rows.length;
		file.textContent = file.title = source || 'Open an audio file';
		undo.disabled = !removed.length;
		undo.title = removed.length ? 'Undo delete ' + removed[removed.length-1].item.name : 'Undo delete';
		get('.rv_import').disabled = range.disabled = input.disabled = entry.lastElementChild.disabled = !source;
		get('.rv_export').disabled = !rows.length;
		empty.hidden = !!rows.length;
		empty.textContent = !source ? 'Open a local audio file to save regions.' :
			'Drag on the waveform or set a range, then add a name.';
		rows.forEach((item,i) => {
			const li = document.createElement('li');
			const pick = document.createElement('button');
			pick.className = 'rv_pick';
			pick.innerHTML = '<span dir="auto"></span><small></small><i aria-hidden="true"><b></b></i>';
			pick.firstChild.textContent = item.name;
			pick.children[1].textContent = ' ' + time(item);
			pick.title = item.name + ' · ' + item.start + ' – ' + item.end + ' s';
			pick.setAttribute('aria-label','Select ' + item.name + ' ' + time(item));
			pick.onclick = () => choose(item);
			const bar = pick.querySelector('b');
			if (fits(item)) {
				bar.style.left = 100 * item.start / ws.getDuration() + '%';
				bar.style.width = 100 * (item.end - item.start) / ws.getDuration() + '%';
				marks.append(bar.cloneNode());
			} else pick.classList.add('rv_outside');
			li.append(pick, action('Rename', item, () => rename(i)), action('Delete', item, () => {
				const next = rows.slice();
				next.splice(i,1);
				if (commit(next, [...removed,{item,i}])) undo.focus({preventScroll:true});
			}));
			list.append(li);
		});
		sync();
	}
	function commit(next, history) {
		try {
			localStorage.setItem(key(), JSON.stringify(next));
		} catch (err) {
			message('Could not save. Free browser storage and retry.', true);
			return false;
		}
		++pending;
		rows = next;
		removed = history;
		active = null;
		message('');
		render();
		return true;
	}
	function openSource(name, refresh) {
		++pending;
		source = name;
		rows = [];
		removed = [];
		active = null;
		if (!refresh) input.value = '';
		bounds.hidden = true;
		message('');
		if (source) {
			try {
				rows = JSON.parse(localStorage.getItem(key()) || '[]');
			} catch (err) {
				message('Could not read the saved list.', true);
			}
		}
		render();
	}
	entry.onsubmit = e => {
		e.preventDefault();
		const r = selected();
		const name = input.value.trim();
		if (!r) return message('Select a range on the waveform first.', true);
		if (!name) {
			message('Enter a region name.', true);
			return input.focus();
		}
		const item = {name, start:r.start, end:r.end};
		if (commit([...rows,item], removed)) {
			input.value = '';
			active = item;
			sync();
			recall(rows.length-1);
		}
	};
	undo.onclick = () => {
		if (!removed.length) return;
		const {item,i} = removed[removed.length-1];
		const next = rows.slice();
		next.splice(i,0,item);
		if (commit(next,removed.slice(0,-1))) recall(i);
	};

	range.onclick = () => {
		const r = selected();
		bounds.hidden = !bounds.hidden;
		message('');
		if (!bounds.hidden) {
			bounds[0].value = r ? r.start : '';
			bounds[1].value = r ? r.end : '';
			bounds[0].focus();
		}
	};
	bounds.lastElementChild.onclick = () => {
		bounds.hidden = true;
		message('');
		range.focus();
	};
	bounds.onsubmit = e => {
		e.preventDefault();
		const r = {start:bounds[0].valueAsNumber,end:bounds[1].valueAsNumber};
		if (!fits(r)) return message('Use increasing seconds from 0 to ' + ws.getDuration().toFixed(3) + '.', true);
		bounds.hidden = true;
		choose(r);
		input.focus();
	};

	get('.rv_export').onclick = () => {
		const json = JSON.stringify({source, regions:rows}, null, 2);
		const link = document.createElement('a');
		link.download = source + '.regions.json';
		link.href = URL.createObjectURL(new Blob([json], {type:'application/json'}));
		link.click();
		setTimeout(() => URL.revokeObjectURL(link.href), 1000);
	};
	get('.rv_import').onclick = () => picker.click();
	picker.onchange = async () => {
		const incoming = picker.files[0];
		if (!incoming || !source) return;
		picker.value = '';
		const request = ++pending;
		try {
			const data = JSON.parse(await incoming.text());
			if (request !== pending) return;
			const items = Array.isArray(data) ? data : data.regions;
			if (!Array.isArray(items)) throw Error();
			const next = items.map(r => {
				if (!fits(r) || typeof r.name !== 'string' || !r.name.trim()) throw Error();
				return {name:r.name, start:r.start, end:r.end};
			});
			if (data.source !== undefined && data.source !== source)
				return message('The JSON names a different audio file.', true);
			if (commit(next,[])) message('Imported ' + next.length + (next.length === 1 ? ' region.' : ' regions.'));
		} catch (err) {
			if (request === pending) message('Invalid JSON. Check names and time ranges.', true);
		}
	};

	function keys(e) {
		if (e.target.tagName === 'INPUT') e.stopPropagation();
		if (e.key === ' ' || e.key === 'Enter') e.stopPropagation();
		if (e.type !== 'keydown' || e.isComposing || e.key !== 'Escape') return;
		e.stopPropagation();
		if (editing) editing.cancel();
		else if (!bounds.hidden) bounds.lastElementChild.click();
		else expand(false);
	}
	[toggle,panel].forEach(el => {
		el.addEventListener('keydown', keys);
		el.addEventListener('keypress', keys);
	});
	panel.addEventListener('touchmove', e => e.stopPropagation());
	window.addEventListener('keydown', e => {
		if (e.altKey && e.code === 'KeyR' && !app.ui.InteractionHandler.on && !app.multitrack?.IsOn()) {
			e.preventDefault();
			e.stopPropagation();
			expand(true);
			input.disabled ? toggle.focus() : input.focus();
		}
	}, true);
	app.listenFor('DidOpenReviewSource', openSource);
	app.listenFor('DidCreateRegion', () => { sync(); if (selected()) message(''); });
	app.listenFor('DidDestroyRegion', sync);
	app.listenFor('DidUpdateLen', () => { if (rows.length) render(); });
	window.addEventListener('storage', e => {
		if (source && e.key === key()) openSource(source, true);
	});
	openSource(null);
}
