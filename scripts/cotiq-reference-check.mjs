import { mkdir } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';

const { chromium } = await import(pathToFileURL(process.env.COTIQ_PLAYWRIGHT_MODULE).href);
await mkdir('test-results', { recursive: true });
const browser = await chromium.launch({ headless: true });
try {
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
  const live = await context.newPage();
  try {
    const response = await live.goto('https://cotiq-alpha.vercel.app/', { waitUntil: 'domcontentloaded', timeout: 25000 });
    console.log(JSON.stringify({ referenceStatus: response?.status(), url: live.url(), title: await live.title(), text: (await live.locator('body').innerText()).slice(0, 1600) }));
    await live.screenshot({ path: 'test-results/vercel-reference.png', fullPage: true });
  } catch (e) { console.log(JSON.stringify({ referenceError: e.message })); }
  const page = await context.newPage();
  await page.route('**/api/**', route => route.fulfill({ status: 401, contentType: 'application/json', body: '{"error":"Sin sesión de prueba"}' }));
  await page.goto('http://127.0.0.1:5173/?classic=1');
  await page.getByRole('heading', { name: 'Cotizaciones', exact: true }).waitFor();
  await page.screenshot({ path: 'test-results/original-list-desktop.png', fullPage: true });
  await page.evaluate(() => localStorage.setItem('cotiq_quotes', JSON.stringify([{ id: 'COT-REFERENCIA-PRUEBA', type: 'Cotización', status: 'Borrador', clientName: 'Cliente de prueba', date: '20 nov 2026', items: [{ id: 'original-line', quantity: 1, unit: 'Servicio', description: 'Trabajo conservado de prueba', unitPrice: '500' }], photos: [], includeIVA: false, advancePercent: '0', discount: '0', warrantyInfo: '', exclusions: '', scope: '', paymentMilestones: '', validityDays: '15' }])));
  await page.reload();
  await page.getByRole('button', { name: 'Editar', exact: true }).click();
  await page.screenshot({ path: 'test-results/original-editor-desktop.png', fullPage: true });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({ path: 'test-results/original-editor-mobile.png', fullPage: true });
  await context.close();
} finally { await browser.close(); }
