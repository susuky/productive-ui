import urllib.request,concurrent.futures,datetime
selection={
'GoogleChrome/modern-web-guidance':['skills/modern-web-guidance/SKILL.md'],
'google-labs-code/stitch-skills':['plugins/stitch-design/skills/code-to-design/SKILL.md','plugins/stitch-design/skills/manage-design-system/SKILL.md','plugins/stitch-build/skills/react-native/SKILL.md','plugins/stitch-build/skills/remotion/SKILL.md'],
'jakubkrehel/skills':['skills/better-interface/SKILL.md','skills/better-motion/SKILL.md','skills/afk/SKILL.md'],
'Leonxlnx/taste-skill':['skills/taste-skill/SKILL.md'],
'pbakaus/impeccable':['plugin/skills/impeccable/SKILL.md'],
'nextlevelbuilder/ui-ux-pro-max-skill':['.claude/skills/ui-ux-pro-max/SKILL.md'],
'Nutlope/hallmark':['skills/hallmark/SKILL.md'],
'cathrynlavery/diagram-design':['skills/diagram-design/SKILL.md'],
'dickwu/apple-design-skill':['SKILL.md']
}
def fetch_one(item):
 repo,path=item;url='https://raw.githubusercontent.com/'+repo+'/main/'+path
 root=E/'official-sources'/repo.replace('/','__');root.mkdir(exist_ok=True)
 filename=path.replace('/','__')
 try:
  request=urllib.request.Request(url,headers={'User-Agent':'Independent-UI-Review'})
  with urllib.request.urlopen(request,timeout=30) as response:body=response.read().decode('utf-8');status=response.status
  (root/filename).write_text(body)
  return {'repo':repo,'path':path,'url':url,'retrievedUtc':datetime.datetime.now(datetime.timezone.utc).isoformat(),'httpStatus':status,'characters':len(body),'file':str(root/filename)}
 except Exception as e:return {'repo':repo,'path':path,'url':url,'error':str(e)}
items=[(repo,path) for repo,paths in selection.items() for path in paths]
with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:results=list(pool.map(fetch_one,items))
(E/'official-selected-source-index.json').write_text(json.dumps(results,ensure_ascii=False,indent=2))
print('OFFICIAL_SELECTED_SOURCES',json.dumps(results,ensure_ascii=False))
