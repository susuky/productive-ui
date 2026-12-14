/* Comparison for miniPaint. The native document and its undo stack stay mounted. */
window.addEventListener('load', () => {
	'use strict';
	const byId = id => document.getElementById(id);
	const editor = window.AppConfig;
	const save = window.FileSave;
	const open = window.FileOpen;
	const pin = byId('pin-before');
	const review = byId('review-proof');
	const dialog = byId('proof');
	const confirm = byId('confirm-pin');
	const art = byId('proof-art');
	const stage = byId('proof-stage');
	const images = byId('proof-images');
	const divider = byId('proof-divider');
	const precision = byId('proof-precision');
	const modes = [...dialog.querySelectorAll('[data-proof]')];
	let before = null;
	let after = null;
	let split = 0.5;
	let drag = null;

	function message(text) {
		const notice = dialog.open ? dialog.querySelector('.proof-notice') : byId('pin-notice');
		notice.textContent = text;
		notice.hidden = false;
		clearTimeout(notice.timer);
		notice.timer = setTimeout(() => notice.hidden = true, 3200);
	}

	// Use the same full-resolution visible-layer compositor as File > Export PNG.
	function visibleArt() {
		return save.build_save_canvas('PNG', 'All').canvas;
	}

	function thumbnail(canvas, source) {
		const k = Math.min(canvas.width / source.width, canvas.height / source.height);
		const w = source.width * k, h = source.height * k;
		const ctx = canvas.getContext('2d');
		ctx.clearRect(0, 0, canvas.width, canvas.height);
		ctx.imageSmoothingQuality = 'high';
		ctx.drawImage(source, (canvas.width-w)/2, (canvas.height-h)/2, w, h);
	}

	function setBefore(canvas) {
		const focused = document.activeElement === pin;
		before = canvas;
		thumbnail(review.querySelector('canvas'), canvas);
		pin.hidden = true;
		review.hidden = false;
		if (focused) review.focus({preventScroll: true});
	}

	// A single optional top-level field travels with the standard miniPaint project.
	// No proof data is inserted into layers, filters, or the native history.
	const serialize = save.export_as_json.bind(save);
	save.export_as_json = function () {
		const original = serialize();
		if (!before) return original;
		const project = JSON.parse(original);
		project.comparison = {
			before: before.toDataURL('image/png'),
			split,
			transparency: editor.TRANSPARENCY
		};
		return JSON.stringify(project, null, '\t');
	};
	const loadProject = open.load_json.bind(open);
	open.load_json = async function (data) {
		let project, canvas;
		try {
			project = typeof data === 'string' ? JSON.parse(data) : data;
			if (!project?.info || !Array.isArray(project.layers)) throw new Error();
			if (project.comparison?.before) {
				const picture = new Image();
				picture.src = project.comparison.before;
				await picture.decode();
				canvas = document.createElement('canvas');
				canvas.width = picture.naturalWidth;
				canvas.height = picture.naturalHeight;
				canvas.getContext('2d').drawImage(picture, 0, 0);
			}
		} catch {
			message('Could not open this project. Choose a miniPaint JSON file.');
			return;
		}
		await loadProject(project);
		if (canvas) {
			const settings = project.comparison;
			if (typeof settings.transparency === 'boolean') {
				editor.TRANSPARENCY = settings.transparency;
				open.Base_gui.prepare_canvas();
				editor.need_render = true;
			}
			split = Number.isFinite(settings.split) ? Math.min(1, Math.max(0, settings.split)) : 0.5;
			setBefore(canvas);
			message('Project opened with Before and the saved split.');
		}
	};
	const saveAs = save.save.bind(save);
	save.save = function () {
		saveAs();
		if (!before) return;
		const type = byId('popup-tr-type')?.querySelector('label span');
		if (type) type.textContent = 'Layers, Before and split';
	};

	// Let Tab and native button activation work without dispatching a second
	// command to a document-level brush, selection or text tool.
	for (const event of ['mousedown', 'mousemove', 'mouseup', 'pointerdown', 'pointermove',
		'touchstart', 'touchmove', 'touchend', 'touchcancel', 'keydown', 'keyup', 'keypress',
		'wheel', 'paste', 'click', 'dblclick']) {
		dialog.addEventListener(event, e => e.stopPropagation());
	}
	for (const event of ['mousedown','mouseup','touchstart','touchend']) {
		byId('proof-actions').addEventListener(event, e => e.stopPropagation());
	}
	dialog.addEventListener('drop', e => {
		e.preventDefault();
		e.stopPropagation();
	});

	// An untouched dimensions field displays a rounded value. Running the
	// native blur commit while tabbing would move subpixel brush strokes.
	for (const key of ['x', 'y', 'width', 'height', 'rotate', 'opacity']) {
		const field = byId('detail_' + key);
		let edited = false;
		field.addEventListener('focus', () => edited = false);
		field.addEventListener('input', () => edited = true);
		field.addEventListener('change', () => edited = true);
		field.addEventListener('blur', event => {
			if (!edited) event.stopImmediatePropagation();
		}, true);
	}

	// The text tool focuses its one-pixel IME receiver when editing text.
	// Do not enter that hidden receiver while navigating the rest of the UI.
	byId('text_tool_keyboard_input').tabIndex = -1;
	// Avoid a Tab loop when the color input focuses its own wrapper.
	const color = byId('detail_color');
	const colorInput = color?.querySelector('input[type=color]');
	if (colorInput) {
		color.tabIndex = 0;
		color.setAttribute('role', 'button');
		color.setAttribute('aria-label', 'Layer color');
		colorInput.tabIndex = -1;
		color.addEventListener('keydown', e => {
			if (e.key !== ' ' && e.key !== 'Enter') return;
			e.preventDefault();
			e.stopPropagation();
			colorInput.click();
		});
	}

	// The native export dialog already uses the backslash key for comparison.
	review.setAttribute('aria-keyshortcuts', '\\');
	review.title += ' (backslash)';
	document.addEventListener('keydown', event => {
		if (event.code !== 'Backslash' || !before || event.repeat ||
			event.ctrlKey || event.altKey || event.shiftKey || event.metaKey ||
			event.target.closest('input, textarea, select, [contenteditable]') ||
			byId('popups').childElementCount) return;
		event.preventDefault();
		review.click();
	});

	pin.addEventListener('click', () => {
		setBefore(visibleArt());
		message('Before pinned. Edit the canvas, then choose Compare.');
	});

	function fit() {
		if (!dialog.open || !after) return;
		const style = getComputedStyle(stage);
		const width = stage.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
		const height = stage.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom);
		const scale = Math.min(width / after.width, height / after.height);
		art.style.width = Math.max(1, Math.round(after.width * scale)) + 'px';
		art.style.height = Math.max(1, Math.round(after.height * scale)) + 'px';
		images.classList.toggle('zoomed', scale > 1);
	}
	new ResizeObserver(fit).observe(stage);

	// A boundary between source columns is also the exact exported cut.
	const cut = () => Math.round(split * after.width);
	function showSplit() {
		const x = cut();
		const percentage = x / after.width * 100;
		const mode = art.dataset.mode;
		before.hidden = mode === 'after';
		after.hidden = mode === 'before';
		before.style.clipPath = mode === 'split' ? 'inset(0 ' + (100 - percentage) + '% 0 0)' : '';
		after.style.clipPath = mode === 'split' ? 'inset(0 0 0 ' + percentage + '%)' : '';
		divider.style.left = percentage + '%';
		divider.setAttribute('aria-valuemax', after.width);
		divider.setAttribute('aria-valuenow', x);
		divider.setAttribute('aria-valuetext', x + ' of ' + after.width + ' pixels before');
		precision.querySelector('output').textContent = x + ' px · ' + Number(percentage.toFixed(1)) + '%';
	}

	function setMode(mode) {
		art.dataset.mode = mode;
		divider.hidden = precision.hidden = mode !== 'split';
		for (const button of modes) button.setAttribute('aria-pressed', button.dataset.proof === mode);
		showSplit();
	}

	function refresh() {
		after = visibleArt();
		images.replaceChildren(before, after);
		byId('proof-title').querySelector('strong').textContent = editor.layers[0].name;
		byId('proof-title').querySelector('span').textContent = after.width + ' × ' + after.height;
		showSplit();
		fit();
	}

	review.addEventListener('click', () => {
		byId('pin-notice').hidden = true;
		refresh();
		setMode('split');
		dialog.showModal();
		fit();
		divider.focus({preventScroll:true});
	});
	// Native animation frames or an edit finishing asynchronously may update the
	// document during review. Only refresh on an actual host render.
	const rendered = window.Layers.after_render.bind(window.Layers);
	window.Layers.after_render = function () {
		rendered();
		if (dialog.open) refresh();
	};

	for (const button of modes) {
		button.addEventListener('click', () => {
			setMode(button.dataset.proof);
			if (button.dataset.proof === 'split') divider.focus({preventScroll:true});
		});
	}
	byId('proof-back').addEventListener('click', () => dialog.close());
	dialog.addEventListener('close', () => {
		drag = null;
		art.classList.remove('dragging');
		dialog.querySelector('.proof-notice').hidden = true;
		images.replaceChildren();
		after = null;
		review.focus({preventScroll:true});
	});
	byId('proof-repin').addEventListener('click', () => {
		const previews = confirm.querySelectorAll('canvas');
		thumbnail(previews[0], before);
		thumbnail(previews[1], after);
		confirm.returnValue = '';
		confirm.showModal();
	});
	confirm.addEventListener('close', () => {
		if (confirm.returnValue !== 'replace') return;
		setBefore(visibleArt());
		refresh();
		setMode('split');
		message('Current artwork pinned as Before.');
	});

	function moveTo(x) {
		split = Math.min(after.width, Math.max(0, Math.round(x))) / after.width;
		showSplit();
	}
	divider.addEventListener('keydown', event => {
		const step = event.shiftKey ? 10 : 1;
		const targets = {
			ArrowLeft: cut() - step, ArrowRight: cut() + step,
			ArrowUp: cut() + step, ArrowDown: cut() - step,
			Home: 0, End: after.width
		};
		if (!(event.key in targets)) return;
		event.preventDefault();
		moveTo(targets[event.key]);
	});
	precision.querySelectorAll('button').forEach((button, i) =>
		button.addEventListener('click', () => moveTo(cut() + (i ? 1 : -1)))
	);

	function track(event) {
		const box = art.getBoundingClientRect();
		moveTo((event.clientX - box.left - drag.offset) * after.width / box.width);
	}
	art.addEventListener('pointerdown', event => {
		if (art.dataset.mode !== 'split' || precision.contains(event.target) ||
			event.button !== 0 || !event.isPrimary || drag) return;
		const box = art.getBoundingClientRect();
		const offset = event.clientX - box.left - box.width * cut() / after.width;
		drag = {id: event.pointerId, start: split, offset: divider.contains(event.target) ? offset : 0};
		art.setPointerCapture(event.pointerId);
		divider.focus({preventScroll:true});
		art.classList.add('dragging');
		track(event);
		event.preventDefault();
	});
	art.addEventListener('pointermove', event => {
		if (drag?.id === event.pointerId) track(event);
	});
	art.addEventListener('pointerup', event => {
		if (drag?.id !== event.pointerId) return;
		track(event);
		drag = null;
		art.classList.remove('dragging');
	});
	for (const type of ['pointercancel', 'lostpointercapture']) {
		art.addEventListener(type, event => {
			if (drag?.id !== event.pointerId) return;
			split = drag.start;
			drag = null;
			art.classList.remove('dragging');
			showSplit();
		});
	}

	function download(blob, suffix) {
		const a = document.createElement('a');
		a.href = URL.createObjectURL(blob);
		a.download = editor.layers[0].name.replace(/\.[^./]+$/, '') + suffix;
		a.click();
		setTimeout(() => URL.revokeObjectURL(a.href), 30000);
	}
	byId('proof-project').addEventListener('click', () => {
		try {
			const project = new Blob([save.export_as_json()], {type: 'application/json'});
			download(project, '-project.json');
			message('JSON includes layers, Before and the split. Reopen with File → Open.');
		} catch {
			message('Could not save the project. Try Save As in the editor.');
		}
	});
	byId('proof-export').addEventListener('click', () => {
		// Copy two disjoint regions. Transparent pixels on one side must never
		// reveal the other side; UI marks are separate DOM elements.
		const output = document.createElement('canvas');
		const width = output.width = after.width;
		const height = output.height = after.height;
		const ctx = output.getContext('2d');
		const x = cut();
		ctx.drawImage(before, 0, 0, width, height);
		ctx.clearRect(x, 0, width-x, height);
		if (x < width) ctx.drawImage(after, x, 0, width-x, height, x, 0, width-x, height);
		output.toBlob(blob => {
			if (!blob) return message('PNG export failed. Please try again.');
			download(blob, '-split.png');
			message('Split PNG · ' + width + ' × ' + height + ' px');
		}, 'image/png');
	});
});
