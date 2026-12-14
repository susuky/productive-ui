from pathlib import Path
p=Path('../../app/src/editor/EditorStartup.js')
s=p.read_text().replace("      if (evt.target !== textInput && evt.target !== document.body) return","""      // Desktop file downloads leave focus on the Save menu item.
      if (evt.target !== textInput && evt.target !== document.body && !evt.target.matches('#tool_save, #tool_save_as')) return""")
p.write_text(s)
p=Path('../../app/tests/unit/text-actions.test.js')
s=p.read_text()
a=s.index("  describe('Private methods encapsulation'")
s=s[:a]+"""  describe('Positioned text selection', () => {
    it.each([['', 4], ['\\n   ', 5]])('selects the second row with separator %j', (gap, rowStart) => {
      textElement.innerHTML = gap + '<tspan>Blue</tspan>' + gap + '<tspan>Mint Bay</tspan>' + gap
      inputElement.value = textElement.textContent
      textElement.getNumberOfChars = () => rowStart + 8
      textElement.getStartPositionOfChar = i => ({ x: i * 10, y: i < rowStart ? 100 : 124 })
      textElement.getCharNumAtPosition = () => rowStart + 3
      textActionsMethod.start(textElement)
      textElement.dispatchEvent(new MouseEvent('dblclick', { detail: 2 }))
      const start = inputElement.value.indexOf('Mint')
      expect([inputElement.selectionStart, inputElement.selectionEnd]).toEqual([start, start + 4])

      const original = [...textElement.childNodes]
      const value = inputElement.value.replace('Mint', 'Fern')
      textActionsMethod.replaceText(textElement, value, [start, start + 4, 'forward'])
      expect(textElement.lastElementChild.textContent).toBe('Fern Bay')
      expect(textElement.firstElementChild.textContent).toBe('Blue')
      textElement.replaceChildren(...original)
      expect(textElement.lastElementChild.textContent).toBe('Mint Bay')

      textElement.dispatchEvent(new MouseEvent('click', { detail: 3 }))
      expect([inputElement.selectionStart, inputElement.selectionEnd]).toEqual([0, inputElement.value.length])
    })
  })

"""+s[a:]
p.write_text(s)
