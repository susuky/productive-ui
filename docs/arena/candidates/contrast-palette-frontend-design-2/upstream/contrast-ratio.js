function $(expr, con) {
	return typeof expr === "string"? (con || document).querySelector(expr) : expr;
}

function $$(expr, con) {
	return Array.prototype.slice.call((con || document).querySelectorAll(expr));
}

/*
 * Make each element with an ID a global variable.
 * Many browsers do this anyway (it’s in the HTML5 spec), so it ensures consistency.
 *
 * https://html.spec.whatwg.org/multipage/window-object.html#named-access-on-the-window-object
 */
$$("[id]").forEach(function(element) {
	window[element.id] = element;
});

function formatRatio(number) {
  // Keep a failure just under the threshold visibly below it.
  for (let places = 2; places < 6; places++) {
    const rounded = number.toFixed(places);
    if (number >= 4.5 || Number(rounded) < 4.5) return rounded;
  }
  return '＜4.50';
}

var messages = {
  'semitransparent': 'The background underneath changes the ratio. Possible outcomes:',
  'fail': 'Below WCAG AA for text and graphics.',
  'aa-large': 'WCAG AA for large text and graphics only.',
  'aa': 'WCAG AA for normal text and AAA for large text.',
  'aaa': 'WCAG AAA for normal and large text.'
};

var canvas = document.createElement("canvas"),
    ctx = canvas.getContext("2d");

canvas.width = canvas.height = 16;


incrementable.onload = function() {
	if (window.Incrementable) {
		new Incrementable(background);
		new Incrementable(foreground);
	}
};

if (window.Incrementable) {
	incrementable.onload();
}

var output = $(".contrast");

const levels = {
  'fail': [0, 3],
  'aa-large': [3, 4.5],
  'aa': [4.5, 7],
  'aaa': [7, 22]
};

function updateLuminance(input) {
  const luminanceOutput = $('.rl', input.parentNode.parentNode);
  const color = input.color;
  const values = color.alpha < 1
    ? [color.overlayOn(Color.BLACK).luminance, color.overlayOn(Color.WHITE).luminance]
    : [color.luminance];
  luminanceOutput.textContent = values.map(value => value.toFixed(4)).join(' – ');
  luminanceOutput.title = values.join(' – ');
}

function pairURL() {
  const encode = value => encodeURIComponent(value).replaceAll('(', '%28').replaceAll(')', '%29');
  return '#' + encode(foreground.value) + '-on-' + encode(background.value);
}

function update(writeURL = true) {
  document.dispatchEvent(new Event('pairchange'));
  const valid = foreground.color && background.color;
  $('#copyLink').disabled = !valid;
  if (!valid) {
    $('strong', output).textContent = '—';
    $('.error', output).textContent = decision.textContent = preciseContrast.textContent = '';
    wcag.textContent = 'Enter a valid CSS color in each field.';
    return;
  }
  if (writeURL) history.replaceState(null, '', pairURL());

  const {ratio, min, max, error} = background.color.contrast(foreground.color);
  const classes = Object.keys(levels).filter(level => {
    const [lower, upper] = levels[level];
    return min < upper && max >= lower;
  });

  $('strong', output).textContent = formatRatio(ratio) + ':1';
  decision.textContent = min >= 4.5 ? 'Pass' : max < 4.5 ? 'Fail' : 'Varies';
  decision.className = min >= 4.5 ? 'pass' : max < 4.5 ? 'fail' : '';

  const uncertainty = $('.error', output);
  uncertainty.textContent = error ? '±' + error.toFixed(2) : '';
  uncertainty.title = error ? min.toFixed(2) + ' - ' + max.toFixed(2) : '';
  preciseContrast.textContent = error ? min + ' - ' + max : ratio;

  if (classes.length === 1) {
    wcag.textContent = messages[classes[0]];
  } else {
    wcag.textContent = messages.semitransparent;
    const list = document.createElement('ul');
    for (const level of classes) {
      const item = document.createElement('li');
      item.textContent = messages[level];
      list.append(item);
    }
    wcag.append(list);
  }
  output.className = 'contrast ' + classes.join(' ');

  ctx.clearRect(0, 0, 16, 16);
  ctx.fillStyle = background.color.toString();
  ctx.fillRect(0, 0, 8, 16);
  ctx.fillStyle = foreground.color.toString();
  ctx.fillRect(8, 0, 8, 16);
  $('link[rel="shortcut icon"]').href = canvas.toDataURL();
}

function colorChanged(input) {
  const isForeground = input === foreground;
  const display = isForeground ? foregroundDisplay : backgroundDisplay;
  const picker = isForeground ? foregroundColorPicker : backgroundColorPicker;
  if (/^(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(input.value)) {
    input.value = '#' + input.value;
  }
  input.color = null;
  if (CSS.supports('color', input.value)) {
    display.style.backgroundColor = input.value;
    const rgba = getComputedStyle(display).backgroundColor;
    if (/^rgba?\(/.test(rgba)) {
      input.color = new Color(rgba);
      if (isForeground) backgroundDisplay.style.color = rgba;
      picker.value = input.color.toHex(false);
      updateLuminance(input);
    }
  }
  input.setAttribute('aria-invalid', String(!input.color));
  if (!input.color) $('.rl', input.parentNode.parentNode).textContent = '—';
}

function setPair(fg, bg, writeURL = true) {
  foreground.value = fg;
  background.value = bg;
  colorChanged(background);
  colorChanged(foreground);
  update(writeURL);
}

function hashchange() {
  const colors = location.hash.slice(1).split('-on-');
  if (colors.length === 2) {
    const decode = value => decodeURIComponent(value.replace(/%(?![a-f0-9]{2})/gi, '%25'));
    setPair(decode(colors[0]), decode(colors[1]), false);
  } else {
    setPair(foreground.defaultValue, background.defaultValue, false);
  }
}

for (const [input, picker] of [[background, backgroundColorPicker], [foreground, foregroundColorPicker]]) {
  input.oninput = () => {
    colorChanged(input);
    update();
  };
  picker.oninput = () => {
    input.value = picker.value;
    input.oninput();
  };
}

swap.onclick = () => setPair(background.value, foreground.value);

let resetLink;
$('#copyLink').onclick = async () => {
  history.replaceState(null, '', pairURL());
  const label = $('#copyLink span');
  try {
    await navigator.clipboard.writeText(location.href);
    label.textContent = 'Copied';
    clearTimeout(resetLink);
    resetLink = setTimeout(() => label.textContent = 'Copy link', 1600);
  } catch {
    window.prompt('Copy this pair link', location.href);
  }
};

window.onhashchange = hashchange;
hashchange();
