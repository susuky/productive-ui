from pathlib import Path
from urllib.request import urlopen

SOURCE_COMMIT = "27db5b982dba701ca440b55ea36fad3999040973"
SOURCE_ROOT = f"https://raw.githubusercontent.com/mattdesl/gifenc/{SOURCE_COMMIT}"
DESTINATION = Path(__file__).resolve().parent / "upstream"
FILES = (
    "package.json",
    "LICENSE.md",
    "src/index.js",
    "src/constants.js",
    "src/lzwEncode.js",
    "src/stream.js",
    "src/pnnquant2.js",
    "src/palettize.js",
    "src/color.js",
    "src/rgb-packing.js",
)

for relative_path in FILES:
    destination = DESTINATION / relative_path
    destination.parent.mkdir(parents=True, exist_ok=True)
    with urlopen(f"{SOURCE_ROOT}/{relative_path}", timeout=30) as response:
        destination.write_bytes(response.read())

print(f"Prepared gifenc at {SOURCE_COMMIT}: {len(FILES)} files in {DESTINATION}")
