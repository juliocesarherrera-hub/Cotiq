import test from 'node:test';
import assert from 'node:assert/strict';
import { calculate, createRoofQuote, validateService } from './roof-model.js';
import { backupDigest, compareBackup, createBackup, readRoof, validateBackup, writeRoof } from './roof-storage.js';

const service = () => ({ id: 'test', name: 'Servicio de prueba', system: 'Sistema de prueba', price: '123.45', scope: 'Alcance de prueba', preparation: 'Preparación de prueba', materials: 'Material de prueba', labor: 'Mano de obra de prueba', terms: 'Condiciones de prueba', warranty: 'Sin garantía en esta prueba', validityDays: '15', taxPercent: '16', confirmed: true, extras: [{ id: 'e1', name: 'Extra fijo de prueba', price: '50.25', unit: 'unidad' }, { id: 'e2', name: 'Extra por área de prueba', price: '2.10', unit: 'm²' }] });
const storage = (entries = {}) => {
  const map = new Map(Object.entries(entries));
  return { get length() { return map.size; }, key: i => [...map.keys()][i], getItem: key => map.get(key) ?? null, setItem: (key, value) => map.set(key, value) };
};

test('area, extras and taxes use cents with explicit rounding', () => {
  const result = calculate(service(), '10,5', { e1: '2', e2: 'ignored' });
  assert.equal(result.lines[0].amountCents, 129623);
  assert.equal(result.subtotalCents, 141878);
  assert.equal(result.taxCents, 22700);
  assert.equal(result.totalCents, 164578);
  const noTax = calculate({ ...service(), taxPercent: '0' }, '1');
  assert.equal(noTax.totalCents, 12345);
});

test('decimal half-cent rounding is exact, including commas', () => {
  const result = calculate({ ...service(), price: '100,25', taxPercent: '0' }, '1,14');
  assert.equal(result.totalCents, 11429);
  assert.throws(() => calculate({ ...service(), price: '1.005' }, '1'));
});

test('rejects invalid surface, extra quantities, missing rates and unconfirmed services', () => {
  for (const area of ['', '0', '-1', 'NaN', 'Infinity', '1e3', '1.234', '100001']) assert.throws(() => calculate(service(), area));
  for (const value of ['', '0', '-2', 'abc']) assert.throws(() => calculate(service(), '10', { e1: value }));
  for (const price of ['', '0', '-1']) assert.throws(() => validateService({ ...service(), price }));
  assert.throws(() => validateService({ ...service(), confirmed: false }));
  assert.throws(() => validateService({ ...service(), validityDays: '1.5' }));
  assert.throws(() => validateService({ ...service(), taxPercent: '101' }));
});

test('quote snapshots survive changes to the service and issuer', () => {
  const original = service(); const issuer = { name: 'Prueba', phone: '' };
  const q = createRoofQuote(original, '10', {}, { preliminary: true, issuer });
  original.price = '999'; original.terms = 'Cambió'; original.extras[0].price = '999'; issuer.name = 'Otro';
  assert.equal(q.service.price, '123.45'); assert.equal(q.service.terms, 'Condiciones de prueba');
  assert.equal(q.issuer.name, 'Prueba'); assert.equal(q.preliminary, true);
  assert.equal(q.calculation.subtotalCents, 123450);
});

test('new documents persist without touching any legacy bytes', async () => {
  const legacy = '{ "items": [1], "custom": "preservado" }';
  const s = storage({ cotiq_quotes: legacy, pf_catalog: '[1]', unrelated: 'private' });
  const backup = createBackup(s); const digest = await backupDigest(backup);
  const data = readRoof(s); data.quotes.push(createRoofQuote(service(), '10', {}));
  writeRoof(s, data);
  assert.equal(readRoof(s).quotes[0].calculation.totalCents, 143202);
  assert.equal(s.getItem('cotiq_quotes'), legacy); assert.equal(s.getItem('pf_catalog'), '[1]');
  assert.deepEqual(compareBackup(s, backup).map(x => x.matches), [true, true]);
  assert.equal(await backupDigest(JSON.parse(JSON.stringify(backup))), digest);
  assert.equal(backup.entries.unrelated, undefined);
});

test('malformed storage is not overwritten; write and verification errors propagate', () => {
  const s = storage({ cotiq_roof_v1: 'not json' });
  assert.throws(() => readRoof(s)); assert.equal(s.getItem('cotiq_roof_v1'), 'not json');
  assert.throws(() => writeRoof({ setItem() { throw new Error('quota'); } }, { version: 1 }));
  assert.throws(() => writeRoof({ setItem() {}, getItem: () => null }, { version: 1 }));
  assert.throws(() => validateBackup({ format: 'other' }));
  assert.throws(() => validateBackup({ format: 'cotiq-backup', version: 1, entries: { unrelated: 'data' } }));
  for (const content of [{ services: [null], quotes: [] }, { services: [], quotes: [{}] }]) {
    const broken = storage({ cotiq_roof_v1: JSON.stringify({ version: 1, ...content }) });
    assert.throws(() => readRoof(broken));
    assert.ok(createBackup(broken).entries.cotiq_roof_v1);
  }
});

test('another tab cannot silently replace newer data', () => {
  const s = storage(); const previous = readRoof(s);
  const another = { ...previous, services: [service()] }; writeRoof(s, another);
  assert.throws(() => writeRoof(s, previous, previous), /otra pestaña/);
  assert.equal(readRoof(s).services.length, 1);
});
