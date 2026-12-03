"""Build README comparison assets from actual browser screenshots."""
from pathlib import Path
import json
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
ASSETS = ROOT / "docs/assets"
REGULAR = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
INK = "#18211c"
PAPER = "#f5f4ee"
GREEN = "#163b2a"
MEASURED = json.loads((ROOT / "docs/measurements.json").read_text())
D = MEASURED["desktop"]
N_BEFORE = D["inbox"]["before"]["fullyVisibleRecordRows"]
N_AFTER = D["inbox"]["after"]["fullyVisibleRecordRows"]

def font(size, bold=False):
    return ImageFont.truetype(BOLD if bold else REGULAR, size)

def preview(name, width):
    img = Image.open(ASSETS / name).convert("RGB")
    return img.resize((width, round(img.height * width / img.width)), Image.Resampling.LANCZOS)

# Identical crops of the original 1440 × 900 screenshots make the records readable.
sheet = Image.new("RGB", (1600, 1080), PAPER)
draw = ImageDraw.Draw(sheet)
draw.text((35, 25), "Less UI. More work.", fill=INK, font=font(43, True))
draw.text((35, 87), f"{N_BEFORE} → {N_AFTER} complete conversations · same data and viewport", fill=GREEN, font=font(26, True))
for x, mode, count in [(35, "before", N_BEFORE), (820, "after", N_AFTER)]:
    draw.text((x, 145), mode.upper() + f"  /  {count} conversations", fill=GREEN if mode == "after" else "#687385", font=font(20, True))
    shot = Image.open(ASSETS / ("inbox-" + mode + ".png")).convert("RGB").crop((0, 0, 745, 900))
    sheet.paste(shot.resize((745, 866), Image.Resampling.LANCZOS), (x, 180))
draw.text((35, 1050), "Identical cropped viewports · full screenshots and working demo in the repository", fill="#5e665f", font=font(16))
sheet.save(ASSETS / "comparison.png", optimize=True)

# A short gallery of complete rendered before/after screens.
frames = []
names = {"inbox": "INBOX", "editor": "EDITOR", "analytics": "ANALYTICS"}
for scene in names:
    for mode in ["before", "after"]:
        frame = Image.new("RGB", (1120, 790), PAPER)
        draw = ImageDraw.Draw(frame)
        draw.text((25, 18), "productive ui", fill=INK, font=font(24, True))
        draw.text((600, 23), names[scene], fill="#5e665f", font=font(16))
        draw.rounded_rectangle((900, 16, 1095, 58), radius=5, fill=GREEN if mode == "after" else "#dfe3d8")
        draw.text((930, 25), mode.upper(), fill="white" if mode == "after" else INK, font=font(17, True))
        shot = preview(scene + "-" + mode + ".png", 1070)
        frame.paste(shot, (25, 78))
        draw.text((25, 758), "Less UI. More work.  /  Same data, same viewport.", fill=GREEN, font=font(16))
        frames.append(frame.quantize(colors=128))
frames[0].save(ASSETS / "demo.gif", save_all=True, append_images=frames[1:], duration=1900, loop=0, optimize=True, disposal=2)

social = Image.new("RGB", (1200, 630), PAPER)
draw = ImageDraw.Draw(social)
draw.text((36, 22), "productive ui", fill=GREEN, font=font(23, True))
draw.text((36, 73), "Less UI. More work.", fill=INK, font=font(43, True))
draw.text((36, 134), f"{N_BEFORE} → {N_AFTER} visible conversations. Same data. Same viewport.", fill="#5e665f", font=font(21))
for x, mode in [(36, "before"), (624, "after")]:
    draw.text((x, 192), mode.upper(), fill=GREEN if mode == "after" else "#687385", font=font(15, True))
    shot = preview("inbox-" + mode + ".png", 540)
    social.paste(shot, (x, 224))
draw.text((36, 590), "Three working demos  /  One-command install  /  MIT", fill=GREEN, font=font(17))
draw.text((855, 590), "susuky / productive-ui", fill=GREEN, font=font(17, True))
social.save(ASSETS / "social.png", optimize=True)
for name in ["comparison.png", "demo.gif", "social.png"]:
    print(name, (ASSETS / name).stat().st_size, "bytes")

# Publish the same observed values used by the README and site.
editor = D["editor"]
gain = 100 * (editor["after"]["editorTextHeightPx"] / editor["before"]["editorTextHeightPx"] - 1)
proof = {
    "inbox": {"value": f"{N_BEFORE} → {N_AFTER}", "label": "complete conversations visible"},
    "editor": {"value": f"+{gain:.1f}%", "label": "document text area"},
    "analytics": {"value": f'{D["analytics"]["before"]["fullyVisibleRecordRows"]} → {D["analytics"]["after"]["fullyVisibleRecordRows"]}', "label": "complete daily result rows visible"},
}
(ROOT / "docs/evidence.js").write_text("window.productiveEvidence = " + json.dumps(proof, ensure_ascii=False, indent=2) + ";\n")
