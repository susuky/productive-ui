# The external HTML export must carry the child note destination.
k49richPath='src/components/EditorRichContent.tsx'
before=(k40actual/k49richPath).read_text()
old='type, createReactBlockSpec({ type, propSchema:def.props, content:def.content } as any, { render:richRenderers[type] } as any)(),'
new='''type, createReactBlockSpec({ type, propSchema:def.props, content:def.content } as any, {
    render:richRenderers[type],
    ...(type === "pageLink" ? {
      toExternalHTML: ({ block }: any) => <a href={"/?note=" + encodeURIComponent(block.props.noteId)}>{block.props.label || block.props.noteId}</a>,
    } : {}),
  } as any)(),'''
assert before.count(old)==1
after=before.replace(old,new)
for root in [k49doc,k49integratedEvidence]:
 for kind,value in [('source-before',before),('source-after',after)]:
  path=root/kind/k49richPath;path.parent.mkdir(parents=True,exist_ok=True);path.write_text(value)
k49integratedBefore[k49richPath]=before.encode();k49integratedAfter[k49richPath]=after.encode()
k49allPaths.append(k49richPath)
assert (k40actual/k49richPath).read_text()==before
(k40actual/k49richPath).write_text(after)
(k49integratedEvidence/'source.patch').write_text(''.join(''.join(difflib.unified_diff(k49integratedBefore[name].decode().splitlines(True),k49integratedAfter[name].decode().splitlines(True),fromfile='a/'+name,tofile='b/'+name)) for name in k49allPaths))
k49clipPaths=['src/lib/editorClipboard.ts','src/components/BlockEditor.tsx',k49richPath]
(k49doc/'source.patch').write_text(''.join(''.join(difflib.unified_diff((k49doc/'source-before'/name).read_text().splitlines(True),(k49doc/'source-after'/name).read_text().splitlines(True),fromfile='a/'+name,tofile='b/'+name)) for name in k49clipPaths))
k49build=repo/'.artifacts/kanso-clipboard-49/dist-integrated-links'
k49buildHandle=(k49integratedEvidence/'links-build.log').open('w')
k49buildProc=subprocess.Popen(['npm','run','build','--','--outDir',str(k49build)],cwd=k40actual,stdout=k49buildHandle,stderr=subprocess.STDOUT,start_new_session=True)
write_json(k49integratedEvidence/'external-link-correction.json',{'at':datetime.now(timezone.utc).isoformat(),'path':k49richPath,'observedFailure':'External text/html clipboard serializes the child label as a link to the destination note itself. Full native clipboard retains the original pageLink block.','change':'Give pageLink its explicit external HTML serializer with the original child note ID.','existingRecordsModified':False,'buildPid':k49buildProc.pid,'retainedFailedReplay':'native-replay/result.json'})
print('PAGE_LINK_SERIALIZER_BUILD',k49buildProc.pid,flush=True)
