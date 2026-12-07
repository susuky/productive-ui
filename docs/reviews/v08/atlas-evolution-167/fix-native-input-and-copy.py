from pathlib import Path
import json,difflib
D=Path('docs/reviews/v08/atlas-evolution-167');S=Path('.artifacts/atlas-evolution-166/current-source');A=D/'source-after';manifest=json.loads((D/'source-manifest.json').read_text())
def add(rel,after):
 before=(S/rel).read_text()
 for folder,text in [('source-before',before),('source-after',after)]:
  p=D/folder/rel;p.parent.mkdir(parents=True,exist_ok=True);assert not p.exists();p.write_text(text)
 manifest.append({'path':rel,'before':str((D/'source-before'/rel).resolve()),'after':str((D/'source-after'/rel).resolve()),'beforeBytes':len(before.encode()),'afterBytes':len(after.encode())})
rel='apps/web/src/components/SetLogger.tsx';s=(S/rel).read_text();needle='function SetInputRow('
helper='''/** Keep weight edits in the native input transaction while external values still sync. */
function SetMetricInput({ value, ...props }: React.InputHTMLAttributes<HTMLInputElement>) {
    const input = React.useRef<HTMLInputElement>(null);
    const initial = React.useRef(value);
    React.useLayoutEffect(() => {
        if (props.name !== 'weight' || !input.current) return;
        const next = String(value ?? '');
        if (input.current.value !== next) input.current.value = next;
    }, [value, props.name]);
    return props.name === 'weight'
        ? <input {...props} ref={input} defaultValue={initial.current}/>
        : <input {...props} value={value}/>;
}

'''
assert s.count(needle)==1;s=s.replace(needle,helper+needle)
needle='<input aria-label={t`第 ${index + 1} 組${field.label}`}';assert s.count(needle)==1;s=s.replace(needle,'<SetMetricInput aria-label={t`第 ${index + 1} 組${field.label}`}');add(rel,s)
rel='apps/web/src/components/SettingsHealthDisplay.tsx';s=(S/rel).read_text();s=s.replace("import { Button } from './ui.tsx';","import { Button } from './ui.tsx';\nimport { t } from '../lib/i18n.ts';")
for old,new in [
 ('>{label}</option>','>{t(label)}</option>'),
 ('<span>{label}</span><select aria-label={label}','<span>{t(label)}</span><select aria-label={t(label)}'),
 ('>跟隨主要來源</option>',">{t('跟隨主要來源')}</option>"),
 ('>主要來源優先，自動補足缺項</option>',">{t('主要來源優先，自動補足缺項')}</option>"),
 ('<h2>健康資料來源</h2>',"<h2>{t('健康資料來源')}</h2>"),
 ('<span>主要來源</span><select aria-label="主要來源"',"<span>{t('主要來源')}</span><select aria-label={t('主要來源')}"),
 ('/>同步 WHOOP 新資料</label>',"/>{t('同步 WHOOP 新資料')}</label>"),
 ("{busy?'儲存中…':'儲存'}","{t(busy?'儲存中…':'儲存')}"),
 ('>{error}</p>','>{t(error)}</p>')]:
 assert s.count(old)==1,(rel,old);s=s.replace(old,new)
add(rel,s)
extra={'健康資料來源':'Health data sources','主要來源':'Primary source','心率、HRV、靜息心率':'Heart rate, HRV and resting heart rate','步數、距離、消耗':'Steps, distance and energy','跟隨主要來源':'Follow primary source','主要來源優先，自動補足缺項':'Prefer primary source; fill missing values','同步 WHOOP 新資料':'Sync new WHOOP data','Atlas 感測':'Atlas sensors','手動紀錄':'Manual records'}
p=A/'apps/web/src/lib/translations/en.ts';s=p.read_text();pos=s.rfind('};');s=s[:pos]+'\n'.join('    '+json.dumps(k,ensure_ascii=False)+': '+json.dumps(v)+',' for k,v in extra.items())+'\n'+s[pos:];p.write_text(s)
patch=[]
for row in manifest:
 before=Path(row['before']).read_text();after=Path(row['after']).read_text();row['afterBytes']=len(after.encode());patch.extend(difflib.unified_diff(before.splitlines(True),after.splitlines(True),fromfile='before/'+row['path'],tofile='after/'+row['path']))
(D/'source.patch').write_text(''.join(patch));(D/'source-manifest.json').write_text(json.dumps(manifest,indent=2)+'\n');print('14 files prepared')
