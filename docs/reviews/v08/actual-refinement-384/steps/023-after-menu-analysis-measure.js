return await new (Object.getPrototypeOf(async function(){}).constructor)('R',await R.fs.readFile(R.path.join(R.docs,'after-menu-analysis.js'),'utf8'))(R);
