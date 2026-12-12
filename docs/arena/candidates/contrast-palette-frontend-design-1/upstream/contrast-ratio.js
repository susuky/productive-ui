import Incrementable from "./incrementable/incrementable.js";
import { mountPalette, verdict, readableRatio } from "./palette.js";

const $ = selector => document.querySelector(selector);
const foreground = $("#foreground");
const background = $("#background");
const fields = [foreground, background];
const foregroundDisplay = $("#foregroundDisplay");
const backgroundDisplay = $("#backgroundDisplay");
const copy = $("#copy");
const compact = matchMedia("(max-width: 990px)");
let palette;
const icon = document.createElement("canvas");
icon.width = icon.height = 16;
const ctx = icon.getContext("2d");

function picker(field) {
  return $("#" + field.id + "ColorPicker");
}

function updateLuminance(color, output) {
  output.textContent = color.alpha < 1
    ? `${color.overlayOn(Color.BLACK).luminance} – ${color.overlayOn(Color.WHITE).luminance}`
    : color.luminance;
}

function colorChanged(input) {
  const isText = input === foreground;
  const display = isText ? foregroundDisplay : backgroundDisplay;
  if (/^(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(input.value)) {
    input.value = "#" + input.value;
  }
  const value = input.value.trim();
  if (!CSS.supports("color", value)) return null;
  display.style.backgroundColor = value;
  const computed = getComputedStyle(display).backgroundColor;
  if (!/^rgba?\(/.test(computed)) return null;
  const color = new Color(computed);
  if (isText) backgroundDisplay.style.color = value;
  picker(input).value = color.toHex(false);
  return color;
}

function compliance(ratio) {
  if (ratio >= 7) return "AAA for normal and large text";
  if (ratio >= 4.5) return "AA for normal text and AAA for large text";
  if (ratio >= 3) return "AA for large text and interface components only";
  return "Below AA for text and interface components";
}

function encodeColor(value) {
  return encodeURIComponent(value).replaceAll("(", "%28").replaceAll(")", "%29");
}

function update(writeLink = true) {
  const [text, surface] = fields.map(colorChanged);
  foreground.setAttribute("aria-invalid", !text);
  background.setAttribute("aria-invalid", !surface);
  const valid = !!text && !!surface;
  $("#inputError").textContent = valid ? "" : "Enter a color name, hex, rgb() or hsl() value.";
  copy.disabled = !valid;
  if (palette) {
    const current = palette.match(foreground.value, background.value);
    $("#textName").textContent = current.text?.name || "";
    $("#surfaceName").textContent = current.surface?.name || "";
  }
  if (!valid) {
    for (const node of document.querySelectorAll(".contrast strong, .error, #decision, #preciseContrast, #wcag, .rl")) {
      node.textContent = "";
    }
    return;
  }
  if (writeLink) {
    history.replaceState(null, "", "#" + fields.map(input => encodeColor(input.value)).join("-on-"));
  }
  ctx.clearRect(0, 0, 16, 16);
  ctx.fillStyle = surface.toString();
  ctx.fillRect(0, 0, 8, 16);
  ctx.fillStyle = text.toString();
  ctx.fillRect(8, 0, 8, 16);
  $('link[rel="shortcut icon"]').href = icon.toDataURL();
  const { ratio, min, max, error } = surface.contrast(text);
  updateLuminance(text, $("#textLum"));
  updateLuminance(surface, $("#surfaceLum"));
  $(".contrast strong").textContent = readableRatio(ratio);
  $(".error").textContent = error ? " ±" + error.toFixed(2) : "";
  $("#preciseContrast").textContent = error ? `${min} – ${max}` : ratio;
  const varies = min < 4.5 && max >= 4.5;
  $("#decision").innerHTML = varies ? "Varies" : verdict(min >= 4.5);
  $("#wcag").textContent = error
    ? `On a translucent background, contrast ranges from ${readableRatio(min)} to ${readableRatio(max)} depending on the color underneath. ${compliance(min)} at the minimum.`
    : compliance(ratio);
}

function openPair(text, surface, writeLink = true) {
  foreground.value = text;
  background.value = surface;
  update(writeLink);
}

function moveToCalculator() {
  if (compact.matches) {
    $("#calcHeading").focus({preventScroll: true});
    $("#calculator").scrollIntoView({block:"start"});
  }
}

for (const input of fields) {
  new Incrementable(input);
  input.addEventListener("input", () => update());
  picker(input).addEventListener("input", event => {
    input.value = event.target.value;
    update();
  });
}
$("#swap").onclick = () => openPair(background.value, foreground.value);
$("#return").onclick = () => {
  ($('button[aria-pressed="true"]') || $(".pair")).focus({preventScroll: true});
  window.scrollTo(0, 0);
};
let copyTimer;
copy.onclick = async () => {
  update();
  try {
    await navigator.clipboard.writeText(location.href);
    $("#copy span").textContent = "Link copied";
    clearTimeout(copyTimer);
    copyTimer = setTimeout(() => $("#copy span").textContent = "Copy link", 1800);
  } catch {
    window.prompt("Copy pair link", location.href);
  }
};

palette = await mountPalette({
  choose(text, surface) {
    openPair(text.hex, surface.hex);
    moveToCalculator();
  },
  changed(text, surface) {
    // Only synchronize a pair that is still selected, preserving experiments.
    if (text && surface) openPair(text.hex, surface.hex);
    else update(false);
  }
});

function restore() {
  const parts = location.hash.slice(1).split("-on-");
  if (parts.length === 2) {
    const values = parts.map(value => {
      try { return decodeURIComponent(value); }
      catch { return value; }
    });
    openPair(...values, false);
    moveToCalculator();
  } else {
    openPair(palette.text[0].hex, palette.surfaces[0].hex, false);
  }
}
window.addEventListener("hashchange", restore);
restore();
