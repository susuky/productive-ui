import json
import platform
import subprocess
from pathlib import Path

from PIL import Image, __version__ as pillow_version

ROOT = Path(__file__).resolve().parent
SOURCE_COMMIT = "27db5b982dba701ca440b55ea36fad3999040973"


def decode(filename):
    path = ROOT / filename
    with Image.open(path) as image:
        decoded = {
            "bytes": path.stat().st_size,
            "size": list(image.size),
            "frames": image.n_frames,
            "loop": image.info.get("loop"),
            "duration_ms": [],
            "pixels": [],
        }
        for index in range(image.n_frames):
            image.seek(index)
            decoded["duration_ms"].append(image.info.get("duration"))
            rgba = image.convert("RGBA")
            decoded["pixels"].append([
                rgba.getpixel((x, y))
                for y in range(image.height)
                for x in range(image.width)
            ])
    return decoded


opaque = decode("opaque.gif")
transparent = decode("transparent.gif")

assert opaque["size"] == [2, 2]
assert opaque["frames"] == 2
assert opaque["loop"] == 0
assert opaque["duration_ms"] == [80, 80]
assert opaque["pixels"][0] == [(255, 0, 0, 255)] * 4
assert opaque["pixels"][1] == [(0, 255, 0, 255)] * 4

assert transparent["size"] == [2, 2]
assert transparent["frames"] == 2
assert transparent["loop"] == 0
assert transparent["duration_ms"] == [100, 120]
assert transparent["pixels"][0] == [(255, 0, 0, 255)] * 4
assert [pixel[3] for pixel in transparent["pixels"][1]] == [0, 255, 255, 0]
assert transparent["pixels"][1][1:3] == [(0, 255, 0, 255)] * 2

opaque["solid_rgba"] = [pixels[0] for pixels in opaque.pop("pixels")]
transparent["second_frame_alpha"] = [
    pixel[3] for pixel in transparent.pop("pixels")[1]
]
transparent["green_pixels"] = 2

package = json.loads((ROOT / "upstream" / "package.json").read_text(encoding="utf-8"))
result = {
    "source": {
        "repository": "mattdesl/gifenc",
        "commit": SOURCE_COMMIT,
        "package_version": package["version"],
    },
    "environment": {
        "node": subprocess.check_output(["node", "--version"], text=True).strip(),
        "python": platform.python_version(),
        "pillow": pillow_version,
    },
    "passed": True,
    "opaque": opaque,
    "transparent": transparent,
}
output = json.dumps(result, separators=(",", ":"))
(ROOT / "result.json").write_text(output + "\n", encoding="utf-8")
print(output)
