from pathlib import Path
p=Path('output/test.cjs')
s=p.read_text()
Path('output/attempt2/test.cjs').write_text(s)
s=s.replace("""        await hit('#reseed');await snap('reseed');""","""        await hit(move('E50-S005'));await hit(target(2,5));
        const vacated=await download('#csv','filled-');
        assert.match(fs.readFileSync(vacated,'utf8'),/E50-S001,E50,50 m Freestyle,,,S001,Ava Chen,North,00:32.40,scratched,2,5/);
        await hit(row('E50-S001'));await hit('#goScratch');
        await snap('restore-picker');await hit(target(2,6));
        await inspect('E50-S001',['Heat 2, lane 6']);
        await inspect('E50-S005',['Heat 2, lane 5']);
        await hit('#undo');await hit('#undo');
        assert.deepEqual(await laneOrder(),swapped);
        await inspect('E50-S001',['Scratched','Heat 2, lane 5']);
        check('Displaced scratch outside lanes kept in CSV with prior location, restored into vacancy, both changes undone');
        await hit('#reseed');await snap('reseed');""")
s=s.replace("""        assert.deepEqual(evidence.external,[]);""","""        await hit(move('E50-S001'));await hit(target(2,3));
        await inspect('E50-S001',['Ava Chen','North','Heat 2, lane 3','00:31.85']);
        await inspect('E50-S007',['Ava Chen','South','Heat 2, lane 5','00:28.97']);
        await snap('two-avas');
        await hit('#undo');
        await inspect('E50-S001',['Heat 2, lane 5']);
        await hit('#reseed');await hit('#confirmSeed');
        await inspect('E50-S002',['Unseeded','Heat 1, lane 1']);
        await inspect('E50-S012',['Unseeded','Heat 1, lane 6']);
        check('Two Ava Chen records swapped without mixing IDs or teams, undo, unseeded tie by entry ID');
        if(phone){
          await ctx.close();await fresh();
          await choose(path.join(dir,'1440x900-riverside-2027-03-20-meet.json'));
          await hit('#accept');
          await inspect('E50-S007',['00:29.03']);
          await inspect('E50-S001',['Scratched','Heat 2, lane 5']);
          await correct('E50-S007','00:29.02');
          await p.reload();await inspect('E50-S007',['00:29.02']);
          check('Fresh phone opened actual desktop download, made correction and reloaded');
        }
        assert.deepEqual(evidence.external,[]);""")
p.write_text(s)
