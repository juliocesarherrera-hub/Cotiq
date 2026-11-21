import test from 'node:test';
import assert from 'node:assert/strict';
import { WATERPROOF_PRESETS, newWaterproofTemplate, validateWaterproofTemplate, calculateWaterproof, applyWaterproofTemplate, waterproofIssue, parseWaterproofCommand, templateDraft } from './waterproofing.js';
import { quoteTotals, documentLineAmount } from './quote-totals.js';
import { saveWaterproofTemplate } from './waterproof-storage.js';

const template = () => ({ ...newWaterproofTemplate(), price: '100', includes: 'materials-labor', taxPercent: '8.5', validityDays: '10', scope: 'Alcance sintético confirmado', terms: 'Condiciones sintéticas', warranty: 'Garantía sintética de prueba', confirmedAt: '2026-11-20T12:00:00Z', extras: [
  { id: 'area', name: 'Preparación adicional', unit: 'm²', price: '5', component: 'work', separate: true },
  { id: 'linear', name: 'Pretiles', unit: 'ml', price: '25', component: 'work', separate: true },
  { id: 'piece', name: 'Punto crítico', unit: 'pieza', price: '80', component: 'work', separate: true },
  { id: 'fixed', name: 'Trabajo fijo', unit: 'fijo', price: '100', component: 'work', separate: true }
] });
const store = raw => { const values = new Map(raw ? [['cotiq_catalog', raw]] : []); return { getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) }; };

test('five presets have no invented prices or guarantees and require business confirmation', () => {
  assert.equal(WATERPROOF_PRESETS.length, 5);
  for (const preset of WATERPROOF_PRESETS) { const t = newWaterproofTemplate(preset); assert.equal(t.price, ''); assert.equal(t.warranty, ''); assert.throws(() => validateWaterproofTemplate(t)); }
  assert.doesNotThrow(() => validateWaterproofTemplate(template()));
  assert.throws(() => validateWaterproofTemplate({ ...template(), confirmedAt: null }));
});

test('area, linear metres, pieces and fixed extras are explicit and never automatic', () => {
  const t = template(); const result = calculateWaterproof(t, '60', { area: '1', linear: '10', piece: '2', fixed: '1' });
  assert.equal(result.subtotalCents, 681000); assert.equal(result.taxCents, 57885); assert.equal(result.totalCents, 738885);
  assert.equal(calculateWaterproof(t, '60').lines.length, 1);
  assert.equal(calculateWaterproof({ ...t, taxPercent: '0' }, '60').totalCents, 600000);
});

test('rejects invalid surface, quantities, taxes, missing rates and overlapping principal charges', () => {
  for (const value of ['', '0', '-2', '1e4', 'NaN', '1.234', '100001']) assert.throws(() => calculateWaterproof(template(), value));
  assert.throws(() => calculateWaterproof(template(), '60', { linear: '0' }));
  assert.throws(() => calculateWaterproof(template(), '60', { unknown: '1' }));
  assert.throws(() => validateWaterproofTemplate({ ...template(), taxPercent: '101' }));
  assert.throws(() => validateWaterproofTemplate({ ...template(), price: '' }));
  for (const component of ['materials', 'labor']) assert.throws(() => validateWaterproofTemplate({ ...template(), extras: [{ ...template().extras[0], component }] }));
  assert.throws(() => validateWaterproofTemplate({ ...template(), extras: [{ ...template().extras[0], separate: false }] }));
});

