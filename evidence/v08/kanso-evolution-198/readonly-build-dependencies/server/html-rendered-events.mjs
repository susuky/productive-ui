// Register before lesson scripts so a visual duplicate retains its native actions.
export function installRenderedEvents() {
  if (window.__kansoEvents) return window.__kansoEvents;
  const listeners = new WeakMap();
  const add = EventTarget.prototype.addEventListener, remove = EventTarget.prototype.removeEventListener;
  const capture = options => typeof options === "boolean" ? options : Boolean(options?.capture);
  EventTarget.prototype.addEventListener = function(type, listener, options) {
    if (this instanceof Element && listener && !options?.signal?.aborted) {
      const entries = listeners.get(this) || [];
      if (!entries.some(item => item.type === type && item.listener === listener && capture(item.options) === capture(options))) {
        entries.push({type, listener, options}); listeners.set(this, entries);
      }
    }
    return add.call(this, type, listener, options);
  };
  EventTarget.prototype.removeEventListener = function(type, listener, options) {
    const entries = listeners.get(this);
    if (entries) listeners.set(this, entries.filter(item => item.type !== type || item.listener !== listener || capture(item.options) !== capture(options)));
    return remove.call(this, type, listener, options);
  };
  const clone = root => {
    const copy = root.cloneNode(true);
    const originals = [root, ...root.querySelectorAll("*")], copies = [copy, ...copy.querySelectorAll("*")];
    originals.forEach((original, index) => {
      const target = copies[index];
      for (const {type, listener, options} of listeners.get(original) || []) target.addEventListener(type, listener, options);
      for (const name in original) if (name.startsWith("on") && typeof original[name] === "function") target[name] = original[name];
      if ("value" in original) target.value = original.value;
      if ("checked" in original) target.checked = original.checked;
    });
    return copy;
  };
  return window.__kansoEvents = {clone};
}
