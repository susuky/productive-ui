#!/usr/bin/env python3
"""Export a small DTCG design system and an optional page override to CSS."""
import argparse
import copy
import json
import re
from pathlib import Path

def merge(base, override):
    result = copy.deepcopy(base)
    for key, value in override.items():
        if isinstance(value, dict) and isinstance(result.get(key), dict):
            result[key] = merge(result[key], value)
        else:
            result[key] = copy.deepcopy(value)
    return result

def tokens(document, path=(), inherited=None):
    for name, item in document.items():
        if name.startswith("$") or not isinstance(item, dict):
            continue
        key = path + (name,)
        kind = item.get("$type", inherited)
        if "$value" in item:
            yield ".".join(key), {**item, "$type": kind}
        else:
            yield from tokens(item, key, kind)

def css_name(path, token):
    return token.get("$extensions", {}).get("org.productive-ui", {}).get(
        "cssName", "--" + re.sub(r"[^a-zA-Z0-9_-]", "-", path)
    )

def alias(value):
    return value[1:-1] if isinstance(value, str) and value.startswith("{") and value.endswith("}") else None

def resolved(path, index, trail=()):
    if path in trail:
        raise ValueError("Alias cycle: " + " -> ".join((*trail, path)))
    token = index[path]
    target = alias(token["$value"])
    return resolved(target, index, (*trail, path)) if target else token

# CSS Fonts generic families are keywords; named families remain CSS strings.
GENERIC_FONT_FAMILIES = {
    "serif", "sans-serif", "monospace", "cursive", "fantasy", "system-ui",
    "ui-serif", "ui-sans-serif", "ui-monospace", "ui-rounded", "math",
    "fangsong", "generic(fangsong)", "generic(kai)", "generic(khmer-mul)",
    "generic(nastaliq)",
}

def font_family_to_css(name):
    if name.lower() in GENERIC_FONT_FAMILIES:
        return name.lower()
    # CSSOM string serialization; JSON escapes have different CSS semantics.
    escaped = []
    for character in name:
        code = ord(character)
        if code == 0:
            escaped.append("\ufffd")
        elif code < 32 or code == 127:
            escaped.append("\\" + format(code, "x") + " ")
        elif character in ('"', "\\"):
            escaped.append("\\" + character)
        else:
            escaped.append(character)
    return '"' + "".join(escaped) + '"'

def value_to_css(kind, value):
    if kind == "color":
        if value["colorSpace"] != "srgb":
            raise ValueError("This exporter accepts sRGB colors; keep other color spaces in the DTCG source.")
        parts = [format(float(c) * 255, ".8g") for c in value["components"]]
        return "rgb(" + " ".join(parts) + " / " + format(value.get("alpha", 1), ".8g") + ")"
    if kind == "dimension":
        if value["unit"] not in ("px", "rem"):
            raise ValueError("DTCG dimension units are px or rem.")
        return format(value["value"], ".8g") + value["unit"]
    if kind == "fontFamily":
        return ", ".join(font_family_to_css(v) for v in (value if isinstance(value, list) else [value]))
    if kind in ("fontWeight", "number"):
        return str(value)
    if kind == "duration":
        return str(value["value"]) + value["unit"]
    raise ValueError("Unsupported CSS token type: " + str(kind))

def export(master, page=None, selector=":root"):
    document = merge(master, page or {})
    index = dict(tokens(document))
    declarations = []
    names = {}
    for path, token in index.items():
        name = css_name(path, token)
        if name in names:
            raise ValueError("CSS name shared by " + names[name] + " and " + path + ": " + name)
        names[name] = path
        target = alias(token["$value"])
        leaf = resolved(path, index)
        value_to_css(leaf["$type"], leaf["$value"])
        value = "var(" + css_name(target, index[target]) + ")" if target else value_to_css(leaf["$type"], leaf["$value"])
        declarations.append("  " + name + ": " + value + ";")
    return document, selector + " {\n" + "\n".join(declarations) + "\n}\n"

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("master", type=Path)
    parser.add_argument("--page", type=Path)
    parser.add_argument("--out", type=Path, required=True)
    parser.add_argument("--selector", default=":root")
    args = parser.parse_args()
    master = json.loads(args.master.read_text())
    page = json.loads(args.page.read_text()) if args.page else None
    document, css = export(master, page, args.selector)
    args.out.mkdir(parents=True, exist_ok=True)
    (args.out / "design-system.tokens.json").write_text(json.dumps(document, ensure_ascii=False, indent=2) + "\n")
    (args.out / "design-system.css").write_text(css)
    print(json.dumps({"tokens": len(dict(tokens(document))), "source": str(args.master), "page": str(args.page) if args.page else None, "css": str(args.out / "design-system.css"), "dtcg": str(args.out / "design-system.tokens.json")}, ensure_ascii=False))

if __name__ == "__main__":
    main()
