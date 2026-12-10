# Kanso note-collection development route

The retained working copy is .artifacts/specialties-cold-477/kanso. Its src/dev-note-collection folder contains these five source files plus the private native-fixture.json. The report and workbench use the actual src/App.tsx, production styles and providers. New code is confined to this folder; src/main.tsx has one registration outside it.

## Open in the isolated project's preview

Run that copy's normal development preview with its own backend/data directory. Open:

- /dev/note-collection/report
- /dev/note-collection/workbench?__state=ordinary
- /dev/note-collection/workbench?__state=page-error

The owned review preview was closed after verification. The retained source and fixture are ready for the next normal preview session. The original frozen source and original native archive were left unchanged.

The route uses lab-<scenario>.localhost iframe origins for the report and lab-workbench.localhost for the workbench. The preview needs to accept those local hostnames. Each frame owns its fixture storage, pending requests and teardown. The report fixes each container's width; the workbench uses one actual App instance at a time.

## State controls

The desktop list and narrow native select expose seventeen existing states. “失敗 3” narrows the inventory to bootstrap, search and next-page errors, retaining the current state while moving into the filtered set. “返回” toggles the previous state and restores its prior list position. Arrow keys step the visible inventory; H hides/restores controls. Editable fields retain native typing and cursor keys. “連結” copies the selected __state URL. Entry, reload and browser history read that state.

## Data boundary

fixtures.ts imports native-fixture.json with three fields: bootstrap, list and details. They are complete responses from /api/bootstrap, /api/notes and the individual note-detail requests. This review's fixture was created after importing the supplied complete synthetic archive through Settings. All 38 detail responses were read. The private fixture is retained in the working copy and is excluded from publication.

The request adapter supplies the real collection contract, isolates writes, holds pending responses until teardown and handles the ambient member-registration contract. It preserves the normal server excerpt limit of 180 characters. The “large” fixture uses 380 rows through the actual virtual list.

For another authorized workspace, create the same response-shaped fixture from that workspace's permitted data. Keep the full fixture local. This public source package contains the original route code and selected rendered evidence.

## Registration and removal

The isolated src/main.tsx keeps every existing product style import and changes its root mount to:

```tsx
if (location.pathname.startsWith("/dev/note-collection")) {
  void import("./dev-note-collection/entry")
    .then(m => m.mountLab(document.getElementById("root")!));
} else {
  createRoot(document.getElementById("root")!).render(<App />);
}
```

To remove the lab, remove src/dev-note-collection and restore that mount to createRoot(document.getElementById("root")!).render(<App />). No production component props or product CSS were changed.

The public lab-source folder is a source handoff, while the actual working registration remains in the isolated copy. The current upstream method and notice are recorded in ../SOURCES.md and LICENSE.
