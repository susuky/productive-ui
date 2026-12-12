(function (app, d) {
	'use strict';

	app._deps.reviewRegions = function (editor) {
		const wave = editor.engine.wavesurfer;
		const audio = editor.el.querySelector('.pk_av_cont');
		const stage = d.createElement('div');
		stage.className = 'pk_review_stage';
		audio.before(stage);
		stage.append(audio);

		const toggle = d.createElement('button');
		toggle.className = 'pk_review_toggle';
		toggle.setAttribute('aria-controls', 'review-regions');
		toggle.setAttribute('aria-expanded', 'false');
		toggle.textContent = 'Regions';
		editor.el.querySelector('.pk_mt_topbtn').before(toggle);

		const panel = d.createElement('section');
		panel.id = 'review-regions';
		panel.className = 'pk_reviews';
		panel.hidden = true;
		panel.setAttribute('aria-label', 'Review regions');
		panel.innerHTML =
			'<div class="rv_tools"><strong></strong>' +
				'<button class="rv_undo" disabled>Undo</button>' +
				'<button class="rv_import" aria-label="Import regions JSON" title="Import regions JSON">Import</button>' +
				'<button class="rv_export" aria-label="Export regions JSON" title="Export regions JSON">Export</button>' +
			'</div>' +
			'<div class="rv_help"><button>Open audio file</button></div>' +
			'<form class="rv_create">' +
				'<input aria-label="Region name" placeholder="Region name" autocomplete="off" required>' +
				'<button type="submit" class="rv_primary" aria-label="+ Add region from selection">+ Add</button>' +
			'</form>' +
			'<button class="rv_selection" aria-label="Set selection in seconds" title="Set selection in seconds"></button>' +
			'<form class="rv_range" hidden>' +
				'<input aria-label="Start in seconds" placeholder="Start (s)" inputmode="decimal" type="number" step="any" min="0" required>' +
				'<input aria-label="End in seconds" placeholder="End (s)" inputmode="decimal" type="number" step="any" min="0" required>' +
				'<button class="rv_primary">Select</button><button type="button" aria-label="Cancel range">×</button>' +
			'</form>' +
			'<div class="rv_error" role="alert"></div>' +
			'<div class="rv_status" role="status"></div>' +
			'<ol aria-label="Saved regions"></ol>';
		stage.append(panel);
		const find = s => panel.querySelector(s);
		const title = find('strong'), add = find('.rv_create'), name = add.elements[0];
		const range = find('.rv_range'), choose = find('.rv_selection');
		const list = find('ol'), message = find('.rv_error'), undo = find('.rv_undo');
		const importer = find('.rv_import'), exporter = find('.rv_export');
		const picker = d.createElement('input');
		picker.type = 'file';
		picker.accept = '.json,application/json';
		picker.setAttribute('aria-label', 'Import region file');
		picker.hidden = true;
		panel.append(picker);
		let source = null, key = null, regions = [], removed = [], active = null;
		let editing = null, selection = null;
		const valid = (r, duration) => r && Number.isFinite(r.start) && Number.isFinite(r.end)
			&& r.start >= 0 && r.start < r.end && r.end <= duration;
		const same = (a, b) => a && b && a.start === b.start && a.end === b.end;
		const fields = ({name, start, end}) => ({name, start, end});
		const seconds = r => r.start.toFixed(3) + ' – ' + r.end.toFixed(3) + ' s';
		const note = text => { find('.rv_status').textContent = text; };
		const error = text => { message.textContent = text; };
		const ready = () => editor.engine.is_ready && wave.getDuration() > 0;

		function select(r) {
			if (!valid(r, wave.getDuration())) return error('This range extends beyond the current audio.');
			error('');
			active = r;
			if (wave.isPlaying()) editor.fireEvent('RequestPause');
			// RequestSelect creates a native selection without reapplying zero-crossing snap.
			editor.fireEvent('RequestSelect', false, [r.start, r.end]);
			if (regions.includes(r)) active = r;
			if (wave.VisibleDuration && (r.start < wave.LeftProgress || r.end > wave.LeftProgress + wave.VisibleDuration)) {
				const left = Math.max(0, r.start - (wave.VisibleDuration - Math.min(r.end - r.start, wave.VisibleDuration)) / 2);
				editor.fireEvent('RequestPan', (left - wave.LeftProgress) * wave.drawer.width / wave.VisibleDuration);
			}
			refresh();
		}

		function refresh() {
			const loaded = ready();
			selection = loaded && wave.regions && wave.regions.list[0];
			const selected = valid(selection, wave.getDuration());
			const count = regions.length;
			toggle.textContent = 'Regions' + (count ? ' ' + count : '');
			title.textContent = loaded ? (source || 'Session only') : 'Regions';
			title.title = title.textContent;
			add.hidden = !loaded;
			find('.rv_help').hidden = loaded;
			importer.disabled = !loaded || !!editing;
			exporter.disabled = !loaded || !count;
			undo.disabled = !loaded || !removed.length || !!editing;
			undo.title = removed.length ? 'Undo deletion of ' + removed[removed.length - 1].item.name : 'Undo deletion';
			undo.setAttribute('aria-label', undo.title);
			add.elements[1].disabled = !selected || !name.value.trim() || !!editing;
			choose.hidden = !loaded || !range.hidden;
			choose.textContent = selected ? seconds(selection) + '  ·  Edit' : 'Drag on waveform or set a range';
			choose.setAttribute('aria-label', choose.textContent + ' · Set selection in seconds');
			if (!regions.includes(active) || !same(active, selection)) active = regions.find(r => same(r, selection));
			for (let i = 0; i < list.children.length; i++) {
				const button = list.children[i].querySelector('.rv_recall');
				if (button) button.setAttribute('aria-pressed', String(regions[i] === active));
			}
		}

		function commit(next) {
			try {
				if (key && (localStorage.getItem(key) || '[]') !== JSON.stringify(regions)) {
					error('Regions changed in another tab. Cancel this edit and try again.');
					return false;
				}
				if (key) localStorage.setItem(key, JSON.stringify(next));
			} catch (_) {
				error('Could not save regions. Free browser storage and retry.');
				return false;
			}
			regions = next;
			error('');
			return true;
		}

		function icon(label, path, action) {
			const button = d.createElement('button');
			button.type = 'button';
			button.title = label;
			button.setAttribute('aria-label', label);
			button.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="' + path + '"/></svg>';
			button.onclick = action;
			return button;
		}

		function focusRow(index) {
			const row = list.children[index];
			if (row) row.querySelector('button').focus({preventScroll:true});
			if (row) row.scrollIntoView({block:'nearest'});
		}

		function rename(item, index) {
			editing = item;
			draw();
			const form = list.children[index].querySelector('form');
			const input = form.elements[0];
			input.value = item.name;
			input.focus();
			input.select();
			const finish = () => {
				editing = null;
				if (key) {
					const current = localStorage.getItem(key) || '[]';
					if (current !== JSON.stringify(regions)) {
						regions = JSON.parse(current);
						removed = [];
					}
				}
				error('');
				draw();
				focusRow(index);
			};
			form.onsubmit = e => {
				e.preventDefault();
				if (!input.value.trim()) {
					input.focus();
					return error('Enter a region name.');
				}
				const next = regions.slice();
				next[index] = {...item, name:input.value};
				if (input.value !== item.name && !commit(next)) return;
				if (active === item) active = next[index];
				finish();
			};
			form.elements[2].onclick = finish;
		}

		function draw() {
			const top = list.scrollTop;
			list.replaceChildren();
			regions.forEach((item, i) => {
				const row = d.createElement('li');
				list.append(row);
				if (item === editing) {
					row.innerHTML = '<form><input aria-label="Rename region" autocomplete="off" required>' +
						'<button class="rv_primary">Save</button><button type="button" aria-label="Cancel rename">×</button></form>';
					return;
				}
				const recall = d.createElement('button');
				recall.className = 'rv_recall';
				recall.innerHTML = '<span></span><small></small><i aria-hidden="true"></i>';
				recall.firstChild.textContent = item.name;
				recall.querySelector('small').textContent = seconds(item);
				recall.title = item.name + ' · ' + item.start + ' – ' + item.end + ' s';
				recall.setAttribute('aria-description', 'Select this range in the waveform');
				const dur = wave.getDuration();
				recall.lastChild.style.setProperty('--start', 100 * item.start / dur + '%');
				recall.lastChild.style.setProperty('--end', 100 * item.end / dur + '%');
				recall.disabled = !valid(item, dur);
				if (recall.disabled) recall.querySelector('small').textContent += ' · Outside clip';
				recall.onclick = () => select(item);
				const edit = icon('Rename ' + item.name, 'M4 20l4-1L21 6l-3-3L5 16z M15 6l3 3', () => rename(item, i));
				const del = icon('Delete ' + item.name, 'M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7M14 10v7', () => {
					if (!commit(regions.filter(r => r !== item))) return;
					removed.push({item, i});
					note('Deleted ' + item.name + '. Undo available.');
					draw();
					undo.focus({preventScroll:true});
				});
				del.className = 'rv_delete';
				edit.disabled = del.disabled = !!editing;
				row.append(recall, edit, del);
			});
			list.scrollTop = top;
			refresh();
		}

		function openSource(filename) {
			source = filename;
			key = source ? 'audiomass.review-regions:' + source : null;
			regions = [];
			removed = [];
			editing = active = null;
			name.value = '';
			range.hidden = true;
			error('');
			try {
				if (key) regions = JSON.parse(localStorage.getItem(key) || '[]');
			} catch (_) {
				error('Could not read locally saved regions.');
			}
			draw();
		}

		function setOpen(on) {
			panel.hidden = !on;
			stage.classList.toggle('rv_open', on);
			editor.el.classList.toggle('pk_reviews_open', on);
			toggle.setAttribute('aria-expanded', String(on));
			editor.fireEvent('RequestResize');
			refresh();
			if (on && ready() && !editor.isMobile) name.focus({preventScroll:true});
			else if (on && !ready()) find('.rv_help button').focus();
			else toggle.focus();
		}
		toggle.onclick = () => {
			editor.ui.TopHeader.closeMenu();
			setOpen(panel.hidden);
		};
		find('.rv_help button').onclick = () => editor.fireEvent('RequestLoadLocalFile');

		// Keep native text editing, IME and button activation out of audio shortcuts.
		panel.onkeypress = e => e.stopPropagation();
		panel.onkeydown = e => {
			if (e.target.tagName === 'INPUT' || [' ', 'Enter', 'Escape'].includes(e.key)) e.stopPropagation();
			if (e.isComposing) return;
			if (e.key === 'Escape') {
				if (editing) find('[aria-label="Cancel rename"]').click();
				else if (!range.hidden) range.elements[3].click();
				else setOpen(false);
			}
		};
		toggle.onkeydown = toggle.onkeypress = e => {
			if (e.key === ' ' || e.key === 'Enter') e.stopPropagation();
		};
		panel.ontouchmove = e => e.stopPropagation();
		name.oninput = refresh;
		add.onsubmit = e => {
			e.preventDefault();
			const r = wave.regions.list[0];
			if (editing || !ready() || !valid(r, wave.getDuration()) || !name.value.trim()) return;
			const item = {name:name.value, start:r.start, end:r.end};
			if (!commit(regions.concat(item))) return;
			active = item;
			name.value = '';
			draw();
			focusRow(regions.length - 1);
			note('Added ' + item.name);
		};
		choose.onclick = () => {
			range.hidden = false;
			choose.hidden = true;
			range.elements[0].value = selection ? selection.start : '';
			range.elements[1].value = selection ? selection.end : '';
			range.elements[0].focus();
			range.elements[0].select();
		};
		range.elements[3].onclick = () => {
			range.hidden = true;
			error('');
			refresh();
			choose.focus();
		};
		range.onsubmit = e => {
			e.preventDefault();
			const r = {start:range.elements[0].valueAsNumber, end:range.elements[1].valueAsNumber};
			if (!valid(r, wave.getDuration())) return error('Use increasing times from 0 to ' + wave.getDuration() + ' s.');
			range.hidden = true;
			select(r);
			name.focus();
		};
		undo.onclick = () => {
			const {item, i} = removed[removed.length - 1];
			const next = regions.slice();
			next.splice(i, 0, item);
			if (!commit(next)) return;
			removed.pop();
			draw();
			focusRow(i);
			note('Restored ' + item.name);
		};
		exporter.onclick = () => {
			const json = JSON.stringify({filename:source, regions}, null, 2);
			const link = d.createElement('a');
			link.href = URL.createObjectURL(new Blob([json], {type:'application/json'}));
			link.download = (source || 'audio') + '.regions.json';
			link.click();
			setTimeout(() => URL.revokeObjectURL(link.href), 1000);
		};
		importer.onclick = () => picker.click();
		picker.onchange = async () => {
			const file = picker.files[0];
			if (!file) return;
			picker.value = '';
			const before = regions;
			let data;
			try {
				data = JSON.parse(await file.text());
			} catch (_) {
				if (before === regions) error('Could not read JSON. Choose a valid region file.');
				return;
			}
			if (before !== regions || editing || !ready()) return;
			if (data && data.filename != null && data.filename !== source) return error('This list belongs to a different audio file.');
			const items = Array.isArray(data) ? data : data && data.regions;
			if (!Array.isArray(items) || !items.every(r => valid(r, wave.getDuration()) && typeof r.name === 'string' && r.name.trim())) {
				return error('Invalid regions. Check names and start/end seconds.');
			}
			if (!commit(items.map(fields))) return;
			removed = [];
			active = null;
			draw();
			list.scrollTop = 0;
			note('Imported ' + items.length + ' regions.');
		};

		// A second window may be reviewing the same local file.
		window.addEventListener('storage', e => {
			if (!key || key !== e.key) return;
			if (editing) return error('Regions changed in another tab. Cancel this rename to see the updated list.');
			regions = JSON.parse(e.newValue || '[]');
			removed = [];
			draw();
		});
		editor.listenFor('DidOpenReviewSource', openSource);
		editor.listenFor('DidCreateRegion', refresh);
		editor.listenFor('DidDestroyRegion', refresh);
		editor.listenFor('DidLoadFile', refresh);
		editor.listenFor('DidUpdateLen', () => {
			if (!editor.multitrack.IsOn() && !editing) draw();
		});
		refresh();
	};
})(PKAudioEditor, document);
