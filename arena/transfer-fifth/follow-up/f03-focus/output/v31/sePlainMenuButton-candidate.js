import PlainMenu from 'elix/src/plain/PlainMenu.js'
import PlainMenuButton from 'elix/src/plain/PlainMenuButton.js'
import { defaultState, keydown, state } from 'elix/src/base/internal.js'
import sePlainBorderButton from './sePlainBorderButton.js'

class EditorMenu extends PlainMenu {
  // File commands run on click. Finish closing this menu immediately so a
  // pending selection flash cannot close a menu the user has since reopened.
  flashCurrentItem () {}
}

/**
 * @class ElixMenuButton
 */
export default class ElixMenuButton extends PlainMenuButton {
  [keydown] (event) {
    if (event.key === 'Enter' && this.opened) {
      const item = this.items?.[this[state].currentIndex]
      const handled = super[keydown](event)
      // Elix selects and closes; editor commands are registered on click.
      // Dispatch inside the key event so native file pickers retain activation.
      item?.click()
      return handled
    }
    return super[keydown](event)
  }

  /**
    * @function get
    * @returns {PlainObject}
  */
  get [defaultState] () {
    return Object.assign(super[defaultState], {
      menuPartType: EditorMenu,
      sourcePartType: sePlainBorderButton
    })
  }
}

customElements.define('elix-menu-button', ElixMenuButton)
