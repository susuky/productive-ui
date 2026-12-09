return await new (Object.getPrototypeOf(async function(){}).constructor)('R',await R.fs.readFile(R.path.join(R.docs,'related-sizing-health-save.js'),'utf8'))(R);
