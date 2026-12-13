from pathlib import Path
p=Path('output/flow.cjs')
s=p.read_text().replace("await save('Drawing B');await op('compare');","""await save('Drawing B');
 await op('export');await download('project','two-versions.stackline.json');await close();
 const saved=JSON.parse(fs.readFileSync('output/two-versions.stackline.json'));
 assert.equal(saved.versions.length,2);assert.deepEqual(saved.versions[0].drawing,reference);
 assert.equal(saved.versions[1].drawing.dimensions[1].upper,120);
 assert.deepEqual(saved.drawing.dimensions[2],reference.dimensions[2]);
 await op('compare');""")
s=s.replace("await op('import');await loc('#upload').setInputFiles('output/odd.json');","""await op('import');await loc('#upload').setInputFiles('output/two-versions.stackline.json');await submit();
 await expectGaps(['0.025','0.200','0.325']);await p.reload();
 await op('compare');await loc('#version-a').selectOption('0');await loc('#version-b').selectOption('1');
 await verify('#diff','Drawing A');await verify('#diff','Drawing B');await verify('#diff','-0.090');await verify('#diff','+0.020');
 await click('button[data-do=restore][data-i="0"]');await expectGaps(['0.115','0.200','0.305']);
 await op('undo');await expectGaps(['0.025','0.200','0.325']);
 console.log('PASS cold transfer of 2-version project to '+width+' with comparison, restore and undo');
 await op('import');await loc('#upload').setInputFiles('output/odd.json');""")
p.write_text(s)
p=Path('output/audit.cjs')
s=p.read_text().replace("['import','export','files','version','compare']","['import','files','version','compare','export']")
p.write_text(s)
