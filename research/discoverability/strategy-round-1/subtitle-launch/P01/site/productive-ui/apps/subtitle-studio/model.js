'use strict'
const VTT = (() => {
  function parseTime(input) {
    const parts = /^(?:(\d{2,}):)?([0-5]\d):([0-5]\d)\.(\d{3})$/.exec(input.trim())
    if (!parts) throw Error('Use 00:03.100 or 00:00:03.100 for a time.')
    const ms = (+(parts[1] || 0) * 3600 + +parts[2] * 60 + +parts[3]) * 1000 + +parts[4]
    if (!Number.isSafeInteger(ms)) throw Error('Time is too large.')
    return ms
  }
  const pad = (n, size = 2) => String(n).padStart(size, '0')
  function format(ms, full = false) {
    const seconds = Math.floor(ms / 1000)
    const hours = Math.floor(seconds / 3600)
    return (hours || full ? pad(hours) + ':' : '') + pad(Math.floor(seconds / 60) % 60) +
      ':' + pad(seconds % 60) + '.' + pad(ms % 1000, 3)
  }
  function check(cue) {
    if (!Number.isSafeInteger(cue.start) || cue.start < 0) throw Error('Start at 00:00.000 or later.')
    if (!Number.isSafeInteger(cue.end) || cue.end <= cue.start) throw Error('End must be after start.')
  }
  function parse(content, name) {
    const [header, ...blocks] = content.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n').trimEnd().split(/\n{2,}/)
    if (!/^WEBVTT(?:[ \t\n]|$)/.test(header) || header.includes('-->')) throw Error('Choose a WebVTT file starting with WEBVTT and a blank line.')
    const cues = [], extras = []
    for (const block of blocks) {
      if (/^(NOTE|STYLE|REGION)(\s|$)/.test(block)) { extras.push(block); continue }
      const lines = block.split('\n')
      const id = lines[0].includes('-->') ? '' : lines.shift()
      const times = /^(\S+)\s+-->\s+(\S+)(.*)$/.exec(lines.shift()?.trim())
      if (!times || lines.some(line => line.includes('-->'))) throw Error('Check the time line and blank lines at cue ' + (cues.length + 1) + '.')
      const cue = { id, start: parseTime(times[1]), end: parseTime(times[2]), settings: times[3], text: lines.join('\n') }
      check(cue)
      cues.push(cue)
    }
    if (!cues.length) throw Error('No timed captions in this file. Choose another WebVTT file.')
    return { name, header, extras, cues, selected: 0 }
  }
  function encode(track) {
    const blocks = [track.header, ...track.extras]
    for (const cue of [...track.cues].sort((a,b) => a.start - b.start)) {
      check(cue)
      if (!cue.text.trim() || /\n\s*\n|-->/.test(cue.text) || /^\n|\n$/.test(cue.text))
        throw Error('Check cue ' + (track.cues.indexOf(cue) + 1) + ' for empty lines or the arrow -->.')
      blocks.push((cue.id ? cue.id + '\n' : '') + format(cue.start, true) + ' --> ' + format(cue.end, true) + cue.settings + '\n' + cue.text)
    }
    return blocks.join('\n\n') + '\n'
  }
  return {parseTime, format, check, parse, encode}
})()
