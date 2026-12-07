final_fresh=[
fresh_restore('refinement-19','after19-final-180-saved-plus-pending.json','after19-final-180-fresh-restore',expected180pending),
fresh_restore('refinement-19','after19-final-182-saved-plus-pending.json','after19-final-182-fresh-restore',expected182pending)]
save_json('native/final-fresh-native-transfer.json',final_fresh)
cold_code=(D/'whole-cold-offline.py').read_text()
for old,new in [
('after19-180-initial','after19-final-180'),
('after19-182-qualified','after19-final-182'),
('after19-180-saved-plus-pending.json','after19-final-180-saved-plus-pending.json'),
('after19-182-saved-plus-pending.json','after19-final-182-saved-plus-pending.json'),
('after19-180-cold','after19-final-180-cold'),
('after19-182-cold','after19-final-182-cold')]:
    cold_code=cold_code.replace(old,new)
(D/'whole-cold-offline.py').write_text(cold_code)
exec(compile(cold_code,str(D/'whole-cold-offline.py'),'exec'),globals())
