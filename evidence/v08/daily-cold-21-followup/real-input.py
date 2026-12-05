"""Foreground input confirmation for browser reviewers. No application storage access."""
from playwright.sync_api import expect

def real_input(page, control, value):
    # Complete any previous modal action before acting on the page beneath it.
    expect(page.locator('dialog[open]')).to_have_count(0)
    control.click()
    assert control.evaluate('(e) => e === document.activeElement'), 'Control did not receive focus'
    control.evaluate("""e => {
      e.__reviewInputEvents=[];
      e.addEventListener('input', event => e.__reviewInputEvents.push({
        time:performance.now(), trusted:event.isTrusted, value:e.value,
        foreground:e===document.activeElement,
        modalOpen:!!document.querySelector('dialog[open]')
      }), {capture:true});
    }""")
    control.press('Control+A')
    control.press_sequentially(str(value))
    expect(control).to_have_value(str(value))
    events=control.evaluate('e => e.__reviewInputEvents')
    assert events and all(e['trusted'] and e['foreground'] and not e['modalOpen'] for e in events)
    control.press('Tab')
    expect(control).to_have_value(str(value))
    return {'events':events,'afterBlur':control.input_value()}
