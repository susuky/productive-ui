for rel in ['skills/productive-ui/references/frontend-engineering.md','skills/productive-ui/references/platforms.md','skills/productive-ui/references/evaluation.md']:
 print('\nFILE '+rel+'\n'+(R/rel).read_text())
print('Study documentation',subprocess.run(['rg','--files','docs/studies/editable-diagram','docs/studies/squoosh','-g','*.json','-g','*.md','-g','!**/input/**','-g','!**/reviews/**','-g','!**/node_modules/**'],cwd=str(R),capture_output=True,text=True).stdout)
