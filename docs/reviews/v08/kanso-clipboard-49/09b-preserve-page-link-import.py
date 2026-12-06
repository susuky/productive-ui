before=(k40actual/k49richPath).read_text()
old='''      toExternalHTML: ({ block }: any) => <a href={"/?note=" + encodeURIComponent(block.props.noteId)}>{block.props.label || block.props.noteId}</a>,'''
new='''      parse: (element: HTMLElement) => {
        if (!element.matches("a.kanso-page-block[data-note-id]")) return;
        const noteId = element.dataset.noteId;
        if (!noteId) return;
        return { noteId, label: element.dataset.label || element.textContent || noteId };
      },
      toExternalHTML: ({ block }: any) => <a className="kanso-page-block" data-note-id={block.props.noteId} data-label={block.props.label}
        href={"/?note=" + encodeURIComponent(block.props.noteId)}>{block.props.label || block.props.noteId}</a>,'''
assert before.count(old)==1
after=before.replace(old,new)
assert (k40actual/k49richPath).read_text()==before
(k40actual/k49richPath).write_text(after)
k49integratedAfter[k49richPath]=after.encode()
for root in [k49doc,k49integratedEvidence]:(root/'source-after'/k49richPath).write_text(after)
(k49integratedEvidence/'source.patch').write_text(''.join(''.join(difflib.unified_diff(k49integratedBefore[name].decode().splitlines(True),k49integratedAfter[name].decode().splitlines(True),fromfile='a/'+name,tofile='b/'+name)) for name in k49allPaths))
(k49doc/'source.patch').write_text(''.join(''.join(difflib.unified_diff((k49doc/'source-before'/name).read_text().splitlines(True),(k49doc/'source-after'/name).read_text().splitlines(True),fromfile='a/'+name,tofile='b/'+name)) for name in k49clipPaths))
k49build=repo/'.artifacts/kanso-clipboard-49/dist-integrated-native-links'
k49buildHandle=(k49integratedEvidence/'native-links-build.log').open('w')
k49buildProc=subprocess.Popen(['npm','run','build','--','--outDir',str(k49build)],cwd=k40actual,stdout=k49buildHandle,stderr=subprocess.STDOUT,start_new_session=True)
print('NATIVE_PAGE_LINK_BUILD',k49buildProc.pid,flush=True)
