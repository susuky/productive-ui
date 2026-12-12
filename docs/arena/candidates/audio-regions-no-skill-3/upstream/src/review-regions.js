(function (w, d, PKAE) {
	'use strict';

	// Review ranges are annotations. WaveSurfer keeps just its one editable selection.
	PKAE._deps.reviewRegions = function (app) {
		const wave = app.engine.wavesurfer;
		const view = app.el.querySelector('.pk_av_cont');
		const area = d.createElement('div');
		area.className = 'pk_review_area';
		view.before(area);
		area.append(view);

		const paths = {
			regions: 'M7 4H4v16h3 M17 4h3v16h-3 M9 12v1 M12 8v8 M15 10v4',
			add: 'M5 12h14 M12 5v14',
			undo: 'M9 4 3 10l6 6 M3 10h11a6 6 0 0 1 0 12h-2',
			import: 'M12 3v12 M7 10l5 5 5-5 M4 16v4h16v-4',
			export: 'M12 15V3 M7 8l5-5 5 5 M4 16v4h16v-4',
			edit: 'M4 16 16 4a2.8 2.8 0 0 1 4 4L8 20l-5 1z M14 6l4 4',
			remove: 'M3 6h18 M9 6V3h6v3 M6 6l1 15h10l1-15 M10 10v7 M14 10v7',
			cancel: 'M6 6l12 12 M18 6 6 18'
		};
		function icon(key) {
			return '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="' + paths[key] + '"/></svg>';
		}
		function button(key, label, caption) {
			const b = d.createElement('button');
			b.type = 'button';
			b.className = 'pk_review_' + key;
			b.title = label;
			b.setAttribute('aria-label', label);
			b.innerHTML = icon(key);
			if (caption) b.append(caption);
			return b;
		}

		const toggle = button('regions', 'Regions', 'Regions');
		toggle.setAttribute('aria-controls', 'pk_review');
		toggle.setAttribute('aria-keyshortcuts', 'Alt+R');
		toggle.title = 'Regions (Alt+R)';
		const count = d.createElement('span');
		toggle.append(count);
		app.el.querySelector('.pk_mt_topbtn').before(toggle);
		const panel = d.createElement('section');
		panel.className = panel.id = 'pk_review';
		panel.setAttribute('aria-label', 'Review regions');
		panel.innerHTML =
			'<div class="pk_review_head"><strong>Regions</strong><span class="pk_review_source"></span></div>' +
			'<form class="pk_review_form"><input aria-label="Region name" autocomplete="off" type="text" placeholder="Region name">' +
			'<button type="submit"></button></form>' +
			'<div class="pk_review_info" role="status"></div>' +
			'<ol class="pk_region_list" aria-label="Saved regions"></ol>' +
			'<input type="file" accept=".json,application/json" hidden aria-label="Import regions JSON file">';
		area.append(panel);
		const head = panel.querySelector('.pk_review_head');
		const source = panel.querySelector('.pk_review_source');
		const form = panel.querySelector('form');
		const field = form.querySelector('input');
		const submit = form.querySelector('button');
		const info = panel.querySelector('.pk_review_info');
		const list = panel.querySelector('ol');
		const picker = panel.querySelector('[type=file]');
		const undo = button('undo', 'Undo delete', 'Undo');
		const read = button('import', 'Import regions JSON', 'Import');
		const write = button('export', 'Export regions JSON', 'Export');
		const cancel = button('cancel', 'Cancel rename');
		head.append(undo, read, write);
		form.append(cancel);
		const marks = d.createElement('div');
		marks.className = 'pk_review_marks';
		marks.setAttribute('aria-hidden', 'true');
		view.querySelector('.pk_av').append(marks);

		let file = '', rows = [], editing = null, selected = null, deleted = [];
		let opened = true;
		const key = () => 'audiomass.review-regions:' + file;
		const span = r => r.start.toFixed(3) + ' – ' + r.end.toFixed(3) + ' s';
		function rangeOK(r, length) {
			return r && Number.isFinite(r.start) && Number.isFinite(r.end) &&
				r.start >= 0 && r.start < r.end && r.end <= length;
		}
		function selection() {
			const r = wave.regions.list[0];
			return app.engine.is_ready && rangeOK(r, wave.getDuration()) ? r : null;
		}
		function decode(value, length) {
			if (!Array.isArray(value) || !value.every(r => rangeOK(r, length) &&
				typeof r.name === 'string' && r.name.trim())) throw new Error();
			return value.map(({name, start, end}) => ({name, start, end}));
		}
		function status(text, error) {
			info.classList.toggle('pk_review_error', !!error);
			info.textContent = text;
		}
		function sync() {
			const r = selection();
			const valid = !!(editing || r);
			source.textContent = w.innerHeight <= 560 && valid ? span(editing || r) : file;
			field.disabled = !valid;
			field.placeholder = valid ? 'Region name' : 'Select audio first';
			submit.disabled = !valid || !field.value.trim();
			status(editing ? 'Rename · ' + span(editing) : r ? span(r) : 'Drag across the waveform to select audio.');
			if (!r || !selected || selected.start !== r.start || selected.end !== r.end)
				selected = r && rows.find(item => item.start === r.start && item.end === r.end);
			for (let i = 0; i < rows.length; i++) {
				const active = rows[i] === selected;
				list.children[i].firstChild.setAttribute('aria-pressed', String(active));
				list.children[i].classList.toggle('pk_review_active', active);
				marks.children[i].classList.toggle('pk_review_active', active);
			}
		}
		function setMode(item) {
			editing = item;
			field.value = item ? item.name : '';
			field.setAttribute('aria-label', item ? 'New region name' : 'Region name');
			submit.innerHTML = item ? 'Save' : icon('add') + 'Add region';
			cancel.hidden = !item;
		}
		function focusRow(i) {
			const row = list.children[i];
			const target = row ? row.firstChild : !undo.hidden ? undo : toggle;
			if (row) row.scrollIntoView({block: 'nearest', inline:'nearest'});
			target.focus({preventScroll:true});
		}
		function cancelEdit() {
			const i = rows.indexOf(editing);
			setMode(null);
			sync();
			focusRow(i);
		}

		function locate(item) {
			if (!app.engine.is_ready || !rangeOK(item, wave.getDuration())) return;
			if (wave.isPlaying()) app.fireEvent('RequestPause');
			if (wave.ZoomFactor > 1 &&
				(item.start < wave.LeftProgress || item.end > wave.LeftProgress + wave.VisibleDuration))
				app.fireEvent('RequestZoomUI', 0);
			// The editor's RequestRegionSet applies zero-crossing snap a second time.
			// Restoring a saved selection needs the original seconds, including fractions.
			wave.regions.add({id:'t', start:item.start, end:item.end});
			selected = item;
			sync();
		}
		function drawMarks() {
			const left = wave.LeftProgress || 0;
			const visible = wave.VisibleDuration || wave.getDuration();
			rows.forEach((r, i) => {
				const mark = marks.children[i];
				mark.style.left = (r.start - left) / visible * 100 + '%';
				mark.style.width = (r.end - r.start) / visible * 100 + '%';
			});
		}
		function render() {
			count.textContent = rows.length;
			write.disabled = !rows.length;
			undo.hidden = !deleted.length;
			undo.title = deleted.length ? 'Restore ' + deleted[deleted.length - 1].item.name : 'Undo delete';
			list.replaceChildren();
			marks.replaceChildren();
			rows.forEach((item, i) => {
				const row = d.createElement('li');
				row.className = 'pk_region_row';
				const jump = d.createElement('button');
				jump.className = 'pk_review_jump';
				jump.type = 'button';
				jump.innerHTML = '<b></b><span></span><small></small>';
				jump.querySelector('b').textContent = String(i + 1).padStart(2, '0');
				jump.querySelector('span').textContent = item.name;
				jump.querySelector('small').textContent = span(item);
				jump.title = item.name + ' · ' + item.start + ' – ' + item.end + ' s';
				jump.setAttribute('aria-label', 'Select region ' + jump.title);
				jump.disabled = !rangeOK(item, wave.getDuration());
				if (jump.disabled) jump.querySelector('small').textContent = 'Outside clip · ' + span(item);
				jump.onclick = () => locate(item);
				const rename = button('edit', 'Rename region ' + item.name);
				const remove = button('remove', 'Delete region ' + item.name);
				rename.onclick = () => {
					setMode(item);
					sync();
					field.focus();
					field.select();
				};
				remove.onclick = () => {
					deleted.push({item, index:i});
					rows.splice(i, 1);
					if (editing === item) setMode(null);
					if (selected === item) selected = null;
					save();
					undo.focus({preventScroll:true});
				};
				row.append(jump, rename, remove);
				list.append(row);
				marks.append(d.createElement('i'));
			});
			drawMarks();
			sync();
		}
		function save() {
			render();
			try { w.localStorage.setItem(key(), JSON.stringify(rows)); }
			catch (e) { status('Storage full. Export JSON to keep these regions.', true); }
		}

		undo.onclick = () => {
			const {item, index} = deleted.pop();
			rows.splice(index, 0, item);
			save();
			focusRow(index);
		};
		cancel.onclick = cancelEdit;
		field.oninput = () => { submit.disabled = !field.value.trim(); };
		form.onsubmit = e => {
			e.preventDefault();
			const name = field.value.trim();
			if (!file || !name) return;
			let item = editing;
			if (item) item.name = name;
			else {
				const r = selection();
				if (!r) return sync();
				item = {name, start:r.start, end:r.end};
				rows.push(item);
				selected = item;
			}
			setMode(null);
			save();
			focusRow(rows.indexOf(item));
		};
		write.onclick = () => {
			const json = JSON.stringify({source:file, regions:rows}, null, 2);
			const a = d.createElement('a');
			a.href = URL.createObjectURL(new Blob([json], {type:'application/json'}));
			a.download = file + '.regions.json';
			a.click();
			setTimeout(() => URL.revokeObjectURL(a.href), 1000);
		};
		read.onclick = () => picker.click();
		picker.onchange = async () => {
			const chosen = picker.files[0], target = file;
			if (!chosen) return;
			picker.value = '';
			let data;
			try {
				data = JSON.parse(await chosen.text());
				if (target !== file || !app.engine.is_ready) return;
				if (data.source !== undefined && data.source !== file) {
					status('The source filename differs. List unchanged.', true);
					return;
				}
				rows = decode(Array.isArray(data) ? data : data.regions, wave.getDuration());
			} catch (e) {
				status('Invalid JSON or range. List unchanged.', true);
				return;
			}
			deleted = [];
			selected = null;
			setMode(null);
			save();
			list.scrollTop = 0;
		};

		function show(on) {
			opened = on;
			panel.hidden = !on || !file;
			area.classList.toggle('pk_review_open', !panel.hidden);
			toggle.setAttribute('aria-expanded', String(!panel.hidden));
			// WaveSurfer finishes setting isReady just after its ready event.
			// Redraw with the panel width and mono/stereo layout in place.
			w.requestAnimationFrame(() => app.fireEvent('RequestResize'));
		}
		toggle.onclick = () => {
			show(!opened);
			if (opened && !field.disabled) field.focus();
		};
		d.addEventListener('keydown', e => {
			if (!file || e.code !== 'KeyR' || !e.altKey || e.ctrlKey || e.metaKey ||
				app.ui.InteractionHandler.on || app.el.classList.contains('pk_mt_on')) return;
			e.preventDefault();
			show(true);
			if (!field.disabled) field.focus();
			else if (rows.length) focusRow(0);
			else read.focus();
		});
		panel.addEventListener('keydown', e => {
			if (e.key === 'Escape') {
				e.preventDefault();
				if (editing) cancelEdit();
				else { show(false); toggle.focus(); }
			}
			if ((e.target === field && !e.altKey) || ['Enter',' ','Escape'].includes(e.key)) e.stopPropagation();
		});
		panel.addEventListener('keypress', e => e.stopPropagation());
		toggle.addEventListener('keydown', e => {
			if (e.key === ' ' || e.key === 'Enter') e.stopPropagation();
		});
		toggle.addEventListener('keypress', e => e.stopPropagation());
		panel.addEventListener('touchmove', e => e.stopPropagation(), {passive:true});

		app.listenFor('DidOpenAudioSource', name => {
			file = name;
			toggle.disabled = !file;
			source.textContent = source.title = file;
			deleted = [];
			selected = null;
			rows = [];
			setMode(null);
			try { if (file) rows = decode(JSON.parse(w.localStorage.getItem(key()) || '[]'), Infinity); }
			catch (e) { status('Saved regions could not be read.', true); }
			render();
			show(opened);
			list.scrollTop = 0;
		});
		app.listenFor('DidCreateRegion', sync);
		app.listenFor('DidDestroyRegion', sync);
		app.listenFor('DidUpdateLen', render);
		app.listenFor('DidZoom', drawMarks);
		app.listenFor('DidCursorCenter', drawMarks);
		toggle.disabled = true;
		show(opened);
	};
})(window, document, PKAudioEditor);
