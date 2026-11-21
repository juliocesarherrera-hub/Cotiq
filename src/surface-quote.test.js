import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateAreaLine } from './roof-model.js';
import { appendSurfaceItem, quoteLineAmount, surfaceCatalogItems, surfaceItems, SURFACE_PRESETS } from './surface-quote.js';

test('surface presets contain no invented commercial values', () => {
  assert.equal(SURFACE_PRESETS.length, 2);
  for (const preset of SURFACE_PRESETS) assert.deepEqual(Object.keys(preset).sort(), ['category', 'concept', 'unit']);
  const catalog = [{ id: 1, concept: 'Impermeabilización acrílica', unit: 'm²', price: '100.25' }, { id: 2, concept: 'Pintura', unit: 'm²', price: 2 }, { id: 3, concept: 'Impermeabilización', unit: 'Servicio', price: 5 }];
  assert.deepEqual(surfaceCatalogItems(catalog).map(x => x.id), [1]);
});

test('shared area calculation retains exact half-cent rounding and validation', () => {
  const line = calculateAreaLine('Prueba', '100,25', '1,14');
  assert.equal(line.amountCents, 11429);
  assert.equal(quoteLineAmount(surfaceItems('Prueba', '100.25', '1.14', 'test')), 114.29);
  for (const area of ['', '0', '-1', 'abc', 'Infinity', '1.234']) assert.throws(() => calculateAreaLine('Prueba', '100', area));
  for (const price of ['', '0', '-1']) assert.throws(() => calculateAreaLine('Prueba', price, '10'));
});

test('applying a surface line preserves historical fields, prices and other lines', () => {
  const original = { id: 'old', clientName: 'Prueba', warrantyInfo: 'Condición conservada', includeIVA: false, items: [{ id: 1, quantity: 1, unitPrice: '500', description: 'Anterior' }] };
  const serialized = JSON.stringify(original);
  const next = appendSurfaceItem(original, surfaceItems('Prueba', '100.25', '1.14', 'surface'));
  assert.equal(JSON.stringify(original), serialized);
  assert.equal(next.id, 'old'); assert.equal(next.warrantyInfo, original.warrantyInfo); assert.equal(next.includeIVA, false);
  assert.equal(next.items.length, 2); assert.equal(next.items[0], original.items[0]);
  const saved = JSON.parse(JSON.stringify(next));
  assert.equal(quoteLineAmount(saved.items[1]), 114.29);
  assert.equal(saved.items[1].unitPrice, 100.25);
});

test('legacy lines keep the exact original arithmetic; only new lines opt into cents', () => {
  for (const item of [{ quantity: '1.14', unitPrice: '100.25', unit: 'm²' }, { quantity: '', unitPrice: '' }, { quantity: '2', unitPrice: '34.55' }]) {
    assert.equal(quoteLineAmount(item), Number(item.quantity || 0) * Number(item.unitPrice || 0));
  }
  const item = surfaceItems('Prueba', 100.25, 1.14, 's');
  assert.equal(quoteLineAmount({ ...item, quantity: '2' }), 200.5);
});

test('adjusting the applied surface updates only its own line without duplication', () => {
  const original = { items: [{ id: 'legacy', description: 'Conservar', quantity: 1, unitPrice: 500 }] };
  const first = appendSurfaceItem(original, surfaceItems('Prueba', 100.25, 1.14, 'surface'));
  const next = appendSurfaceItem(first, surfaceItems('Prueba', 100.25, 2, 'surface'));
  assert.equal(next.items.length, 2); assert.equal(next.items[0], original.items[0]);
  assert.equal(next.items[1].quantity, 2); assert.equal(first.items[1].quantity, 1.14);
});
