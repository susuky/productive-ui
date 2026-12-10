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


PREVIEW_COPY = {
    "en": {"preview": "Preview", "components": "Components", "edit": "Edit preview",
           "apply": "Apply to preview", "cancel": "Cancel", "close": "Close", "back": "Records",
           "updated": "Updated in this preview", "empty": "No records yet",
           "title": "Name", "meta": "Details", "value": "Value", "state": "State",
           "component_title": "Component states", "validate": "Check field", "required": "Enter a value",
           "disabled": "Unavailable"},
    "zh": {"preview": "預覽", "components": "元件", "edit": "編輯預覽",
           "apply": "套用至預覽", "cancel": "取消", "close": "關閉", "back": "清單",
           "updated": "已更新本頁預覽", "empty": "尚無紀錄",
           "title": "名稱", "meta": "詳細資訊", "value": "數值", "state": "狀態",
           "component_title": "元件狀態", "validate": "檢查欄位", "required": "請填寫內容",
           "disabled": "無法使用"},
    "ja": {"preview": "プレビュー", "components": "部品", "edit": "プレビューを編集",
           "apply": "プレビューに反映", "cancel": "キャンセル", "close": "閉じる", "back": "一覧",
           "updated": "このプレビューに反映しました", "empty": "項目はありません",
           "title": "名前", "meta": "詳細", "value": "値", "state": "状態",
           "component_title": "部品の状態", "validate": "入力を確認", "required": "内容を入力してください",
           "disabled": "利用不可"},
    "ko": {"preview": "미리보기", "components": "구성 요소", "edit": "미리보기 편집",
           "apply": "미리보기에 적용", "cancel": "취소", "close": "닫기", "back": "목록",
           "updated": "이 미리보기에 적용됨", "empty": "항목 없음",
           "title": "이름", "meta": "상세 정보", "value": "값", "state": "상태",
           "component_title": "구성 요소 상태", "validate": "입력 확인", "required": "내용을 입력하세요",
           "disabled": "사용 불가"},
}


def preview_copy(language):
    return PREVIEW_COPY.get(language.split("-")[0], PREVIEW_COPY["en"])


def build_system(style, supplied, preview_model=None):
    preview_model = preview_model or supplied.get("preview_model")
    if preview_model not in (None, "collection-detail"):
        raise ValueError("Use collection-detail for the record preview, or omit preview_model for materials only.")
    if preview_model:
        if "examples" not in supplied or not isinstance(supplied["examples"], list):
            raise ValueError("The collection-detail preview needs the actual records in examples; use materials only for another object.")
        if not isinstance(supplied.get("states"), dict) or not supplied["states"]:
            raise ValueError("Give the preview's actual state meanings in states.")
        for item in supplied["examples"]:
            if not isinstance(item, dict) or not isinstance(item.get("title"), str):
                raise ValueError("Each collection-detail example needs its actual title.")
            if set(item) - {"title", "meta", "value", "state"}:
                raise ValueError("This object has fields outside the record preview. Omit --preview and apply the materials to its native product structure.")
            if item.get("state", "attention") not in supplied["states"]:
                raise ValueError("Every preview record state needs its actual meaning in states.")
    density = supplied.get("density", style.get("density", "comfortable"))
    rhythm = DENSITY[density]
    language = supplied.get("language", "en")
    layout = supplied.get("layout", "split" if preview_model else "product")
    if preview_model and layout not in ("feature", "split", "stack"):
        raise ValueError("Use feature, split or stack for the collection-detail preview.")
    palette = {**style["colors"], **supplied.get("colors", {})}
    bg, text, accent = (palette[key] for key in ("background", "text", "accent"))
    dark = luminance(bg) < .2
    ground = "#ffffff" if not dark else "#151820"
    surface = blend(bg, ground, .52)
    raised = blend(bg, ground, .86)
    muted = readable_ink(bg, blend(text, bg, .28))
    control_border = palette.get("control-border", palette["border"])
    if min(contrast(control_border, adjacent) for adjacent in (bg, surface, raised)) < 3:
        control_border = next(ink for ink in (muted, text, "#141414", "#ffffff")
                              if min(contrast(ink, adjacent) for adjacent in (bg, surface, raised)) >= 3)
    selected = blend(surface, accent, .16 if dark else .10)
    positive, attention, negative = (
        ("#86d3ad", "#f4c379", "#f2a0aa") if dark else
        ("#246348", "#80501d", "#a32e43"))
    colors = {
        **palette, "surface": surface, "raised": raised, "muted": muted,
        "control-border": control_border,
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
        "size-body": dimension(rhythm["body"] / 16, "rem"),
        "size-label": dimension(rhythm["label"] / 16, "rem"),
        "size-title": dimension(rhythm["title"] / 16, "rem"),
        "size-display": dimension(rhythm["display"] / 16, "rem"),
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
        "preview_model": preview_model,
        "style": style["id"], "material": style["material"],
        "states": supplied.get("states", {}),
        "examples": supplied.get("examples", []),
    }
    copy = preview_copy(language)
    intent["labels"] = {key: supplied.get("labels", {}).get(key, copy[key])
                        for key in ("title", "meta", "value", "state")}
    return {"intent": intent, "tokens": tokens}


