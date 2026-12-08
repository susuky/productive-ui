#!/usr/bin/env python3
"""Turn an agent's product intent and an existing direction into reusable materials."""
import html
import json
import re
import shutil

DENSITY = {
    "compact": {"body": 16, "label": 13, "title": 28, "display": 48,
                "control": 10, "record": 12, "section": 32, "line": 1.5},
    "comfortable": {"body": 16, "label": 14, "title": 34, "display": 64,
                    "control": 12, "record": 18, "section": 48, "line": 1.6},
    "airy": {"body": 18, "label": 14, "title": 38, "display": 80,
             "control": 14, "record": 24, "section": 72, "line": 1.65},
}
FONT_FALLBACKS = {
    "zh": ["PingFang TC", "Microsoft JhengHei", "Noto Sans CJK TC", "sans-serif"],
    "ja": ["Hiragino Kaku Gothic ProN", "Yu Gothic", "Noto Sans CJK JP", "sans-serif"],
    "ko": ["Apple SD Gothic Neo", "Malgun Gothic", "Noto Sans CJK KR", "sans-serif"],
}


def channels(value):
    if not re.fullmatch(r"#[0-9a-fA-F]{6}", value):
        raise ValueError("Material colors use six-digit hex values: " + str(value))
    return [int(value[i:i + 2], 16) for i in (1, 3, 5)]


def blend(a, b, portion):
    return "#" + "".join(f"{round(x * (1 - portion) + y * portion):02x}"
                          for x, y in zip(channels(a), channels(b)))


def luminance(value):
    values = [v / 255 for v in channels(value)]
    values = [v / 12.92 if v <= 0.04045 else ((v + .055) / 1.055) ** 2.4
              for v in values]
    return sum(v * w for v, w in zip(values, (.2126, .7152, .0722)))


def contrast(a, b):
    high, low = sorted((luminance(a), luminance(b)), reverse=True)
    return (high + .05) / (low + .05)


def readable_ink(background, preferred):
    if contrast(background, preferred) >= 4.5:
        return preferred
    return max(("#141414", "#ffffff"), key=lambda c: contrast(background, c))


def color(value):
    return {"$type": "color", "$value": {
        "colorSpace": "srgb", "components": [v / 255 for v in channels(value)], "alpha": 1}}


def dimension(value, unit="px"):
    return {"$type": "dimension", "$value": {"value": value, "unit": unit}}


def family(value, language):
    names = [v.strip().strip('"') for v in value.split(",")] if isinstance(value, str) else list(value)
    fallbacks = next((fonts for code, fonts in FONT_FALLBACKS.items()
                      if language.startswith(code)), [])
    if fallbacks:
        generic = {"serif", "sans-serif", "monospace", "system-ui", "ui-serif", "ui-monospace"}
        last = [name for name in names if name in generic and name != "system-ui"]
        names = [name for name in names if name not in last]
        names += [name for name in fallbacks if name not in names and name != "sans-serif"]
        names += last or ["sans-serif"]
    return {"$type": "fontFamily", "$value": names}


def build_system(style, supplied):
    density = supplied.get("density", style.get("density", "comfortable"))
    rhythm = DENSITY[density]
    language = supplied.get("language", "en")
    layout = supplied.get("layout", "split")
    if layout not in ("feature", "split", "stack"):
        raise ValueError("Use feature, split or stack for the material composition.")
    palette = {**style["colors"], **supplied.get("colors", {})}
    bg, text, accent = (palette[key] for key in ("background", "text", "accent"))
    dark = luminance(bg) < .2
    ground = "#ffffff" if not dark else "#151820"
    surface = blend(bg, ground, .52)
    raised = blend(bg, ground, .86)
    muted = readable_ink(bg, blend(text, bg, .28))
    selected = blend(surface, accent, .16 if dark else .10)
    positive, attention, negative = (
        ("#86d3ad", "#f4c379", "#f2a0aa") if dark else
        ("#246348", "#80501d", "#a32e43"))
    colors = {
        **palette, "surface": surface, "raised": raised, "muted": muted,
        "action-text": readable_ink(accent, bg),
        "selection": selected, "selection-text": readable_ink(selected, text),
        "positive": positive, "positive-surface": blend(surface, positive, .12),
        "attention": attention, "attention-surface": blend(surface, attention, .12),
        "negative": negative, "negative-surface": blend(surface, negative, .10),
    }
    type_spec = supplied.get("type", {})
    typography = {
        "display": family(type_spec.get("display", style["display_font"]), language),
        "body": family(type_spec.get("body", style["body_font"]), language),
        "size-body": dimension(rhythm["body"]),
        "size-label": dimension(rhythm["label"]),
        "size-title": dimension(rhythm["title"]),
        "size-display": dimension(rhythm["display"]),
        "line-body": {"$type": "number", "$value": rhythm["line"]},
        "weight-body": {"$type": "fontWeight", "$value": 400},
        "weight-label": {"$type": "fontWeight", "$value": 550},
        "weight-title": {"$type": "fontWeight", "$value": type_spec.get("title_weight", 600)},
    }
    tokens = {
        "color": {name: color(value) for name, value in colors.items()},
        "type": typography,
        "space": {
            **{name: dimension(value, "rem") for name, value in
               (("xs", .5), ("sm", 1), ("md", 2), ("lg", 4))},
            **{name: dimension(rhythm[name]) for name in ("control", "record", "section")},
        },
        "control": {"radius": dimension(supplied.get("radius", 6))},
        "layout": {
            "content": dimension(supplied.get("content_width", 80), "rem"),
            "measure": dimension(supplied.get("reading_width", 42), "rem"),
            "detail": dimension(supplied.get("detail_width", 24), "rem"),
        },
        "motion": {
            "feedback": {"$type": "duration", "$value": {"value": 140, "unit": "ms"}},
            "arrival": {"$type": "duration", "$value": {"value": 220, "unit": "ms"}},
        },
    }
    intent = {
        "name": supplied.get("name", style["title"]),
        "task": supplied.get("task", style["use_when"]),
        "object": supplied.get("object", "Item"),
        "first_action": supplied.get("first_action", "Open"),
        "reason": supplied.get("reason", style["composition"]),
        "language": language, "layout": layout, "density": density,
        "style": style["id"], "material": style["material"],
        "states": supplied.get("states", {
            "positive": "Complete", "attention": "Needs attention", "negative": "Needs correction"}),
        "examples": supplied.get("examples", [
            {"title": "First item", "meta": "Representative content", "value": "24", "state": "attention"},
            {"title": "Second item with a longer title", "meta": "Adjacent content", "value": "108", "state": "positive"},
        ]),
    }
    return {"intent": intent, "tokens": tokens}


