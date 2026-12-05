for rel in ['src/client/lazy-app/Compress/Output/style.css','src/client/lazy-app/Compress/Options/style.css','src/client/lazy-app/Compress/style.css','src/client/lazy-app/Compress/Results/style.css']:
 p=S/rel
 print('\nSOURCE '+rel+'\n'+(p.read_text() if p.exists() else 'No file at this specific path'))
for rel in ['docs/studies/editable-diagram/refinement-2/source/composition.py','docs/studies/editable-diagram/refinement-2/source/build-diagram.py']:
 print('\nSOURCE '+rel+'\n'+(R/rel).read_text())
