import { readFile } from 'node:fs/promises';
import { createConnection } from 'node:net';
import { parse } from 'dotenv';
import { assertIsolatedLocalEnvironment } from '../server/local-environment.js';

export function describeDatabase(raw) {
  if (!raw) return { configured: false };
  try {
    const url = new URL(raw);
    const loopback = ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname);
    return { configured: true, valid: ['postgres:', 'postgresql:'].includes(url.protocol), location: loopback ? 'loopback' : 'remote', provider: url.hostname.endsWith('.neon.tech') ? 'Neon' : loopback ? 'local' : 'remote-unverified', port: url.port || '5432', productionSafety: loopback ? 'requires-isolated-database' : 'potential-production-do-not-start' };
  } catch { return { configured: true, valid: false }; }
}

async function listening(port) {
  return new Promise(resolve => {
    const socket = createConnection({ host: '127.0.0.1', port });
    const finish = result => { socket.destroy(); resolve(result); };
    socket.setTimeout(1000);
    socket.once('connect', () => finish(true));
    socket.once('error', () => finish(false));
    socket.once('timeout', () => finish(false));
  });
}

const env = parse(await readFile('.env', 'utf8').catch(() => ''));
const inherited = process.env;
const effective = { ...env, ...Object.fromEntries(Object.entries(inherited).filter(([, value]) => value !== undefined)) };
const isolated = parse(await readFile(new URL('../.local-dev/api.env', import.meta.url), 'utf8').catch(() => ''));
let isolatedValid = false;
try { assertIsolatedLocalEnvironment(isolated); isolatedValid = true; } catch { /* Report invalid or missing setup without starting anything. */ }
console.log(JSON.stringify({
  legacyEnvDatabaseNotUsedByDevApi: describeDatabase(effective.DATABASE_URL),
  isolatedDevelopment: { valid: isolatedValid, database: describeDatabase(isolated.DATABASE_URL), appOrigin: isolated.APP_ORIGIN || null },
  inheritedDatabase: Boolean(inherited.DATABASE_URL),
  appOrigin: effective.APP_ORIGIN || null,
  nodeEnvironment: effective.NODE_ENV || 'unset',
  viteProxyTarget: 'http://127.0.0.1:3001',
  apiProxyTargetInEnvFile: Boolean(env.API_PROXY_TARGET),
  secretsPresent: Object.fromEntries(['SESSION_SECRET', 'MERCADOPAGO_ACCESS_TOKEN', 'MERCADOPAGO_WEBHOOK_SECRET', 'OPENROUTER_API_KEY', 'GEMINI_API_KEY'].map(key => [key, Boolean(effective[key])])),
  listeners: Object.fromEntries(await Promise.all([3001, 5173, 5174, 5432, 55432].map(async port => [port, await listening(port)]))),
  startupRunsSchema: true,
  action: 'read-only; no database connection, backend import or authentication attempt'
}, null, 2));
