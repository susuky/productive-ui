/* miniPaint proof review. Load after the editor has registered its file modules. */
window.addEventListener('load', () => {
	'use strict';
	const { FileOpen, FileSave, AppConfig, Layers } = window;
	const menuBar = document.querySelector('#main_menu .menu_bar');
	for (const item of menuBar.children) item.setAttribute('role', 'none');
	const otherMenus = document.getElementById('next-menus');
	const atEnd = () => menuBar.scrollLeft + menuBar.clientWidth >= menuBar.scrollWidth - 1;
	otherMenus.addEventListener('click', () => { menuBar.scrollLeft = atEnd() ? 0 : menuBar.scrollWidth; });
	menuBar.addEventListener('scroll', () => {
		otherMenus.textContent = atEnd() ? '‹' : '›';
		otherMenus.setAttribute('aria-label', atEnd() ? 'Previous menus' : 'More menus');
	});
	const byId = id => document.getElementById('proof-' + id);
	const review = document.getElementById('proof');
	const launcher = byId('open');
	const bitmap = byId('bitmap');
	const surface = byId('divider');
	const modes = Array.from(byId('modes').querySelectorAll('button'));
	const confirmPin = byId('confirm');
	let before = null;
	let after = null;
	let split = 0.5;
	let mode = 'split';
	let gesture = null;
	let noteTimer;
	let beforePNG;

	// Each capture uses the same visible layers, effects, background and resolution
	// as File > Export > PNG. Never read the zoomed viewport or draw on the editor.
	const capture = () => FileSave.build_save_canvas('PNG', 'All').canvas;
	const clamp = n => Math.min(1, Math.max(0, n));
	const boundary = () => Math.round(after.width * split);
	const percentage = () => +(boundary() * 100 / after.width).toFixed(1) + '%';
	const projectName = () => (AppConfig.layers[0]?.name || 'miniPaint')
		.replace(/\.[^.]+$/, '').replace(/[\\/:*?"<>|]/g, '-') || 'miniPaint';

	function note(message) {
		clearTimeout(noteTimer);
		const target = byId(review.open ? 'feedback' : 'message');
		byId('message').textContent = '';
		byId('feedback').textContent = '';
		target.textContent = message;
		noteTimer = setTimeout(() => { target.textContent = ''; }, 3600);
	}

	// Leave the artwork clear as soon as editing resumes.
	function clearNote() {
		byId('message').textContent = '';
		byId('feedback').textContent = '';
	}
	window.addEventListener('pointerdown', clearNote, true);
	window.addEventListener('keydown', clearNote, true);
	document.addEventListener('change', event => {
		if (event.target.id === 'file_open') {
			for (const item of document.querySelectorAll('.alertify-notifier .ajs-success')) {
				if (item.textContent.includes('drag and drop items')) item.hidden = true;
			}
		}
	});

	function pin(source, png) {
		before = source;
		beforePNG = png;
		const thumb = launcher.querySelector('canvas');
		const scale = Math.min(thumb.width / before.width, thumb.height / before.height);
		const width = before.width * scale;
		const height = before.height * scale;
		const ctx = thumb.getContext('2d');
		ctx.clearRect(0, 0, thumb.width, thumb.height);
		ctx.drawImage(before, (thumb.width - width) / 2, (thumb.height - height) / 2, width, height);
		thumb.hidden = false;
		launcher.querySelector('svg').setAttribute('hidden', '');
		launcher.querySelector('span').textContent = 'Compare';
		launcher.title = 'Compare pinned Before with the current artwork';
		launcher.setAttribute('aria-haspopup', 'dialog');
	}

	// One optional property on native miniPaint projects. Ordinary readers use
	// info, layers, user_fonts and data unchanged. The pin is never a layer.
	const nativeJSON = FileSave.export_as_json.bind(FileSave);
	FileSave.export_as_json = function () {
		const original = nativeJSON();
		if (!before) return original;
		const project = JSON.parse(original);
		beforePNG ||= before.toDataURL('image/png');
		project.comparison = {before: beforePNG, split, transparency: AppConfig.TRANSPARENCY};
		return JSON.stringify(project, null, '\t');
	};

	const nativeOpen = FileOpen.load_json.bind(FileOpen);
	FileOpen.load_json = async function (data) {
		try {
			const project = typeof data === 'string' ? JSON.parse(data) : data;
			const saved = project.comparison;
			let source;
			if (saved) {
				if (!saved.before?.startsWith('data:image/png;base64,') || !Number.isFinite(saved.split)) {
					throw new Error('Missing comparison');
				}
				source = new Image();
				source.src = saved.before;
				await source.decode();
			}
			await nativeOpen(project);
			if (saved) {
				if (typeof saved.transparency === 'boolean' && saved.transparency !== AppConfig.TRANSPARENCY) {
					AppConfig.TRANSPARENCY = saved.transparency;
					Layers.Base_gui.render_canvas_background('canvas_minipaint');
					Layers.Base_gui.render_canvas_background('canvas_preview');
				}
				split = clamp(saved.split);
				pin(source, saved.before);
				note('Before and split restored. Choose Compare to review.');
			}
			Layers.Base_gui.GUI_information.show_size();
		} catch (error) {
			note('Could not open this project. Choose a miniPaint JSON file.');
		}
	};

	// Explain portability at the native save command, without changing its controls.
	const nativeSave = FileSave.save.bind(FileSave);
	FileSave.save = function () {
		nativeSave();
		const type = document.querySelector('#popup-tr-type td');
		if (before && type) {
			const help = document.createElement('div');
			help.textContent = 'Includes pinned Before and split position.';
			type.append(help);
		}
	};

	function fit({width, height}) {
		if (!review.open || !after) return;
		const scale = Math.min(width / bitmap.width, height / bitmap.height);
		byId('art').style.width = bitmap.width * scale + 'px';
		byId('art').style.height = bitmap.height * scale + 'px';
		bitmap.style.imageRendering = scale >= 2 ? 'pixelated' : 'auto';
	}
	const observer = new ResizeObserver(([entry]) => fit(entry.contentRect));
	observer.observe(byId('space'));

	// The two source rectangles meet at exactly one whole artwork pixel.
	// Transparent pixels on either side are independent.
	function compose(canvas, view) {
		const {width, height} = after;
		const cut = view === 'before' ? width : view === 'after' ? 0 : boundary();
		if (canvas.width !== width) canvas.width = width;
		if (canvas.height !== height) canvas.height = height;
		const ctx = canvas.getContext('2d');
		ctx.clearRect(0, 0, width, height);
		if (cut > 0) ctx.drawImage(before, 0, 0, cut * before.width / width, before.height, 0, 0, cut, height);
		if (cut < width) ctx.drawImage(after, cut, 0, width - cut, height, cut, 0, width - cut, height);
	}

	function render() {
		compose(bitmap, mode);
		byId('ratio').textContent = percentage();
		byId('rule').style.left = boundary() * 100 / after.width + '%';
		surface.setAttribute('aria-valuenow', boundary());
		surface.setAttribute('aria-valuetext', boundary() + ' pixels, ' + percentage() + ' Before');
	}

	function show(view) {
		mode = view;
		for (const button of modes) {
			button.setAttribute('aria-pressed', String(view === button.dataset.mode));
		}
		surface.hidden = view !== 'split';
		bitmap.setAttribute('aria-label', {
			before: 'Pinned Before', after: 'Current artwork', split: 'Before on the left, After on the right'
		}[view]);
		render();
	}

	launcher.addEventListener('click', () => {
		try {
			if (!before) {
				pin(capture());
				note('Before pinned. Edit your artwork, then choose Compare.');
				return;
			}
			after = capture();
			surface.setAttribute('aria-valuemax', after.width);
			byId('name').textContent = projectName();
			byId('size').textContent = after.width + ' × ' + after.height + ' px';
			byId('feedback').textContent = '';
			show('split');
			review.showModal();
		} catch (error) {
			note('Could not render the artwork. Finish opening the image and try again.');
		}
	});
	byId('edit').addEventListener('click', () => review.close());
	review.addEventListener('close', () => {
		gesture = null;
		after = null;
		bitmap.width = bitmap.height = 1;
		launcher.focus({preventScroll: true});
	});
	for (const button of modes) button.addEventListener('click', () => show(button.dataset.mode));
	byId('replace').addEventListener('click', () => {
		confirmPin.returnValue = '';
		confirmPin.showModal();
	});
	confirmPin.addEventListener('close', () => {
		if (confirmPin.returnValue !== 'replace') return;
		pin(after);
		show('split');
		note('Current artwork pinned as Before.');
	});

	// Pointer capture lives on a stable surface. The thumb retains its grab offset.
	function move(event) {
		if (gesture?.id !== event.pointerId) return;
		const bounds = bitmap.getBoundingClientRect();
		const ratio = clamp((event.clientX - bounds.left - gesture.offset) / bounds.width);
		split = Math.round(ratio * after.width) / after.width;
		render();
	}
	function cancelDrag() {
		if (!gesture) return;
		split = gesture.start;
		gesture = null;
		render();
	}
	surface.addEventListener('pointerdown', event => {
		if (!event.isPrimary || event.button !== 0 || gesture) return;
		const bounds = bitmap.getBoundingClientRect();
		const offset = event.target.closest('#proof-grip')
			? event.clientX - (bounds.left + boundary() * bounds.width / after.width) : 0;
		gesture = {id: event.pointerId, start: split, offset};
		surface.setPointerCapture(event.pointerId);
		move(event);
	});
	surface.addEventListener('pointermove', move);
	surface.addEventListener('touchcancel', cancelDrag);
	surface.addEventListener('pointerup', event => {
		if (gesture?.id !== event.pointerId) return;
		move(event);
		gesture = null;
	});
	for (const type of ['pointercancel', 'lostpointercapture']) {
		surface.addEventListener(type, event => {
			if (gesture?.id === event.pointerId) cancelDrag();
		});
	}

	review.addEventListener('keydown', event => {
		if (gesture && event.key === 'Escape') {
			cancelDrag();
			event.preventDefault();
			return;
		}
		if (mode !== 'split' || (event.target !== surface && event.target !== modes[1])) return;
		const step = event.shiftKey ? 10 : 1;
		const position = boundary();
		const page = Math.max(1, Math.round(after.width / 10));
		const next = {
			ArrowLeft: position - step, ArrowDown: position - step,
			ArrowRight: position + step, ArrowUp: position + step,
			PageDown: position - page, PageUp: position + page, Home: 0, End: after.width
		}[event.key];
		if (next !== undefined) {
			event.preventDefault();
			split = clamp(next / after.width);
			render();
		}
	});

	// Native tools listen at document level. Review gestures, keyboard shortcuts,
	// dropped files and paste belong to the modal while it is open.
	for (const dialog of [review, confirmPin]) {
		// A fast swipe over the artwork can suppress the following compatibility
		// click on touch screens. Activate on release over the same button.
		dialog.addEventListener('touchend', event => {
			const button = event.target.closest('button');
			if (!button || event.touches.length || !event.cancelable) return;
			const point = event.changedTouches[0];
			event.preventDefault();
			if (button.contains(document.elementFromPoint(point.clientX, point.clientY))) {
				button.click();
			}
		}, {passive: false});
		for (const type of ['keydown','keyup','keypress','pointerdown','pointermove','pointerup',
			'mousedown','mousemove','mouseup','touchstart','touchmove','touchend','touchcancel','paste','drop','dragover']) {
			dialog.addEventListener(type, event => {
				event.stopPropagation();
				if (type === 'drop' || type === 'dragover') event.preventDefault();
			});
		}
	}
	launcher.addEventListener('keydown', event => {
		if (event.key === ' ' || event.key === 'Enter') event.stopPropagation();
	});
	function download(blob, filename) {
		const link = document.createElement('a');
		link.href = URL.createObjectURL(blob);
		link.download = filename;
		link.click();
		setTimeout(() => URL.revokeObjectURL(link.href), 30000);
	}
	byId('save').addEventListener('click', () => {
		try {
			const json = FileSave.export_as_json();
			download(new Blob([json], {type: 'application/json'}), projectName() + '.json');
			note('Open this JSON in File → Open to restore layers, Before and split.');
		} catch (error) {
			note('Could not save the project. Check that the source images are local.');
		}
	});
	byId('export').addEventListener('click', async () => {
		try {
			const png = document.createElement('canvas');
			compose(png, 'split');
			const name = projectName() + '-split.png';
			const message = 'Split PNG · ' + png.width + ' × ' + png.height + ' px · ' + percentage() + ' Before';
			const blob = await FileSave.encode(png, 'PNG', 1);
			download(blob, name);
			note(message);
		} catch (error) {
			note('Could not export this split. Check that the source images are local.');
		}
	});
});
