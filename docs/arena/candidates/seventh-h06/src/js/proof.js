/* miniPaint comparison. Keep all review state outside miniPaint's layer stack and undo history. */
window.addEventListener('load', () => {
	const $ = id => document.getElementById(id);
	const tools = $('proof-tools');
	const review = $('proof');
	const confirm = $('proof-confirm');
	const frame = $('proof-frame');
	const image = $('proof-image');
	const slider = $('proof-slider');
	const views = [...review.querySelectorAll('[data-view]')];
	let before = null;
	let current = null;
	let split = 0.5;
	let drag = null;
	let mode = 'split';
	let timer;

	// Use exactly the same visible composite as File > Export, including transparency.
	const composite = () => FileSave.build_save_canvas('PNG', 'All').canvas;
	const splitPixel = () => Math.round(split * current.width);
	const formatPercent = () => Number((split * 100).toFixed(2)) + '%';
	const size = canvas => canvas.width + ' × ' + canvas.height + ' px';

	function notice(text) {
		clearTimeout(timer);
		const message = $(review.open ? 'proof-message' : 'pin-message');
		message.textContent = text;
		message.hidden = false;
		timer = setTimeout(() => { message.hidden = true; }, 3900);
	}

	function pin(canvas) {
		before = canvas;
		const thumb = $('pin-thumb');
		const ctx = thumb.getContext('2d');
		const scale = Math.min(thumb.width / before.width, thumb.height / before.height);
		const w = before.width * scale, h = before.height * scale;
		ctx.clearRect(0, 0, thumb.width, thumb.height);
		ctx.drawImage(before, (thumb.width - w) / 2, (thumb.height - h) / 2, w, h);
		thumb.hidden = false;
		tools.dataset.pinned = '';
		$('pin-before').querySelector('span').textContent = 'Replace before';
		$('pin-before').title = 'Replace the pinned before with the visible artwork';
	}

	function askToPin() {
		const replacing = !!before;
		$('proof-question').textContent = replacing ? 'Replace the pinned before?' : 'Pin a before to compare';
		$('proof-detail').textContent = replacing
			? 'Use the current artwork as the new before. This replaces your previous snapshot.'
			: 'Pin the visible artwork, make your edits, then choose Compare to see what changed.';
		$('proof-accept').textContent = replacing ? 'Replace before' : 'Pin before';
		confirm.showModal();
	}

	function pinCurrent() {
		pin(composite());
		if (review.open) {
			current = before;
			setView('split');
			notice('Before replaced with the current artwork.');
		} else {
			$('open-proof').focus({ preventScroll: true });
			notice('Before pinned. Edit, then choose Compare.');
		}
	}

	// Clear each half before drawing so transparent source pixels stay transparent.
	// The divider, grip and captions live entirely outside this canvas.
	function renderSplit(canvas) {
		const ctx = canvas.getContext('2d');
		const w = current.width, h = current.height;
		const cut = splitPixel();
		ctx.clearRect(0, 0, w, h);
		if (cut) {
			ctx.save();
			ctx.beginPath();
			ctx.rect(0, 0, cut, h);
			ctx.clip();
			ctx.drawImage(before, 0, 0, w, h);
			ctx.restore();
		}
		if (cut < w) ctx.drawImage(current, cut, 0, w - cut, h, cut, 0, w - cut, h);
	}

	function moveDivider(px) {
		split = Math.max(0, Math.min(current.width, Math.round(px))) / current.width;
		const percent = formatPercent();
		slider.style.left = (split * 100) + '%';
		slider.setAttribute('aria-valuenow', String(split * 100));
		slider.setAttribute('aria-valuetext', splitPixel() + ' of ' + current.width + ' pixels, ' + percent + ' before');
		$('proof-percent').textContent = percent;
		$('proof-pixels').textContent = 'Split at ' + splitPixel() + ' / ' + current.width + ' px';
		renderSplit(image);
	}

	function fit() {
		if (!review.open) return;
		const area = $('proof-boundary');
		const zoom = Math.min(area.clientWidth / image.width, area.clientHeight / image.height);
		frame.style.width = image.width * zoom + 'px';
		frame.style.height = image.height * zoom + 'px';
		image.style.imageRendering = zoom >= 1.5 ? 'pixelated' : 'auto';
		$('proof-caption').style.width = Math.min(area.clientWidth, Math.max(194, image.width * zoom)) + 'px';
		$('proof-caption').style.left = '50%';
		$('proof-caption').style.transform = 'translateX(-50%)';
	}

	function setView(next) {
		mode = next;
		frame.dataset.mode = mode;
		const both = mode === 'split';
		for (const button of views) button.setAttribute('aria-pressed', button.dataset.view === mode);
		slider.hidden = $('proof-caption').hidden = !both;
		const source = mode === 'before' ? before : current;
		image.width = source.width;
		image.height = source.height;
		$('proof-size').textContent = size(source);
		image.setAttribute('aria-label', {before:'Pinned before', after:'Current artwork', split:'Before on the left, after on the right'}[mode]);
		if (both) {
			moveDivider(splitPixel());
		} else {
			image.getContext('2d').drawImage(source, 0, 0);
			$('proof-pixels').textContent = size(source);
		}
		fit();
	}

	function openReview() {
		if (!before) return askToPin();
		current = composite();
		$('pin-message').hidden = $('proof-message').hidden = true;
		review.showModal();
		setView('split');
		slider.focus({ preventScroll: true });
	}

	// On focused comparison buttons, Space activates the button instead of panning.
	tools.addEventListener('keydown', e => {
		if (e.key === ' ') e.stopPropagation();
	});

	// Prevent miniPaint's document-wide tool listeners from treating review gestures as edits.
	for (const dialog of [review, confirm]) {
		for (const type of ['mousedown','mouseup','mousemove','touchstart','touchmove','touchend',
				'pointerdown','pointermove','pointerup','keydown','keyup','wheel','paste','drop']) {
			dialog.addEventListener(type, e => {
				e.stopPropagation();
				if (type === 'drop' || type === 'paste') e.preventDefault();
			});
		}
	}
	review.addEventListener('close', () => {
		current = null;
		drag = null;
		image.width = image.height = 1;
	});
	$('back-editor').onclick = () => review.close();
	$('pin-before').onclick = () => before ? askToPin() : pinCurrent();
	$('replace-before').onclick = askToPin;
	$('proof-cancel').onclick = () => confirm.close();
	$('proof-accept').onclick = () => { confirm.close(); pinCurrent(); };
	$('open-proof').onclick = openReview;
	for (const item of views) item.onclick = () => setView(item.dataset.view);
	new ResizeObserver(fit).observe($('proof-boundary'));

	function slide(e) {
		const rect = image.getBoundingClientRect();
		const x = (e.clientX - rect.left) * current.width / rect.width;
		moveDivider(x);
	}
	frame.addEventListener('pointerdown', e => {
		if (mode !== 'split' || !e.isPrimary || e.button !== 0) return;
		e.preventDefault();
		drag = e.pointerId;
		frame.setPointerCapture(drag);
		slider.focus({ preventScroll: true });
		slide(e);
	});
	frame.addEventListener('pointermove', e => { if (e.pointerId === drag) slide(e); });
	frame.addEventListener('pointerup', e => {
		if (drag === e.pointerId) { slide(e); drag = null; }
	});
	frame.addEventListener('lostpointercapture', () => { drag = null; });
	slider.addEventListener('keydown', e => {
		const step = e.shiftKey ? 10 : 1;
		const position = splitPixel();
		const keys = {ArrowLeft:position - step, ArrowDown:position - step,
			ArrowRight:position + step, ArrowUp:position + step, Home:0, End:current.width};
		if (Object.hasOwn(keys, e.key)) {
			e.preventDefault();
			moveDivider(keys[e.key]);
		}
	});

	function download(blob, suffix) {
		const a = document.createElement('a');
		a.download = (AppConfig.layers[0].name.replace(/\.[^.]+$/, '') || 'artwork') + suffix;
		a.href = URL.createObjectURL(blob);
		a.click();
		setTimeout(() => URL.revokeObjectURL(a.href), 15000);
	}

	$('proof-export').onclick = () => {
		const output = document.createElement('canvas');
		output.width = current.width;
		output.height = current.height;
		renderSplit(output);
		output.toBlob(blob => {
			if (!blob) return notice('Could not create the PNG. Try again.');
			download(blob, '-split.png');
			notice('Split PNG saved · ' + size(output) + ' · ' + formatPercent() + ' before');
		}, 'image/png');
	};

	// A portable proof is a native miniPaint project with one optional, top-level member.
	// File > Save As retains the standard, unextended JSON path.
	$('proof-project').onclick = () => {
		const project = JSON.parse(FileSave.export_as_json());
		project.comparison = { before:before.toDataURL('image/png'), split, transparent:AppConfig.TRANSPARENCY };
		download(new Blob([JSON.stringify(project)], { type:'application/json' }), '-comparison.json');
		notice('Layers, before and split saved. Reopen the JSON with File → Open.');
	};

	const loadProject = FileOpen.load_json.bind(FileOpen);
	FileOpen.load_json = async data => {
		let project;
		try {
			project = typeof data === 'string' ? JSON.parse(data) : data;
			if (!project.info || !Array.isArray(project.layers)) throw new Error();
		} catch {
			notice('Could not open this file. Choose a miniPaint JSON project.');
			return;
		}
		const proof = project.comparison;
		if (!proof) return loadProject(project);
		let pinned;
		try {
			const saved = new Image();
			if (!proof.before?.startsWith('data:image/png;') || !Number.isFinite(proof.split)) throw new Error();
			saved.src = proof.before;
			await saved.decode();
			pinned = document.createElement('canvas');
			pinned.width = saved.naturalWidth;
			pinned.height = saved.naturalHeight;
			pinned.getContext('2d').drawImage(saved, 0, 0);
		} catch {
			notice('The pinned image is unreadable. Choose another comparison file.');
			return;
		}
		await loadProject(project);
		if (typeof proof.transparent === 'boolean') {
			AppConfig.TRANSPARENCY = proof.transparent;
			Layers.Base_gui.render_canvas_background('canvas_minipaint');
		}
		pin(pinned);
		split = proof.split;
		notice('Comparison restored. Choose Compare to see the split.');
	};
});