test('applying and changing services replaces only its own group; document snapshots stay independent', () => {
  const legacy = { id: 'old', clientName: 'Cliente de prueba', items: [{ id: 'unmanaged', description: 'Detalle aparte', quantity: 1, unitPrice: 12, unit: 'Pieza' }], discount: '0' };
  const raw = JSON.stringify(legacy); const t = template();
  const q = applyWaterproofTemplate(legacy, t, '60', {}, true, 'Términos guardados');
  assert.equal(JSON.stringify(legacy), raw); assert.equal(q.items.length, 2); assert.equal(q.waterproof.preliminary, true);
  const next = applyWaterproofTemplate(q, { ...t, name: 'Otro servicio', price: '200' }, '50', { fixed: '1' }, false);
  assert.equal(next.items.length, 3); assert.equal(next.items[0].id, 'unmanaged'); assert.equal(q.items.length, 2);
  t.price = '999'; t.warranty = 'Cambio posterior';
  assert.equal(q.waterproof.template.price, '100'); assert.equal(q.warrantyInfo, 'Garantía sintética de prueba');
  assert.equal(q.waterproof.generalTerms, 'Términos guardados'); assert.equal(waterproofIssue(q), '');
  const copy = structuredClone(q); copy.waterproof.template.price = '300'; assert.equal(q.waterproof.template.price, '100');
});

test('new totals round lines, discount, tax and advance to cents; legacy arithmetic remains unchanged', () => {
  const q = applyWaterproofTemplate({ items: [], discount: '10' }, template(), '60', { area: '1', linear: '10', piece: '2', fixed: '1' }, false);
  assert.equal(quoteTotals(q).totalVal, 6649.97); assert.equal(quoteTotals(q).ivaVal, 520.97);
  const half = applyWaterproofTemplate({ items: [], discount: '0' }, { ...template(), price: '100.25', taxPercent: '0' }, '1.14', {}, false);
  assert.equal(quoteTotals(half).totalVal, 114.29);
  const legacy = { items: [{ quantity: 1.14, unitPrice: 100.25, unit: 'm²' }], discount: 0, includeIVA: true };
  const old = 1.14 * 100.25; assert.equal(quoteTotals(legacy).totalVal, old + old * 0.16);
  assert.ok(quoteTotals({ ...q, discount: '-1' }).invalid);
});

test('standard emission rejects unconfigured drafts and altered managed lines', () => {
  assert.ok(waterproofIssue({ residentialDraft: true })); assert.equal(waterproofIssue({ items: [] }), '');
  const q = applyWaterproofTemplate({ items: [], discount: '0' }, template(), '60', {}, false);
  assert.equal(waterproofIssue(q), ''); q.items[0].quantity = 0; assert.ok(waterproofIssue(q));
});

test('catalog writes preserve existing records, persist confirmations and detect stale editors', () => {
  const original = { id: 10, concept: 'Impermeabilización acrílica', unit: 'm²', price: 90, custom: 'conservar' };
  const storage = store(JSON.stringify([original]));
  const draft = templateDraft(WATERPROOF_PRESETS[0], [original]); assert.equal(draft.id, '10'); assert.equal(draft.price, '90');
  const t = { ...template(), id: '10' };
  const first = saveWaterproofTemplate(storage, [], t, null);
  assert.equal(first.record.id, 10); assert.equal(first.record.custom, 'conservar');
  assert.equal(JSON.parse(storage.getItem('cotiq_catalog'))[0].waterproofTemplate.confirmedAt, t.confirmedAt);
  const changed = { ...t, price: '110', confirmedAt: '2026-11-21T12:00:00Z' };
  saveWaterproofTemplate(storage, first.catalog, changed, t.confirmedAt);
  assert.throws(() => saveWaterproofTemplate(storage, first.catalog, t, t.confirmedAt), /otra pestaña/);
});

test('storage failures do not advance the template or change historical data', () => {
  const history = '[{"id":"preservar"}]'; const t = template();
  assert.throws(() => saveWaterproofTemplate({ getItem: () => '[]', setItem() { throw new DOMException('Full', 'QuotaExceededError'); } }, [], t));
  const broken = store(history.replace('preservar', 'conservar')); const before = broken.getItem('cotiq_catalog');
  const bad = { ...t, price: '' }; assert.throws(() => saveWaterproofTemplate(broken, [], bad)); assert.equal(broken.getItem('cotiq_catalog'), before);
  assert.throws(() => saveWaterproofTemplate({ getItem: () => 'broken', setItem() { throw new Error('must not write'); } }, [], t));
});

