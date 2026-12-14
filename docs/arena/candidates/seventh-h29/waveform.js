'use strict';
const wave = $('#waveform'), overview = $('#overview'), selection = $('#selection')
let envelope, samples, span, origin = 0, drag = null

function initWave(data) {
  envelope = data
  span = matchMedia('(max-width:680px)').matches ? 5000 : duration()
  $('#zoom').onchange = () => {
    span = Number($('#zoom').value)
    frameSelection(false)
    drawWave()
  }
  new ResizeObserver(() => {if (!drag) drawWave()}).observe(wave)
  // The supplied mono WAV is 16-bit PCM with a 44-byte header. Draw the
  // sampled signal inside the 20 ms peak envelope for closer inspection.
  fetch('recording.wav').then(r => r.arrayBuffer()).then(buffer => {
    samples = new Int16Array(buffer,44)
    if (!drag) drawWave()
  })
}

function setOrigin(t) { origin = clamp(t,0,duration()-span) }

function frameSelection(expand = true) {
  const r = selected()
  if (!r) {setOrigin(audio.currentTime*1000 - span/2);return}
  if (expand && r.endMs-r.startMs > span * .92) {
    const widths = [500,1000,2000,5000,10000,20000]
    span = widths.find(s => s >= (r.endMs-r.startMs)/.85) ?? duration()
  }
  setOrigin((r.startMs + r.endMs - span)/2)
}

function prepare(canvas) {
  const w = canvas.clientWidth,h = canvas.clientHeight,dpr = window.devicePixelRatio
  if (canvas.width !== Math.round(w*dpr)) canvas.width = Math.round(w*dpr)
  if (canvas.height !== Math.round(h*dpr)) canvas.height = Math.round(h*dpr)
  const ctx = canvas.getContext('2d')
  ctx.setTransform(dpr,0,0,dpr,0,0)
  ctx.clearRect(0,0,w,h)
  return {ctx,w,h}
}

function paintSignal(canvas,from,range,r,mini = false) {
  const {ctx,w,h} = prepare(canvas)
  if (!w || !h) return
  const top = mini ? 0 : parseInt(getComputedStyle(wave).getPropertyValue('--ruler'))
  const center = mini ? h/2 : top + (h-top)*.55
  const maxHeight = mini ? h*.41 : (h-top)*.31
  const mobile = w < 550
  if (!mini) {
    const steps = [50,100,200,250,500,1000,2000,5000,10000]
    const interval = steps.find(s => w * s / range >= (mobile ? 52 : 82))
    ctx.font = (mobile ? 10 : 12) + 'px ' + getComputedStyle(document.body).getPropertyValue('--mono')
    ctx.textBaseline = 'top'
    for (let ms = Math.ceil(from/(interval/4))*(interval/4);ms <= from+range;ms += interval/4) {
      const x = (ms-from)/range*w
      const major = !(ms % interval)
      ctx.fillStyle = major ? '#89a79f' : '#50746c'
      ctx.fillRect(Math.min(w-1,Math.floor(x)),top-(major?12:9),1,major?7:4)
      if (!major) continue
      ctx.fillStyle = '#97d6bd21'
      ctx.fillRect(Math.floor(x),top,1,h-top)
      const precision = interval % 1000 === 0 ? 0 : interval % 100 === 0 ? 1 : 2
      const label = '0:'+(ms/1000).toFixed(precision).padStart(precision ? 3 + precision : 2,'0')
      const textWidth = ctx.measureText(label).width
      ctx.fillStyle = '#b5ccc4'
      ctx.fillText(label,clamp(x-textWidth/2,0,w-textWidth),1)
    }
  }
  const stride = mini ? 2 : (mobile ? 3 : 3.7)
  ctx.lineCap = 'round'
  ctx.lineWidth = mini ? 1 : (mobile ? 1.7 : 2.2)
  for (let x = 1;x <= w;x += stride) {
    const ms = from + x / w * range
    const a = Math.floor(ms / envelope.intervalMs)
    const b = Math.min(Math.ceil((ms + stride/w*range) / envelope.intervalMs),envelope.peaks.length)
    let peak = 0
    for (let i = a;i < b;i++) peak = Math.max(peak,envelope.peaks[i])
    const inside = r && ms >= r.startMs && ms <= r.endMs
    const size = Math.max(.8,peak/.60 * maxHeight)
    ctx.strokeStyle = inside ? '#ffc970' : mini ? '#80c7ac' : '#6bc4a8'
    ctx.beginPath()
    ctx.moveTo(x,center-size)
    ctx.lineTo(x,center+size)
    ctx.stroke()
    if (!mini && samples && size > 3) {
      const detail = Math.min(size,Math.abs(samples[Math.floor(ms * 8)] / 32768) / .60 * maxHeight)
      ctx.strokeStyle = inside ? '#ffe8b8' : '#adf5d9'
      ctx.beginPath()
      ctx.moveTo(x,center-detail)
      ctx.lineTo(x,center+detail)
      ctx.stroke()
    }
  }
}

