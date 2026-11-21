import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { readFile, access, mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { createConnection } from 'node:net';
import pg from 'pg';

const execute = promisify(execFile);
export const localDirectory = fileURLToPath(new URL('../.local-dev/', import.meta.url));
export const localEnvFile = path.join(localDirectory, 'api.env');
export const dataDirectory = path.join(localDirectory, 'postgres');
const binaryDirectory = process.env.COTIQ_PG_BIN || 'C:/Program Files/PostgreSQL/18/bin';

export async function runPostgresBinary(name, args) {
  await access(path.join(binaryDirectory, `${name}.exe`));
  return execute(path.join(binaryDirectory, `${name}.exe`), args, { windowsHide: true, timeout: 60000, maxBuffer: 1024 * 1024 });
}

export async function portAvailable(port) {
  return new Promise(resolve => {
    const socket = createConnection({ host: '127.0.0.1', port });
    const done = free => { socket.destroy(); resolve(free); };
    socket.setTimeout(1000);
    socket.once('connect', () => done(false)); socket.once('error', error => done(error.code === 'ECONNREFUSED')); socket.once('timeout', () => done(false));
  });
}

export async function readLocalState() {
  const state = JSON.parse(await readFile(path.join(localDirectory, 'state.json'), 'utf8'));
  if (state.version !== 1 || !/^[a-f0-9]{64}$/.test(state.adminPassword) || !/^[a-f0-9]{64}$/.test(state.appPassword) || !state.clusterId) throw new Error('Estado local inválido. No se reemplazó ningún archivo.');
  return state;
}

export async function ensureLocalPostgres(state) {
  const marker = await readFile(path.join(localDirectory, 'cluster.id'), 'utf8');
  if (marker.trim() !== state.clusterId) throw new Error('El marcador del cluster local no coincide. Inicio bloqueado.');
  await access(path.join(dataDirectory, 'PG_VERSION'));
  let running = false;
  try { await runPostgresBinary('pg_ctl', ['-D', dataDirectory, 'status']); running = true; } catch { /* A stopped owned cluster may be started; other ports are never adopted. */ }
  if (!running) {
    if (!(await portAvailable(55432))) throw new Error('El puerto 55432 está ocupado. No se usó el servidor desconocido.');
    await runPostgresBinary('pg_ctl', ['-D', dataDirectory, '-l', path.join(localDirectory, 'postgres.log'), '-o', '-h 127.0.0.1 -p 55432', '-w', 'start']);
  }
  const admin = new pg.Client({ host: '127.0.0.1', port: 55432, database: 'postgres', user: 'cotiq_cluster', password: state.adminPassword, ssl: false, connectionTimeoutMillis: 5000 });
  await admin.connect();
  try {
    const { rows } = await admin.query('SHOW data_directory');
    if (path.resolve(rows[0].data_directory).toLowerCase() !== path.resolve(dataDirectory).toLowerCase()) throw new Error('El servidor no corresponde al cluster aislado.');
  } catch (error) { await admin.end(); throw error; }
  return admin;
}

export async function initializeLocalFiles(state) {
  await mkdir(localDirectory, { recursive: true });
  await writeFile(path.join(localDirectory, 'state.json'), JSON.stringify(state), { flag: 'wx', mode: 0o600 });
  await writeFile(path.join(localDirectory, 'cluster.id'), state.clusterId, { flag: 'wx', mode: 0o600 });
  await writeFile(path.join(localDirectory, 'cluster-password'), state.adminPassword, { flag: 'wx', mode: 0o600 });
  await runPostgresBinary('initdb', ['-D', dataDirectory, '--username=cotiq_cluster', `--pwfile=${path.join(localDirectory, 'cluster-password')}`, '--auth-host=scram-sha-256', '--auth-local=scram-sha-256', '--encoding=UTF8', '--locale=C']);
}