def design_note(system):
    intent = system["intent"]
    states = "\n".join("- " + role + ": " + meaning for role, meaning in intent["states"].items())
    preview_note = (
        "Inspect material-preview.html for this collection/detail model. It edits only its in-memory records.\n"
        "Reload restores the authored examples; wire the real first action to its actual data owner.\n"
        if intent["preview_model"] else
        "Apply these materials to the actual product structure and operate its named first action.\n"
    )
    return (
        "\n## Product system\n\n"
        + "Task: " + intent["task"] + "\n\n"
        + "Primary object: " + intent["object"] + ". First action: " + intent["first_action"] + ".\n\n"
        + "Composition: " + intent["layout"] + ". Density: " + intent["density"] + ". Language: " + intent["language"] + ".\n\n"
        + "Reason: " + intent["reason"] + "\n\n"
        + "State meanings:\n" + states + "\n\n"
        + "Source values: design-system.tokens.json. Product decisions: design-system.intent.json.\n"
        + "Reusable materials: production.css and production.mjs.\n"
        + preview_note
        + "Make the available next action and deciding information prominent in the current product state.\n"
        + "Use the same roles in the neighboring view; keep product data, persistence and native controls in their existing owners.\n"
        + "Replay the actual task, keyboard focus, pending/error recovery, a narrow viewport and reload after applying.\n"
    )


