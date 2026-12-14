// The supplied bundle exposes miniPaint's live singletons on window.load.
window.addEventListener('load', () => {
	'use strict';
	const {FileSave, FileOpen, AppConfig, State} = window;
	const byId = id => document.getElementById(id);
	const access = byId('proof-access');
	const dialog = byId('proof');
	const replace = byId('replace-proof');
	const space = byId('proof-space');
	const frame = byId('proof-frame');
	const images = byId('proof-images');
	const slider = byId('proof-slider');
	const modes = [...dialog.querySelectorAll('[data-mode]')];
	let before = null;
	let after = null;
	let split = 0.5;
	let mode;
	let messageTimer;

	function notify(text) {
		const node = byId(dialog.open ? 'proof-message' : 'proof-notice');
		clearTimeout(messageTimer);
		byId('proof-message').hidden = byId('proof-notice').hidden = true;
		node.textContent = text;
		node.hidden = false;
		messageTimer = setTimeout(() => node.hidden = true, 3200);
	}

	// Use the same full-resolution compositor and background as File → Export.
	const visibleArtwork = () => FileSave.build_save_canvas('PNG', 'All').canvas;

	function pin(canvas) {
		before = canvas;
		const thumb = byId('proof-thumb');
		const ctx = thumb.getContext('2d');
		ctx.clearRect(0, 0, thumb.width, thumb.height);
		const ratio = Math.min(thumb.width / before.width, thumb.height / before.height);
		const w = before.width * ratio, h = before.height * ratio;
		ctx.drawImage(before, (thumb.width - w) / 2, (thumb.height - h) / 2, w, h);
		thumb.hidden = false;
		access.querySelector('use').setAttribute('href', '#split-icon');
		access.querySelector('span').textContent = 'Compare';
		access.title = 'Compare the pinned Before with the current artwork';
		access.setAttribute('aria-haspopup', 'dialog');
	}

	// Keep the ordinary miniPaint document intact. Other releases ignore the
	// extra root field, and a proof never enters the layer stack or undo log.
	const exportProject = FileSave.export_as_json.bind(FileSave);
	FileSave.export_as_json = function () {
		const json = exportProject();
		if (!before) return json;
		const project = JSON.parse(json);
		project.comparison = {
			before: before.toDataURL('image/png'),
			split,
			transparent: AppConfig.TRANSPARENCY
		};
		return JSON.stringify(project, null, '\t');
	};

	const openProject = FileOpen.load_json.bind(FileOpen);
	FileOpen.load_json = async function (data) {
		let project;
		try {
			project = typeof data === 'string' ? JSON.parse(data) : data;
		} catch {
			notify('Could not read this JSON file.');
			return;
		}
		const proof = project?.comparison;
		if (!project?.info || !project.layers) {
			notify('Choose a miniPaint project JSON.');
			return;
		}
		if (typeof proof?.before !== 'string' || !proof.before.startsWith('data:image/png;base64,')) {
			return openProject(project);
		}
		const image = new Image();
		image.src = proof.before;
		try {
			await image.decode();
		} catch {
			notify('The pinned image could not be read.');
			return;
		}
		AppConfig.TRANSPARENCY = !!proof.transparent;
		await openProject(project);
		const restored = document.createElement('canvas');
		restored.width = image.naturalWidth;
		restored.height = image.naturalHeight;
		restored.getContext('2d').drawImage(image, 0, 0);
		pin(restored);
		split = Number.isFinite(proof.split) ? proof.split : 0.5;
		notify('Before and split restored. Choose Compare to review.');
	};

	function download(blob, suffix) {
		const name = AppConfig.layers[0].name.replace(/\.[^.]+$/, '') || 'miniPaint';
		const link = document.createElement('a');
		link.download = name + suffix;
		link.href = URL.createObjectURL(blob);
		link.click();
		setTimeout(() => URL.revokeObjectURL(link.href), 30000);
	}

	// Round once at the document boundary. A position of x places pixels
	// [0, x) on the left, the rest on the right, including fully clear pixels.
	const column = () => Math.round(split * after.width);
	function exportSplit() {
		const canvas = document.createElement('canvas');
		const w = canvas.width = after.width;
		const h = canvas.height = after.height;
		const cut = column();
		const ctx = canvas.getContext('2d');
		ctx.drawImage(before, 0, 0, w, h);
		ctx.clearRect(cut, 0, w - cut, h);
		if (cut < w) ctx.drawImage(after, cut, 0, w - cut, h, cut, 0, w - cut, h);
		canvas.toBlob(blob => {
			if (blob) download(blob, '-split.png');
			else notify('Could not save this PNG.');
		}, 'image/png');
	}

	function fit() {
		if (!dialog.open || !after) return;
		const source = mode === 'before' ? before : after;
		const {width, height} = source;
		const zoom = Math.min(space.clientWidth / width, space.clientHeight / height);
		frame.style.width = Math.round(width * zoom) + 'px';
		frame.style.height = Math.round(height * zoom) + 'px';
		images.classList.toggle('enlarged', zoom >= 1.5);
		byId('proof-size').textContent = width + ' × ' + height + ' px';
	}
	new ResizeObserver(fit).observe(space);

	function position(x) {
		const w = after.width;
		const cut = Math.max(0, Math.min(w, Math.round(x)));
		split = cut / w;
		const percent = (split * 100).toFixed(1).replace(/\.0$/, '') + '%';
		frame.style.setProperty('--cut', split * 100 + '%');
		byId('proof-position').textContent = percent;
		slider.setAttribute('aria-valuemax', w);
		slider.setAttribute('aria-valuenow', cut);
		slider.setAttribute('aria-valuetext', cut + ' px, ' + percent + ' before');
	}

	function showMode(next) {
		mode = frame.dataset.view = next;
		modes.forEach(button => button.setAttribute('aria-pressed', next === button.dataset.mode));
		slider.hidden = next !== 'split';
		fit();
	}

	function review() {
		after = visibleArtwork();
		before.setAttribute('aria-label','Before');
		after.setAttribute('aria-label','After');
		images.replaceChildren(before, after);
		byId('proof-notice').hidden = byId('proof-message').hidden = true;
		position(column());
		showMode('split');
		dialog.showModal();
		fit();
		slider.focus({preventScroll:true});
	}
	access.addEventListener('click', () => {
		if (before) return review();
		pin(visibleArtwork());
		notify('Before pinned. Edit, then choose Compare.');
	});
	dialog.addEventListener('close', () => {
		images.replaceChildren();
		after = null;
		access.focus({preventScroll:true});
	});
	byId('resume').onclick = () => dialog.close();
	byId('export-split').onclick = exportSplit;
	byId('save-proof').onclick = () => {
		download(new Blob([FileSave.export_as_json()], {type: 'application/json'}), '-project.json');
		notify('Layers, Before and split saved. Reopen the JSON with File → Open.');
	};
	byId('repin').onclick = () => {
		replace.returnValue = 'cancel';
		replace.showModal();
	};
	replace.addEventListener('close', () => {
		if (replace.returnValue !== 'replace') return;
		pin(visibleArtwork());
		dialog.close();
		notify('New Before pinned. Keep editing to compare.');
	});
	modes.forEach(button => button.onclick = () => showMode(button.dataset.mode));

	function move(event) {
		const rect = images.getBoundingClientRect();
		position((event.clientX - rect.left) / rect.width * after.width);
	}
	slider.addEventListener('pointerdown', event => {
		if (!event.isPrimary || event.button !== 0) return;
		slider.setPointerCapture(event.pointerId);
		slider.focus({preventScroll:true});
		move(event);
	});
	slider.addEventListener('pointermove', event => {
		if (slider.hasPointerCapture(event.pointerId)) move(event);
	});
	slider.addEventListener('pointerup', event => {
		if (slider.hasPointerCapture(event.pointerId)) move(event);
	});
	slider.addEventListener('keydown', event => {
		const x = column(), w = after.width, step = event.shiftKey ? 10 : 1;
		const positions = {
			ArrowLeft: x-step, ArrowDown: x-step, ArrowRight: x+step, ArrowUp: x+step,
			Home: 0, End: w, PageUp: x + w/10, PageDown: x - w/10
		};
		if (event.key in positions) {
			event.preventDefault();
			position(positions[event.key]);
		}
	});

	// miniPaint listens on document, including for touches outside its canvas.
	// Keep review interactions local without disabling or replacing the tool.
	const localEvents = ['pointerdown','pointermove','pointerup','mousedown','mousemove','mouseup',
		'touchstart','touchmove','touchend','keydown','keyup','click','dblclick','wheel','paste'];
	for (const root of [dialog, access]) {
		for (const type of localEvents) root.addEventListener(type, event => {
			if (root === access && type.startsWith('key') && ![' ','Enter'].includes(event.key)) return;
			event.stopPropagation();
		});
	}
	dialog.addEventListener('drop', event => {event.preventDefault(); event.stopPropagation();});

	byId('redo_button').onclick = () => State.redo();
	byId('undo_button').title = 'Undo';
	const more = byId('other-menus'), menu = byId('main_menu');
	const tools = byId('left_mobile_menu_button'), layers = byId('mobile_menu_button');
	const left = byId('tools_container'), right = document.querySelector('.sidebar_right');
	function menus(expanded) {
		more.setAttribute('aria-expanded', expanded);
		menu.classList.toggle('expanded', expanded);
	}
	more.onclick = () => menus(!menu.classList.contains('expanded'));
	document.addEventListener('pointerdown', event => {
		if (!more.contains(event.target) && !menu.contains(event.target)) menus(false);
	});
	menu.addEventListener('click', event => {
		if (!event.target.closest('[data-level="0"][data-index]:not([data-index="0"], [data-index="1"])')) menus(false);
	});
	tools.addEventListener('click', () => right.classList.remove('active'));
	layers.addEventListener('click', () => left.classList.remove('active'));
	left.addEventListener('click', event => {
		if (event.target.closest('.item')) left.classList.remove('active');
	});
});
