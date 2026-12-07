from pathlib import Path
import difflib
import json
import shutil

R = Path("/home/nvidia/ping/productive-ui")
SOURCE = R / ".artifacts/kanso-spacing-218/source"
TARGET = R / ".artifacts/kanso-save-220/source"
E = R / "evidence/v08/kanso-save-220"
D = R / "docs/reviews/v08/kanso-save-220"

changes = {
    "src/lib/collab.ts": [
        (
            "type PendingCollabDraft = { id: string; documentEdits?: DocumentEdit[] };",
            "type PendingCollabDraft = { id: string; documentEdits?: DocumentEdit[]; update?: string };",
        ),
        (
            "  resumePending: (entries: StoredDurableDraft<PendingCollabDraft>[]) => Promise<void>;\n",
            "  resumePending: (entries: StoredDurableDraft<PendingCollabDraft>[]) => Promise<void>;\n  flush: () => Promise<void>;\n",
        ),
        (
            "export function retrySync() {\n",
            """export function flushCollab() {
  return Promise.all([...sessions.values()]
    .filter(session => session.initialized && (session.users || session.pendingSync))
    .map(session => session.flush())).then(() => {});
}
export function retrySync() {
""",
        ),
        (
            "    documentEdits.restore(entries.filter(ownsDraft).sort((a, b) => b.at - a.at).flatMap(entry => entry.data.documentEdits || []));\n",
            """    const owned = entries.filter(ownsDraft).sort((a, b) => b.at - a.at);
    for (const entry of owned)
      if (entry.data.update) Y.applyUpdate(doc, fromBase64(entry.data.update), "collab-pending-recovery");
    documentEdits.restore(owned.flatMap(entry => entry.data.documentEdits || []));
""",
        ),
        (
            "    get pendingSync() { return !!localEntry || pendingEntries.length > 0 || provider.hasUnsyncedChanges; },\n",
            """    get pendingSync() { return !!localEntry || pendingEntries.length > 0 || provider.hasUnsyncedChanges; },
    async flush() {
      // Ctrl+S must keep the current native update before navigation can
      // terminate IndexedDB transactions. Reuse the pending draft store.
      const revision = persistenceRevision;
      const snapshot = pendingIndex.legacy.write({
        id, update: toBase64(Y.encodeStateAsUpdate(doc)),
        documentEdits: documentEdits.snapshot(),
      });
      await flushLocalUpdates(persistence);
      await pendingWrite;
      if (localPersistence === "error") throw new Error("文件尚未保存在此裝置");
      pendingIndex.legacy.acknowledge([snapshot]);
      localSaved(revision);
    },
""",
        ),
    ],
    "src/App.tsx": [
        (
            "import { expectCollabSnapshot, getCollab, setCollabName, localNoteSnapshot, connectCreatedNote, pauseCollab } from \"./lib/collab\";",
            "import { expectCollabSnapshot, getCollab, setCollabName, localNoteSnapshot, connectCreatedNote, pauseCollab, flushCollab } from \"./lib/collab\";",
        ),
        (
            "    save: async () => {\n      await flushEditors();\n",
            "    save: async () => {\n      await Promise.all([flushCollab(), flushEditors()]);\n",
        ),
    ],
}

prepared = {}
for relative, replacements in changes.items():
    before = (SOURCE / relative).read_text()
    after = before
    for old, new in replacements:
        assert after.count(old) == 1, (relative, old)
        after = after.replace(old, new, 1)
    prepared[relative] = (before, after)

assert not TARGET.exists(), "Use the existing isolated source if this helper already ran."
shutil.copytree(SOURCE, TARGET, symlinks=True)
E.mkdir(parents=True, exist_ok=True)
D.mkdir(parents=True, exist_ok=True)
patch = []
for relative, (before, after) in prepared.items():
    (TARGET / relative).write_text(after)
    for side, text in (("before", before), ("after", after)):
        destination = E / side / relative
        destination.parent.mkdir(parents=True, exist_ok=True)
        destination.write_text(text)
    patch.extend(difflib.unified_diff(
        before.splitlines(True), after.splitlines(True),
        fromfile="a/" + relative, tofile="b/" + relative))
(D / "save-native-update.patch").write_text("".join(patch))
(E / "preparation.json").write_text(json.dumps({
    "source": str(SOURCE), "target": str(TARGET),
    "changedFiles": list(changes), "actualProductWrites": False,
    "runtimeValidation": "pending",
}, indent=2) + "\n")
print(json.dumps({"target": str(TARGET), "changedFiles": list(changes)}))
