  it('counts completed text taps after mouseup and bubbles word and select-all gestures from tspans', () => {
    const svgroot = createSvgRoot()
    initTouch({ svgroot, getCurrentMode: () => 'textedit' })
    const text = document.createElementNS('http://www.w3.org/2000/svg', 'text')
    const span = document.createElementNS(text.namespaceURI, 'tspan')
    text.append(span)
    const input = document.createElement('input')
    input.value = 'orchard'
    document.body.append(input)
    input.focus()
    const received = []
    for (const type of ['mouseup', 'click', 'dblclick']) {
      text.addEventListener(type, ev => received.push([type, ev.detail]))
    }
    const send = (type, timeStamp, x = 25) => svgroot.dispatch(type, {
      type, timeStamp, preventDefault: vi.fn(),
      changedTouches: [{ target: span, clientX: x, clientY: 30 }]
    })
    const tap = (t, x) => {
      send('touchstart', t, x)
      send('touchend', t + 30, x)
    }
    try {
      tap(10)
      tap(100, 27)
      tap(200)
      expect(received).toEqual([
        ['mouseup', 1], ['click', 1],
        ['mouseup', 1], ['click', 2], ['dblclick', 2],
        ['mouseup', 1], ['click', 3]
      ])
      received.length = 0
      tap(300)
      input.setSelectionRange(2, 2)
      tap(400)
      input.dispatchEvent(new Event('input'))
      tap(500)
      send('touchstart', 600)
      send('touchmove', 610, 45)
      send('touchend', 620)
      tap(700)
      send('touchstart', 800)
      send('touchcancel', 820)
      tap(900)
      tap(1000, 70)
      tap(1700, 70)
      expect(received.filter(([type]) => type !== 'mouseup')).toEqual(Array(7).fill(['click', 1]))
    } finally {
      input.remove()
    }
  })
