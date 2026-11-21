import { access, writeFile } from 'node:fs/promises';
import { randomBytes, randomUUID } from 'node:crypto';
import { ensureLocalPostgres, initializeLocalFiles, localDirectory, localEnvFile, readLocalState } from './local-postgres.mjs';

try {
  let state;
  let exists = false;
  try { await access(localDirectory); exists = true; } catch { /* First setup creates only a new project-owned directory. */ }
  if (exists) state = await readLocalState();
  else {
    state = { version: 1, clusterId: randomUUID(), adminPassword: randomBytes(32).toString('hex'), appPassword: randomBytes(32).toString('hex') };
    await initializeLocalFiles(state);
  }
  const admin = await ensureLocalPostgres(state);
  try {
    const role = await admin.query("SELECT 1 FROM pg_roles WHERE rolname = 'cotiq_app'");
    if (!role.rowCount) await admin.query(`CREATE ROLE cotiq_app LOGIN PASSWORD '${state.appPassword}' NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION`);
    const database = await admin.query("SELECT 1 FROM pg_database WHERE datname = 'cotiq_dev'");
    if (!database.rowCount) await admin.query('CREATE DATABASE cotiq_dev OWNER cotiq_app');
  } finally { await admin.end(); }
  let configured = false;
  try { await access(localEnvFile); configured = true; } catch { /* Never rotate an existing local session secret during setup. */ }
  if (!configured) await writeFile(localEnvFile, [
    'NODE_ENV=development', 'PORT=3001', 'APP_ORIGIN=http://localhost:5173', 'COTIQ_LOCAL_ISOLATED=true',
    'API_PROXY_TARGET=http://127.0.0.1:3001', 'DATABASE_SSL=false',
    `DATABASE_URL=postgresql://cotiq_app:${state.appPassword}@127.0.0.1:55432/cotiq_dev`,
    `SESSION_SECRET=${randomBytes(48).toString('hex')}`, 'MERCADOPAGO_ACCESS_TOKEN=TEST-local-unconfigured',
    'MERCADOPAGO_WEBHOOK_SECRET=local-unconfigured-no-webhooks', 'OPENROUTER_API_KEY=', 'GEMINI_API_KEY=',
    'ADMIN_EMAILS=', 'WEBHOOK_URL=', ''
  ].join('\n'), { flag: 'wx', mode: 0o600 });
  console.log('PostgreSQL aislado preparado en 127.0.0.1:55432/cotiq_dev. No se crearon cuentas de Cotiq ni se copió .env. Ejecuta npm run dev.');
} catch (error) {
  console.error(`No se pudo preparar el entorno local (${error.code || error.name}). No se usó la base remota. Revisa PostgreSQL 18, permisos y .local-dev/postgres.log.`);
  process.exitCode = 1;
}
