from pathlib import Path
p=Path('site/js/components/toolbar.js');s=p.read_text().replace('<label tabindex="0" role="button" title=', '<button title=').replace('open file <input type="file" aria-label="Open database file">\n</label>','open file\n</button>\n<input type="file" aria-label="Open database file">').replace('this.btnOpenFile.querySelector("input")','this.querySelector("input")').replace('this.querySelector(":nth-child(2)")','this.querySelector(":nth-child(3)")')
a=s.index('        this.btnOpenFile.addEventListener("keydown"')
b=s.index('        this.file.addEventListener("change"')
s=s[:a]+'''        this.btnOpenFile.addEventListener("click", () => this.file.click());
'''+s[b:]
p.write_text(s)
p=Path('site/css/workspace.css')
s=p.read_text().replace('#result table { font-size: .8rem; }\n    #result td, #result th { padding: .45em .4em; }', '''#result table { font-size: .76rem; }
    #result td, #result th { padding: .24em .3em; }
    #status { padding: .6em 0; min-height: 37px; }
    .state-line { min-height: 37px; }''')
p.write_text(s)