def design_note(system):
    intent = system["intent"]
    states = "\n".join("- " + role + ": " + meaning for role, meaning in intent["states"].items())
    return (
        "\n## Product system\n\n"
        + "Task: " + intent["task"] + "\n\n"
        + "Primary object: " + intent["object"] + ". First action: " + intent["first_action"] + ".\n\n"
        + "Composition: " + intent["layout"] + ". Density: " + intent["density"] + ". Language: " + intent["language"] + ".\n\n"
        + "Reason: " + intent["reason"] + "\n\n"
        + "State meanings:\n" + states + "\n\n"
        + "Source values: design-system.tokens.json. Product decisions: design-system.intent.json.\n"
        + "Reusable materials: production.css and production.mjs. Inspect material-preview.html before applying.\n"
        + "Use the same roles in the neighboring view; keep product data, persistence and native controls in their existing owners.\n"
        + "Replay a second record, keyboard focus, pending/error recovery, a narrow viewport and reload after applying.\n"
    )


def preview(system):
    intent = system["intent"]
    esc = lambda value: html.escape(str(value), quote=True)
    rows = []
    for index, item in enumerate(intent["examples"]):
        state = item.get("state", "attention")
        label = intent["states"].get(state, state)
        rows.append(
            '<button class="pui-record" type="button" aria-pressed="' + ("true" if index == 0 else "false") + '">'
            '<span class="pui-record-main"><strong>' + esc(item["title"]) + '</strong>'
            '<span class="pui-meta">' + esc(item.get("meta", "")) + '</span></span>'
            '<span class="pui-record-value pui-number">' + esc(item.get("value", "")) + '</span>'
            '<span class="pui-badge" data-state="' + esc(state) + '">' + esc(label) + '</span></button>'
        )
    return """<!doctype html>
<html lang="{language}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{name} — materials</title><link rel="stylesheet" href="brand.css"></head>
<body class="pui-root" data-density="{density}">
<div class="pui-shell">
<header class="pui-header"><a class="pui-brand" href="#main">{name}</a><a class="pui-button pui-button-quiet" href="#edit">{action}</a></header>
<main id="main">
<section class="pui-hero pui-material" data-layout="{layout}">
<div><p class="pui-eyebrow">{object}</p><h1 class="pui-display">{name}</h1><p class="pui-lead">{task}</p></div>
<div class="pui-surface"><p class="pui-meta">Composition</p><p>{reason}</p></div>
</section>
<div class="pui-workspace" data-layout="{layout}">
<section aria-label="{object}"><div class="pui-section-head"><h2 class="pui-title">{object}</h2><span class="pui-meta">{count}</span></div>
<div class="pui-collection">{rows}</div></section>
<form id="edit" class="pui-surface pui-form"><h2 class="pui-title">{action}</h2>
<label class="pui-field"><span>Title</span><input class="pui-control" value="{first}" required></label>
<label class="pui-field"><span>Note</span><textarea class="pui-control" rows="3">A neighboring piece of work uses the same type, spacing and state roles.</textarea></label>
<label class="pui-field"><span>Reference</span><input class="pui-control" aria-invalid="true" aria-describedby="field-error"></label>
<p id="field-error" class="pui-message" data-state="negative">Add the reference to continue.</p>
<div class="pui-actions"><button class="pui-button" type="submit">{action}</button><button class="pui-button pui-button-quiet" type="reset">Reset</button></div>
<p class="pui-message" role="status" id="feedback"></p></form></div>
</main></div>
<script type="module">
import {{ animateArrival }} from './production.mjs';
document.querySelectorAll('.pui-record').forEach(button => button.addEventListener('click', () => {{
  document.querySelectorAll('.pui-record').forEach(row => row.setAttribute('aria-pressed', String(row === button)));
}}));
document.querySelector('form').addEventListener('submit', event => {{
  event.preventDefault(); const message = document.querySelector('#feedback');
  message.textContent = 'The native form submitted. Connect this action to the product data owner.';
  message.dataset.state = 'positive'; animateArrival(message);
}});
</script></body></html>
""".format(language=esc(intent["language"]), name=esc(intent["name"]),
           density=esc(intent["density"]), layout=esc(intent["layout"]), object=esc(intent["object"]),
           action=esc(intent["first_action"]), task=esc(intent["task"]), reason=esc(intent["reason"]),
           count=len(rows), rows="".join(rows), first=esc(intent["examples"][0]["title"] if rows else intent["object"]))


def write_resources(root, output, system):
    for name in ("production.css", "production.mjs"):
        shutil.copyfile(root / "assets" / name, output / name)
    (output / "design-system.intent.json").write_text(
        json.dumps(system["intent"], ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    (output / "material-preview.html").write_text(preview(system), encoding="utf-8")
