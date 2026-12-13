const {suite}=require('./h3.cjs')
suite('last',{async directB(d){await d.choose('Grove.svg','box');await d.inspect('open');await d.save('direct',false);await d.state('saved');d.ok('Grove',d.downloads[0].suggested==='Grove.svg',d.downloads[0])}},[[1440,900]])
