from sheets import sheet
import os
sizes=['390x844','320x568','390x640','320x480']
aliases=['V29','V35','V26','V33']
for a in aliases:
  for suffix,states in [('received',['received-first','10-edit']),('actions',['10-corrected','11-C114-saved','11-undone'])]:
    rows=[[f'transfer/{a}/{sz}/{s}.png' for sz in sizes] for s in states]
    if all(os.path.exists(x) for row in rows for x in row):sheet(rows,f'transfer/{a}/{suffix}.png')
for sz in sizes:
  rows=[[f'transfer/{a}/{sz}/{s}.png' for a in aliases]for s in ['received-first','10-edit','10-corrected']]
  if all(os.path.exists(x) for row in rows for x in row):sheet(rows,f'transfer/{sz}.png')
