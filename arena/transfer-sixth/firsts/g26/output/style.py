from pathlib import Path
s=Path('input/product/style.css').read_text()
Path('site/style.css').write_text(s[:s.index('header { justify-content:')] + Path('output/layout.css').read_text() + s[s.index('@page {'):].replace('html, body { width:', 'html, body { display: block; width:'))
