/* Original Productive UI motion helpers. Product state is committed by the caller. */
const preference = matchMedia('(prefers-reduced-motion: reduce)');
const active = new Set();
const byElement = new WeakMap();
preference.addEventListener('change', () => {
  if (preference.matches) for (const animation of active) animation.cancel();
});

function duration(element, token, fallback) {
  const value = getComputedStyle(element).getPropertyValue(token).trim();
  return value.endsWith('ms') ? parseFloat(value) : value.endsWith('s') ? parseFloat(value) * 1000 : fallback;
}

function play(element, frames, milliseconds) {
  byElement.get(element)?.cancel();
  if (preference.matches) return null;
  const animation = element.animate(frames, { duration: milliseconds, easing: 'cubic-bezier(.2,.8,.2,1)' });
  byElement.set(element, animation);
  active.add(animation);
  animation.finished.catch(() => {}).finally(() => active.delete(animation));
  return animation;
}

export function animateArrival(element) {
  return play(element, [
    { opacity: 0, transform: 'translateY(6px)' },
    { opacity: 1, transform: 'translateY(0)' }
  ], duration(element, '--motion-arrival', 220));
}

export function animateReposition(element, before) {
  const after = element.getBoundingClientRect();
  return play(element, [
    { transform: `translate(${before.left - after.left}px,${before.top - after.top}px)` },
    { transform: 'translate(0,0)' }
  ], duration(element, '--motion-feedback', 140));
}
