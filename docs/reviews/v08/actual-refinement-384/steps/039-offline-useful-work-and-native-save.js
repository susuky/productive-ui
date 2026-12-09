return await new (Object.getPrototypeOf(async function(){}).constructor)('R',await R.fs.readFile(R.path.join(R.docs,'cold-upper-workout.js'),'utf8'))(R);