test('voice/text commands use only configured tariffs and never guess missing or ambiguous services', () => {
  const t = template();
  assert.equal(parseWaterproofCommand('Cotiza 60 metros cuadrados de impermeabilización acrílica', [t]).templateId, t.id);
  assert.equal(parseWaterproofCommand('Cotiza sesenta metros cuadrados de impermeabilización acrílica', [t]).area, '60');
  assert.ok(parseWaterproofCommand('Cotiza 60 m2 de impermeabilización prefabricada', [t]).error);
  assert.ok(parseWaterproofCommand('Cotiza 60 m2 de impermeabilización acrílica', [t, { ...t, id: 'other' }]).error);
  assert.equal(parseWaterproofCommand('Datos del cliente', [t]), null);
});

test('voice rejects whole invalid quantities instead of accepting numeric suffixes', () => {
  for (const area of ['-60', '−60', '0', '0.001', '1.234', '1 234', 'menos 60', '1e4']) {
    assert.ok(parseWaterproofCommand(`Cotiza ${area} m2 de impermeabilización acrílica`, [template()]).error, area);
  }
  assert.ok(parseWaterproofCommand('Cotiza 60 m2 y 20 m2 de impermeabilización acrílica', [template()]).error);
  assert.equal(parseWaterproofCommand('Cotiza 60,25 m2 de impermeabilización acrílica', [template()]).area, '60,25');
});

test('surface edits keep job-specific conditions and frozen company terms', () => {
  const t = template();
  const first = applyWaterproofTemplate({ items: [], discount: '0' }, t, '60', {}, false, 'Originales');
  const customized = { ...first, scope: 'Trabajo particular', warrantyInfo: 'Garantía particular', paymentMilestones: 'Pago particular', exclusions: 'Exclusión particular', validityDays: '7', advancePercent: '20' };
  const updated = applyWaterproofTemplate(customized, t, '70', {}, true, 'Empresa modificada');
  for (const key of ['scope', 'warrantyInfo', 'paymentMilestones', 'exclusions', 'validityDays', 'advancePercent']) assert.equal(updated[key], customized[key]);
  assert.equal(updated.waterproof.generalTerms, 'Originales');
  const newer = { ...t, price: '110', confirmedAt: '2026-11-21T12:00:00Z' };
  const changed = applyWaterproofTemplate(updated, newer, '70', {}, true, 'Empresa modificada');
  assert.ok(changed.scope.startsWith(newer.scope)); assert.notEqual(changed.scope, customized.scope); assert.equal(changed.waterproof.generalTerms, 'Originales');
});

test('manual lines display the same cent rounding used in waterproof totals', () => {
  const quote = applyWaterproofTemplate({ items: [], discount: '0' }, { ...template(), taxPercent: '0' }, '1', {}, false);
  const manual = { description: 'Detalle manual', quantity: 1.14, unitPrice: 100.25, unit: 'm²' };
  quote.items.push(manual);
  assert.equal(documentLineAmount(quote, manual), 114.29);
  assert.equal(quoteTotals(quote).totalVal, 214.29);
  assert.equal(documentLineAmount({}, manual), 1.14 * 100.25);
});

test('minimal configuration permits undefined validity without inventing it, but rejects invalid explicit days', () => {
  const t = { ...template(), validityDays: '' };
  assert.doesNotThrow(() => validateWaterproofTemplate(t));
  const quote = applyWaterproofTemplate({ items: [], discount: '0' }, t, '50', {}, false);
  assert.equal(quote.validityDays, ''); assert.equal(waterproofIssue(quote), '');
  for (const days of ['0', '-1', '1.5', '5000']) {
    assert.throws(() => validateWaterproofTemplate({ ...t, validityDays: days }));
    assert.ok(waterproofIssue({ ...quote, validityDays: days }));
  }
});

test('materials-only and labor-only scopes never imply a full installation', () => {
  for (const includes of ['materials', 'labor']) {
    const t = { ...template(), includes, extras: [] };
    const quote = applyWaterproofTemplate({ items: [], discount: '0' }, t, '50', {}, false);
    assert.match(quote.scope, includes === 'materials' ? /no incluye mano de obra/ : /no incluye materiales/);
    assert.equal(quote.items.length, 1); assert.equal(quoteTotals(quote).totalVal, 5425);
  }
});
