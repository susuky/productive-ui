'use strict'
const VTT = (() => {
  const escapeText = text => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('-->', '--&gt;')
  const plain = payload => new VTTCue(0, 1, payload).getCueAsHTML().textContent
  function payload(cue) {
    return typeof cue.payload === 'string' && plain(cue.payload) === cue.text
      ? cue.payload.replaceAll('-->', '--&gt;') : escapeText(cue.text)
  }
  function restoreCue(cue) {
    if (Object.hasOwn(cue, 'payload')) return
    // Earlier projects stored editor text and WebVTT markup in the same field.
    // Recover literal less-than signs while retaining recognized cue tags.
    const old = cue.text.replace(/<(?!(?:\/?(?:c|i|b|u|ruby|rt|v|lang)(?:[.\s>])|(?:\d{2,}:)?[0-5]\d:[0-5]\d\.\d{3}>))/g, '&lt;')
    cue.payload = old
    cue.text = plain(old)
  }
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
  function shiftPayload(cue, delta) {
    if (typeof cue.payload !== 'string') return
    cue.payload = cue.payload.replace(/<((?:\d{2,}:)?[0-5]\d:[0-5]\d\.\d{3})>/g,
      (_, time) => '<' + format(parseTime(time) + delta, true) + '>')
  }
  function check(cue) {
    if (!Number.isSafeInteger(cue.start) || cue.start < 0) throw Error('Start at 00:00.000 or later.')
    if (!Number.isSafeInteger(cue.end) || cue.end <= cue.start) throw Error('End must be after start.')
  }
  function parseSRT(content, name) {
    const blocks = content.replace(/^\uFEFF/, '').replace(/\r\n?/g,'\n').trim().split(/\n[ \t]*\n+/)
    const cues = blocks.map((block,i) => {
      const lines = block.split('\n')
      const id = /^\d+$/.test(lines[0].trim()) ? lines.shift().trim() : ''
      const times = /^(\d{2,}:[0-5]\d:[0-5]\d,\d{3})\s+-->\s+(\d{2,}:[0-5]\d:[0-5]\d,\d{3})$/.exec(lines.shift()?.trim())
      const text = lines.join('\n')
      if (!times || !text.trim())
        throw Error('Check SRT cue ' + (i+1) + '. Use 00:00:03,100 --> 00:00:05,600 and a caption.')
      const raw = text.split(/(<\/?[biu]>)/gi).map(part => /^<\/?[biu]>$/i.test(part) ? part.toLowerCase() : escapeText(part)).join('')
      const cue = {id, start:parseTime(times[1].replace(',','.')), end:parseTime(times[2].replace(',','.')), settings:'', text:plain(raw), payload:raw}
      check(cue)
      return cue
    })
    return {name, header:'WEBVTT', extras:[], cues, selected:0}
  }
  const hasTiming = block => block.split('\n').slice(0, 2).some(line =>
    /^(?:\d{2,}:)?[0-5]\d:[0-5]\d\.\d{3}[ \t]+-->[ \t]+(?:\d{2,}:)?[0-5]\d:[0-5]\d\.\d{3}(?:[ \t]|$)/.test(line.trim()))
  function parse(content, name) {
    if (/\.srt$/i.test(name)) return parseSRT(content, name)
    const [header, ...blocks] = content.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n').trimEnd().split(/\n{2,}/)
    if (!/^WEBVTT(?:[ \t\n]|$)/.test(header) || header.includes('-->')) throw Error('Choose a WebVTT file starting with WEBVTT and a blank line.')
    const cues = [], extras = []
    for (const block of blocks) {
      if (!hasTiming(block) && (/^NOTE(?:[ \t\n]|$)/.test(block) || /^(STYLE|REGION)[ \t]*(?:\n|$)/.test(block))) { extras.push(block); continue }
      const lines = block.split('\n')
      const id = lines[0].includes('-->') ? '' : lines.shift()
      const times = /^(\S+)\s+-->\s+(\S+)(.*)$/.exec(lines.shift()?.trim())
      if (!times || lines.some(line => line.includes('-->'))) throw Error('Check the time line and blank lines at cue ' + (cues.length + 1) + '.')
      const raw = lines.join('\n')
      const cue = { id, start: parseTime(times[1]), end: parseTime(times[2]), settings: times[3], text: plain(raw), payload: raw }
      check(cue)
      cues.push(cue)
    }
    if (!cues.length) throw Error('No timed captions in this file. Choose another WebVTT file.')
    return { name, header, extras, cues, selected: 0 }
  }
  function restoreTrack(track) {
    const recovered = track.extras.filter(hasTiming)
    if (!recovered.length) return
    const selected = track.cues[track.selected]
    // Older projects kept timed NOTE/STYLE/REGION cues among metadata blocks.
    for (const block of recovered) track.cues.push(...parse('WEBVTT\n\n' + block, 'restored.vtt').cues)
    track.extras = track.extras.filter(block => !hasTiming(block))
    track.cues.sort((a, b) => a.start - b.start)
    track.selected = Math.max(0, track.cues.indexOf(selected))
  }
  function encode(track, srt = false) {
    const blocks = srt ? [] : [track.header, ...track.extras]
    const stamp = ms => format(ms, true).replace('.', ',')
    for (const cue of [...track.cues].sort((a,b) => a.start - b.start)) {
      check(cue)
      if (!cue.text.trim() || /\n\s*\n/.test(cue.text) || /^\n|\n$/.test(cue.text))
        throw Error('Check cue ' + (track.cues.indexOf(cue) + 1) + ' for empty lines.')
      if (srt) {
        const text = cue.text
        if (!text || /\n\s*\n/.test(text)) throw Error('Check the plain text in cue ' + (track.cues.indexOf(cue)+1) + '.')
        blocks.push([blocks.length + 1, stamp(cue.start) + ' --> ' + stamp(cue.end), text].join('\n'))
        continue
      }
      blocks.push((cue.id ? cue.id + '\n' : '') + format(cue.start, true) + ' --> ' + format(cue.end, true) + cue.settings + '\n' + payload(cue))
    }
    return blocks.join('\n\n') + '\n'
  }
  return {parseTime, format, check, parse, encode, restoreCue, restoreTrack, shiftPayload}
})()
