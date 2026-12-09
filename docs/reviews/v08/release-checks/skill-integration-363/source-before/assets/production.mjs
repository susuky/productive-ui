/* Original Productive UI presentation helpers. The caller commits product state and focus. */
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

function cancel(element) {
  const animation = byElement.get(element);
  if (animation) { animation.cancel(); byElement.delete(element); }
}

function play(element, frames, milliseconds) {
  if (preference.matches) return null;
  const animation = element.animate(frames, {duration:milliseconds,easing:'cubic-bezier(.2,.8,.2,1)'});
  byElement.set(element, animation);
  active.add(animation);
  animation.finished.catch(() => {}).finally(() => {
    active.delete(animation);
    if (byElement.get(element) === animation) byElement.delete(element);
  });
  return animation;
}

export function animateArrival(element) {
  const running = byElement.has(element);
  const painted = getComputedStyle(element);
  const current = {opacity:painted.opacity,transform:painted.transform};
  cancel(element);
  const base = getComputedStyle(element);
  const end = {opacity:base.opacity,transform:base.transform};
  const start = running ? current : {
    opacity:0,transform:'translateY(6px)' + (end.transform === 'none' ? '' : ' '+end.transform)
  };
  return play(element,[start,end],duration(element,'--motion-arrival',220));
}

export function animateReposition(element, before) {
  // The caller measures the painted before position, then changes DOM order.
  // Cancel the previous offset before measuring the latest layout destination.
  cancel(element);
  const after = element.getBoundingClientRect();
  const base = getComputedStyle(element).transform;
  return play(element,[
    {transform:'translate('+(before.left-after.left)+'px,'+(before.top-after.top)+'px)'+(base==='none'?'':' '+base)},
    {transform:base}
  ],duration(element,'--motion-feedback',140));
}

export function animateTo(element, target, {milliseconds=duration(element,'--motion-feedback',140)}={}) {
  // Commit final presentation first. Interruptions start at the current painted value.
  const properties = Object.keys(target);
  const painted = getComputedStyle(element);
  const start = Object.fromEntries(properties.map(property=>[property,painted.getPropertyValue(property)]));
  cancel(element);
  for (const [property,value] of Object.entries(target)) element.style.setProperty(property,String(value));
  const base = getComputedStyle(element);
  const end = Object.fromEntries(properties.map(property=>[property,base.getPropertyValue(property)]));
  return play(element,[start,end],milliseconds);
}