function slider(node,label,value,min,max,text) {
  node.setAttribute('aria-label',label)
  node.setAttribute('aria-valuemin',min)
  node.setAttribute('aria-valuemax',max)
  node.setAttribute('aria-valuenow',value)
  node.setAttribute('aria-valuetext',text)
  node.title = label + ' · ' + text
}

function drawWave(change) {
  if (!envelope) return
  const r = change || selected()
  const width = wave.clientWidth
  const x = ms => (ms-origin) / span * width
  const visible = ms => ms >= origin && ms <= origin+span
  $('#zoom').value = String(span)
  overview.hidden = span === duration()
  if (!overview.hidden) {
    paintSignal($('#overview canvas'),0,duration(),r,true)
    $('#window').style.left = origin / duration()*100 + '%'
    $('#window').style.width = span / duration()*100 + '%'
  }
  paintSignal($('#peaks'),origin,span,r)
  const bands = $('#bands')
  bands.replaceChildren()
  // Put the selected ID first. Use free space inside overlapping intervals
  // before placing a neighboring ID in the second row.
  const labels = [[],[]]
  const records = r ? [r,...session.regions.filter(item => item.id !== r.id)] : session.regions
  for (const record of records) {
    const active = record.id === r?.id
    const region = active ? r : record
    if (region.endMs < origin || region.startMs > origin+span) continue
    const band = rowNode('div','',active ? 'band active' : 'band')
    const a = clamp(x(region.startMs),0,width)
    const b = clamp(x(region.endMs),0,width)
    band.dataset.id = region.id
    band.title = region.id + ' · ' + region.label + ' · ' + region.startMs + '–' + region.endMs + ' ms'
    band.style.left = Math.min(a,width-2)+'px'
    band.style.width = Math.max(2,b-a)+'px'
    if (active || b-a >= 28) {
      const spacing = width < 550 ? 34 : 42
      const center = clamp((a+b)/2,spacing/2,width-spacing/2)
      for (const [lane,used] of labels.entries()) {
        const choices = [center,...used.flatMap(px => [px+spacing,px-spacing])]
        choices.sort((x,y) => Math.abs(x-center)-Math.abs(y-center))
        const px = choices.find(px => px >= spacing/2 && px <= width-spacing/2 &&
          (px === center || (px >= a+8 && px <= b-8)) && used.every(old => Math.abs(px-old) >= spacing-.1))
        if (px === undefined) continue
        const label = rowNode('span',record.id)
        label.style.left = (px - a - 1) + 'px'
        if (lane) label.style.top = '23px'
        used.push(px)
        band.append(label)
        break
      }
    }
    bands.append(band)
  }
  selection.hidden = !(r && r.startMs <= origin+span && r.endMs >= origin)
  if (!selection.hidden) {
    const a = clamp(x(r.startMs),0,width), b = clamp(x(r.endMs),0,width)
    selection.style.left = Math.min(a,width-2)+'px'
    selection.style.width = Math.max(2,b-a)+'px'
    selection.classList.toggle('narrow',b-a < 66)
    $('#left').hidden = !visible(r.startMs)
    $('#right').hidden = !visible(r.endMs)
    slider($('#move'),'Move ' + r.id,r.startMs,0,duration() - (r.endMs-r.startMs),r.startMs + '–' + r.endMs + ' ms')
    slider($('#left'),'Adjust start of ' + r.id,r.startMs,0,r.endMs-1,r.startMs+' ms')
    slider($('#right'),'Adjust end of ' + r.id,r.endMs,r.startMs+1,duration(),r.endMs+' ms')
  }
  const times = document.querySelectorAll('article.selected .ms')
  if (r && times.length && times[0].closest('article').dataset.id === r.id) {
    times[0].firstChild.nodeValue = r.startMs
    times[1].firstChild.nodeValue = r.endMs
  }
  const description = $('#active-detail')
  description.textContent = r ? r.label + ' · ' + ((r.endMs-r.startMs)/1000).toFixed(3) + ' s' : ''
  showCursor()
}

