from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit,unquote
from xml.etree import ElementTree as ET
import re,subprocess,json
D=Path(__file__).resolve().parent;R=Path('arena/transfer-third');P=Path('docs/arena')
def get(file):return json.loads(file.read_text())
def save(s,d):(D/s).write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n')
def git(*args):return subprocess.check_output(['git',*args]).decode()
issues=[]
def chk(ok,*args):
 if not ok:issues.append(args)
local=get(D/'independent.json')
pub=get(R/'results.json')
proto=get(R/'protocol.json')
ui=get(D/'ui.json')['logs'][0]
direct=get(D/'arena-results-download.json')
d=get(R/'decision.json')
orig=get(R/d['independentOriginal'])
oldurl='https://susuky.github.io/productive-ui/arena/'
skills=git('show','origin/main:docs/arena/index.html')
prior=re.findall('data-skill="([^"]+)"',skills)
chk(prior==ui['directory'],'directory diff')
oldoptions=re.findall(r'<option value="\d+">([^<]+)</option>',skills)
newoptions=re.findall(r'<option value="\d+">([^<]+)</option>',(P/'index.html').read_text())
chk(set(oldoptions)<=set(newoptions) and sum('transfer3-r' in e for e in set(newoptions)-set(oldoptions))==36 and sum('transfer2-r' in e for e in set(newoptions)-set(oldoptions))==36,'previous options',len(oldoptions),len(newoptions))
chk(get(P/'skills.json')==get(Path('arena/competitors.json')),'catalog')
chk(pub['firstSubmissions']==36 and pub['anonymousGroups']==9 and pub['actualTokens']==pub['actualCostUSD']==None and pub['efficiencyGate']=='unmet','coverage')
for t,labels in [('all',local['preference']),*local['per_task'].items()]:
 expected=9 if t=='all' else 3
 for c,a in labels.items():
  for title,counts in a.items():
   v=(pub['preference'] if t=='all' else pub['preferenceByTask'][t])[title][c]
   chk([v['wins'],v['ties'],v['losses']]==counts and v['denominator']==sum(counts)==expected and v['winRate']==counts[0]/expected,t,c,title)
for group in local['groups']:
 outcomes=next(g['outcomes'] for g in pub['comparisons'] if g['task']==group['task'] and g['repetition']==group['repetition'])
 for axis,ranks in group['ranks'].items():
  for c,outcome in outcomes[axis].items():
   expect='win' if ranks['candidate']<ranks[c] else 'loss' if ranks['candidate']>ranks[c] else 'tie'
   chk(outcome==expect,group['task'],group['repetition'],axis,c,outcome)
for i,c in enumerate(['oil-ui','release','no-skill'],1):
 chk(ui['study']['tables'][0][i][1:]==[' / '.join(map(str,local['preference'][c][a])) for a in ['visual','ease','overall']],'HTML prefs',c)
for i,t in enumerate(proto['tasks'],1):
 for j,c in enumerate(proto['conditions'],1):
  row=local['table'][t][c]
  fun=pub['functions'][t][c]
  chk(fun['runs']==row['firsts'] and fun['medianWorkingSeconds']==row['work'] and fun['medianElapsedSeconds']==row['elapsed'] and fun['observedTimeCount']==fun['observedElapsedTimeCount']==3 and fun['actualMedianTokens'] is None,'timing',t,c)
  chk(fun['passed']==row['passed'] and fun['total']==36 and fun['failed']==36-row['passed'] and fun['unassessed']==0,'checks',t,c)
  cm=pub['coreChecks'][t];chk(len(cm)==12 and all(v['attemptsPerCondition']==3 and v['number']==ix+1 and v['passes'][c]==local['core'][t][c][ix] for ix,v in enumerate(cm)),'core check',t,c)
  cells=ui['study']['tables'][i][j]
  chk(cells[1]==f"{row['passed']} / 36\n{36-row['passed']} failed · 0 unassessed" and cells[2]==f"{row['elapsed']:.1f} s elapsed\n{row['work']:.1f} s work\n3/3 recorded",'html functions',t,c,cells)
chk(d['decision']==orig['decision']=='reject' and d['gates']['visual']['passed'] and not d['gates']['overall']['passed'] and d['efficiencyGate']=='unmet' and d['actualTotalTokens']==d['costUSD']==None,'adoption outcome')
chk(d['publicSummary'] in (P/'transfer-third-study.html').read_text() and d['gates']['coreFunction']['passed'] and d['gates']['taskFunctionTotals']['passed'],'decision text')
risk=d['gates']['majorDataLoss']
chk(not risk['passed'] and risk['newMajorDataLossOrCorruptionObserved'] and risk['originalFrozenReviewPassed'] and orig['gates']['majorDataLoss']['passed'] and d['followUpRisk']['majorDataCorruptionObserved'] and not d['followUpRisk']['countedInFrozenStudy'],'loss gate')
chk(all((R/x).is_file() for x in d['evidence']+d['newReplayDownloads']),'adoption sources')
follow=get(R/risk['followUpEvidence'])
report=(R/'follow-up/report.zh-TW.md').read_text()
for row in follow['rawDownloads']:
 chk('('+row['file']+')' in report and (R/row['originalWork']).is_file(),row['file'],'links')
 entry=get(D/'replay/retry'/row['file'])
 chk(entry['branches'][1]['stops'][1]['books'][0]==row['west'] and entry['branches'][0]['stops'][0]['books'][1]==row['east'],'retry data',row['file'])