def preview(system):
    intent = system["intent"]
    esc = lambda value: html.escape(str(value), quote=True)
    copy = preview_copy(intent["language"])
    labels = intent["labels"]
    rows = []
    for index, item in enumerate(intent["examples"]):
        state = item.get("state", "attention")
        rows.append(
            '<button class="pui-record" type="button" data-record="' + str(index)
            + '" aria-controls="record-detail" aria-pressed="' + ("true" if index == 0 else "false") + '">'
            '<span class="pui-record-main"><strong>' + esc(item["title"]) + '</strong>'
            '<span class="pui-meta">' + esc(item.get("meta", "")) + '</span></span>'
            '<span class="pui-record-side"><span class="pui-record-value pui-number">' + esc(item.get("value", "")) + '</span>'
            '<span class="pui-badge" data-state="' + esc(state) + '">' + esc(intent["states"].get(state, state))
            + '</span></span></button>'
        )
    first = intent["examples"][0] if rows else {}
    first_state = first.get("state", "attention")
    options = "".join('<option value="' + esc(role) + '">' + esc(meaning) + '</option>'
                      for role, meaning in intent["states"].items())
    badges = "".join('<span class="pui-badge" data-state="' + esc(role) + '">' + esc(meaning) + '</span>'
                     for role, meaning in intent["states"].items())
    payload = json.dumps({"records": intent["examples"], "states": intent["states"], "copy": copy},
                         ensure_ascii=False).replace("<", "\\u003c")
    from pathlib import Path
    motion_source = (Path(__file__).resolve().parents[1] / "assets" / "production.mjs").read_text(encoding="utf-8").replace("</script", "<" + chr(92) + "/script")
    return """<!doctype html>
<html lang="{language}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{name} — {preview_label}</title><link rel="stylesheet" href="brand.css"></head>
<body class="pui-root pui-preview" data-density="{density}">
<div class="pui-shell">
<header class="pui-header"><h1 class="pui-brand">{name}</h1>
<div class="pui-header-actions"><span class="pui-meta">{preview_label}</span><button id="show-components" class="pui-button pui-button-quiet" type="button">{components}</button></div></header>
<main id="main">
<div class="pui-workspace" data-layout="{layout}">
<section id="record-list" aria-labelledby="records-heading"><div class="pui-section-head"><h2 id="records-heading" class="pui-title">{object}</h2><span class="pui-meta">{count}</span></div>
<div class="pui-collection">{rows}</div>{empty}</section>
<section id="record-detail" class="pui-surface pui-detail pui-preview-detail" aria-labelledby="record-title" {detail_hidden}>
<div class="pui-preview-detail-head"><button class="pui-button pui-button-quiet pui-preview-back" type="button" id="back-to-records">{back}</button><span class="pui-badge" id="record-state" data-state="{first_state}">{first_state_label}</span><button class="pui-button pui-button-quiet" type="button" id="edit-record">{edit}</button></div>
<h2 id="record-title" class="pui-title" tabindex="-1">{first_title}</h2>
<p class="pui-preview-meta" id="record-meta">{first_meta}</p>
<p class="pui-number pui-preview-value" id="record-value">{first_value}</p>
<p class="pui-message" role="status" id="feedback"></p>
</section></div>
</main></div>
<dialog id="edit-dialog" class="pui-dialog" aria-labelledby="edit-heading">
<form id="edit" class="pui-form">
<div class="pui-dialog-head"><h2 class="pui-title" id="edit-heading">{edit}</h2><button class="pui-button pui-button-quiet" type="button" id="close-edit">{close}</button></div>
<label class="pui-field"><span>{label_title}</span><textarea class="pui-control" id="edit-title" name="title" rows="2" required></textarea></label>
<label class="pui-field"><span>{label_meta}</span><textarea class="pui-control" id="edit-meta" name="meta" rows="2"></textarea></label>
<div class="pui-fields"><label class="pui-field"><span>{label_value}</span><input class="pui-control" id="edit-value" name="value"></label>
<label class="pui-field"><span>{label_state}</span><select class="pui-control" id="edit-state" name="state">{options}</select></label></div>
<div class="pui-actions"><button class="pui-button" type="submit">{apply}</button><button class="pui-button pui-button-quiet" type="button" id="cancel-edit">{cancel}</button></div>
</form></dialog>
<dialog id="components-dialog" class="pui-dialog" aria-labelledby="components-heading">
<div class="pui-dialog-head"><h2 id="components-heading" class="pui-title">{component_title}</h2><button class="pui-button pui-button-quiet" type="button" id="close-components">{close}</button></div>
<div class="pui-detail"><div class="pui-actions">{badges}</div>
<label class="pui-field"><span>{label_title}</span><input class="pui-control" id="sample-field" aria-describedby="sample-error"></label>
<p id="sample-error" class="pui-message" data-state="negative" hidden>{required}</p>
<div class="pui-actions"><button class="pui-button" type="button" id="check-sample">{validate}</button><button class="pui-button pui-button-quiet" type="button" disabled>{disabled}</button></div></div>
</dialog>
<script type="application/json" id="preview-data">{payload}</script>
<script type="module">
{motion_source}
const {{ records, states, copy }} = JSON.parse(document.getElementById('preview-data').textContent);
const byId = id => document.getElementById(id);
const rowButtons = [...document.querySelectorAll('[data-record]')];
const editDialog = byId('edit-dialog');
const componentDialog = byId('components-dialog');
let selected = 0;
let composing = false;
function renderSelection() {{
  const record = records[selected];
  rowButtons.forEach((button, index) => {{
    button.setAttribute('aria-pressed', String(index === selected));
    button.querySelector('strong').textContent = records[index].title;
    button.querySelector('.pui-meta').textContent = records[index].meta ?? '';
    button.querySelector('.pui-record-value').textContent = records[index].value ?? '';
    const badge = button.querySelector('.pui-badge');
    badge.dataset.state = records[index].state ?? 'attention';
    badge.textContent = states[badge.dataset.state] ?? badge.dataset.state;
  }});
  if (!record) return;
  byId('record-title').textContent = record.title;
  byId('record-meta').textContent = record.meta ?? '';
  byId('record-meta').hidden = record.meta === undefined || record.meta === '';
  byId('record-value').textContent = record.value ?? '';
  byId('record-value').hidden = record.value === undefined || record.value === '';
  byId('record-state').dataset.state = record.state ?? 'attention';
  byId('record-state').textContent = states[byId('record-state').dataset.state] ?? byId('record-state').dataset.state;
}}
rowButtons.forEach((button, index) => button.addEventListener('click', () => {{
  selected = index;
  byId('feedback').textContent = '';
  renderSelection();
  if (matchMedia('(max-width:45rem)').matches) {{
    byId('record-title').focus({{preventScroll:true}});
    byId('record-detail').scrollIntoView({{block:'start'}});
  }}
}}));
byId('back-to-records').addEventListener('click', () => {{
  rowButtons[selected].focus({{preventScroll:true}});
  byId('record-list').scrollIntoView({{block:'start'}});
}});
byId('edit-record').addEventListener('click', () => {{
  const record = records[selected];
  for (const key of ['title','meta','value']) byId('edit-' + key).value = record[key] ?? '';
  const state = record.state ?? 'attention';
  const select = byId('edit-state');
  if (![...select.options].some(option => option.value === state)) select.add(new Option(state,state));
  select.value = state;
  editDialog.showModal();
  byId('edit-title').focus();
}});
for (const id of ['close-edit','cancel-edit']) byId(id).addEventListener('click', () => editDialog.close());
byId('edit').addEventListener('compositionstart', () => {{ composing = true; }});
byId('edit').addEventListener('compositionend', () => {{ composing = false; }});
byId('edit').addEventListener('keydown', event => {{
  if (event.key === 'Enter' && (event.isComposing || composing)) event.preventDefault();
}});
byId('edit').addEventListener('submit', event => {{
  event.preventDefault();
  if (composing) return;
  const record = records[selected];
  for (const key of ['title','meta','value','state']) record[key] = byId('edit-' + key).value;
  renderSelection();
  editDialog.close();
  byId('feedback').textContent = copy.updated;
  byId('feedback').dataset.state = 'positive';
  animateArrival(byId('feedback'));
}});
byId('show-components').addEventListener('click', () => componentDialog.showModal());
byId('close-components').addEventListener('click', () => componentDialog.close());
function validateSample() {{
  const invalid = !byId('sample-field').value.trim();
  byId('sample-field').setAttribute('aria-invalid', String(invalid));
  byId('sample-error').hidden = !invalid;
}}
byId('check-sample').addEventListener('click', validateSample);
byId('sample-field').addEventListener('input', () => {{
  if (byId('sample-field').hasAttribute('aria-invalid')) validateSample();
}});
renderSelection();
</script></body></html>
""".format(motion_source=motion_source, language=esc(intent["language"]), name=esc(intent["name"]),
           density=esc(intent["density"]), layout=esc(intent["layout"]), object=esc(intent["object"]),
           count=len(rows), rows="".join(rows), detail_hidden="" if rows else "hidden",
           empty="" if rows else '<p class="pui-empty">' + esc(copy["empty"]) + '</p>',
           first_title=esc(first.get("title", "")), first_meta=esc(first.get("meta", "")),
           first_value=esc(first.get("value", "")), first_state=esc(first_state),
           first_state_label=esc(intent["states"].get(first_state, first_state)),
           options=options, badges=badges, payload=payload,
           **{"preview_label": esc(copy["preview"])},
           **{key: esc(value) for key, value in copy.items() if key not in ("preview", "title", "meta", "value", "state", "empty", "updated")},
           **{"label_" + key: esc(value) for key, value in labels.items()})


def write_resources(root, output, system):
    for name in ("production.css", "production.mjs"):
        shutil.copyfile(root / "assets" / name, output / name)
    (output / "design-system.intent.json").write_text(
        json.dumps(system["intent"], ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    preview_path = output / "material-preview.html"
    if system["intent"]["preview_model"]:
        preview_path.write_text(preview(system), encoding="utf-8")
    elif preview_path.exists():
        preview_path.unlink()
