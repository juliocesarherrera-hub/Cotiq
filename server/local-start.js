import 'dotenv/config';
import { createServer } from 'node:http';
import { assertIsolatedLocalEnvironment, blocksExternalLocalRoute } from './local-environment.js';

try {
  assertIsolatedLocalEnvironment(process.env);
  const { default: app, initializeServer } = await import('./index.js');
  await initializeServer();
  createServer((req, res) => {
    const pathname = new URL(req.url, 'http://127.0.0.1').pathname;
    if (blocksExternalLocalRoute(pathname)) {
      res.writeHead(503, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Este entorno local está aislado: pagos, IA y servicios externos no están configurados.' }));
      return;
    }
    app(req, res);
  }).listen(3001, '127.0.0.1', () => console.log('Cotiq Express local: http://127.0.0.1:3001 · PostgreSQL aislado en 55432 · sin servicios externos.'));
} catch (error) {
  console.error(`No se pudo iniciar la API aislada (${error.code || error.name}). Revisa la configuración local; no se conectó a la base remota.`);
  process.exitCode = 1;
}
