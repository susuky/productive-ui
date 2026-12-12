(function (app) {
	'use strict';

	app._deps.reviewRegions = function (editor) {
		const root = editor.el;
		const wave = editor.engine.wavesurfer;
		const toggle = document.createElement('button');
		toggle.className = 'pk_review_toggle';
		toggle.setAttribute('aria-expanded', 'false');
		toggle.setAttribute('aria-controls', 'review-regions');
		toggle.innerHTML = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 3H2v14h3M15 3h3v14h-3M6 9v2m4-5v8m4-6v4"/></svg>Regions<span></span>';
		root.querySelector('.pk_hdr').insertBefore(toggle, root.querySelector('.pk_mt_topbtn'));

		const panel = document.createElement('section');
		panel.id = 'review-regions';
		panel.className = 'pk_review';
		panel.setAttribute('aria-label', 'Review regions');
		panel.hidden = true;
		panel.innerHTML = `
			<header>
				<strong dir="auto"></strong>
				<button class="rr-undo" aria-label="Undo region deletion" title="Undo region deletion" hidden>Undo</button>
				<button class="rr-import" aria-label="Import regions JSON" title="Replace regions from JSON">Import</button>
				<button class="rr-export" aria-label="Export regions JSON" title="Export regions JSON">Export</button>
				<button class="rr-close" aria-label="Close regions" title="Close regions">
					<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 5l10 10M5 15L15 5"/></svg>
				</button>
				<input type="file" accept=".json,application/json" hidden aria-label="Import regions file">
			</header>
			<form>
				<input type="text" dir="auto" aria-label="Region name" aria-describedby="rr-context" placeholder="Region name" autocomplete="off">
				<button type="submit" class="rr-add">+ Add region</button>
				<button type="button" class="rr-cancel" hidden>Cancel</button>
			</form>
			<div id="rr-context"></div>
			<div class="rr-notice" role="status"></div>
			<ol aria-label="Saved regions"></ol>`;
		root.querySelector('.pk_ftr').after(panel);

		const get = s => panel.querySelector(s);
		const title = get('strong'), input = get('[type=text]'), picker = get('[type=file]');
		const list = get('ol'), submit = get('.rr-add'), undo = get('.rr-undo');
		const cancel = get('.rr-cancel'), notice = get('.rr-notice');
		const context = get('#rr-context'), load = get('.rr-import'), download = get('.rr-export');
		let source, key, regions = [], deleted = [], editing, draft = '', importId = 0;

		function message(text, error = false) {
			notice.textContent = text;
			notice.classList.toggle('rr-error', error);
		}

		function validRange(r, limit) {
			return r && Number.isFinite(r.start) && Number.isFinite(r.end) &&
				r.start >= 0 && r.start < r.end && r.end <= limit;
		}

		function selection() {
			const r = wave.regions.list[0];
			return source && editor.engine.is_ready && validRange(r, wave.getDuration()) ? r : null;
		}

		function time(value) {
			const ms = Math.round(value * 1000);
			return String(Math.floor(ms / 60000)).padStart(2, '0') + ':' +
				String(Math.floor(ms / 1000) % 60).padStart(2, '0') + '.' + String(ms % 1000).padStart(3, '0');
		}
		const span = r => time(r.start) + ' – ' + time(r.end);
		const same = (a, b) => a && b && a.start === b.start && a.end === b.end;

		function sync() {
			const current = selection();
			const target = editing || current;
			submit.disabled = !target;
			input.disabled = !source;
			context.title = target ? target.start + ' – ' + target.end + ' s' : '';
			context.textContent = !source ? 'Open an audio file to mark regions.' :
				target ? (editing ? 'Rename  ' : 'Selection  ') + span(target) :
				'Select a passage on the waveform.';
			for (const row of list.children) {
				const selected = same(regions[row.value], current);
				row.firstChild.setAttribute('aria-pressed', String(!!selected));
			}
		}

		function open(show) {
			panel.hidden = !show;
			root.classList.toggle('pk_review_open', show);
			toggle.setAttribute('aria-expanded', String(show));
			editor.fireEvent('RequestResize');
			sync();
			if (!show) toggle.focus();
			else if (source && (!editor.isMobile || editing)) input.focus({preventScroll:true});
			else get('.rr-close').focus({preventScroll:true});
		}
		toggle.onclick = () => open(panel.hidden);
		get('.rr-close').onclick = () => open(false);

		function button(action, r, path) {
			const b = document.createElement('button');
			b.title = action + ' ' + r.name;
			b.setAttribute('aria-label', b.title);
			b.innerHTML = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="' + path + '"/></svg>';
			return b;
		}

		function select(r) {
			if (!validRange(r, wave.getDuration())) return message('Range outside this edit. Undo the audio cut to return.', true);
			if (wave.isPlaying()) editor.fireEvent('RequestPause');
			// RequestSelect preserves the exact seconds. RequestRegionSet snaps to zero crossings.
			editor.fireEvent('RequestSelect', false, [r.start, r.end]);
			if (r.start < wave.LeftProgress || r.end > wave.LeftProgress + wave.VisibleDuration) {
				const left = Math.max(0, r.start - wave.VisibleDuration / 12);
				editor.fireEvent('RequestPan', (left - wave.LeftProgress) * wave.drawer.width / wave.VisibleDuration);
			}
			message('');
			sync();
		}

		function render(focusIndex) {
			const scroll = list.scrollTop;
			list.replaceChildren();
			const duration = wave.getDuration();
			regions.forEach((r, i) => {
				const row = document.createElement('li');
				row.value = i;
				const recall = document.createElement('button');
				recall.className = 'rr-recall';
				recall.innerHTML = '<b dir="auto"></b> <span></span><i aria-hidden="true"></i>';
				recall.firstChild.textContent = r.name;
				recall.children[1].textContent = span(r);
				recall.title = r.name + ' · ' + r.start + ' – ' + r.end + ' s';
				recall.setAttribute('aria-label', 'Select ' + r.name + ' ' + span(r));
				recall.onclick = () => select(r);
				const bar = recall.lastChild.style;
				bar.left = Math.min(100, r.start * 100 / duration) + '%';
				bar.width = Math.max(0, (Math.min(duration, r.end) - r.start) * 100 / duration) + '%';
				const rename = button('Rename', r, 'M3 17l1-4L14 3l3 3L7 16zM12 5l3 3');
				const remove = button('Delete', r, 'M3 5h14M8 5V3h4v2M5 5l1 12h8l1-12M9 9v5m2-5v5');
				rename.onclick = () => edit(r);
				remove.className = 'rr-delete';
				remove.onclick = () => {
					if (!write(regions.filter(x => x !== r))) return;
					deleted.push({r, i});
					if (editing === r) edit(null);
					render();
					undo.focus({preventScroll:true});
				};
				row.append(recall, rename, remove);
				list.append(row);
			});
			list.scrollTop = scroll;
			toggle.lastChild.textContent = regions.length || '';
			title.textContent = title.title = source || 'Regions';
			undo.hidden = !deleted.length;
			undo.title = deleted.length ? 'Restore ' + deleted[deleted.length - 1].r.name : '';
			load.disabled = !source;
			download.disabled = !source || !regions.length;
			sync();
			if (focusIndex != null && list.children[focusIndex]) {
				const item = list.children[focusIndex].firstChild;
				item.focus({preventScroll:true});
				item.scrollIntoView({block:'nearest'});
			}
		}

		function edit(r) {
			if (!editing && r) draft = input.value;
			editing = r;
			input.value = r ? r.name : draft;
			input.removeAttribute('aria-invalid');
			submit.textContent = r ? 'Save' : '+ Add region';
			cancel.hidden = !r;
			message('');
			sync();
			if (r) {
				input.focus();
				input.select();
			}
		}
		cancel.onclick = () => {
			const index = regions.indexOf(editing);
			edit(null);
			list.children[index]?.children[1].focus();
		};

		function write(next) {
			try {
				localStorage.setItem(key, JSON.stringify(next));
			} catch (error) {
				message('Could not save. Free browser storage and retry.', true);
				return false;
			}
			regions = next;
			++importId;
			message('');
			return true;
		}

		get('form').onsubmit = e => {
			e.preventDefault();
			const target = editing || selection();
			if (!target) return sync();
			if (!input.value.trim()) {
				input.setAttribute('aria-invalid','true');
				message('Enter a region name.', true);
				input.focus();
				return;
			}
			const next = regions.slice();
			const index = editing ? next.indexOf(editing) : next.length;
			next[index] = {name:input.value, start:target.start, end:target.end};
			if ((editing && editing.name === input.value) || write(next)) {
				if (!editing) draft = '';
				edit(null);
				render(index);
			}
		};
		input.oninput = () => {
			input.removeAttribute('aria-invalid');
			message('');
		};
		undo.onclick = () => {
			const {r, i} = deleted[deleted.length - 1];
			const next = regions.slice();
			next.splice(i, 0, r);
			if (!write(next)) return;
			deleted.pop();
			render(i);
		};

		function readRegions(value, limit) {
			const rows = Array.isArray(value) ? value : value?.regions;
			if (!Array.isArray(rows)) throw Error('Expected a regions array.');
			if (value.source !== undefined && value.source !== source) throw Error('This list belongs to a different file.');
			return rows.map((r, index) => {
				if (!validRange(r, limit) || typeof r.name !== 'string' || !r.name.trim()) {
					throw Error('Invalid region ' + (index + 1) + '. Check name and times.');
				}
				return {name:r.name, start:r.start, end:r.end};
			});
		}
		load.onclick = () => picker.click();
		picker.onchange = async () => {
			const file = picker.files[0];
			if (!file) return;
			picker.value = '';
			const token = ++importId;
			try {
				const raw = await file.text();
				if (token !== importId) return;
				const next = readRegions(JSON.parse(raw), wave.getDuration());
				if (!write(next)) return;
				deleted = [];
				if (editing) edit(null);
				render();
				list.scrollTop = 0;
				message('Imported ' + regions.length + (regions.length === 1 ? ' region.' : ' regions.'));
			} catch (e) {
				if (token === importId) message(e instanceof SyntaxError ? 'Invalid JSON. Choose a regions file.' : e.message, true);
			}
		};
		download.onclick = () => {
			const blob = new Blob([JSON.stringify({source, regions}, null, 2)], {type:'application/json'});
			const link = document.createElement('a');
			link.href = URL.createObjectURL(blob);
			link.download = source + '.regions.json';
			link.click();
			setTimeout(() => URL.revokeObjectURL(link.href), 1000);
		};

		editor.listenFor('DidChangeReviewSource', name => {
			++importId;
			draft = '';
			source = name;
			key = 'audiomass.review-regions:' + source;
			deleted = [];
			regions = [];
			edit(null);
			if (source) {
				try {
					regions = readRegions(JSON.parse(localStorage.getItem(key) || '[]'), Infinity);
				} catch (e) {
					message('Could not open the saved regions.', true);
				}
			}
			render();
			list.scrollTop = 0;
		});
		editor.listenFor('DidCreateRegion', sync);
		editor.listenFor('DidDestroyRegion', () => requestAnimationFrame(sync));
		editor.listenFor('DidUpdateLen', () => requestAnimationFrame(sync));

		// Native editing and button activation take precedence over editor shortcuts.
		for (const el of [panel, toggle]) {
			el.addEventListener('keydown', e => {
				if (e.target === input || ['Enter',' ','Escape','ArrowUp','ArrowDown'].includes(e.key)) e.stopPropagation();
				if (e.isComposing) return;
				if (e.key === 'Escape') {
					e.preventDefault();
					if (editing) cancel.click();
					else open(false);
				} else if (e.target.closest('.rr-recall') && ['ArrowUp','ArrowDown'].includes(e.key)) {
					e.preventDefault();
					const row = e.target.closest('li');
					const next = e.key === 'ArrowUp' ? row.previousElementSibling : row.nextElementSibling;
					if (next) next.firstChild.focus();
				}
			});
			el.addEventListener('keypress', e => {
				if (e.target === input || e.key === ' ' || e.key === 'Enter') e.stopPropagation();
			});
		}
		panel.addEventListener('touchmove', e => e.stopPropagation(), {passive:true});
		render();
	};
})(window.PKAudioEditor);
