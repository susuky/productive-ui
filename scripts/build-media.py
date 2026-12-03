"""Build README comparison assets from actual browser screenshots."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
ASSETS = ROOT / "docs/assets"
REGULAR = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
INK = "#18211c"
PAPER = "#f5f4ee"
GREEN = "#163b2a"

def font(size, bold=False):
    return ImageFont.truetype(BOLD if bold else REGULAR, size)

def preview(name, width):
    img = Image.open(ASSETS / name).convert("RGB")
    return img.resize((width, round(img.height * width / img.width)), Image.Resampling.LANCZOS)

# Comparison sheet: both complete viewports use identical scale.
sheet = Image.new("RGB", (1600, 665), PAPER)
d = ImageDraw.Draw(sheet)
d.text((35, 25), "More room for the work.", fill=INK, font=font(34, True))
for x, mode in [(35, "before"), (820, "after")]:
    d.text((x, 90), mode.upper(), fill=GREEN if mode == "after" else "#687385", font=font(16, True))
    shot = preview("inbox-" + mode + ".png", 745)
    sheet.paste(shot, (x, 125))
d.text((35, 620), "Same data. Same viewport. Try every interaction.", fill="#5e665f", font=font(18))
d.text((1125, 620), "github.com/susuky/productive-ui", fill=GREEN, font=font(17))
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
        draw.text((25, 758), "More room for the work. Fewer steps to finish it.", fill=GREEN, font=font(15))
        frames.append(frame.quantize(colors=128))
frames[0].save(ASSETS / "demo.gif", save_all=True, append_images=frames[1:], duration=1900, loop=0, optimize=True, disposal=2)

social = Image.new("RGB", (1200, 630), PAPER)
draw = ImageDraw.Draw(social)
draw.text((36, 22), "productive ui", fill=GREEN, font=font(23, True))
draw.text((36, 73), "More room for the work.", fill=INK, font=font(43, True))
draw.text((36, 134), "An agent skill for software people use all day.", fill="#5e665f", font=font(21))
for x, mode in [(36, "before"), (624, "after")]:
    draw.text((x, 192), mode.upper(), fill=GREEN if mode == "after" else "#687385", font=font(15, True))
    shot = preview("inbox-" + mode + ".png", 540)
    social.paste(shot, (x, 224))
draw.text((36, 590), "Three working demos  /  One-command install  /  MIT", fill=GREEN, font=font(17))
draw.text((855, 590), "susuky / productive-ui", fill=GREEN, font=font(17, True))
social.save(ASSETS / "social.png", optimize=True)
for name in ["comparison.png", "demo.gif", "social.png"]:
    print(name, (ASSETS / name).stat().st_size, "bytes")
