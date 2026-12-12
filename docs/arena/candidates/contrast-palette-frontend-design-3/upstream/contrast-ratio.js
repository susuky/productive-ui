// Contrast Ratio by Lea Verou and contributors, MIT license.
import Incrementable from './incrementable/incrementable.js';

const $ = selector => document.querySelector(selector);
const foreground = $('#foreground');
const background = $('#background');
const output = $('.contrast');
const preciseContrast = $('#preciseContrast');
const wcag = $('#wcag');
const share = $('#share');
const calculator = $('#calculator');
const calculate = $('#calculate');
const home = $('#home');
const sheet = $('#sheet');

function encode(value) {
  return encodeURIComponent(value).replaceAll('(', '%28').replaceAll(')', '%29');
}

export function pairLink(text, surface) {
  return '#' + encode(text) + '-on-' + encode(surface);
}

function floor(value) {
  return Math.floor(value * 100) / 100;
}

function updateLuminance(input) {
  const color = input.color;
  const luminance = input.closest('.background, .foreground').querySelector('.rl');
  luminance.textContent = color.alpha < 1
    ? color.overlayOn(Color.BLACK).luminance + ' – ' + color.overlayOn(Color.WHITE).luminance
    : color.luminance;
}

function rating(value) {
  if (value >= 7) return 'Pass AAA for all text and AA for graphics';
  if (value >= 4.5) return 'Pass AA for all text and graphics, AAA for large text';
  if (value >= 3) return 'Fail for normal text, pass AA for large text and graphics';
  return 'Fail AA for all text and graphics';
}

const icon = document.createElement('canvas');
icon.width = icon.height = 16;
const ctx = icon.getContext('2d');

function update() {
  share.textContent = 'Copy pair link';
  if (!foreground.color || !background.color) {
    output.querySelector('strong').textContent = '—';
    output.querySelector('.error').textContent = '';
    preciseContrast.textContent = '—';
    wcag.textContent = 'Enter a valid CSS ' + (!foreground.color ? 'text color' : 'background color') + '.';
    share.hidden = true;
    return;
  }

  const link = pairLink(foreground.value, background.value);
  calculate.href = share.href = link;
  share.hidden = false;
  history.replaceState(null, '', link);

  const { ratio, min, max, error } = background.color.contrast(foreground.color);
  output.querySelector('strong').textContent = floor(ratio) + ':1';
  output.querySelector('.error').textContent = error ? '±' + floor(error) : '';
  preciseContrast.textContent = error ? min + ' – ' + max : ratio;
  wcag.textContent = rating(min);
  if (error) {
    wcag.textContent = 'With this translucent background, contrast depends on the color beneath. ' +
      (rating(min) === rating(max) ? rating(min) : 'Minimum — ' + rating(min) + '. Maximum — ' + rating(max));
  }
  ctx.clearRect(0, 0, 16, 16);
  ctx.fillStyle = String(background.color);
  ctx.fillRect(0, 0, 8, 16);
  ctx.fillStyle = String(foreground.color);
  ctx.fillRect(8, 0, 8, 16);
  $('link[rel="shortcut icon"]').href = icon.toDataURL();
}

function colorChanged(input) {
  const display = $('#' + input.id + 'Display');
  const picker = $('#' + input.id + 'ColorPicker');
  const value = input.value.trim();
  if (/^(?:[\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})$/i.test(value)) {
    input.value = '#' + value;
  }
  let color = null;
  if (CSS.supports('color', input.value) && !input.value.includes('var(')) {
    display.style.backgroundColor = input.value;
    const computed = getComputedStyle(display).backgroundColor;
    try {
      color = new Color(computed);
    } catch {
      // Convert newer CSS color spaces to the calculator's sRGB space.
      ctx.clearRect(0, 0, 1, 1);
      ctx.fillStyle = computed;
      ctx.fillRect(0, 0, 1, 1);
      const [r, g, b, alpha] = ctx.getImageData(0, 0, 1, 1).data;
      color = new Color([r, g, b, alpha / 255]);
    }
  }
  input.color = color;
  input.setAttribute('aria-invalid', String(!color));
  if (!color) {
    input.closest('.background, .foreground').querySelector('.rl').textContent = '—';
    return;
  }
  if (input === foreground) $('#backgroundDisplay').style.color = input.value;
  updateLuminance(input);
  picker.value = color.toHex(false);
}

function setPair(text, surface) {
  foreground.value = text;
  background.value = surface;
  colorChanged(background);
  colorChanged(foreground);
  update();
}

for (const input of [background, foreground]) {
  new Incrementable(input);
  input.oninput = () => {
    colorChanged(input);
    update();
  };
  $('#' + input.id + 'ColorPicker').oninput = event => {
    input.value = event.target.value;
    input.oninput();
  };
}

$('#swap').onclick = () => setPair(background.value, foreground.value);
share.onclick = async event => {
  event.preventDefault();
  try {
    await navigator.clipboard.writeText(share.href);
    share.textContent = 'Link copied';
  } catch {
    window.prompt('Copy this pair link', share.href);
  }
};

let openedFrom;
sheet.addEventListener('click', event => {
  const pair = event.target.closest('.pair');
  if (pair) openedFrom = pair;
});

function route() {
  const parts = location.hash.slice(1).split('-on-');
  const active = parts.length === 2 || location.hash === '#calculator';
  calculator.hidden = !active;
  sheet.hidden = active;
  const heading = active ? 'Calculator' : 'Kestrel';
  $('h1').textContent = heading;
  document.title = heading + ' | Contrast Ratio';
  (active ? calculate : home).setAttribute('aria-current', 'page');
  (active ? home : calculate).removeAttribute('aria-current');

  if (active) {
    $('#origin').textContent = 'Trial edits leave Kestrel unchanged.';
    if (parts.length === 2) {
      const decode = value => decodeURIComponent(value.replace(/%(?![\da-f]{2})/gi, '%25'));
      setPair(decode(parts[0]), decode(parts[1]));
    } else {
      setPair(foreground.defaultValue, background.defaultValue);
    }
  }
}

calculate.href = pairLink(foreground.defaultValue, background.defaultValue);
window.addEventListener('hashchange', () => {
  route();
  if (sheet.hidden) {
    window.scrollTo(0, 0);
    $('h1').focus({ preventScroll: true });
  } else {
    (openedFrom || $('h1')).focus();
    openedFrom = null;
  }
});
route();
