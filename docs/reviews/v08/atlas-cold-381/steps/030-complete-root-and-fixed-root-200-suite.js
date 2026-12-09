return await (new Function('R','return (async()=>{'+await R.fs.readFile(R.path.join(R.docs,'enlargement-suite.js'),'utf8')+'})()'))(R);
