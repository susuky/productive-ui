return await new (Object.getPrototypeOf(async function(){}).constructor)('R',await R.fs.readFile(R.path.join(R.docs,'menu-actions-warm-export.js'),'utf8'))(R);
