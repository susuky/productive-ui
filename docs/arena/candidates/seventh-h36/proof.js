// The comparison is a view of native miniPaint renders. It never creates a layer or action.
window.addEventListener('load', () => {
	'use strict';
	const $ = id => document.getElementById('proof-' + id);
	const review = document.getElementById('proof');
	const slider = $('slider'), screen = $('image'), button = $('toggle');
	const confirm = $('confirm'), picker = $('picker');
	const snapshot = () => FileSave.build_save_canvas('PNG', 'All').canvas;
	let before, after, pinnedPNG, position = .5, mode = 'split';
	let timer, pointer = null;

	function notify(message, persistent = false) {
		const target = review.open ? $('feedback') : $('toast');
		clearTimeout(timer);
		target.textContent = message;
		target.hidden = false;
		if (!persistent) timer = setTimeout(() => target.hidden = true, 3200);
	}
	function setPin(canvas, png = null) {
		before = canvas;
		pinnedPNG = png;
		button.classList.add('pinned');
		button.querySelector('span').textContent = 'Compare';
		button.title = 'Compare pinned before with current artwork';
		button.setAttribute('aria-haspopup', 'dialog');
	}

	// miniPaint reads the original info, layers, user_fonts and data unchanged.
	// Keep the extra PNG outside the editable layer stack. Cache it until re-pinned.
	const saveJSON = FileSave.export_as_json.bind(FileSave);
	FileSave.export_as_json = function () {
		const source = saveJSON();
		if (!before) return source;
		const project = JSON.parse(source);
		pinnedPNG ??= before.toDataURL('image/png');
		project.comparison = {before: pinnedPNG, split: position};
		return JSON.stringify(project, null, '\t');
	};
	const openJSON = FileOpen.load_json.bind(FileOpen);
	FileOpen.load_json = async function (input) {
		let project;
		try {
			project = typeof input === 'string' ? JSON.parse(input) : input;
			if (!project?.info || !Array.isArray(project.layers) || !project.layers.length) throw Error();
		} catch {
			notify('Choose a miniPaint project saved as JSON.');
			return;
		}
		const saved = project.comparison;
		let pinned;
		if (saved) {
			try {
				if (!saved.before?.startsWith('data:image/png;base64,') ||
					!Number.isFinite(saved.split) || saved.split < 0 || saved.split > 1) throw Error();
				const image = new Image();
				image.src = saved.before;
				await image.decode();
				pinned = document.createElement('canvas');
				pinned.width = image.naturalWidth;
				pinned.height = image.naturalHeight;
				pinned.getContext('2d').drawImage(image, 0, 0);
			} catch {
				notify('The pinned image could not be read. Choose another project.');
				return;
			}
		}
		await openJSON(project);
		FileOpen.Base_gui.GUI_information.show_size();
		if (pinned) {
			position = saved.split;
			setPin(pinned, saved.before);
			notify('Project opened with pinned before and split.');
		}
	};
	$('open').onclick = () => picker.click();
	picker.onchange = async event => {
		if (picker.files.length) await FileOpen.open_handler(event);
		picker.value = '';
	};
	button.onclick = () => {
		$('toast').hidden = true;
		if (!before) {
			setPin(snapshot());
			notify('Before pinned. Edit, then choose Compare.');
			return;
		}
		after = snapshot();
		$('name').textContent = AppConfig.layers[0].name;
		$('size').textContent = after.width + ' × ' + after.height;
		$('export-size').textContent = after.width + ' × ' + after.height + ' px';
		const keyboard = button.matches(':focus-visible');
		review.showModal();
		show('split');
		if (keyboard) slider.focus({preventScroll:true});
	};
	$('edit').onclick = () => review.close();
	review.addEventListener('close', event => {
		if (event.target !== review) return;
		after = null;
		pointer = null;
		screen.width = screen.height = 1;
		$('feedback').hidden = true;
		button.focus({preventScroll:true});
	});

	// Keep document-level tools and shortcuts idle while the modal owns input.
	for (const event of ['mousedown','mouseup','mousemove','touchstart','touchmove','touchend',
		'touchcancel','wheel','keydown','keyup','keypress','paste','click','dblclick']) {
		review.addEventListener(event, e => e.stopPropagation());
	}
	review.addEventListener('drop', event => { event.preventDefault(); event.stopPropagation(); });
	review.addEventListener('keydown', event => {
		if (event.key === 'Escape') {
			event.preventDefault();
			(confirm.open ? confirm : review).close();
		}
	});

	// Split only at whole source pixels. Both regions are drawn into cleared,
	// non-overlapping rectangles, so transparent pixels stay transparent.
	const column = () => Math.round(position * after.width);
	function paint(canvas, view) {
		const current = view === 'before' ? before : after;
		const {width, height} = current;
		if (canvas.width !== width) canvas.width = width;
		if (canvas.height !== height) canvas.height = height;
		const ctx = canvas.getContext('2d');
		ctx.clearRect(0, 0, width, height);
		if (view !== 'split') {
			ctx.drawImage(current, 0, 0);
			return;
		}
		const x = column();
		if (x > 0) {
			ctx.save();
			ctx.beginPath();
			ctx.rect(0, 0, x, height);
			ctx.clip();
			ctx.drawImage(before, 0, 0, width, height);
			ctx.restore();
		}
		if (x < width) ctx.drawImage(after, x, 0, width - x, height, x, 0, width - x, height);
	}
	function draw() {
		paint(screen, mode);
		const x = column(), percent = x / after.width * 100;
		$('line').style.left = percent + '%';
		slider.setAttribute('aria-valuemax', after.width);
		slider.setAttribute('aria-valuenow', x);
		slider.setAttribute('aria-valuetext', x + ' pixels from the left, ' + Math.round(percent) + '%');
		$('readout').textContent = x + ' px  ·  ' + Math.round(percent) + '%';
	}
	function fit() {
		if (!review.open) return;
		const room = $('stage');
		review.classList.toggle('compact', room.clientWidth < 17 * parseFloat(getComputedStyle(review).fontSize));
		const scale = Math.min((room.clientWidth - 40) / screen.width,
			(room.clientHeight - 54) / screen.height);
		const frame = $('frame');
		frame.style.width = Math.max(1, Math.floor(screen.width * scale)) + 'px';
		frame.style.height = Math.max(1, Math.floor(screen.height * scale)) + 'px';
		frame.classList.toggle('enlarged', scale > 1.5);
		frame.classList.toggle('narrow', frame.clientWidth < 164);
	}
	new ResizeObserver(fit).observe($('stage'));
	function show(view) {
		mode = view;
		review.dataset.mode = view;
		for (const b of $('views').children) b.setAttribute('aria-pressed', b.dataset.view === view);
		screen.setAttribute('aria-label', {before:'Pinned before',after:'Current artwork',
			split:'Pinned before on the left, current artwork on the right'}[view]);
		draw();
		fit();
	}
	for (const b of $('views').children) b.onclick = () => show(b.dataset.view);
	function move(x) {
		position = Math.min(after.width, Math.max(0, Math.round(x))) / after.width;
		draw();
	}
	function point(event) {
		const rect = slider.getBoundingClientRect();
		move((event.clientX - rect.left) * after.width / rect.width);
	}
	slider.onpointerdown = event => {
		if (!event.isPrimary || event.button !== 0) return;
		pointer = event.pointerId;
		slider.setPointerCapture(pointer);
		slider.focus({preventScroll:true});
		point(event);
	};
	slider.onpointermove = event => { if (event.pointerId === pointer) point(event); };
	slider.onpointerup = event => {
		if (event.pointerId === pointer) {
			point(event);
			pointer = null;
		}
	};
	slider.onlostpointercapture = slider.onpointercancel = () => pointer = null;
	slider.onkeydown = event => {
		const x = column(), step = event.shiftKey ? 10 : 1;
		const values = {Home:0, End:after.width, ArrowLeft:x-step, ArrowRight:x+step,
			ArrowDown:x-step, ArrowUp:x+step, PageUp:x+10, PageDown:x-10};
		if (Object.hasOwn(values, event.key)) {
			event.preventDefault();
			move(values[event.key]);
		}
	};
	$('left').onclick = () => move(column()-1);
	$('right').onclick = () => move(column()+1);

	function thumbnail(target, source) {
		const scale = Math.min(300 / source.width, 220 / source.height);
		target.width = Math.max(1, Math.round(source.width * scale));
		target.height = Math.max(1, Math.round(source.height * scale));
		target.getContext('2d').drawImage(source, 0, 0, target.width, target.height);
	}
	$('repin').onclick = () => {
		thumbnail($('old'), before);
		thumbnail($('new'), after);
		confirm.showModal();
	};
	$('cancel').onclick = () => confirm.close();
	$('replace').onclick = () => {
		setPin(after);
		confirm.close();
		review.close();
		notify('New before pinned. Continue editing.');
	};

	function download(blob, suffix) {
		const a = document.createElement('a');
		a.download = (AppConfig.layers[0].name.replace(/\.[^.]+$/, '') || 'miniPaint') + suffix;
		a.href = URL.createObjectURL(blob);
		a.click();
		setTimeout(() => URL.revokeObjectURL(a.href), 30000);
	}
	$('save').onclick = () => {
		try {
			const blob = new Blob([FileSave.export_as_json()], {type:'application/json'});
			download(blob, '-project.json');
			notify('Use Open to restore the JSON on another device.');
		} catch {
			notify('Project could not be saved. Try Save project again.', true);
		}
	};
	$('export').onclick = async () => {
		try {
			const split = mode === 'split' ? screen : document.createElement('canvas');
			if (split !== screen) paint(split, 'split');
			const blob = await FileSave.encode(split, 'PNG', 1);
			download(blob, '-split.png');
			notify('Split PNG exported at original size.');
		} catch {
			notify('PNG export failed. Try Export split PNG again.', true);
		}
	};
});
