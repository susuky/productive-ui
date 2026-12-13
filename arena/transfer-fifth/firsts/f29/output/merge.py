from pathlib import Path
src=Path('input/baseline/log.js').read_text()
src=src[:src.index('function draw()')] + Path('output/draw.js').read_text() + '\n' + src[src.index('function persist'):]
src=src.replace("  selected = id\n  draw()", "  selected = id\n  onlyAlerts = false\n  draw()")
src=src.replace("  selected = meter.value", "  selected = meter.value\n  onlyAlerts = false")
src=src.replace("  editor.showModal()", "  preview()\n  editor.showModal()\n  editor.scrollTop = 0")
src=src.replace("  byId('newId').required = byId('newName').required = !target.value", "  byId('newId').required = byId('newName').required = !target.value\n  preview()")
src=src.replace("byId('entry').oninput = () => { byId('error').textContent = '' }", """byId('entry').oninput = event => {
  byId('error').textContent = ''
  if (['at', 'total'].includes(event.target.id)) preview()
}""")
src=src.replace('const row = { id, meterId,', 'const row = { ...editing, id, meterId,')
src=src.replace("change({ meters, readings },", "change({ ...book, meters, readings },")
src=src.replace('function download(name, content, type) {', """const fileToggle = byId('fileToggle')
const files = byId('files')
function setFiles(open) {
  fileToggle.setAttribute('aria-expanded', String(open))
  files.classList.toggle('open', open)
}
fileToggle.onclick = () => setFiles(!files.classList.contains('open'))
document.addEventListener('click', event => {
  if (!fileToggle.contains(event.target)) setFiles(false)
})
document.addEventListener('focusin', event => {
  if (!fileToggle.contains(event.target) && !files.contains(event.target)) setFiles(false)
})
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && files.classList.contains('open')) {
    setFiles(false)
    fileToggle.focus()
  }
})
function download(name, content, type) {""")
Path('site/log.js').write_text(src)
