function $(expr, con) {
	return typeof expr === "string"? (con || document).querySelector(expr) : expr;
}

function $$(expr, con) {
	return Array.prototype.slice.call((con || document).querySelectorAll(expr));
}


var background = $('#background'), foreground = $('#foreground'),
    backgroundDisplay = $('#backgroundDisplay'), foregroundDisplay = $('#foregroundDisplay'),
    backgroundColorPicker = $('#backgroundColorPicker'), foregroundColorPicker = $('#foregroundColorPicker'),
    preciseContrast = $('#preciseContrast'), wcag = $('#wcag'),
    swap = $('#swap'), incrementable = $('#incrementable');

// Math.floor with precision
function floor(number, decimals) {
	decimals = +decimals || 0;

	var multiplier = Math.pow(10, decimals);

	return Math.floor(number * multiplier) / multiplier;
}

var messages = {
	"semitransparent": "The background is semi-transparent, so the contrast ratio cannot be precise. Depending on what’s going to be underneath, it could be any of the following:",
	"fail": "Fails WCAG AA for normal and large text.",
	"aa-large": "Fails AA for normal text. Passes AA for large text (above 18pt or bold above 14pt) and AA for user interface components and graphical objects",
	"aa": "Passes AA level for any size text, AAA for large text (above 18pt or bold above 14pt), and AA for user interface components and graphical objects",
	"aaa": "Passes AAA level for any size text and AA for user interface components and graphical objects"
};

var canvas = document.createElement("canvas"),
    ctx = canvas.getContext("2d");

canvas.width = canvas.height = 16;
document.body.appendChild(canvas);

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

var levels = {
	"fail": {
		range: [0, 3],
		color: "#972735"
	},
	"aa-large": {
		range: [3, 4.5],
		color: "#804503"
	},
	"aa": {
		range: [4.5, 7],
		color: "#165b42"
	},
	"aaa": {
		range: [7, 22],
		color: "#144837"
	}
};

function rangeIntersect(min, max, upper, lower) {
	return (max < upper? max : upper) - (lower < min? min : lower);
}

function updateLuminance(input) {
	var luminanceOutput = $(".rl", input.parentNode.parentNode);

	var color = input.color;

	if (input.color.alpha < 1) {
		var lumBlack = color.overlayOn(Color.BLACK).luminance;
		var lumWhite = color.overlayOn(Color.WHITE).luminance;

		luminanceOutput.textContent = lumBlack.toFixed(4) + " – " + lumWhite.toFixed(4);
	}
	else {
		luminanceOutput.textContent = color.luminance.toFixed(4);
	}
}

function update() {
	if (foreground.color && background.color) {
		if (!$('#calculatorView').hidden) {
			history.replaceState(null, '', pairURL());
		}

		var contrast = background.color.contrast(foreground.color);

		updateLuminance(background);
		updateLuminance(foreground);

		var min = contrast.min,
		    max = contrast.max,
		    range = max - min,
		    classes = [], percentages = [];

		for (var level in levels) {
			var bounds = levels[level].range,
			    lower = bounds[0],
			    upper = bounds[1];

			if (min < upper && max >= lower) {
				classes.push(level);

				percentages.push({
					level: level,
					percentage: 100 * rangeIntersect(min, max, upper, lower) / range
				});
			}
		}

		$("strong", output).textContent = floor(contrast.ratio, 2);

		var error = $(".error", output);

		if (contrast.error) {
			error.textContent = "±" + floor(contrast.error, 2);
			error.title = floor(min, 2) + " - " + floor(max, 2);
			preciseContrast.textContent = `${min} - ${max}`;
		}
		else {
			error.textContent = "";
			error.title = "";
			preciseContrast.textContent = contrast.ratio;
		}

		if (classes.length <= 1) {
			wcag.textContent = messages[classes[0]];
			output.style.backgroundImage = "";
			output.style.backgroundColor = levels[classes[0]].color;
		}
		else {
			var fragment = document.createDocumentFragment();

			var p = document.createElement("p");
			p.textContent = messages.semitransparent;
			fragment.appendChild(p);

			var ul = document.createElement("ul");

			for (var i=0; i<classes.length; i++) {
				var li = document.createElement("li");

				li.textContent = messages[classes[i]];

				ul.appendChild(li);
			}

			fragment.appendChild(ul);

			wcag.textContent = "";
			wcag.appendChild(fragment);

			// Create gradient illustrating levels
			var stops = [], previousPercentage = 0;

			for (var i=0; i < 2 * percentages.length; i++) {
				var info = percentages[i % percentages.length];

				var level = info.level;
				var color = levels[level].color,
				    percentage = previousPercentage + info.percentage / 2;

				stops.push(color + " " + previousPercentage + "%", color + " " + percentage + "%");

				previousPercentage = percentage;
			}

			var gradient = "linear-gradient(135deg, " + stops.join(", ") + ")";

			output.style.backgroundImage = gradient;
		}

		output.className = "contrast " + classes.join(" ");

		ctx.clearRect(0, 0, 16, 16);

		ctx.fillStyle = background.color + "";
		ctx.fillRect(0, 0, 8, 16);

		ctx.fillStyle = foreground.color + "";
		ctx.fillRect(8, 0, 8, 16);

		$("link[rel=\"shortcut icon\"]").setAttribute("href", canvas.toDataURL());
	}
}

function pairURL() {
	function encode(value) {
		return encodeURIComponent(value).replaceAll("(", "%28").replaceAll(")", "%29");
	}
	return "#" + encode(foreground.value) + "-on-" + encode(background.value);
}

function colorChanged(input) {
	var isForeground = input === foreground;
	var display = isForeground ? foregroundDisplay : backgroundDisplay;
	var picker = isForeground ? foregroundColorPicker : backgroundColorPicker;
	var value = input.value.trim();
	if (/^(?:[a-f\d]{3,4}|[a-f\d]{6}|[a-f\d]{8})$/i.test(value)) {
		input.value = value = "#" + value;
	}

	if (!CSS.supports('color', value)) {
		input.setAttribute('aria-invalid', 'true');
		return;
	}
	display.style.backgroundColor = value;
	var computed = getComputedStyle(display).backgroundColor;
	try {
		input.color = new Color(computed);
	} catch {
		// Resolve CSS color spaces other than sRGB via the app's sRGB canvas.
		ctx.clearRect(0, 0, 1, 1);
		ctx.fillStyle = computed;
		ctx.fillRect(0, 0, 1, 1);
		var rgba = Array.from(ctx.getImageData(0, 0, 1, 1).data);
		rgba[3] /= 255;
		input.color = new Color(rgba);
	}
	input.removeAttribute('aria-invalid');
	if (isForeground) backgroundDisplay.style.color = value;
	picker.value = input.color.toHex(false);
}

function setPair(text, surface) {
	foreground.value = text;
	background.value = surface;
	colorChanged(background);
	colorChanged(foreground);
	update();
}

for (let [input, picker] of [[background, backgroundColorPicker], [foreground, foregroundColorPicker]]) {
	input.oninput = function () {
		colorChanged(input);
		if (!$('.text-input[aria-invalid]')) update();
	};
	picker.oninput = function () {
		input.value = picker.value;
		input.oninput();
	};
}

swap.onclick = function() {
	setPair(background.value, foreground.value);
};

setPair(foreground.defaultValue, background.defaultValue);
