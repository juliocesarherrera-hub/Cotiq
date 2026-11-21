import { readFile } from 'node:fs/promises';
import { spawn } from 'node:child_process';
import { parse } from 'dotenv';
import { assertIsolatedLocalEnvironment } from '../server/local-environment.js';
import { ensureLocalPostgres, localEnvFile, portAvailable, readLocalState } from './local-postgres.mjs';

try {
  const env = parse(await readFile(localEnvFile, 'utf8'));
  assertIsolatedLocalEnvironment(env);
  const state = await readLocalState();
  if (new URL(env.DATABASE_URL).password !== state.appPassword) throw new Error('La configuración no corresponde al cluster local.');
  if (!(await portAvailable(3001))) throw new Error('El puerto 3001 ya está ocupado. No se sustituyó el proceso existente.');
  const admin = await ensureLocalPostgres(state); await admin.end();
  const child = spawn(process.execPath, ['server/local-start.js'], {
    stdio: 'inherit', windowsHide: true,
    env: { ...process.env, ...env, PGSSLMODE: 'disable', DOTENV_CONFIG_PATH: localEnvFile }
  });
  child.on('error', () => { console.error('No se pudo iniciar el proceso local de Express.'); process.exitCode = 1; });
  child.on('exit', code => { process.exitCode = code || 0; });
} catch (error) {
  console.error(`API local no iniciada (${error.code || error.name}). Ejecuta npm run setup:local. La base remota de .env no se usa en este comando.`);
  process.exitCode = 1;
}
