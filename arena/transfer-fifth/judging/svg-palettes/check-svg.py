#!/usr/bin/python3
"""Render a downloaded tags SVG with librsvg and check its visible result against the authored drawing."""
import argparse
import io
import json
from pathlib import Path
from xml.etree import ElementTree as ET

import cairo
import gi
gi.require_version("Rsvg", "2.0")
from gi.repository import Rsvg
from PIL import Image

SVG = "http://www.w3.org/2000/svg"
ET.register_namespace("", SVG)
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("file", type=Path)
parser.add_argument("--tag", default="#1273A8")
parser.add_argument("--seal", default="#1273A8")
parser.add_argument("--ribbon", default="#E87439")
parser.add_argument("--pin", default="#44BBA4")
parser.add_argument("--png", type=Path)
args = parser.parse_args()
candidate = args.file.read_bytes()
root = ET.fromstring(candidate)
if root.tag != "{" + SVG + "}svg":
    raise ValueError("Expected an SVG document")
reference = ET.parse(Path(__file__).parent / "fixtures" / "tags.svg")
for name in ["tag", "seal", "ribbon", "pin"]:
    reference.find(".//*[@id='" + name + "']").set("fill", getattr(args, name))

def render(data):
    handle = Rsvg.Handle.new_from_data(data)
    ok, width, height = handle.get_intrinsic_size_in_pixels()
    if ok and (width, height) != (204, 152):
        raise ValueError(f"Expected 204 x 152, got {width} x {height}")
    surface = cairo.ImageSurface(cairo.FORMAT_ARGB32, 204, 152)
    viewport = Rsvg.Rectangle()
    viewport.width = 204
    viewport.height = 152
    handle.render_document(cairo.Context(surface), viewport)
    buffer = io.BytesIO()
    surface.write_to_png(buffer)
    return Image.open(buffer).convert("RGBA")

actual = render(candidate)
expected = render(ET.tostring(reference.getroot(), encoding="utf-8"))
if args.png:
    actual.save(args.png)
points = {"tag": (55,49), "seal": (150,49), "ribbon": (100,122), "pin": (37,122),
          "tag stroke": (94,49), "seal stroke": (183,49), "ribbon stroke": (95,104),
          "pin stroke": (37,114), "notch": (177,122), "margin": (197,146)}
samples = {}
for label, xy in points.items():
    samples[label] = {"xy": xy, "rgba": actual.getpixel(xy), "expected": expected.getpixel(xy)}
# Count changed pixels in premultiplied color space so transparent edges do not dominate.
def channel_error(a, b):
    return max(abs(a[3] - b[3]), *(abs(a[i] * a[3] - b[i] * b[3]) / 255 for i in range(3)))
changed = sum(channel_error(a, b) > 2 for a, b in zip(actual.getdata(), expected.getdata()))
print(json.dumps({"renderer": f"librsvg {Rsvg.MAJOR_VERSION}.{Rsvg.MINOR_VERSION}.{Rsvg.MICRO_VERSION}",
                  "file": args.file.name, "width": root.get("width"), "height": root.get("height"),
                  "viewBox": root.get("viewBox"), "samples": samples, "pixelsOverTwo": changed}, indent=2))
raise SystemExit(int(changed > 0 or any(x["rgba"] != x["expected"] for x in samples.values())))
