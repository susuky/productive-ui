from pathlib import Path
from urllib.parse import urlsplit,unquote
import re,json
root=Path('/home/nvidia/ping/productive-ui/.artifacts/integration-318-exact-source')
source=root/'docs'
reviews=source/'reviews'
raster={'.png','.jpg','.jpeg','.webp','.gif'}
programmatic_names=set();programmatic_dirs=set()
for p in source.rglob('*'):
 if not p.is_file() or p.suffix.lower() not in {'.js','.mjs','.css','.html','.json'}:continue
 if p.suffix.lower()=='.json' and p.stat().st_size>1048576:continue
 try:body=p.read_text()
 except (UnicodeError,OSError):continue
 if p.suffix.lower()=='.html':body='\n'.join(re.findall(r'<script\b[^>]*>([\s\S]*?)</script>',body,re.I))
 values=re.findall(r"""['"]([^'"\r\n]{1,240})['"]""",body)
 values+=re.findall(r'url\(\s*([^\s)]+)\s*\)',body)
 for v in values:
  if len(v.encode('utf-8'))>240 or not ('/' in v or re.search(r'\.(?:png|jpg|jpeg|webp|gif|json|jsonl|log)$',v,re.I)):continue
  try:u=urlsplit(v)
  except ValueError:continue
  if u.scheme or u.netloc or not u.path:continue
  decoded=unquote(u.path)
  if Path(decoded).suffix.lower() in raster|{'.json','.jsonl','.log'}:programmatic_names.add(Path(decoded).name)
  if len(decoded.encode('utf-8'))>240 or any(c in decoded for c in '\n\r<>*{}'):continue
  if not decoded.endswith('/'):continue
  target=(p.parent/decoded).resolve()
  if target.is_relative_to(reviews) and len(target.relative_to(reviews).parts)>=2 and target.is_dir():
   programmatic_dirs.add(target)
print(json.dumps({'stage':'references','names':len(programmatic_names),'directories':len(programmatic_dirs)}),flush=True)
archives=[];preserved=[]
for p in reviews.rglob('*'):
 if not p.is_file():continue
 rel=p.relative_to(reviews)
 if any('source' in part.lower() or part in {'site','app'} for part in rel.parts[:-1]):continue
 candidate=p.suffix.lower() in raster or (p.suffix.lower() in {'.json','.jsonl','.log'} and p.stat().st_size>=1048576)
 if not candidate:continue
 protected=p.name in programmatic_names or any(parent in programmatic_dirs for parent in p.parents)
 if protected:preserved.append(p)
 else:archives.append(p)
report={'archives':[str(p.relative_to(root)) for p in sorted(archives)],'archiveBytes':sum(p.stat().st_size for p in archives),'preservedProgrammaticFiles':len(preserved),'preservedProgrammaticBytes':sum(p.stat().st_size for p in preserved),'programmaticDirectories':[str(p.relative_to(root)) for p in sorted(programmatic_dirs)],'filesAfterExcludingArchivesAndZip':sum(p.stat().st_size for p in source.rglob('*') if p.is_file() and p.suffix.lower()!='.zip')-sum(p.stat().st_size for p in archives)}
out=Path('/home/nvidia/ping/productive-ui/evidence/v08/release-checks/integration-318/page-archive-plan.json');out.write_text(json.dumps(report,indent=2)+'\n')
print(json.dumps({k:v for k,v in report.items() if k not in ['archives','programmaticDirectories']}))
