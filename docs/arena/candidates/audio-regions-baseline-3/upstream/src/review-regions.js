(function (app, d) {
	'use strict';

	app._deps.reviewRegions = function (editor) {
		const engine = editor.engine;
		const wave = engine.wavesurfer;
		const header = editor.el.querySelector('.pk_hdr');
		const toggle = d.createElement('button');
		toggle.className = 'pk_review_toggle';
		toggle.setAttribute('aria-controls', 'pk_review');
		toggle.setAttribute('aria-expanded', 'false');
		toggle.textContent = 'Regions';
		header.insertBefore(toggle, header.querySelector('.pk_mt_topbtn'));

		const panel = d.createElement('section');
		panel.id = 'pk_review';
		panel.hidden = true;
		panel.setAttribute('aria-label', 'Review regions');
		panel.innerHTML = `
			<div class="rv_tools">
				<strong class="rv_source"></strong>
				<button class="rv_primary rv_add" disabled>+ Add region</button>
				<button class="rv_undo" hidden>Undo delete</button>
				<span class="rv_space"></span>
				<button class="rv_import" aria-label="Import JSON" title="Import JSON">Import<span> JSON</span></button>
				<input type="file" hidden accept=".json,application/json" aria-label="Region JSON file">
				<button class="rv_export" aria-label="Export JSON" title="Export JSON">Export<span> JSON</span></button>
				<button class="rv_close" aria-label="Close regions" title="Close regions">×</button>
			</div>
			<form hidden>
				<label for="rv_name">Region name</label>
				<input id="rv_name" aria-label="Region name" placeholder="Region name" autocomplete="off" aria-describedby="rv_notice" required>
				<output></output>
				<button class="rv_primary" type="submit">Save</button>
				<button type="button" class="rv_cancel">Cancel</button>
			</form>
			<div id="rv_notice" role="status"></div>
			<div class="rv_list">
				<div class="rv_empty"></div>
				<ol aria-label="Saved regions"></ol>
			</div>`;
		editor.ui.reviewPanel = panel;
		editor.el.appendChild(panel);

		const find = selector => panel.querySelector(selector);
		const tools = find('.rv_tools');
		const add = find('.rv_add');
		const undo = find('.rv_undo');
		const form = find('form');
		const input = find('#rv_name');
		const notice = find('#rv_notice');
		const picker = find('input[type=file]');
		const list = find('ol');
		const empty = find('.rv_empty');
		const prefix = 'audiomass.reviewRegions.';
		let source = null;
		let items = [];
		let restore = null;
		let editing = null;
		let preferredOpen;
		let selected;
		let activeButton;
		let loading = false;

		function validRange(r) {
			return engine.is_ready && r && Number.isFinite(r.start) && Number.isFinite(r.end)
				&& r.start >= 0 && r.start < r.end && r.end <= wave.getDuration();
		}

		function time(seconds) {
			const ms = Math.round(seconds * 1000);
			return String(Math.floor(ms / 60000)).padStart(2, '0') + ':' +
				(Math.floor(ms / 1000) % 60 + '').padStart(2, '0') + '.' + String(ms % 1000).padStart(3, '0');
		}

		const range = r => time(r.start) + ' – ' + time(r.end);
		const current = () => wave.regions.list[0];

		function message(text, error) {
			notice.textContent = text;
			notice.classList.toggle('rv_error', !!error);
		}

		function sync() {
			const selection = current();
			const canAdd = validRange(selection);
			add.disabled = !canAdd || loading;
			add.title = canAdd ? 'Name ' + range(selection) : 'Select a passage on the waveform first';
			if (!items.length) {
				empty.textContent = !engine.is_ready ? 'Load an audio file to mark passages.' :
					canAdd ? range(selection) : 'Drag on the waveform to select a passage.';
			}
			const match = r => r && selection && r.start === selection.start && r.end === selection.end;
			if (!match(selected)) selected = items.find(match);
			const next = selected && list.children[items.indexOf(selected)].firstChild;
			if (next !== activeButton) {
				if (activeButton) activeButton.setAttribute('aria-pressed', 'false');
				activeButton = next;
				if (next) next.setAttribute('aria-pressed', 'true');
			}
		}

		function action(label, path, click) {
			const button = d.createElement('button');
			button.title = label;
			button.setAttribute('aria-label', label);
			button.innerHTML = '<svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="' + path + '"/></svg>';
			button.onclick = click;
			return button;
		}

		function row(item, i) {
			const li = d.createElement('li');
			const choose = d.createElement('button');
			choose.className = 'rv_select';
			choose.innerHTML = '<b dir="auto"></b><span aria-hidden="true"><i></i></span><time></time>';
			choose.firstChild.textContent = item.name;
			choose.lastChild.textContent = range(item);
			choose.title = 'Select ' + item.name + ' · ' + item.start + ' – ' + item.end + ' s';
			choose.setAttribute('aria-description', 'Select this passage on the waveform');
			choose.setAttribute('aria-pressed', 'false');
			const bar = choose.querySelector('i');
			const duration = wave.getDuration();
			bar.style.left = 100 * item.start / duration + '%';
			bar.style.width = 100 * (item.end - item.start) / duration + '%';
			if (!validRange(item)) {
				choose.disabled = true;
				choose.lastChild.textContent += ' · Outside clip';
			}
			choose.onclick = function (event) {
				if (wave.isPlaying()) editor.fireEvent('RequestPause');
				// RequestRegionSet would snap imported seconds to a nearby zero crossing.
				editor.fireEvent('RequestSelect', false, [item.start, item.end]);
				selected = item;
				sync();
				if (event.detail) choose.blur();
			};
			const rename = action('Rename ' + item.name, 'M4 16l12-12 4 4-12 12-5 1z M14 6l4 4', () => edit(item));
			const remove = action('Delete ' + item.name, 'M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7M14 10v7', () => {
				if (commit(items.filter(r => r !== item), {item, index:i})) undo.focus();
			});
			li.append(choose, rename, remove);
			return li;
		}

		function draw() {
			find('.rv_source').textContent = source || (engine.is_ready ? 'This session' : 'Regions');
			find('.rv_source').title = source || '';
			find('.rv_export').disabled = !engine.is_ready;
			find('.rv_import').disabled = !engine.is_ready || loading;
			undo.hidden = !restore;
			undo.innerHTML = restore && restore.list ? 'Undo<span> import</span>' : 'Undo<span> delete</span>';
			undo.setAttribute('aria-label', restore && restore.list ? 'Undo import' : 'Undo delete');
			undo.title = restore && restore.item ? 'Restore ' + restore.item.name : 'Restore previous list';
			empty.hidden = items.length > 0;
			list.replaceChildren(...items.map(row));
			if (!items.includes(selected)) selected = null;
			sync();
		}

		function commit(next, recovery = restore) {
			try {
				if (source) localStorage.setItem(prefix + source, JSON.stringify(next));
			} catch (error) {
				message('Could not save. Free browser storage and try again.', true);
				return false;
			}
			items = next;
			restore = recovery;
			message('');
			draw();
			return true;
		}

		function focusRow(index) {
			const row = list.children[index];
			const target = row ? row.querySelector('button:enabled') : !add.disabled ? add : find('.rv_import');
			target.focus({preventScroll:true});
			if (row) row.scrollIntoView({block:'nearest'});
		}

		function edit(item) {
			const target = item || current();
			if (!item && !validRange(target)) return;
			editing = {item, start:target.start, end:target.end};
			message('');
			tools.hidden = true;
			form.hidden = false;
			list.inert = true;
			empty.hidden = true;
			input.value = item ? item.name : '';
			find('label').textContent = item ? 'Rename region' : 'Region name';
			find('output').textContent = range(editing);
			input.focus();
			input.select();
		}

		function finish() {
			editing = null;
			form.hidden = true;
			tools.hidden = false;
			list.inert = false;
			empty.hidden = items.length > 0;
			input.removeAttribute('aria-invalid');
			message('');
		}

		function cancel() {
			const index = items.indexOf(editing.item);
			finish();
			focusRow(index);
		}

		form.noValidate = true;
		form.onsubmit = function (event) {
			event.preventDefault();
			const name = input.value;
			if (!name.trim()) {
				input.setAttribute('aria-invalid','true');
				message('Enter a region name.', true);
				input.focus();
				return;
			}
			const {item, start, end} = editing;
			if (!item && !validRange(editing)) {
				message('Select a range within the clip.', true);
				return;
			}
			const index = item ? items.indexOf(item) : items.length;
			const next = items.slice();
			next[index] = {name, start, end};
			if ((!item || name !== item.name) && !commit(next)) return;
			finish();
			focusRow(index);
		};
		input.oninput = function () {
			input.removeAttribute('aria-invalid');
			message('');
		};
		find('.rv_cancel').onclick = cancel;
		add.onclick = () => edit(null);
		undo.onclick = function () {
			const {list:prior, item, index} = restore;
			const next = prior || items.slice();
			if (item) next.splice(index, 0, item);
			if (commit(next, null)) focusRow(index || 0);
		};

		find('.rv_export').onclick = function () {
			const json = JSON.stringify({source, regions:items}, null, 2);
			const link = d.createElement('a');
			link.download = (source || 'audio') + '.regions.json';
			link.href = URL.createObjectURL(new Blob([json], {type:'application/json'}));
			link.click();
			setTimeout(() => URL.revokeObjectURL(link.href), 1000);
		};

		find('.rv_import').onclick = () => picker.click();
		picker.onchange = async function () {
			const file = picker.files[0];
			if (!file) return;
			picker.value = '';
			const before = items;
			loading = true;
			find('.rv_import').disabled = true;
			try {
				const data = JSON.parse(await file.text());
				if (items !== before || editing || !engine.is_ready) return;
				if (data && data.source != null && data.source !== source) {
					message('The JSON belongs to a different audio file.', true);
					return;
				}
				const regions = Array.isArray(data) ? data : data && data.regions;
				if (!Array.isArray(regions)) throw new Error();
				const next = regions.map((r, index) => {
					if (!validRange(r) || typeof r.name !== 'string' || !r.name.trim())
						throw new Error('Invalid region ' + (index + 1) + '. Check name and times within this clip.');
					return {name:r.name, start:r.start, end:r.end};
				});
				if (commit(next, {list:before})) focusRow(0);
			} catch (error) {
				if (items === before) message(error.message.startsWith('Invalid region ') ?
					error.message : 'Invalid JSON. Choose a region list.', true);
			} finally {
				loading = false;
				find('.rv_import').disabled = !engine.is_ready;
				sync();
			}
		};

		function show(open) {
			panel.hidden = !open;
			toggle.setAttribute('aria-expanded', String(open));
			editor.fireEvent('RequestResize');
		}
		function close() {
			preferredOpen = false;
			show(false);
			toggle.focus();
		}
		toggle.onclick = function (e) {
			if (!panel.hidden) return close();
			preferredOpen = true;
			show(true);
			if (editing) input.focus();
			else if (!e.detail) (panel.querySelector('button:enabled') || panel).focus();
			else toggle.blur();
		};
		find('.rv_close').onclick = close;

		function keys(event) {
			if (event.target === input || event.key === 'Enter' || event.key === ' ')
				event.stopPropagation();
			if (event.isComposing || event.keyCode === 229) return;
			if (event.key === 'Escape' && !panel.hidden) {
				event.stopPropagation();
				if (editing) cancel();
				else close();
			}
		}
		for (const node of [toggle, panel]) {
			node.addEventListener('keydown', keys);
			node.addEventListener('keypress', e => e.stopPropagation());
		}
		panel.addEventListener('touchmove', event => event.stopPropagation(), {passive:true});

		editor.listenFor('DidOpenAudioSource', function (name) {
			source = name;
			panel.setAttribute('aria-label', name ? 'Review regions for ' + name : 'Review regions');
			restore = null;
			finish();
			items = [];
			try {
				if (source) items = JSON.parse(localStorage.getItem(prefix + source) || '[]');
			} catch (error) {
				message('Could not read saved regions.', true);
			}
			draw();
			show(preferredOpen === undefined ? (items.length > 0 || window.innerWidth > 779) : preferredOpen);
		});
		editor.listenFor('DidUpdateLen', () => {
			if (!editor.multitrack || !editor.multitrack.IsOn()) draw();
		});
		editor.listenFor('DidDestroyRegion', sync);
		editor.listenFor('DidCreateRegion', sync);
		draw();
	};
})(window.PKAudioEditor, document);