function showCursor(follow = false) {
  if (!envelope) return
  const ms = Math.round(audio.currentTime*1000)
  const cursor = $('#cursor')
  const outside = ms < origin || ms > origin+span
  if (outside && follow && !drag) {
    setOrigin(ms-span*.3)
    drawWave()
    return
  }
  cursor.hidden = outside
  cursor.style.left = (ms-origin)/span * 100 + '%'
  $('#clock').textContent = fmt(ms)
  $('#timeline').setAttribute('aria-valuenow',ms)
  $('#timeline').setAttribute('aria-valuetext',fmt(ms))
}

function adjusted(r,action,delta) {
  const length = r.endMs - r.startMs
  if (action === 'move') {
    const startMs = clamp(r.startMs + delta,0,duration() - length)
    return {...r,startMs,endMs:startMs+length}
  }
  if (action === 'start') return {...r,startMs:clamp(r.startMs+delta,0,r.endMs-1)}
  return {...r,endMs:clamp(r.endMs+delta,r.startMs+1,duration())}
}

function gestureStart(e) {
  if (e.button !== 0 || !e.isPrimary || drag) return
  const host = e.currentTarget
  const {left,width} = host.getBoundingClientRect()
  const handle = e.target.closest('[data-drag]')
  const band = e.target.closest('.band')
  const action = host === overview ? 'overview' : handle?.dataset.drag || (band ? 'select' : 'seek')
  drag = {id:e.pointerId,x:e.clientX,y:e.clientY,host,left,width,origin,action,
    region:selected(),target:band?.dataset.id,moved:false}
  host.setPointerCapture(e.pointerId)
  if (handle) {
    stopPreview()
    audio.pause()
    handle.focus({preventScroll:true})
  }
}

function gestureMove(e) {
  if (!drag || drag.id !== e.pointerId) return
  const dx = e.clientX-drag.x
  if (!drag.moved && Math.abs(dx) < 3) return
  drag.moved = true
  const {action,width,region} = drag
  if (action === 'overview' || action === 'seek' || action === 'select') {
    if (span < duration()) {
      setOrigin(drag.origin + dx/width * (action === 'overview' ? duration() : -span))
      drawWave()
    }
    return
  }
  const delta = Math.round(dx / width * span)
  drag.invalid = (action === 'start' && region.startMs+delta >= region.endMs) ||
    (action === 'end' && region.endMs+delta <= region.startMs)
  drag.result = drag.invalid ? region : adjusted(region,action,delta)
  drawWave(drag.result)
  const tip = $('#readout')
  tip.textContent = drag.invalid ? 'Start must precede end' : drag.result.startMs + '–' + drag.result.endMs + ' ms'
  tip.hidden = false
  tip.style.left = clamp(e.clientX - drag.left,tip.offsetWidth/2,width-tip.offsetWidth/2) + 'px'
}

function gestureEnd(e) {
  if (!drag || drag.id !== e.pointerId) return
  const cancelled = e.type !== 'pointerup'
  if (!cancelled) gestureMove(e)
  const d = drag
  drag = null
  $('#readout').hidden = true
  if (cancelled) {
    setOrigin(d.origin)
    drawWave()
  } else if (d.invalid) {
    drawWave()
    say('Start must precede end. Region unchanged.')
  } else if (d.result) {
    const r = d.result
    moveRegion(r.id,r.startMs,r.endMs)
    if (r.startMs < origin || r.endMs > origin+span) {
      frameSelection()
      drawWave()
    }
  } else if (!d.moved) {
    const fraction = clamp((d.x-d.left)/d.width,0,1)
    if (d.action === 'overview') {
      setOrigin(fraction*duration() - span/2)
      drawWave()
    } else if (d.action === 'select') choose(d.target)
    else if (d.action === 'seek') seek(Math.round(origin + fraction*span))
  }
}

for (const host of [wave,overview]) {
  host.addEventListener('pointerdown',gestureStart)
  host.addEventListener('pointermove',gestureMove)
  host.addEventListener('pointerup',gestureEnd)
  host.addEventListener('pointercancel',gestureEnd)
  host.addEventListener('lostpointercapture',gestureEnd)
}

wave.addEventListener('keydown',e => {
  if (drag || !['Home','End','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)) return
  const move = e.target.dataset.drag
  const r = selected()
  const sign = ['ArrowLeft','ArrowDown'].includes(e.key) ? -1 : 1
  const delta = e.key === 'Home' ? -duration() : e.key === 'End' ? duration() :
    sign * (move ? (e.shiftKey ? 100 : 1) : (e.shiftKey ? 1000 : 100))
  e.preventDefault()
  if (!move) return seek(Math.round(audio.currentTime*1000) + delta)
  if (!r) return
  stopPreview()
  const next = adjusted(r,move,delta)
  moveRegion(next.id,next.startMs,next.endMs)
  if (next.startMs < origin || next.endMs > origin+span) {
    frameSelection()
    drawWave()
  }
})
