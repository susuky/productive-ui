// Hirschberg's algorithm. Keep two rows of scores, even for long drafts.
function compareLines(before, after) {
    const old = before === '' ? [] : before.split('\n');
    const current = after === '' ? [] : after.split('\n');
    const rows = [];
    function scores(a, b, c, width, step) {
        let prev = new Uint32Array(width + 1);
        let next = new Uint32Array(width + 1);
        for (; a !== b; a += step) {
            for (let j = 0; j < width; j++) {
                next[j + 1] = old[a] === current[c + j * step]
                    ? prev[j] + 1 : Math.max(prev[j + 1], next[j]);
            }
            [next, prev] = [prev, next];
        }
        return prev;
    }
    function divide(a, mid, b, c, d) {
        const left = scores(a, mid, c, d - c, 1);
        const right = scores(b - 1, mid - 1, d - 1, d - c, -1);
        let best = -1, split = c;
        for (let j = c; j <= d; j++) {
            const n = left[j - c] + right[d - j];
            if (n > best) {
                best = n;
                split = j;
            }
        }
        return split;
    }
    function append(i, j) {
        const kind = i === null ? 'added' : j === null ? 'removed' : 'same';
        const text = i === null ? current[j] : old[i];
        const final = i === null ? j === current.length - 1 : i === old.length - 1;
        rows.push({old: i === null ? '' : i + 1, now: j === null ? '' : j + 1, kind, text, final});
    }
    function walk(a, b, c, d) {
        while (a < b && c < d && old[a] === current[c]) append(a++, c++);
        const end = b;
        while (a < b && c < d && old[b - 1] === current[d - 1]) { b--; d--; }
        if (a < b && c < d && b - a > 1) {
            const mid = (a + b) >> 1;
            const split = divide(a, mid, b, c, d);
            walk(a, mid, c, split);
            walk(mid, b, split, d);
        } else {
            // There is at most one old line, or one of the ranges is empty.
            const match = a < b ? current.indexOf(old[a], c) : -1;
            if (match >= c && match < d) {
                while (c < match) append(null, c++);
                append(a++, c++);
            }
            while (a < b) append(a++, null);
            while (c < d) append(null, c++);
        }
        while (b < end) append(b++, d++);
    }
    walk(0, old.length, 0, current.length);
    return rows;
}

function renderComparison(before, after) {
    const summary = document.getElementById('summary');
    const diff = document.getElementById('diff');
    const rows = compareLines(before, after);
    const changes = [];
    let added = 0, removed = 0;
    const fragment = document.createDocumentFragment();
    function part(parent, cls, text, tag = 'span') {
        const span = document.createElement(tag);
        span.className = cls;
        span.textContent = text;
        parent.appendChild(span);
        return span;
    }
    for (const [index, row] of rows.entries()) {
        const line = part(fragment, 'diff-line ' + row.kind, '', 'div');
        if (row.kind === 'added') added++;
        if (row.kind === 'removed') removed++;
        if (row.kind !== 'same' && (!index || rows[index - 1].kind === 'same')) changes.push(line);
        part(line, 'old-number', row.old);
        part(line, 'new-number', row.now);
        part(line, 'sign', row.kind === 'added' ? '+' : row.kind === 'removed' ? '−' : '');
        const code = part(line, 'source', row.text, 'code');
        if (row.kind !== 'same') {
            if (!row.text) {
                part(code, 'whitespace', row.final ? '↵ Final newline' : 'Blank line');
            } else {
                const end = row.text.match(/[ \t]+$/);
                if (end) {
                    code.textContent = row.text.slice(0, -end[0].length);
                    const whitespace = part(code, 'whitespace', end[0].replace(/ /g, '·').replace(/\t/g, '→'));
                    whitespace.title = 'Trailing whitespace';
                }
            }
        }
    }
    diff.replaceChildren(fragment);
    diff.style.setProperty('--digits', (String(rows.length).length + 1) + 'ch');
    summary.replaceChildren();
    diff.scrollTop = 0;
    if (!changes.length) {
        part(summary, 'match', 'No changes — this version matches the current draft.');
        return;
    }
    part(summary, 'removed', '− ' + removed + ' removed');
    part(summary, 'added', '+ ' + added + ' added');
    let current = 0;
    function go(index) {
        current = (index + changes.length) % changes.length;
        diff.scrollTop = changes[current].offsetTop - Math.min(60, diff.clientHeight / 4);
    }
    if (changes.length > 1) {
        for (const step of [-1, 1]) {
            const button = part(summary, 'icon', '', 'button');
            button.title = step === -1 ? 'Previous change' : 'Next change';
            button.setAttribute('aria-label', button.title);
            part(button, 'material-icons', step === -1 ? 'keyboard_arrow_up' : 'keyboard_arrow_down');
            button.onclick = () => go(current + step);
        }
    }
    go(0);
}
