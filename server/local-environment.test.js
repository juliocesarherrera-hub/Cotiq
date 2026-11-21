import test from 'node:test';
import assert from 'node:assert/strict';
import { assertIsolatedLocalEnvironment, blocksExternalLocalRoute } from './local-environment.js';

const safe = () => ({ NODE_ENV: 'development', COTIQ_LOCAL_ISOLATED: 'true', DATABASE_URL: 'postgresql://cotiq_app:local-test-only@127.0.0.1:55432/cotiq_dev', DATABASE_SSL: 'false', PORT: '3001', APP_ORIGIN: 'http://localhost:5173', API_PROXY_TARGET: 'http://127.0.0.1:3001' });

test('local startup accepts only its isolated database and origin', () => {
  assert.doesNotThrow(() => assertIsolatedLocalEnvironment(safe()));
  for (const DATABASE_URL of ['postgresql://user:secret@remote.example/database', 'postgresql://cotiq_app:test@127.0.0.1:5432/production', 'postgresql://cotiq_app:test@127.0.0.1:55432/other', 'postgresql://cotiq_app:test@localhost:55432/cotiq_dev', 'invalid']) {
    assert.throws(() => assertIsolatedLocalEnvironment({ ...safe(), DATABASE_URL }));
  }
  for (const override of [{ NODE_ENV: 'production' }, { COTIQ_LOCAL_ISOLATED: '' }, { PORT: '3002' }, { API_PROXY_TARGET: 'https://remote.example' }, { APP_ORIGIN: 'https://remote.example' }]) assert.throws(() => assertIsolatedLocalEnvironment({ ...safe(), ...override }));
});

test('local isolation blocks external services without bypassing authenticated routes', () => {
  for (const route of ['/api/payments/checkout', '/api/payments/webhook', '/api/generate', '/api/importar-catalogo', '/API/PAYMENTS/checkout', '/api/generate/', '/API/IMPORTAR-CATALOGO/']) assert.equal(blocksExternalLocalRoute(route), true);
  for (const route of ['/api/health', '/api/auth/login', '/api/auth/register', '/api/auth/me', '/api/account', '/api/credits/consume']) assert.equal(blocksExternalLocalRoute(route), false);
});
