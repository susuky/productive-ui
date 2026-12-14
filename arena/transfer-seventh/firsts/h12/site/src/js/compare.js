/* miniPaint comparison. The pinned raster and UI never enter the layer stack. */
window.addEventListener('load', () => {
	const $ = id => document.getElementById(id);
	const review = $('review');
	const replace = $('replace-confirm');
	const art = $('art');
	const preview = $('proof-pixels');
	const seam = $('seam');
	const pin = $('pin-before');
	const compare = $('compare');
	const views = review.querySelectorAll('[data-view]');
	const current = () => FileSave.build_save_canvas('PNG', 'All').canvas;
	const clamp = n => Math.max(0, Math.min(1, n));
	let before, after, drag;
	let split = 0.5;
	let mode = 'split';
	let timer;
	function announce(message) {
		const notice = review.open ? $('save-status') : $('notice');
		clearTimeout(timer);
		notice.textContent = message;
		timer = setTimeout(() => notice.textContent = '', 4200);
	}
	function setPin(canvas) {
		before = canvas;
		const thumb = $('pin-thumb');
		const scale = Math.min(thumb.width / before.width, thumb.height / before.height);
		const w = before.width * scale, h = before.height * scale;
		const ctx = thumb.getContext('2d');
		ctx.clearRect(0, 0, thumb.width, thumb.height);
		ctx.drawImage(before, (thumb.width - w)/2, (thumb.height - h)/2, w, h);
		thumb.hidden = false;
		pin.querySelector('svg').setAttribute('hidden', '');
		pin.querySelector('span').textContent = 'Pinned';
		pin.title = 'Replace Before with current artwork';
		pin.setAttribute('aria-label','Replace pinned before');
		compare.disabled = false;
	}
	function capture() {
		setPin(current());
		if (review.open) {
			after = current();
			show('split');
		}
		announce('Before pinned. Edit, then compare.');
	}
	pin.onclick = () => before ? replace.showModal() : capture();
	$('new-pin').onclick = () => replace.showModal();
	replace.addEventListener('close', () => {
		if (replace.returnValue === 'replace') capture();
		replace.returnValue = '';
	});

	// Normal File → Save As keeps the native project schema. miniPaint versions
	// without Compare ignore this one additional top-level member.
	const serialize = FileSave.export_as_json.bind(FileSave);
	FileSave.export_as_json = () => {
		const original = serialize();
		if (!before) return original;
		const project = JSON.parse(original);
		project.comparison = {before: before.toDataURL('image/png'), split};
		return JSON.stringify(project, null, '\t');
	};
	const open = FileOpen.load_json.bind(FileOpen);
	FileOpen.load_json = async data => {
		try {
			const project = typeof data === 'string' ? JSON.parse(data) : data;
			const saved = project.comparison;
			let raster;
			if (saved) {
				const image = new Image();
				if (!saved.before?.startsWith('data:image/png;base64,') || !Number.isFinite(saved.split))
					throw new Error('Invalid comparison');
				image.src = saved.before;
				await image.decode();
				raster = document.createElement('canvas');
				raster.width = image.naturalWidth;
				raster.height = image.naturalHeight;
				raster.getContext('2d').drawImage(image, 0, 0);
			}
			await open(project);
			if (raster) {
				split = clamp(saved.split);
				setPin(raster);
				announce('Project opened with Before and split.');
			}
		}
		catch (error) {
			announce('Could not open this project. Choose a miniPaint JSON file.');
		}
	};

	function fit() {
		const space = $('mat');
		const scale = Math.min((space.clientWidth - 50) / after.width, (space.clientHeight - 72) / after.height);
		art.style.width = Math.max(1, after.width * scale) + 'px';
		art.style.height = Math.max(1, after.height * scale) + 'px';
		preview.style.imageRendering = scale >= 2 ? 'pixelated' : 'auto';
	}
	const cut = () => Math.round(split * after.width);
	// Preview and file share the integer pixel boundary. Clear each side first
	// so transparency in either image can never reveal the opposite artwork.
	function draw(canvas, view) {
		const {width, height} = after;
		if (canvas.width !== width) canvas.width = width;
		if (canvas.height !== height) canvas.height = height;
		const ctx = canvas.getContext('2d');
		ctx.clearRect(0, 0, width, height);
		const x = view === 'split' ? cut() : (view === 'before' ? width : 0);
		if (x) ctx.drawImage(before, 0, 0, x, height, 0, 0, x, height);
		if (x < width) ctx.drawImage(after, x, 0, width-x, height, x, 0, width-x, height);
	}
	function render() {
		draw(preview, mode);
		const percent = cut() / after.width * 100;
		const value = +percent.toFixed(1);
		seam.style.left = percent + '%';
		seam.setAttribute('aria-valuenow', value);
		seam.setAttribute('aria-valuetext', cut() + ' pixels from the left, ' + value + '% Before');
		$('readout').textContent = mode === 'split' ? 'Split at ' + value + '%' :
			(mode === 'after' ? 'After · current' : 'Before · pinned');
	}
	function show(view) {
		mode = view;
		for (const button of views) button.setAttribute('aria-pressed', button.dataset.view === mode);
		seam.hidden = mode !== 'split';
		art.classList.toggle('divided', !seam.hidden);
		render();
	}
	for (const button of views) button.onclick = () => show(button.dataset.view);
	compare.onclick = () => {
		after = current();
		$('notice').textContent = '';
		$('dimensions').textContent = after.width + ' × ' + after.height + ' px';
		review.showModal();
		show('split');
		fit();
		seam.focus({preventScroll:true});
	};
	new ResizeObserver(() => { if (review.open) fit(); }).observe($('mat'));
	$('back-editor').onclick = () => review.close();
	review.onclose = () => {
		$('save-status').textContent = '';
		drag = after = null;
		preview.width = 1;
		compare.focus({preventScroll:true});
	};
	function move(e) {
		if (!drag || drag.id !== e.pointerId) return;
		const rect = art.getBoundingClientRect();
		split = clamp((e.clientX - rect.left - drag.offset) / rect.width);
		render();
	}
	art.onpointerdown = e => {
		if (mode !== 'split' || !e.isPrimary || e.button !== 0) return;
		const grip = e.target.closest('#seam');
		const offset = grip ? e.clientX - seam.getBoundingClientRect().left - seam.offsetWidth / 2 : 0;
		drag = {id:e.pointerId, offset};
		art.setPointerCapture(e.pointerId);
		seam.focus({preventScroll:true});
		move(e);
	};
	art.onpointermove = move;
	art.onpointerup = e => { move(e); if (drag?.id === e.pointerId) drag = null; };
	art.onlostpointercapture = e => { if (drag?.id === e.pointerId) drag = null; };
	seam.onkeydown = e => {
		const step = e.shiftKey ? 10 : 1;
		const x = cut(), w = after.width;
		const positions = {Home:0, End:w, ArrowLeft:x-step, ArrowRight:x+step, ArrowUp:x+step, ArrowDown:x-step, PageUp:x+w/10, PageDown:x-w/10};
		if (!(e.key in positions)) return;
		e.preventDefault();
		split = clamp(Math.round(positions[e.key]) / w);
		render();
	};

	// Keep document-level paint tools and shortcuts out of the modal.
	for (const dialog of [review, replace]) {
		for (const event of ['mousedown','mouseup','mousemove','touchstart','touchmove','touchend','keydown','keyup','wheel','paste'])
			dialog.addEventListener(event, e => e.stopPropagation());
		for (const event of ['drop','dragover']) dialog.addEventListener(event, e => {e.stopPropagation(); e.preventDefault();});
	}
	const filename = () => (AppConfig.layers[0].name || 'miniPaint').replace(/\.[^.]+$/, '');
	function download(blob, name) {
		const a = document.createElement('a');
		a.download = name;
		a.href = URL.createObjectURL(blob);
		document.body.append(a);
		a.click();
		a.remove();
		setTimeout(() => URL.revokeObjectURL(a.href), 60000);
	}
	$('export-proof').onclick = () => {
		const png = document.createElement('canvas');
		draw(png, 'split');
		const name = filename() + '-split.png';
		png.toBlob(blob => {
			if (blob) download(blob, name);
			else announce('PNG export failed. Try again.');
		}, 'image/png');
	};
	$('save-project').onclick = () => {
		download(new Blob([FileSave.export_as_json()], {type:'application/json'}), filename() + '-project.json');
		announce('JSON includes layers, Before and split. Reopen via File → Open.');
	};

	// Keep all native menu actions available in the short phone toolbar.
	// Give the phone toolbar room to reflow with enlarged text.
	const label = pin.querySelector('span');
	new ResizeObserver(() => {
		const large = parseFloat(getComputedStyle(label).fontSize) > 18;
		if (large !== document.body.classList.contains('large-menu')) {
			document.body.classList.toggle('large-menu', large);
			Layers.Base_gui.prepare_canvas();
			AppConfig.need_render = true;
		}
	}).observe(label);
	const more = $('more-menus');
	const nav = $('main_menu');
	function openMenus(value) {
		nav.classList.toggle('more', value);
		more.setAttribute('aria-expanded', value);
	}
	more.onclick = () => openMenus(!nav.classList.contains('more'));
	document.addEventListener('click', e => {
		if (!more.contains(e.target) && !nav.querySelector(".menu_dropdown")) openMenus(false);
	});
	$('redo-button').onclick = () => State.redo();
	$('tools_container').addEventListener('click', e => {
		if (e.target.closest('.item')) $('tools_container').classList.remove('active');
	});
	// Suppress only the inherited drag-and-drop hint over the canvas and layer eye.
	document.addEventListener('change', e => {
		if (e.target.id === 'file_open') $('notice').textContent = '';
	}, true);
	const chooseFile = FileOpen.open_file.bind(FileOpen);
	FileOpen.open_file = () => {
		chooseFile();
		for (const note of document.querySelectorAll('.ajs-message'))
			if (note.textContent.includes('drag and drop items into browser')) note.hidden = true;
	};
});
