import {readFile,exportCSV} from '../site/meet.js'
import {strict as assert} from 'node:assert'
import fs from 'node:fs'
const meet=JSON.parse(fs.readFileSync('input/meet.json','utf8'))
const raw=fs.readFileSync('input/entries.csv','utf8')
const doc=readFile(raw,meet,false)
doc.entries[0].name='Chen, "Ava"'
doc.entries[0].note='line one\r\nline two'
doc.entries[0].lane=doc.entries[0].heat=null
doc.entries[1].status='scratched'
const encoded=exportCSV(doc)
const reloaded=readFile(encoded,meet,false)
assert.deepEqual(doc.entries,reloaded.entries)
console.log('PASS CSV roundtrip unassigned entry, embedded comma, quote, CRLF, scratch, prior lane')
for(const input of [raw.replace('00:32.40','00:60.00'),raw.replace('E50-S002','E50-S001'),raw.replace('E50,S002','UNKNOWN,S002'),raw.replace('"North, Masters"','"North, Masters')]){
  assert.throws(()=>readFile(input,meet,false))
}
const concurrent=structuredClone(doc)
concurrent.entries[0].lane=concurrent.entries[2].lane
concurrent.entries[0].heat=concurrent.entries[2].heat
assert.throws(()=>readFile(JSON.stringify(concurrent),meet,true))
console.log('PASS rejects out-of-range seconds, duplicate IDs, unknown events, broken quotes and occupied JSON lane conflicts')