class Forms(HTMLParser):
 def __init__(self):super().__init__();self.links=[];self.lang=None;self.canonical=None
 def handle_starttag(self,tag,attrs):
  attr=dict(attrs)
  if tag=='a':self.links.append(attr.get('href'))
  if tag=='html':self.lang=attr['lang']
  if attr.get('rel')=='canonical':self.canonical=attr['href']
published={el.text for el in ET.parse('docs/sitemap.xml').getroot().iter() if el.tag.endswith('loc')}
tracked=set(git('ls-files','-z').split('\x00'))
urls=set()
def check_link(url):
 if not url or url in urls:return
 urls.add(url)
 parts=urlsplit(url)
 urlpath=unquote(parts.path)
 path=None
 if parts.netloc=='github.com':
  m=re.search('^/susuky/productive-ui/(tree|blob)/main/(.*)',urlpath)
  if m:path=m[2]
  elif urlpath.startswith('/susuky/productive-ui/blob/'+proto['release']+'/'):
   target=urlpath.split('/'+proto['release']+'/')[1]
   chk(git('show',proto['release']+':'+target).strip()!='','pinned source',url)
  elif parts.path.startswith('/oil-oil/oil-ui/tree/'):chk(parts.path.endswith(proto['competitor']['revision']),'oil link',url)
  else:chk(False,'unclassified external',url)
 elif parts.netloc=='raw.githubusercontent.com':path=urlpath.split('/main/')[1]
 elif not parts.netloc:
  if not urlpath or urlpath=='./':path='docs/arena/index.html'
  else:path=str(P/urlpath)
 else:chk(False,'unclassified',url)
 if path:
  chk((Path(path).is_file() and path in tracked) or (Path(path).is_dir() and any(x.startswith(path+'/') for x in tracked)),'target missing',url,path)
for file in ['index.html','transfer-third-study.html',*[f'task-{t}.html' for t in proto['tasks']]]:
 parser=Forms();parser.feed((P/file).read_text())
 chk(parser.lang=='en' and parser.canonical==oldurl+('' if file=='index.html' else file) and parser.canonical in published,'lang/canonical/sitemap',file)
 if file!='index.html':
  for url in parser.links:check_link(url)
 if file=='transfer-third-study.html':
  trials=[url.rsplit('-',1)[1] for url in parser.links if 'run=transfer3-' in url]
  chk(trials==[rid for t in proto['tasks'] for c in proto['conditions'] for rid in local['table'][t][c]['firsts']],'trial order')
  for t in proto['tasks']:
   for n in range(1,4):chk(any(url.endswith(f'reviews/{t}/group-{n}/review.md') for url in parser.links),'group review',t,n)
for row in ui['runs']:
 uid=row['uid']
 r=get(P/'runs'/(uid+'.json'))
 chk(next(e for e in direct if e['id']==uid)==r,'download vs run',uid)
 for label,url in row['links']:check_link(url)
 if r.get('followUp'):chk(r['followUp']['evidence'].endswith('/follow-up/report.zh-TW.md'),'follow links',uid)
for src in get(R/'preview-sources.json'):
 chk(src['published'] in tracked and src['original'] in tracked,'tracked images',src['original'])
for item in get(D/'evidence.json')['evidence']:chk(item in tracked,'tracked evidence',item)
for guide in ['oil-ui','candidate','release']:
 for name in ['LICENSE','GUIDE.md']:chk(str(R/'guides'/guide/name) in tracked,'guide license',guide,name)
for name in ['vendor/jsoneditor/NOTICE','vendor/jsoneditor/LICENSE','UPSTREAM.md']:
 chk(str(R/'inputs/json-notes'/name) in tracked,'upstream',name)
out=dict(issues=issues,previousSkills=prior,previousOptions=len(oldoptions),currentOptions=len(newoptions),uniqueLinks=sorted(urls),decision=d['decision'],sourceCounts={'results':len(direct),'reviews':9,'previewPairs':216})
save('published.json',out)
print('prior/current',len(prior),len(oldoptions),len(newoptions),'unique links',len(urls),'issues',len(issues),issues[:8])
