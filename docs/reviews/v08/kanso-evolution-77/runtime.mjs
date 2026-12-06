import { pathToFileURL } from 'node:url';
const [source, dist, dataDir, port, previewPort] = process.argv.slice(2);
delete process.env.KANSO_ACCESS_TOKEN;
process.env.KANSO_DIST_DIR = dist;
const { startKanso } = await import(pathToFileURL(source + '/server/index.mjs'));
const app = await startKanso({dataDir, host:'127.0.0.1', port:Number(port), previewPort:Number(previewPort), seed:false});
console.log('KANSO_EVOLUTION_77 http://127.0.0.1:' + app.port);
for (const signal of ['SIGTERM','SIGINT']) process.on(signal, async () => { await app.close(); process.exit(0); });
