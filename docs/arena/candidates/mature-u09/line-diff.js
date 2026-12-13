// Align complete Markdown lines. A final LF adds an empty last line, so it
// participates in the comparison, as do spaces at the end of each line.
function lineDiff(before, after) {
    const a = before.length ? before.split('\n') : [];
    const b = after.length ? after.split('\n') : [];
    const rows = [];

    // Hirschberg's algorithm: retain one row of LCS lengths per direction.
    function lengths(a0, a1, b0, b1, backwards) {
        const width = b1 - b0;
        const scores = new Uint32Array(width + 1);
        for (let i = 0; i < a1 - a0; i++) {
            const line = a[backwards ? a1 - i - 1 : a0 + i];
            let diagonal = 0;
            for (let j = 1; j <= width; j++) {
                const up = scores[j];
                scores[j] = line === b[backwards ? b1 - j : b0 + j - 1]
                    ? diagonal + 1 : Math.max(scores[j - 1], up);
                diagonal = up;
            }
        }
        return scores;
    }

    function align(a0, a1, b0, b1) {
        while (a0 < a1 && b0 < b1 && a[a0] === b[b0]) {
            rows.push({ old: a0 + 1, now: b0 + 1, text: a[a0] });
            a0++;
            b0++;
        }
        const end = a1;
        while (a0 < a1 && b0 < b1 && a[a1 - 1] === b[b1 - 1]) {
            a1--;
            b1--;
        }
        if (a0 === a1 || b0 === b1) {
            for (let i = a0; i < a1; i++) rows.push({ old: i + 1, text: a[i] });
            for (let j = b0; j < b1; j++) rows.push({ now: j + 1, text: b[j] });
        } else if (a1 - a0 === 1) {
            const match = b.indexOf(a[a0], b0);
            if (match < 0 || match >= b1) {
                rows.push({ old: a0 + 1, text: a[a0] });
                align(a1, a1, b0, b1);
            } else {
                align(a0, a0, b0, match);
                rows.push({ old: a0 + 1, now: match + 1, text: a[a0] });
                align(a1, a1, match + 1, b1);
            }
        } else {
            const mid = Math.floor((a0 + a1) / 2);
            const left = lengths(a0, mid, b0, b1, false);
            const right = lengths(mid, a1, b0, b1, true);
            let split = 0;
            for (let k = 1; k <= b1 - b0; k++) {
                if (left[k] + right[b1 - b0 - k] > left[split] + right[b1 - b0 - split]) split = k;
            }
            align(a0, mid, b0, b0 + split);
            align(mid, a1, b0 + split, b1);
        }
        for (let i = a1; i < end; i++) {
            rows.push({ old: i + 1, now: b1 + 1 + i - a1, text: a[i] });
        }
    }

    align(0, a.length, 0, b.length);
    return rows;
}
