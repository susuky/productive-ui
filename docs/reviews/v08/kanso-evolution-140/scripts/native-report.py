comparisons=['baseline-native-comparison','candidate-pristine-comparison','online-edit-comparison','offline-edit-comparison','fresh-native-roundtrip-comparison','final-original-native-comparison']
reports={name:json.loads((EV/(name+'.json')).read_text()) for name in comparisons}
final_compare=reports['final-original-native-comparison']
assert sum(x['byte_equal'] and x['path'].startswith('versions/') for x in final_compare['all_archive_entry_byte_comparisons'])==16
assert sum(x['byte_equal'] and x['path'].startswith('documents/') for x in final_compare['all_archive_entry_byte_comparisons'])==9
assert all(x['mapped_bytes_equal'] and x['b_equals_original_fixture_bytes'] for x in final_compare['native_attachment_path_mapping'])
assert all(not x['all_raw_field_differences'] for x in reports['fresh-native-roundtrip-comparison']['all_note_field_comparisons'])
assert len(final_compare['raw_manifest_differences'])==9
rows=[]
for name,data in reports.items():
 entries=data['all_archive_entry_byte_comparisons']
 rows.append('| '+name+' | '+str(len(data['raw_manifest_differences']))+' | '+str(sum(not x['byte_equal'] for x in entries))+' | '+str(sum(x['byte_equal'] and x['path'].startswith('documents/') for x in entries))+' | '+str(sum(x['byte_equal'] and x['path'].startswith('versions/') for x in entries))+' |')
parts=['# Native data and binary preservation','',
'The exact source archive is evidence/v08/kanso-cold-135/native-export-a.zip. All native fields are compared recursively, array order is retained, and every ZIP entry is compared as raw bytes. Attachment storage filenames are recorded by native attachment ID; raw differences remain visible. No field normalization or exclusions are used.','',
'Original native data: 10 notes, 5 notebooks including inbox, 7 links including the native child-page link, 19 aliases, 10 document binaries, 16 version binaries, and 2 original PNG attachments. All other native workspace fields are included in the recursive comparison. Final data has one additional version produced by the real online Save.','',
'| Comparison | Raw manifest differences | Raw differing archive entries | Equal document binaries | Equal version binaries |','| --- | ---: | ---: | ---: | ---: |']+rows+['',
'Import-only stages retain all document/version binaries. During the two authorized keyboard edits only the current main document changes. Final direct comparison retains all 9 other document binaries and all 16 original version binaries; the additional online version is retained through offline operation and fresh import. The offline ZIP and fresh reexport retain all 10 current documents and all 17 versions byte-for-byte. Both PNG bytes equal the full original fixtures after their native filename mappings.','',
'The final 9 raw manifest differences are exactly: two attachment storage paths; export time; two edited paragraph text fields; main updated_at and list_updated_at; source origin; and one added native version. Other original IDs, fields, timestamps, notebook parents, note parent IDs, relation records and ordering are unchanged.','']
for name,data in reports.items():
 parts+=['## '+name,'','Source: '+data['source_archive'],'','Target: '+data['target_archive'],'','### Complete raw manifest differences','','```json',json.dumps(data['raw_manifest_differences'],ensure_ascii=False,indent=2),'```','','### Every raw differing archive entry','','| Path | Before bytes | After bytes |','| --- | ---: | ---: |']
 for row in data['all_archive_entry_byte_comparisons']:
  if not row['byte_equal']:parts.append('| '+row['path'].replace('|','\\|')+' | '+str(row['a_bytes'])+' | '+str(row['b_bytes'])+' |')
 parts+=['','### Complete native attachment mapping','','```json',json.dumps(data['native_attachment_path_mapping'],ensure_ascii=False,indent=2),'```','',
 'The corresponding evidence JSON also includes every equal/different archive entry, every note field comparison, both full Markdown texts and their unified differences. Evidence file: evidence/v08/kanso-evolution-140/'+name+'.json','']
(DOC/'native-data-report.md').write_text('\n'.join(parts))
(DOC/'selected-composition.md').write_text('''# Selected composition
A keeps the full-title three-pane desk and cross-notebook navigation. The matched baseline measured 188px × 4 = 752px. The settled A study measured 126px × 4 = 504px; B used the native navigation-collapse control, a 340px full-title index and 140px rows, with a 1099px manuscript surface. Root inspected both actual renders and selected A.

The aligned intermediate implementation measured 132px × 4 = 528px. Actual desktop 200% inspection then found metadata/title overlap; its screenshot and geometry remain in evidence. Moving metadata into natural flow produces the final 129px × 4 = 516px, with an 8px title-to-metadata gap at 200%.

Final ordinary-writing views: 23-final-desktop-writing.png and 24-final-desktop-200.png. All titles remain complete in the tree, collection and editor. The physical notebook name remains visible in the mobile header; the existing popover retains every ancestry item and full note title. No permanent description or controls row was added.
''')
emit({'nativeReport':str(DOC/'native-data-report.md'),'bytes':(DOC/'native-data-report.md').stat().st_size,'allOriginalVersionsAndPngsPreserved':True})
