/* miniPaint artwork comparisons. The editor owns the document and its history. */
window.addEventListener('load', () => {
	'use strict';
	const byId = id => document.getElementById(id);
	const start = byId('proof-start');
	const proof = byId('proof');
	const stage = byId('proof-stage');
	const frame = byId('proof-frame');
	const images = byId('proof-images');
	const divider = byId('proof-divider');
	const caption = byId('proof-caption');
	const confirm = byId('proof-confirm');
	const modes = [...proof.querySelectorAll('[data-view]')];
	let before, after, gesture;
	let ratio = 0.5;
	const pixels = () => Math.round(ratio * after.width);
	const currentArtwork = () => FileSave.build_save_canvas('PNG', 'All').canvas;
	const name = () => AppConfig.layers[0].name.replace(/\.[^.]*$/, '') || 'artwork';

	function announce(message) {
		const note = byId(proof.open ? 'proof-message' : 'proof-note');
		note.hidden = false;
		note.textContent = message;
		clearTimeout(note.timer);
		note.timer = setTimeout(() => { note.hidden = true; }, 3000);
	}

	function pin(canvas, split = ratio) {
		before = canvas;
		ratio = split;
		start.querySelector('use').setAttribute('href', '#icon-split');
		start.querySelector('span').textContent = 'Compare';
		start.title = 'Compare with pinned Before';
	}

	byId('open-art').addEventListener('click', () => FileOpen.open_file());
	start.addEventListener('click', () => {
		if (!before) {
			pin(currentArtwork());
			announce('Before pinned. Edit, then compare.');
			return;
		}
		// Snapshot the same visible composite as native File → Export at each entry.
		after = currentArtwork();
		byId('proof-name').textContent = AppConfig.layers[0].name;
		byId('proof-size').textContent = after.width + ' × ' + after.height + ' px';
		byId('proof-note').hidden = true;
		byId('proof-message').hidden = true;
		images.replaceChildren(before, after);
		proof.showModal();
		setMode('split');
		divider.focus({preventScroll: true});
	});

	function updateSplit() {
		const x = pixels();
		const percentage = x / after.width * 100;
		frame.style.setProperty('--split', percentage + '%');
		byId('proof-position').textContent = x + ' px · ' + Math.round(percentage) + '%';
		divider.setAttribute('aria-valuenow', x);
		divider.setAttribute('aria-valuetext', x + ' pixels of ' + after.width + ' before, ' +
			(after.width - x) + ' after');
	}
	function move(x) {
		ratio = Math.max(0, Math.min(after.width, Math.round(x))) / after.width;
		updateSplit();
	}
	function sizePreview() {
		if (!proof.open || !after) return;
		const source = proof.dataset.mode === 'before' ? before : after;
		const fontSize = parseFloat(getComputedStyle(byId('proof-save')).fontSize);
		proof.classList.toggle('compact', stage.clientWidth < 22 * fontSize);
		const maxWidth = Math.max(1, stage.clientWidth - 48);
		const maxHeight = Math.max(1, stage.clientHeight - 100);
		const scale = Math.min(maxWidth / source.width, maxHeight / source.height);
		const width = Math.round(scale * source.width);
		const height = Math.round(scale * source.height);
		frame.style.width = Math.max(1,width) + 'px';
		frame.style.height = Math.max(1,height) + 'px';
		frame.classList.toggle('enlarged', scale >= 1.25);
		caption.style.width = Math.min(Math.max(width,252),maxWidth) + 'px';
		caption.style.bottom = 'calc(50% + ' + (height / 2 + 12) + 'px)';
	}

	function setMode(mode) {
		proof.dataset.mode = mode;
		for (const b of modes) b.setAttribute('aria-pressed', b.dataset.view === mode);
		const split = mode === 'split';
		divider.hidden = caption.hidden = !split;
		before.hidden = mode === 'after';
		after.hidden = mode === 'before';
		// Clip both sides independently so transparent After pixels never reveal Before.
		before.style.clipPath = split ? 'inset(0 calc(100% - var(--split)) 0 0)' : '';
		after.style.clipPath = split ? 'inset(0 0 0 var(--split))' : '';
		divider.setAttribute('aria-valuemax', after.width);
		updateSplit();
		sizePreview();
	}
	new ResizeObserver(sizePreview).observe(stage);
	for (const button of modes) button.addEventListener('click', () => {
		setMode(button.dataset.view);
		if (!divider.hidden) divider.focus({preventScroll:true});
	});

	// Capture on a stable surface. A grab keeps its initial offset; a tap on the image seeks.
	function slide(event) {
		const {left,width,offset} = gesture;
		move((event.clientX - left - offset) / width * after.width);
	}
	frame.addEventListener('pointerdown', event => {
		if (gesture || event.button !== 0 || divider.hidden) return;
		const {left,width} = frame.getBoundingClientRect();
		const offset = divider.contains(event.target) ? event.clientX - left - width * pixels() / after.width : 0;
		gesture = {id:event.pointerId, left, width, offset, original:ratio};
		frame.setPointerCapture(gesture.id);
		frame.classList.add('moving');
		divider.focus({preventScroll:true});
		slide(event);
	});
	frame.addEventListener('pointermove', event => {
		if (gesture?.id === event.pointerId) slide(event);
	});
	function finishDrag(cancel) {
		if (!gesture) return;
		if (cancel) {
			ratio = gesture.original;
			updateSplit();
		}
		const id = gesture.id;
		gesture = null;
		frame.classList.remove('moving');
		if (frame.hasPointerCapture(id)) frame.releasePointerCapture(id);
	}
	frame.addEventListener('pointerup', event => {
		if (gesture?.id !== event.pointerId) return;
		slide(event);
		finishDrag(false);
	});
	for (const type of ['pointercancel','lostpointercapture']) {
		frame.addEventListener(type, event => {
			if (event.pointerId === gesture?.id) finishDrag(true);
		});
	}
	divider.addEventListener('keydown', event => {
		const x = pixels();
		const step = event.shiftKey ? 10 : 1;
		const page = Math.max(1,Math.round(after.width / 10));
		const values = {
			ArrowRight:x + step, ArrowLeft:x - step, ArrowUp:x + step, ArrowDown:x - step,
			PageUp:x + page, PageDown:x - page, Home:0, End:after.width
		};
		if (!Object.hasOwn(values,event.key)) return;
		event.preventDefault();
		move(values[event.key]);
	});

	// Stop the host's delegated tool events and shortcuts during review.
	for (const type of ['keydown','keyup','keypress','pointerdown','pointermove','pointerup',
		'mousedown','mousemove','mouseup','touchstart','touchmove','touchend','wheel','click','dblclick']) {
		proof.addEventListener(type, event => event.stopPropagation());
	}
	proof.addEventListener('cancel', event => {
		if (gesture) {
			event.preventDefault();
			finishDrag(true);
		}
	});
	byId('proof-edit').addEventListener('click', () => proof.close());
	proof.addEventListener('close', () => {
		finishDrag(true);
		images.replaceChildren();
		after = null;
		start.focus({preventScroll:true});
	});
	byId('proof-repin').addEventListener('click', () => {
		confirm.returnValue = 'cancel';
		confirm.showModal();
	});
	confirm.addEventListener('close', () => {
		if (confirm.returnValue !== 'replace') return;
		pin(currentArtwork());
		images.replaceChildren(before, after);
		setMode('split');
		announce('Before updated to the current artwork.');
	});

	function download(blob, suffix) {
		const a = document.createElement('a');
		a.href = URL.createObjectURL(blob);
		a.download = name() + suffix;
		proof.append(a);
		a.click();
		a.remove();
		setTimeout(() => URL.revokeObjectURL(a.href), 30000);
	}
	byId('proof-export').addEventListener('click', () => {
		const canvas = document.createElement('canvas');
		canvas.width = after.width;
		canvas.height = after.height;
		const ctx = canvas.getContext('2d');
		const x = pixels();
		// Share the exact integer seam with the slider, without any UI pixels.
		ctx.drawImage(before,0,0,canvas.width,canvas.height);
		ctx.clearRect(x,0,canvas.width-x,canvas.height);
		if (x < canvas.width) {
			ctx.drawImage(after,x,0,canvas.width-x,canvas.height,x,0,canvas.width-x,canvas.height);
		}
		canvas.toBlob(blob => {
			if (!blob) return announce('Could not create PNG. Try again.');
			download(blob,'-split.png');
		},'image/png');
	});

	// Native JSON plus one optional property. Ordinary miniPaint reads the original fields.
	byId('proof-save').addEventListener('click', () => {
		const project = JSON.parse(FileSave.export_as_json());
		project.comparison = {
			before:before.toDataURL('image/png'), split:ratio, transparency:AppConfig.TRANSPARENCY
		};
		download(new Blob([JSON.stringify(project)],{type:'application/json'}),'.comparison.json');
		announce('Project includes layers, Before and split. Reopen with File → Open.');
	});

	const loadProject = FileOpen.load_json.bind(FileOpen);
	FileOpen.load_json = async function (source, ...args) {
		let data;
		try {
			data = typeof source === 'string' ? JSON.parse(source) : source;
			if (!data?.info || !Array.isArray(data.layers)) throw new Error();
		} catch {
			announce('Could not open this file. Choose a miniPaint project.');
			return;
		}
		const saved = data.comparison;
		if (!saved?.before) return loadProject(data,...args);
		const bitmap = new Image();
		try {
			if (!saved.before.startsWith('data:image/png;base64,') ||
				!(Number.isFinite(saved.split) && saved.split >= 0 && saved.split <= 1)) throw new Error();
			bitmap.src = saved.before;
			await bitmap.decode();
		} catch {
			announce('Could not read the comparison. Choose another project.');
			return;
		}
		const snapshot = document.createElement('canvas');
		snapshot.width = bitmap.naturalWidth;
		snapshot.height = bitmap.naturalHeight;
		snapshot.getContext('2d').drawImage(bitmap,0,0);
		await loadProject(data,...args);
		if (typeof saved.transparency === 'boolean') AppConfig.TRANSPARENCY = saved.transparency;
		Layers.Base_gui.render_canvas_background("canvas_minipaint");
		pin(snapshot,saved.split);
		announce('Project opened with Before and split.');
	};
});
