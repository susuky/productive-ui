import { readFileSync, writeFileSync } from "node:fs";
import vm from "node:vm";
import assert from "node:assert/strict";
import path from "node:path";
const root = process.cwd();
const evidence = path.join(root, "evidence/v08/kanso-evolution-140");
const load = name => JSON.parse(readFileSync(path.join(evidence, name), "utf8"));
const manifest = load("offline-regression-manifest.json");
const notebooks = load("offline-regression-notebooks.json");
const nativeNotes = load("offline-regression-notes.json");
// downloadPack refreshes each original manifest note with its native metadata.
const hydrated = manifest.notes.map(note => {
  const {content, yjs_state, ...summary} = nativeNotes.find(item => item.id === note.id);
  return {...note, ...summary};
});
const searchIndexUrl = "/__offline/search/" + encodeURIComponent(manifest.id);
const pack = {...manifest, notes:hydrated, searchIndexUrl};
const original = JSON.stringify({manifest, notebooks, nativeNotes});
const parent = "cc3bd997-55bd-45fe-a580-b4f267ac2780";
const nested = "ab1b0a17-1333-4900-acaa-c95559f51432";
const child = "page-folder-f5a3fa7a-d91f-47e2-be17-c229bce5ec1f";
const origin = "http://127.0.0.1:24284";
async function execute(sourceFile) {
  const values = new Map([
    ["/__offline/index", JSON.stringify([pack])],
    [searchIndexUrl, JSON.stringify(manifest.notes)],
    ["/api/notebooks", JSON.stringify(notebooks)]
  ]);
  const cache = { match: async request => {
    const key = typeof request === "string" ? request : new URL(request.url).pathname;
    return values.has(key) ? new Response(values.get(key), {headers: {"Content-Type": "application/json"}}) : undefined;
  }};
  const context = vm.createContext({
    self: { addEventListener() {}, location: {origin}},
    caches: {open: async () => cache}, Response, URL, console
  });
  vm.runInContext(readFileSync(sourceFile, "utf8"), context, {filename: sourceFile});
  const result = {};
  for (const [label, notebook] of [["parent",parent],["nested",nested],["child",child],["all",""]]) {
    const query = new URLSearchParams({presentation:"pages",scope:"all",sort:"created"});
    if (notebook) query.set("notebook_id",notebook);
    result[label] = await (await context.offlineResponse({url:origin+"/api/notes?"+query})).json();
  }
  return result;
}
const before = await execute(path.join(root, ".artifacts/kanso-evolution-140/preimages/public/sw.js"));
const after = await execute(path.join(root, ".artifacts/kanso-evolution-140/postimages/public/sw.js"));
const ids = result => result.notes.map(note => note.id);
assert.equal(before.parent.total,2);
assert.deepEqual(ids(before.parent), ["b923de5d-417c-4126-b234-e23047f1cc14","17d65877-c9e0-4349-aac4-328cd856c2e4"]);
for (const label of ["parent","nested","child"]) {
  const online = load("offline-regression-online-"+label+".json");
  assert.deepEqual(ids(after[label]), ids(online), label+" complete ordered native IDs");
  assert.equal(after[label].total,online.total,label+" total");
  for (const note of after[label].notes) {
    const {searchText,attachmentTypes,...expected}=hydrated.find(item=>item.id===note.id);
    assert.deepEqual(note,expected,label+" all projected fields retained");
  }
}
assert.equal(after.all.total,10);
assert.deepEqual(ids(after.all),ids(before.all));
assert.equal(JSON.stringify({manifest,notebooks,nativeNotes}),original);
const report = {
  method:"Execute the unchanged and candidate service-worker offlineResponse with Cache API fixtures captured read-only from baseline 24284 after native ZIP import of sealed 135. Cache hydration follows existing downloadPack using the ten complete /api/notes/:id responses. All note IDs and fields come from those native responses.",
  beforeParent:ids(before.parent),
  afterParent:ids(after.parent),
  onlineParent:ids(load("offline-regression-online-parent.json")),
  afterNested:ids(after.nested),
  afterChild:ids(after.child),
  allNotes:ids(after.all),
  fullProjectedFieldsPreserved:true,
  nativeSourceFixtureUnchanged:true,
  assertions:"Parent 2 to 4; exact online order; nested 2; child-page 1; all 10; every projected note field retained.",
  results:after
};
writeFileSync(path.join(evidence,"offline-projection-frozen-regression.json"),JSON.stringify(report,null,2)+"\n");
console.log(JSON.stringify({...report,results:undefined},null,2));
