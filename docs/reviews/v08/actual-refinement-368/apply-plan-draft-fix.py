from pathlib import Path
import difflib,json
R=Path('/home/nvidia/ping/productive-ui')
A=R/'.artifacts/actual-refinement-368'
D=R/'docs/reviews/v08/actual-refinement-368'
path=A/'after/atlas-source/apps/web/src/pages/Plans.tsx'
before=path.read_text()
assert before==(A/'before/atlas-source/apps/web/src/pages/Plans.tsx').read_text()
old="""    const fields = React.useRef<Record<string, string>>({}), queue = React.useRef<Promise<unknown>>(Promise.resolve()), finished = React.useRef(false);
    const fieldKey = (name: string) => name.replace(/\\d+(?=:|[A-Z]|$)/, index => entries[Number(index)]?.key || index);
    const raw = (name: string, fallback: any) => fields.current[fieldKey(name)] ?? fallback;"""
new="""    const fields = React.useRef<Record<string, string>>({}), queue = React.useRef<Promise<unknown>>(Promise.resolve()), finished = React.useRef(false);
    const openingDraft = React.useRef<PlanDraft | null>(null), wroteDraft = React.useRef(false);
    const openingFields = React.useRef<Record<string, string>>({});
    const opening = React.useRef<{ fields: Record<string, string>; entries: unknown; copy: boolean } | null>(null);
    const fieldKey = (name: string) => name.replace(/\\d+(?=:|[A-Z]|$)/, index => entries[Number(index)]?.key || index);
    const raw = (name: string, fallback: any) => {
        const key = fieldKey(name), value = fields.current[key] ?? fallback;
        if (!opening.current) openingFields.current[key] = String(value ?? '');
        return value;
    };
    const entryValues = () => entries.map(entry => ({
        key: entry.key, exerciseId: entry.exerciseId, previous: entry.previous,
        individual: entry.individual === true,
        advanced: entry.advanced || advancedSetValues(entry.previous || {}),
        loadPrescription: entry.loadPrescription !== undefined ? entry.loadPrescription : entry.previous?.loadPrescription ?? null,
    }));
    const unchanged = () => !!opening.current
        && opening.current.copy === source.current.copy
        && stableJson(opening.current.entries) === stableJson(entryValues())
        && Object.entries(opening.current.fields).every(([key, value]) => (fields.current[key] ?? value) === value)
        && !(!row && !openingDraft.current && (version?.data.targets || []).length > 0);"""
assert before.count(old)==1
after=before.replace(old,new,1)
old="""        const sequence = ++draftSequence.current;
        if (!clear) setDraftStatus(t('草稿儲存中…'));
        const owner = scope.current;
        const draft: PlanDraft | null = clear ? null : { ...source.current, ownerId: owner.userId, generation: owner.generation, sourceId: owner.sourceId, planId: planId.current, versionId: versionId.current, scheduleId: scheduleId.current, entries, fields: { ...fields.current }, units: [...inputUnits.current] };
        queue.current = queue.current.catch(() => {}).then(() => current() ? owner.repo.meta(draftKey, draft, owner.generation) : undefined);
        void queue.current.then(() => { if (current() && sequence === draftSequence.current && !clear) setDraftStatus(t('草稿已儲存')); }, draftFailure);"""
new="""        const same = unchanged();
        if (!clear && same && !wroteDraft.current) return queue.current;
        const sequence = ++draftSequence.current;
        if (!clear) setDraftStatus(t('草稿儲存中…'));
        const owner = scope.current;
        const draft: PlanDraft | null = clear ? null : same ? openingDraft.current : { ...source.current, ownerId: owner.userId, generation: owner.generation, sourceId: owner.sourceId, planId: planId.current, versionId: versionId.current, scheduleId: scheduleId.current, entries, fields: { ...fields.current }, units: [...inputUnits.current] };
        wroteDraft.current = true;
        queue.current = queue.current.catch(() => {}).then(() => current() ? owner.repo.meta(draftKey, draft, owner.generation) : undefined);
        void queue.current.then(() => {
            if (current() && sequence === draftSequence.current && !clear) {
                if (same) wroteDraft.current = false;
                setDraftStatus(draft ? t('草稿已儲存') : '');
            }
        }, draftFailure);"""
assert after.count(old)==1
after=after.replace(old,new,1)
old="                source.current = { copy: saved.copy === true, baseRevision: saved.baseRevision ?? -1, baseVersion: saved.baseVersion ?? -1 };"
new="                openingDraft.current = structuredClone(saved);\n"+old
assert after.count(old)==1
after=after.replace(old,new,1)
old="    const previousEntries = React.useRef(entries);"
new="""    React.useLayoutEffect(() => {
        if (ready && !opening.current) opening.current = {
            fields: { ...openingFields.current }, entries: structuredClone(entryValues()), copy: source.current.copy,
        };
    }, [ready, entries]);
    const previousEntries = React.useRef(entries);"""
assert after.count(old)==1
after=after.replace(old,new,1)
path.write_text(after)
(D/'Plans.before.tsx').write_text(before)
(D/'Plans.after.tsx').write_text(after)
(D/'product-source.patch').write_text(''.join(difflib.unified_diff(before.splitlines(True),after.splitlines(True),fromfile='before/Plans.tsx',tofile='after/Plans.tsx')))
print(json.dumps({'changed':str(path),'addedLines':len(after.splitlines())-len(before.splitlines()),'beforeCompleteSourceUntouched':before==(A/'before/atlas-source/apps/web/src/pages/Plans.tsx').read_text()},indent=2))
