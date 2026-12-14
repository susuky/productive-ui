/* A read-only review surface over the supplied miniPaint editor. */
window.addEventListener('load', () => {
	'use strict';
	const $ = selector => document.querySelector(selector);
	const review = $('#proof');
	const confirmPin = $('#proof-confirm');
	const pin = $('#proof-pin');
	const compare = $('#proof-compare');
	const picture = $('#proof-picture');
	const preview = $('#proof-preview');
	const divider = $('#proof-divider');
	const stage = $('.proof-stage');
	const modes = [...document.querySelectorAll('#proof [data-view]')];
	let before, after, mode, activePointer;
	let fraction = 0.5;

	function announce(text) {
		const status = review.open ? $('#proof .proof-status') : $('#editor-status');
		status.textContent = text;
		clearTimeout(status.timer);
		status.timer = setTimeout(() => { status.textContent = ''; }, 3500);
	}

	// Use the same compositor and transparency setting as File → Export → PNG.
	// Its new canvas is independent of the editor zoom, handles, layers and undo stack.
	function composite() {
		return FileSave.build_save_canvas('PNG', 'All').canvas;
	}

	function setBefore(source) {
		before = source;
		const thumb = pin.querySelector('canvas');
		const scale = Math.min(thumb.width / before.width, thumb.height / before.height);
		const w = before.width * scale, h = before.height * scale;
		const ctx = thumb.getContext('2d');
		ctx.clearRect(0, 0, thumb.width, thumb.height);
		ctx.drawImage(before, (thumb.width - w) / 2, (thumb.height - h) / 2, w, h);
		thumb.hidden = false;
		pin.querySelector('span').textContent = 'Replace before';
		pin.title = 'Replace pinned Before (' + before.width + ' × ' + before.height + ' px)';
		$('#proof-tools').classList.add('pinned');
	}

	function pinCurrent() {
		setBefore(composite());
		announce('Before pinned. Make an edit, then choose Compare.');
	}

	function askToPin() {
		$('#proof-question').textContent = before ? 'Replace before?' : 'Pin a starting point';
		$('#proof-explain').textContent = before
			? 'The current visible artwork will replace your pinned image.'
			: 'Pin what you see now, then edit the canvas and compare your changes.';
		$('#proof-yes').textContent = before ? 'Replace before' : 'Pin before';
		confirmPin.showModal();
	}
	pin.onclick = () => before ? askToPin() : pinCurrent();
	$('#proof-cancel').onclick = () => confirmPin.close();
	$('#proof-yes').onclick = () => {
		confirmPin.close();
		pinCurrent();
	};
	$('#proof-open').onclick = () => FileOpen.open_file();

	function documentName() {
		return AppConfig.layers[0].name || 'miniPaint';
	}
	compare.onclick = () => {
		if (!before) return askToPin();
		after = composite();
		$('#proof-name').textContent = documentName();
		$('#proof .proof-status').textContent = '';
		review.showModal();
		view('split');
		divider.focus({preventScroll: true});
	};
	$('#proof-back').onclick = () => review.close();
	review.onclose = () => {
		activePointer = null;
		after = null;
		preview.width = preview.height = 1;
	};

	// The native editor listens for drawing, manipulation and shortcuts on
	// document. Keep gestures in the dialogs out of those handlers.
	for (const dialog of [review, confirmPin]) {
		dialog.addEventListener('keydown', e => {
			if (e.key !== 'Tab') return;
			const buttons = dialog.querySelectorAll('button');
			const first = buttons[0], last = buttons[buttons.length - 1];
			if (e.target === (e.shiftKey ? first : last)) {
				e.preventDefault();
				(e.shiftKey ? last : first).focus();
			}
		});
		for (const event of ['mousedown', 'mousemove', 'mouseup', 'pointerdown', 'pointermove',
			'pointerup', 'touchstart', 'touchmove', 'touchend', 'click', 'dblclick', 'keydown',
			'keyup', 'wheel', 'paste', 'drop']) {
			dialog.addEventListener(event, e => {
				e.stopPropagation();
				if (event === 'drop') e.preventDefault();
			});
		}
	}
	for (const event of ['mousedown','mouseup','touchstart','touchend','pointerdown','pointerup']) {
		$('#proof-tools').addEventListener(event, e => e.stopPropagation());
	}
	// Let Space activate focused buttons instead of switching to canvas pan.
	document.body.addEventListener('keydown', e => {
		if (e.key === ' ' && e.target.closest('button')) e.stopPropagation();
		if (e.target.closest('#main_menu') && e.key.startsWith('Arrow')) e.stopPropagation();
	});

	// Split boundaries are whole columns in artwork coordinates. Both the display
	// and the downloaded PNG use this same draw routine, never a screenshot.
	const column = () => Math.round(fraction * after.width);
	function draw(target, viewMode) {
		const source = viewMode === 'before' ? before : after;
		const {width, height} = source;
		if (target.width !== width) target.width = width;
		if (target.height !== height) target.height = height;
		const context = target.getContext('2d');
		context.clearRect(0, 0, width, height);
		if (viewMode !== 'split') {
			context.drawImage(source, 0, 0);
			return;
		}
		const x = column();
		if (x) {
			context.save();
			context.beginPath();
			context.rect(0, 0, x, height);
			context.clip();
			context.drawImage(before, 0, 0, width, height);
			context.restore();
		}
		if (x < width) {
			context.drawImage(after, x, 0, width-x, height, x, 0, width-x, height);
		}
	}
	function update() {
		draw(preview, mode);
		if (mode !== 'split') return;
		const x = column();
		const percent = x / after.width * 100;
		divider.style.left = percent + '%';
		divider.setAttribute('aria-valuemax', after.width);
		divider.setAttribute('aria-valuenow', x);
		divider.setAttribute('aria-valuetext', x + ' of ' + after.width + ' pixels');
		$('#proof-position').textContent = x + ' px · ' + Math.round(percent) + '%';
	}
	function fit() {
		if (!review.open) return;
		const scale = Math.min(stage.clientWidth / preview.width, stage.clientHeight / preview.height);
		picture.style.width = preview.width * scale + 'px';
		picture.style.height = preview.height * scale + 'px';
		preview.style.imageRendering = scale >= 2 ? 'pixelated' : 'auto';
		picture.classList.toggle('narrow', preview.width * scale < 240);
	}
	new ResizeObserver(fit).observe(stage);
	function view(value) {
		mode = value;
		for (const button of modes) {
			button.setAttribute('aria-pressed', button.dataset.view === mode);
		}
		divider.hidden = mode !== 'split';
		$('.proof-legend').hidden = divider.hidden;
		picture.classList.toggle('split', !divider.hidden);
		preview.setAttribute('aria-label', mode === 'split'
			? 'Pinned Before on the left and current After on the right'
			: mode === 'before' ? 'Pinned Before' : 'Current After');
		update();
		$('#proof-dimensions').textContent = preview.width + ' × ' + preview.height + ' px';
		fit();
	}
	for (const button of modes) button.onclick = () => view(button.dataset.view);

	function moveTo(x) {
		fraction = Math.min(after.width, Math.max(0, Math.round(x))) / after.width;
		update();
	}
	function positionAt(e) {
		const bounds = preview.getBoundingClientRect();
		moveTo((e.clientX - bounds.left) / bounds.width * after.width);
	}
	picture.onpointerdown = e => {
		if (mode !== 'split' || !e.isPrimary || e.button !== 0) return;
		e.preventDefault();
		activePointer = e.pointerId;
		picture.setPointerCapture(e.pointerId);
		divider.focus({preventScroll: true});
		positionAt(e);
	};
	picture.onpointermove = e => {
		if (activePointer === e.pointerId) positionAt(e);
	};
	picture.onpointerup = e => {
		if (activePointer === e.pointerId) {
			positionAt(e);
			activePointer = null;
		}
	};
	picture.onlostpointercapture = () => { activePointer = null; };
	divider.onkeydown = e => {
		const step = e.shiftKey ? 10 : 1;
		const page = Math.max(1, Math.round(after.width / 10));
		const x = column();
		const targets = {
			ArrowRight:x+step, ArrowUp:x+step, ArrowLeft:x-step, ArrowDown:x-step,
			PageUp:x+page, PageDown:x-page, Home:0, End:after.width
		};
		if (Object.hasOwn(targets, e.key)) {
			e.preventDefault();
			moveTo(targets[e.key]);
		}
	};

	function download(blob, suffix) {
		const link = document.createElement('a');
		link.href = URL.createObjectURL(blob);
		link.download = documentName().replace(/\.[^.]+$/, '') + suffix;
		link.click();
		setTimeout(() => URL.revokeObjectURL(link.href), 30000);
	}
	$('#proof-export').onclick = async () => {
		const result = document.createElement('canvas');
		draw(result, 'split');
		const data = await FileSave.encode(result, 'PNG', 1);
		download(data, '-split.png');
		announce('Split PNG saved · ' + result.width + ' × ' + result.height + ' px');
	};
	$('#proof-save').onclick = () => {
		const project = JSON.parse(FileSave.export_as_json());
		project.proof = {before: before.toDataURL('image/png'), split: fraction};
		download(new Blob([JSON.stringify(project)], {type:'application/json'}), '-proof.json');
		announce('Layers, Before and split saved. Reopen the proof JSON with File → Open.');
	};

	// Optional top-level metadata is ignored by ordinary miniPaint. The built-in
	// File → Save As still writes a plain project. Both use the native layer loader.
	const open = FileOpen.load_json.bind(FileOpen);
	FileOpen.load_json = async function (data, ...args) {
		const project = typeof data === 'string' ? JSON.parse(data) : data;
		const proof = project.proof;
		if (!proof || !proof.before?.startsWith('data:image/png;base64,')) {
			return open(project, ...args);
		}
		const image = new Image();
		image.src = proof.before;
		await image.decode();
		await open(project, ...args);
		const saved = document.createElement('canvas');
		saved.width = image.naturalWidth;
		saved.height = image.naturalHeight;
		saved.getContext('2d').drawImage(image, 0, 0);
		setBefore(saved);
		fraction = proof.split;
		announce('Project and proof opened. Choose Compare to review.');
	};

	// Retire the original drag-and-drop hint once a file has been chosen.
	document.addEventListener('change', e => {
		if (e.target.id !== 'file_open') return;
		for (const notice of document.querySelectorAll('.ajs-success')) {
			if (notice.textContent.includes('drag and drop items')) notice.hidden = true;
		}
	});
	const bar = $('.menu_bar');
	const more = $('#more-menus');
	more.onclick = () => {
		const end = bar.scrollLeft + bar.clientWidth >= bar.scrollWidth - 1;
		bar.scrollLeft = end ? 0 : bar.scrollLeft + bar.clientWidth;
	};
	bar.addEventListener('scroll', () => {
		more.textContent = bar.scrollLeft + bar.clientWidth >= bar.scrollWidth - 1 ? '‹' : '›';
	});
	$('#redo_button').onclick = () => State.redo();
	// This invisible native text buffer is focused programmatically by the text tool.
	$('#text_tool_keyboard_input').tabIndex = -1;
	const tools = $('#tools_container');
	const panels = $('.sidebar_right');
	for (const [button, other] of [
		[$('#left_mobile_menu_button'), panels], [$('#mobile_menu_button'), tools]
	]) {
		button.title = button.textContent.trim();
		button.addEventListener('click', () => other.classList.remove('active'));
	}
	tools.addEventListener('click', event => {
		if (event.target.closest('.item')) tools.classList.remove('active');
	});
	for (const item of tools.querySelectorAll('.item')) {
		item.setAttribute('role', 'button');
		item.tabIndex = 0;
		item.setAttribute('aria-label', item.title);
		item.onkeydown = e => {
			if (e.key === 'Enter' || e.key === ' ') {
				e.stopPropagation();
				e.preventDefault();
				item.click();
			}
		};
	}
});
