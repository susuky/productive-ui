from pathlib import Path
p=Path('site/versions.js')
s=p.read_text()
s=s.replace("  function summary(text,draft) {","""  function summary(record,draft) {
    const text = record.text;""")
s=s.replace("""    const changed = lines.findIndex((line,i) => line !== draft.split('\\n')[i]);""","""    // Same-name saves are easiest to distinguish at their first differing line.
    const sibling = versions.find(item => item.name === record.name && item.text !== text);
    const compareTo = (sibling ? sibling.text : draft).split('\\n');
    const changed = lines.findIndex((line,i) => line !== compareTo[i]);""")
s=s.replace("summary(record.text,draft)","summary(record,draft)")
s=s.replace("    const rows = compare(before, draft);","""    const rows = compare(before, draft);
    const lastBefore = before.split('\\n').length;
    const lastDraft = draft.split('\\n').length;""")
s=s.replace("n === full.split('\\n').length", "n === (entry.old ? lastBefore : lastDraft)")
s=s.replace("  function notify(text, action, callback) {","  let noticeTimer;\n  function notify(text, action, callback) {\n    clearTimeout(noticeTimer);")
s=s.replace("    notice.hidden = false;","    notice.hidden = false;\n    if (!action) noticeTimer = setTimeout(() => { notice.hidden = true; }, 3600);")
s=s.replace("    if (!versions.length && !narrow.matches) nameInput.focus();","    if (!narrow.matches) nameInput.focus();")
s=s.replace("  function openVersions() {\n    versions", "  function openVersions() {\n    if ($('undo').hidden) $('notice').hidden = true;\n    versions")
s=s.replace("""        part('p','', 'Replace the current draft and all ' + versionCount(readVersions().length) +
          ' in this browser with the draft and ' + versionCount(pendingFile.versions.length) + ' from '),
        part('strong','filename',file.name),
        part('p','', 'Your Browser Save will stay unchanged.')""","""        part('strong','filename',file.name),
        part('p','', 'This file contains a draft and ' + versionCount(pendingFile.versions.length) + '.'),
        part('p','', 'It will replace your current draft and ' +
          (readVersions().length ? 'all ' + versionCount(readVersions().length) : 'the version list') + ' in this browser.'),
        part('p','', 'Your Browser Save will stay unchanged.')""")
s=s.replace("  function returnToEditor() {","""  function returnToEditor() {""")
s=s.replace("  $('restore').onclick", "  $('restore').onclick")
p.write_text(s)
p=Path('site/index.html')
s=p.read_text().replace('>Save current draft</label>','>Version name</label>').replace('placeholder="Version name"','placeholder="e.g. Approved"').replace('>Replace draft &amp; versions</button>','>Replace</button>')
s=s.replace('id="version-name" aria-label="Version name"','id="version-name"')
p.write_text(s)
p=Path('output/workflow.mjs')
s=p.read_text().replace("await snap(p,'phone-confirm');","await p.waitForSelector('#replace');await snap(p,'phone-confirm');")
s=s.replace("await snap(p,'phone-duplicates');","await snap(p,'phone-duplicates');assert.match(await p.locator('.record').last().innerText(),/Friday/);assert.match(await p.locator('.record').first().innerText(),/Saturday/);")
p.write_text(s)

