from pathlib import Path
p=Path('site/index.css')
s=Path('input/app/index.css').read_text()
s=s[:s.index('@media screen')] + s[s.index(' .cm-header-1'):s.index(' #navbar {')] + s[s.index(' .hidden {'):s.index(' .focused {')] + s[s.index(' .nightmode #in'):s.index(' @media print')]
s=s.replace('top: 40px;', 'top: var(--bar);').replace('font-size: 12px;', 'font-size: 15px;').replace('line-height: 16px;', 'line-height: 1.58;').replace('padding: 30px;', 'padding: 20px 24px 30px;').replace('border-left: 2px solid #444;', 'border-left: 1px solid #c9cccc;').replace('padding: 10px;\n     padding-left: 20px;', 'padding: 25px 30px;').replace('box-shadow: 0px 0px 0px 1px rgba(0, 0, 0, 0.4);','').replace('font-size: 2em;', 'font-size: 1.7em;').replace('font-size: 1.75em;', 'font-size: 1.42em;')
s=s.replace('     line-height: 1.58;', '     line-height: 1.58;')
s=s.replace('     border-radius: 5px;', '     border-radius: 8px;\n     box-shadow: 0 8px 34px #0004;\n     font-family: system-ui, sans-serif;')
p.write_text(s)
