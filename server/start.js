import 'dotenv/config';
import { assertIsolatedLocalEnvironment } from './local-environment.js';

try {
  if (process.env.NODE_ENV !== 'production') assertIsolatedLocalEnvironment(process.env);
  const { default: app, initializeServer } = await import('./index.js');
  await initializeServer();
  const port = Number(process.env.PORT || 3001);
  app.listen(port, () => console.log(`Cotiq API escuchando en el puerto ${port}.`));
} catch (error) {
  console.error('No se pudo iniciar Cotiq API:', error);
  process.exitCode = 1;
}
