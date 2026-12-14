/* miniPaint extension. Use the same layer renderer and project format as File > Export and Save As. */
window.addEventListener('load', () => {
    const get = name => document.getElementById('proof-' + name);
    const review = document.getElementById('proof');
    const bar = get('bar');
    const stage = get('stage');
    const art = get('art');
    const canvas = get('image');
    const ctx = canvas.getContext('2d');
    const slider = get('slider');
    const modes = Array.from(review.querySelectorAll('[data-view]'));
    const source = () => FileSave.build_save_canvas('PNG', 'All').canvas;
    const projectName = () => AppConfig.layers[0].name.replace(/\.[^.]+$/, '') || 'miniPaint';
    let before, after, pointer, timer;
    let split = 0.5;

    // Keep the complete miniPaint menu accessible without squeezing its labels on phones.
    const menu = document.querySelector('#main_menu .menu_bar');
    const scroll = document.getElementById('menu-scroll');
    menu.addEventListener('scroll', () => {
        const atEnd = menu.scrollLeft + menu.clientWidth >= menu.scrollWidth - 1;
        scroll.classList.toggle('previous', atEnd);
        scroll.setAttribute('aria-label', atEnd ? 'Previous menus' : 'More menus');
    });
    scroll.onclick = () => {
        menu.scrollLeft = scroll.classList.contains('previous') ? 0 : menu.scrollWidth;
    };
    const tools = document.getElementById('tools_container');
    const panels = document.querySelector('.sidebar_right');
    document.getElementById('left_mobile_menu_button').addEventListener('click', () => panels.classList.remove('active'));
    document.getElementById('mobile_menu_button').addEventListener('click', () => tools.classList.remove('active'));
    new ResizeObserver(() => FileOpen.Base_gui.GUI_information.show_size())
        .observe(document.getElementById('canvas_minipaint'));

    function notify(message) {
        clearTimeout(timer);
        const item = review.open ? get('message') : get('notice');
        item.textContent = message;
        item.hidden = false;
        timer = setTimeout(() => item.hidden = true, 3300);
    }

    function download(blob, filename) {
        if (!blob) return notify('Could not create the file. Try a smaller canvas.');
        const link = document.createElement('a');
        link.download = filename;
        link.href = URL.createObjectURL(blob);
        link.click();
        setTimeout(() => URL.revokeObjectURL(link.href), 30000);
    }

    function setPin(image) {
        before = image;
        review.classList.add('has-pin');
        bar.classList.add('has-pin');
        get('compare').title = 'Compare with pinned before';
    }

    function pinCurrent() {
        setPin(source());
        if (review.open) review.close();
        get('compare').focus({ preventScroll: true });
        notify('Before pinned. Edit, then choose Compare.');
    }

    // The bitmap is the client proof. All labels and drag controls are separate DOM elements.
    function paint() {
        const mode = review.dataset.mode;
        const w = canvas.width, h = canvas.height;
        const seam = Math.round(w * split);
        ctx.clearRect(0, 0, w, h);
        if (mode === 'before') ctx.drawImage(before, 0, 0);
        if (mode === 'after') ctx.drawImage(after, 0, 0);
        if (mode === 'split') {
            // Clip instead of drawing one side over the other. Keep transparent pixels clear.
            ctx.save();
            ctx.beginPath();
            ctx.rect(0, 0, seam, h);
            ctx.clip();
            ctx.drawImage(before, 0, 0, w, h);
            ctx.restore();
            if (seam < w) {
                ctx.drawImage(after, seam, 0, w - seam, h, seam, 0, w - seam, h);
            }
            const percent = Math.round(1000 * seam / w) / 10 + '%';
            get('line').style.left = (100 * seam / w) + '%';
            get('position').textContent = percent;
            slider.setAttribute('aria-valuenow', seam);
            slider.setAttribute('aria-valuetext', percent + ' before, ' + seam + ' pixels');
        } else {
            get('position').textContent = '';
        }
    }

    function fit() {
        if (!review.open || !after) return;
        const scale = Math.min(stage.clientWidth / canvas.width, stage.clientHeight / canvas.height);
        canvas.classList.toggle('enlarged', scale > 1);
        art.style.width = Math.round(canvas.width * scale) + 'px';
        art.style.height = Math.round(canvas.height * scale) + 'px';
    }
    new ResizeObserver(fit).observe(stage);

    function view(mode) {
        review.dataset.mode = mode;
        const bitmap = mode === 'before' ? before : after;
        if (canvas.width !== bitmap.width) canvas.width = bitmap.width;
        if (canvas.height !== bitmap.height) canvas.height = bitmap.height;
        slider.setAttribute('aria-valuemax', canvas.width);
        for (const button of modes) button.setAttribute('aria-pressed', button.dataset.view === mode);
        canvas.setAttribute('aria-label', {
            before: 'Pinned before', split: 'Before on the left, after on the right', after: 'Current artwork'
        }[mode]);
        get('size').textContent = canvas.width + ' × ' + canvas.height + ' px';
        get('name').textContent = AppConfig.layers[0].name;
        paint();
        fit();
    }

    function compare() {
        get('notice').hidden = true;
        get('message').hidden = true;
        after = source();
        if (!review.open) review.showModal();
        view(before ? 'split' : 'after');
        (before ? slider : get('first')).focus({preventScroll: true});
    }

    get('pin').onclick = get('first').onclick = pinCurrent;
    get('compare').onclick = compare;
    get('redo').onclick = () => State.redo();
    get('replace').onclick = () => {
        setPin(source());
        view('split');
        slider.focus({ preventScroll: true });
        notify('Before replaced with the current artwork.');
    };
    get('exit').onclick = () => review.close();
    review.addEventListener('close', () => {
        pointer = null;
        after = null;
        canvas.width = canvas.height = 1;
        get('compare').focus({ preventScroll: true });
    });
    for (const button of modes) {
        button.onclick = () => view(button.dataset.view);
    }

    // The editor listens for shortcuts, pointer pressure and drawing gestures on document.
    // Leave the editor selected as-is, and keep these interactions local to the review.
    for (const type of ['keydown','keyup','keypress','pointerdown','pointermove','pointerup','mousedown','mousemove','mouseup','touchstart','touchmove','touchend','touchcancel','paste','cut','copy']) {
        review.addEventListener(type, event => event.stopPropagation());
    }
    for (const type of ['keydown','keyup']) {
        bar.addEventListener(type, event => {
            if (event.key === ' ' || event.key === 'Enter') event.stopPropagation();
        });
    }
    review.addEventListener('drop', event => {
        event.preventDefault();
        event.stopPropagation();
    });
    review.addEventListener('keydown', event => {
        if (event.key === 'Escape') {
            event.preventDefault();
            review.close();
        }
    });

    function move(column) {
        split = Math.max(0, Math.min(canvas.width, Math.round(column))) / canvas.width;
        paint();
    }

    function drag(event) {
        if (pointer !== event.pointerId) return;
        const box = canvas.getBoundingClientRect();
        move((event.clientX - box.left) * canvas.width / box.width);
    }
    slider.addEventListener('pointerdown', event => {
        if (event.button !== 0 || !event.isPrimary) return;
        pointer = event.pointerId;
        slider.setPointerCapture(pointer);
        slider.focus({ preventScroll: true });
        drag(event);
    });
    slider.addEventListener('pointermove', drag);
    slider.addEventListener('pointerup', event => {
        drag(event);
        if (event.pointerId === pointer) pointer = null;
    });
    slider.addEventListener('lostpointercapture', () => pointer = null);
    slider.addEventListener('keydown', event => {
        const w = canvas.width;
        const x = Math.round(w * split);
        const step = event.shiftKey ? 10 : 1;
        const positions = {
            Home: 0, End: w,
            ArrowLeft: x - step, ArrowRight: x + step,
            ArrowDown: x - step, ArrowUp: x + step,
            PageDown: x - w / 10, PageUp: x + w / 10
        };
        if (!Object.hasOwn(positions, event.key)) return;
        event.preventDefault();
        move(positions[event.key]);
    });

    get('download').onclick = () => {
        view('split');
        const name = projectName() + '-split.png';
        canvas.toBlob(blob => download(blob, name), 'image/png');
    };

    // Save an extended copy, never alter the native Save As JSON or current layers.
    get('save').onclick = () => {
        const data = JSON.parse(FileSave.export_as_json());
        data.miniPaintComparison = {
            before: before.toDataURL('image/png'),
            split,
            transparency: AppConfig.TRANSPARENCY
        };
        download(new Blob([JSON.stringify(data)], {type:'application/json'}), projectName() + '.comparison.json');
        notify('Comparison saved with editable layers.');
    };

    // The normal File > Open picker and drag-and-drop both delegate to load_json.
    const nativeOpen = FileOpen.load_json.bind(FileOpen);
    FileOpen.load_json = async function (value) {
        try {
            const data = typeof value === 'string' ? JSON.parse(value) : value;
            const pin = data.miniPaintComparison;
            if (!pin) return await nativeOpen(data);
            const image = new Image();
            image.src = pin.before;
            await image.decode();
            const saved = document.createElement('canvas');
            saved.width = image.naturalWidth;
            saved.height = image.naturalHeight;
            saved.getContext('2d').drawImage(image, 0, 0);
            await nativeOpen(data);
            if (typeof pin.transparency === 'boolean') {
                AppConfig.TRANSPARENCY = pin.transparency;
                FileOpen.Base_gui.render_canvas_background('canvas_minipaint');
            }
            split = pin.split;
            setPin(saved);
            if (review.open) compare();
            else notify('Comparison restored. Choose Compare to review.');
        } catch (error) {
            notify('Could not open this project. Choose a miniPaint JSON file.');
        }
    };
    get('open').onclick = () => get('file').click();
    get('file').onchange = async event => {
        const file = event.target.files[0];
        if (!file) return;
        event.target.value = '';
        try {
            const data = JSON.parse(await file.text());
            if (!data.miniPaintComparison) {
                notify('Choose a .comparison.json file made with Save comparison.');
                return;
            }
            await FileOpen.load_json(data);
        } catch (error) {
            notify('Could not read this file. Choose a .comparison.json file.');
        }
    };
});
