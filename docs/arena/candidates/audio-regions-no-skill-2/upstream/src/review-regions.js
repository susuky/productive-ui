// Named passages are independent of the one live WaveSurfer selection.
(function (app, d) {
	'use strict';

	app._deps.reviewRegions = function (editor) {
		const root = editor.el;
		const engine = editor.engine;
		const wave = engine.wavesurfer;
		const audio = root.querySelector('.pk_av_cont');
		const stage = d.createElement('div');
		stage.className = 'pk_review_stage';
		audio.before(stage);
		stage.append(audio);

		function icon(path) {
			return '<svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="' + path + '"/></svg>';
		}

		const toggle = d.createElement('button');
		toggle.className = 'pk_review_toggle';
		toggle.innerHTML = icon('M6 3H3V17H6M14 3H17V17H14M7 9V11M10 6V14M13 8V12') + 'Regions <b hidden></b>';
		toggle.setAttribute('aria-controls', 'review-regions');
		toggle.setAttribute('aria-expanded', 'false');
		toggle.setAttribute('aria-keyshortcuts', 'Alt+R');
		toggle.title = 'Review regions (Alt+R)';
		root.querySelector('.pk_mt_topbtn').before(toggle);
		toggle.addEventListener('mousedown', e => e.stopPropagation());

		const panel = d.createElement('section');
		panel.className = 'pk_review';
		panel.id = 'review-regions';
		panel.setAttribute('aria-label', 'Review regions');
		panel.hidden = true;
		stage.append(panel);
		panel.innerHTML = `
			<div class="rr_bar">
				<strong></strong>
				<button class="rr_undo" aria-label="Undo region deletion" hidden>Undo</button>
				<button class="rr_in" title="Import JSON and replace regions" aria-label="Import regions from JSON">Import</button>
				<input type="file" accept=".json,application/json" aria-label="Regions JSON file" hidden>
				<button class="rr_out" title="Export JSON" aria-label="Export regions as JSON">Export</button>
				<button class="rr_close" aria-label="Close regions" title="Close regions">${icon('M5 5L15 15M15 5L5 15')}</button>
			</div>
			<form>
				<input type="text" placeholder="Region name" aria-label="Region name" autocomplete="off" required>
				<button class="rr_submit">Add region</button>
				<button type="button" class="rr_cancel" hidden>Cancel</button>
			</form>
			<div class="rr_hint" role="status"></div>
			<ol aria-label="Saved regions"></ol>`;

		const find = selector => panel.querySelector(selector);
		const form = find('form');
		const name = find('form input');
		const submit = find('.rr_submit');
		const cancel = find('.rr_cancel');
		const undo = find('.rr_undo');
		const list = find('ol');
		const hint = find('.rr_hint');
		const input = find('[type=file]');
		const count = toggle.querySelector('b');
		const strip = d.createElement('div');
		strip.className = 'pk_review_strip';
		strip.setAttribute('aria-hidden', 'true');
		root.querySelector('.pk_av').append(strip);

		let source = '', regions = [], removed = [], editing = null;
		let openedByUser = false;
		const key = () => 'audiomass.review-regions.' + source;
		const duration = () => engine.is_ready ? wave.getDuration() : 0;
		const valid = r => r && Number.isFinite(r.start) && Number.isFinite(r.end) &&
			r.start >= 0 && r.start < r.end && r.end <= duration();
		const range = r => r.start.toFixed(3) + ' – ' + r.end.toFixed(3) + ' s';
		const selection = () => wave.regions.list[0];

		function open(show) {
			panel.hidden = !show;
			toggle.setAttribute('aria-expanded', String(show));
			stage.classList.toggle('rr_open', show);
			editor.fireEvent('RequestResize');
			// Initial ready listeners run before WaveSurfer enables resize redraws.
			if (engine.is_ready && !wave.isReady) requestAnimationFrame(() => wave.ForceDraw());
			update();
		}
		function close() {
			openedByUser = true;
			reset();
			open(false);
			toggle.focus({ preventScroll: true });
		}
		toggle.onclick = () => {
			openedByUser = true;
			if (!panel.hidden) return close();
			open(true);
			if (!editor.isMobile) name.focus();
		};
		find('.rr_close').onclick = close;

		function message(text, error) {
			hint.textContent = text;
			hint.classList.toggle('rr_error', !!error);
		}
		function update() {
			const r = editing || selection();
			name.disabled = !source;
			submit.disabled = !source || !valid(r) || !name.value.trim();
			if (!source) message('Open a local audio file to save regions.');
			else if (!valid(r)) message('Drag on the waveform to select a range.');
			else if (name.value && !name.value.trim()) message('Enter a region name.', true);
			else message((editing ? 'Rename  ' : '') + range(r) + '   ·   ' + (r.end - r.start).toFixed(3) + ' s');
		}
		function reset() {
			editing = null;
			submit.textContent = 'Add region';
			cancel.hidden = true;
			name.value = '';
			update();
		}
		function mark() {
			const r = selection();
			regions.forEach((item, i) => {
				const active = !!r && item.start === r.start && item.end === r.end;
				list.children[i].firstChild.setAttribute('aria-pressed', String(active));
				strip.children[i].classList.toggle('rr_active', active);
			});
		}
		function position() {
			const left = wave.LeftProgress || 0;
			const span = wave.VisibleDuration || duration();
			regions.forEach((r, i) => {
				const bar = strip.children[i];
				bar.hidden = !valid(r);
				bar.style.left = (r.start - left) / span * 100 + '%';
				bar.style.width = (r.end - r.start) / span * 100 + '%';
			});
		}
		function select(r) {
			if (!valid(r)) return message('Range outside the current clip.', true);
			if (wave.isPlaying()) wave.pause();
			if (r.start < wave.LeftProgress || r.end > wave.LeftProgress + wave.VisibleDuration)
				editor.fireEvent('RequestZoomUI', 0);
			// RequestRegionSet snaps to zero crossings. RequestSelect preserves exact seconds.
			editor.fireEvent('RequestSelect', false, [r.start, r.end]);
		}

		function render() {
			find('strong').textContent = source || 'Regions';
			find('strong').title = source;
			find('.rr_in').disabled = !source;
			find('.rr_out').disabled = !source || !regions.length;
			count.hidden = !regions.length;
			count.textContent = regions.length;
			undo.hidden = !removed.length;
			if (removed.length) undo.title = 'Restore ' + removed[removed.length - 1].item.name;
			list.replaceChildren();
			strip.replaceChildren();
			regions.forEach((r, i) => {
				const row = d.createElement('li');
				row.innerHTML = '<button class="rr_select"><b></b><time></time></button>' +
					'<button title="Rename">' + icon('M3 17L7 16L17 6L14 3L4 13ZM12 5L15 8') + '</button>' +
					'<button title="Delete">' + icon('M3 5H17M8 5V3H12V5M5 5L6 17H14L15 5M8 8V14M12 8V14') + '</button>';
				const [pick, rename, del] = row.children;
				pick.firstChild.textContent = r.name;
				pick.lastChild.textContent = range(r);
				pick.setAttribute('aria-label', 'Select ' + r.name + ', ' + range(r));
				pick.title = r.name + ' · ' + r.start + ' – ' + r.end + ' s';
				pick.disabled = !valid(r);
				pick.onclick = e => {
					select(r);
					if (e.detail) pick.blur();
				};
				rename.setAttribute('aria-label', 'Rename ' + r.name);
				rename.onclick = () => {
					editing = r;
					name.value = r.name;
					submit.textContent = 'Save';
					cancel.hidden = false;
					update();
					name.focus();
					name.select();
				};
				del.setAttribute('aria-label', 'Delete ' + r.name);
				del.onclick = () => {
					removed.push({ item: r, index: i });
					regions.splice(i, 1);
					if (editing === r) reset();
					save('Region deleted.');
					undo.focus({ preventScroll: true });
				};
				list.append(row);
				strip.append(d.createElement('i'));
			});
			position();
			mark();
			update();
		}

		function save(notice) {
			render();
			try {
				localStorage.setItem(key(), JSON.stringify(regions));
				if (notice) message(notice);
			} catch (e) {
				message('Storage full or blocked. Export JSON to keep changes.', true);
			}
		}
		function reveal(item) {
			const row = list.children[regions.indexOf(item)];
			if (row) row.scrollIntoView({block: 'nearest'});
		}
		name.oninput = update;
		cancel.onclick = () => { reset(); name.focus(); };
		form.onsubmit = e => {
			e.preventDefault();
			const r = editing || selection();
			if (!source || !valid(r) || !name.value.trim()) return update();
			const item = editing || { start: r.start, end: r.end };
			item.name = name.value.trim();
			if (!editing) regions.push(item);
			reset();
			save();
			reveal(item);
			if (editor.isMobile) name.blur();
		};
		undo.onclick = () => {
			const { item, index } = removed.pop();
			regions.splice(index, 0, item);
			save('Region restored.');
			reveal(item);
			list.children[index].firstChild.focus({ preventScroll: true });
		};

		find('.rr_out').onclick = () => {
			const data = JSON.stringify({ source, regions }, null, 2);
			const link = d.createElement('a');
			link.href = URL.createObjectURL(new Blob([data], {type: 'application/json'}));
			link.download = source + '.regions.json';
			link.click();
			setTimeout(() => URL.revokeObjectURL(link.href), 1000);
		};
		find('.rr_in').onclick = () => input.click();
		input.onchange = async () => {
			const file = input.files[0], original = source;
			input.value = '';
			if (!file || !source) return;
			let data;
			try {
				data = JSON.parse(await file.text());
			} catch (e) {
				return message('Invalid JSON. Regions unchanged.', true);
			}
			if (original !== source) return;
			if (data && data.source !== undefined && data.source !== source)
				return message('Source filename differs. Regions unchanged.', true);
			const records = Array.isArray(data) ? data : data && data.regions;
			if (!Array.isArray(records) || !records.every(r => valid(r) &&
				typeof r.name === 'string' && r.name.trim()))
				return message('Invalid name or range. Regions unchanged.', true);
			regions = records.map(({name, start, end}) => ({ name, start, end }));
			removed = [];
			reset();
			save('Imported ' + regions.length + ' regions.');
			list.scrollTop = 0;
		};

		function load() {
			if (source !== engine.sourceName) {
				source = engine.sourceName;
				removed = [];
				regions = source ? JSON.parse(localStorage.getItem(key()) || '[]') : [];
				reset();
				if (source && !openedByUser && window.innerWidth >= 900) open(true);
			}
			render();
		}
		editor.listenFor('DidLoadFile', load);
		editor.listenFor('DidUpdateLen', () => {
			if (!root.classList.contains('pk_mt_on')) load();
		});
		editor.listenFor('DidCreateRegion', () => { update(); mark(); });
		editor.listenFor('DidDestroyRegion', () => { update(); mark(); });
		editor.listenFor('DidZoom', position);

		// Keep typing, form submission and keyboard navigation local to this panel.
		for (const el of [toggle, panel]) {
			el.addEventListener('keypress', e => e.stopPropagation());
			el.addEventListener('keydown', e => {
				e.stopPropagation();
				if (e.key === 'Escape' && !panel.hidden) {
					e.preventDefault();
					if (editing) cancel.click();
					else close();
				}
			});
		}
		d.addEventListener('keydown', e => {
			if (!e.altKey || e.code !== 'KeyR' || editor.ui.InteractionHandler.on ||
				root.classList.contains('pk_mt_on')) return;
			e.preventDefault();
			e.stopPropagation();
			openedByUser = true;
			if (panel.hidden) open(true);
			(name.disabled ? toggle : name).focus();
		}, true);
		render();
	};
})(PKAudioEditor, document);

