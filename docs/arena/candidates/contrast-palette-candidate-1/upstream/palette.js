(() => {
	'use strict';

	const key = 'contrast-ratio:kestrel';
	const icon = name => '<svg aria-hidden="true"><use href="#' + name + '"/></svg>';
	const color = hex => new Color(hex.slice(1).match(/../g).map(n => parseInt(n, 16)));
	const validHex = /^#?[a-f0-9]{6}$/i;
	const textOn = hex => color(hex).luminance > .179 ? '#000' : '#fff';
	const verdict = (pass, label = pass ? 'Pass' : 'Fail') =>
		'<span class="verdict ' + (pass ? 'pass' : 'fail') + '">' +
		icon(pass ? 'tick' : 'cross') + label + '</span>';

	let palette, results, editing, lastCell;
	const chips = new Map();
	const cells = [];
	const historyStack = [];

	function compare(text, surface) {
		const ratio = color(surface.hex).contrast(color(text.hex)).ratio;
		return {textId: text.id, surfaceId: surface.id, ratio, pass: ratio >= 4.5};
	}

	function header(item, isText) {
		const th = document.createElement('th');
		th.scope = isText ? 'row' : 'col';
		const button = document.createElement('button');
		button.className = 'edit';
		button.setAttribute('aria-haspopup', 'dialog');
		button.innerHTML = '<i></i><span class="token"></span> <code></code>' + icon('pencil');
		$('.token', button).textContent = item.name;
		button.onclick = () => edit(item, isText);
		th.append(button);
		chips.set(item, {button, isText});
		return th;
	}

	function build() {
		projectName.textContent = palette.project;
		for (const surface of palette.surfaces) surfacesRow.append(header(surface, false));
		for (const text of palette.text) {
			const row = paletteRows.insertRow();
			row.append(header(text, true));
			for (const surface of palette.surfaces) {
				const cell = document.createElement('a');
				cell.className = 'pair';
				cell.innerHTML = '<span class="visually-hidden">Open ' + text.name + ' on ' + surface.name +
					' in calculator. </span><span class="specimen" aria-hidden="true">Aa</span>' +
					'<span class="score"></span><span class="mark"></span>' + icon('out');
				cell.onclick = event => {
					if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
					event.preventDefault();
					lastCell = cell;
					openPair(text.hex, surface.hex, text.name + ' on ' + surface.name);
				};
				row.insertCell().append(cell);
				cells.push({text, surface, cell});
			}
		}
		draw();
		download.disabled = false;
	}

	function draw() {
		for (const [item, {button, isText}] of chips) {
			$('i', button).style.backgroundColor = item.hex;
			$('code', button).textContent = item.hex;
			button.setAttribute('aria-label', 'Edit ' + item.name + ' ' + item.hex + (isText ? ' text color' : ' surface'));
		}
		results = cells.map(({text, surface, cell}) => {
			const record = compare(text, surface);
			const {ratio, pass} = record;
			const name = text.name + ' on ' + surface.name;
			cell.dataset.pair = name;
			cell.href = pairHash(text.hex, surface.hex);
			cell.style.backgroundColor = surface.hex;
			cell.style.color = textOn(surface.hex);
			$('.specimen', cell).style.color = text.hex;
			$('.score', cell).innerHTML = displayRatio(ratio) + '<small>:1</small>';
			$('.mark', cell).innerHTML = verdict(pass);
			cell.title = name + ' · ' + ratio + ':1';
			return record;
		});
		const passes = results.filter(record => record.pass).length;
		summary.innerHTML = verdict(true, passes + ' pass') + verdict(false, (results.length - passes) + ' fail');
	}

	function edit(item, isText) {
		editing = item;
		editTitle.textContent = 'Edit ' + item.name + (isText ? ' text' : ' surface');
		hex.value = item.hex;
		preview();
		editor.showModal();
		hex.select();
	}

	function preview() {
		const entered = hex.value.trim();
		const valid = validHex.test(entered);
		const draft = {...editing, hex: valid ? '#' + entered.replace('#','').toUpperCase() : editing.hex};
		chip.style.backgroundColor = draft.hex;
		hex.setAttribute('aria-invalid', String(!valid));
		editError.textContent = valid ? '' : 'Use six hex digits, e.g. #193745. Saved ' + editing.hex + '.';
		affected.replaceChildren();
		const isText = chips.get(editing).isText;
		for (const item of isText ? palette.surfaces : palette.text) {
			const [text, surface] = isText ? [draft, item] : [item, draft];
			const {ratio, pass} = compare(text, surface);
			const sample = document.createElement('div');
			sample.style.background = surface.hex;
			sample.style.color = textOn(surface.hex);
			sample.innerHTML = '<span class="specimen" aria-hidden="true">Aa</span><b></b>' +
				'<span>' + displayRatio(ratio) + ':1</span>' + verdict(pass);
			$('b', sample).textContent = item.name;
			$('.specimen', sample).style.color = text.hex;
			affected.append(sample);
		}
		return valid && draft.hex;
	}

	function save(item, next, undo = false) {
		const previous = item.hex;
		try {
			const changes = Object.fromEntries([...chips.keys()].map(token =>
				[token.id, token === item ? next : token.hex]));
			localStorage.setItem(key, JSON.stringify(changes));
		} catch {
			(editor.open ? editError : noticeLine).textContent = 'Storage unavailable. Allow site storage and try again.';
			return false;
		}
		if (undo) historyStack.pop();
		else historyStack.push({item, previous});
		item.hex = next;
		draw();
		noticeLine.replaceChildren(item.name + ' ' + next + (undo ? ' restored.' : ' saved.'));
		const last = historyStack.at(-1);
		if (last) {
			const button = document.createElement('button');
			button.textContent = 'Undo ' + last.item.name + ' change';
			button.onclick = () => {
				if (save(last.item, last.previous, true)) chips.get(last.item).button.focus();
			};
			noticeLine.append(button);
		}
		return true;
	}

	hex.oninput = preview;
	cancelEdit.onclick = () => editor.close();
	editForm.onsubmit = event => {
		event.preventDefault();
		const next = preview();
		if (!next) return hex.focus();
		if (next === editing.hex || save(editing, next)) editor.close();
	};

	download.onclick = () => {
		const file = new Blob([JSON.stringify({...palette, results}, null, 2)], {type: 'application/json'});
		const a = document.createElement('a');
		a.download = palette.project + '-contrast.json';
		a.href = URL.createObjectURL(file);
		a.click();
		setTimeout(() => URL.revokeObjectURL(a.href), 1000);
	};

	function route() {
		const pair = location.hash.includes('-on-');
		paletteView.hidden = pair;
		calculatorView.hidden = !pair;
		showPalette.setAttribute('aria-pressed', String(!pair));
		showPair.setAttribute('aria-pressed', String(pair));
		if (pair) {
			pairName.textContent = history.state?.name || 'Calculator';
			hashchange();
		}
	}

	function openPair(text, surface, name) {
		history.pushState({name}, '', pairHash(text, surface));
		route();
		window.scrollTo(0, 0);
		pairName.focus({preventScroll:true});
	}

	showPalette.onclick = () => {
		if (!paletteView.hidden) return;
		history.pushState(null, '', location.pathname + location.search);
		route();
		(lastCell || showPalette).focus();
	};
	showPair.onclick = () => {
		if (calculatorView.hidden) openPair(foreground.value, background.value, 'Calculator');
	};
	window.addEventListener('hashchange', route);
	route();

	async function loadPalette() {
		const response = await fetch('palette.json');
		palette = await response.json();
		try {
			const saved = JSON.parse(localStorage.getItem(key) || '{}');
			for (const item of [...palette.text, ...palette.surfaces]) {
				if (/^#[a-f0-9]{6}$/i.test(saved[item.id])) item.hex = saved[item.id];
			}
		} catch {
			noticeLine.textContent = 'Allow site storage to keep palette changes.';
		}
		build();
	}

	loadPalette().catch(() => {
		noticeLine.textContent = 'Could not load palette.json. Reload to try again.';
	});
})();
