for rel in ['skills/productive-ui/references/diagrams.md','skills/productive-ui/references/refinement.md','skills/productive-ui/references/quality-frontier.md']:
 print('\nFILE '+rel+'\n'+(R/rel).read_text())
paths=subprocess.run(['rg','--files','docs/studies/editable-diagram','docs/studies/squoosh','-g','!**/reviews/**'],cwd=str(R),capture_output=True,text=True).stdout.splitlines()
print('Original recording paths', [p for p in paths if ('run-' in p or '/original' in p or '/input' in p or '/evidence/' in p) and '/refinement-' not in p and '/iteration-' not in p][:150])
print('Diagram root files',[str(p.relative_to(R)) for p in (R/'docs/studies/editable-diagram').iterdir() if p.is_file()])
print('Squoosh root files',[str(p.relative_to(R)) for p in (R/'docs/studies/squoosh').iterdir() if p.is_file()])
