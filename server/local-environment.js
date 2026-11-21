export function assertIsolatedLocalEnvironment(env) {
  let database;
  try { database = new URL(env.DATABASE_URL); } catch { throw new Error('Configura primero el entorno aislado con npm run setup:local.'); }
  if (env.NODE_ENV !== 'development' || env.COTIQ_LOCAL_ISOLATED !== 'true' ||
      database.protocol !== 'postgresql:' || database.hostname !== '127.0.0.1' ||
      database.port !== '55432' || database.pathname !== '/cotiq_dev' ||
      database.username !== 'cotiq_app' || !database.password || database.search || database.hash ||
      env.PORT !== '3001' || env.APP_ORIGIN !== 'http://localhost:5173' ||
      env.DATABASE_SSL !== 'false' || env.API_PROXY_TARGET !== 'http://127.0.0.1:3001') {
    throw new Error('Inicio bloqueado: el entorno local debe usar exclusivamente la base aislada cotiq_dev en 127.0.0.1:55432. No se inició la API ni se ejecutó el esquema.');
  }
}

export function blocksExternalLocalRoute(pathname) {
  let normalized;
  try { normalized = decodeURIComponent(pathname).toLowerCase().replace(/\/+$/, ''); }
  catch { return true; }
  return normalized === '/api/payments' || normalized.startsWith('/api/payments/') || normalized === '/api/generate' || normalized === '/api/importar-catalogo';
}
