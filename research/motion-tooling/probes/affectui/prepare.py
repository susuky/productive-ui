from pathlib import Path
from urllib.request import urlopen

COMMIT = "2ade127c5eaf36fa367a3e9353037c1b9f2a736c"
BASE = f"https://raw.githubusercontent.com/flohoeller/affectui/{COMMIT}"
HERE = Path(__file__).resolve().parent
FILES = (
    "components/decision-inbox-clean.tsx",
    "components/tool-call-card-clean.tsx",
    "components/thinking-loader-clean.tsx",
    "motion/number-ticker.tsx",
    "motion/text-reveal.tsx",
    "LICENSE",
)
for relative in FILES:
    target = HERE / "source" / relative
    target.parent.mkdir(parents=True, exist_ok=True)
    with urlopen(f"{BASE}/{relative}", timeout=30) as response:
        target.write_bytes(response.read())
print(f"Prepared five original affectUI components and license at {COMMIT}")
