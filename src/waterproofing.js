import { decimal, scaledDecimal, roundedProduct } from './roof-model.js';

export const WATERPROOF_PRESETS = [
  { id: 'acrylic', name: 'Impermeabilización con sistema acrílico' },
  { id: 'membrane', name: 'Impermeabilización con sistema prefabricado' },
  { id: 'maintenance', name: 'Mantenimiento de impermeabilización' },
  { id: 'labor', name: 'Aplicación de mano de obra' },
  { id: 'preparation', name: 'Preparación y reparación superficial' }
];
export const EXTRA_UNITS = ['m²', 'ml', 'pieza', 'fijo'];
export const EXTRA_NAMES = ['Retiro de impermeabilizante anterior', 'Reparación de grietas', 'Preparación de superficie', 'Tratamiento de pretiles', 'Sellado de puntos críticos'];

export function newWaterproofTemplate(preset = WATERPROOF_PRESETS[0]) {
  return { version: 1, id: crypto.randomUUID(), presetId: preset.id, name: preset.name, price: '', includes: '', taxPercent: '', validityDays: '', scope: preset.name, terms: '', warranty: '', exclusions: '', advancePercent: '', extras: [], confirmedAt: null };
}

export function validateWaterproofTemplate(t, options = {}) {
  if (!t || t.version !== 1 || typeof t.id !== 'string' || typeof t.name !== 'string' || !t.name.trim()) throw new Error('Escribe el nombre del servicio.');
  decimal(t.price, 'Tarifa por m²', { positive: true });
  decimal(t.taxPercent, 'Impuesto', { max: 100 });
  if (t.validityDays !== '') {
    const validity = decimal(t.validityDays, 'Vigencia', { positive: true, max: 3650 });
    if (!Number.isInteger(validity)) throw new Error('La vigencia se expresa en días enteros.');
  }
  if (!['materials-labor', 'labor', 'materials', 'scope'].includes(t.includes)) throw new Error('Indica qué incluye la tarifa.');
  for (const field of ['scope', 'terms', 'warranty', 'exclusions', 'advancePercent']) if (typeof t[field] !== 'string') throw new Error('Las condiciones del servicio tienen un formato inválido.');
  if (!t.scope.trim()) throw new Error('Indica el alcance del servicio.');
  if (t.advancePercent !== '') decimal(t.advancePercent, 'Anticipo', { max: 100 });
  if (!options.allowDraft && (!t.confirmedAt || !Number.isFinite(Date.parse(t.confirmedAt)))) throw new Error('Confirma las tarifas y condiciones del negocio.');
  if (!Array.isArray(t.extras)) throw new Error('Revisa los adicionales.');
  const ids = new Set();
  for (const extra of t.extras) {
    if (!extra || typeof extra.id !== 'string' || ids.has(extra.id) || typeof extra.name !== 'string' || !extra.name.trim() || !EXTRA_UNITS.includes(extra.unit)) throw new Error('Completa nombre y unidad de cada adicional.');
    ids.add(extra.id);
    decimal(extra.price, `Tarifa de ${extra.name}`, { positive: true });
    if (!extra.separate || !['work', 'materials', 'labor'].includes(extra.component)) throw new Error('Confirma que cada adicional es un trabajo no incluido en la tarifa.');
    if ((extra.component === 'materials' && ['materials', 'materials-labor'].includes(t.includes)) || (extra.component === 'labor' && ['labor', 'materials-labor'].includes(t.includes))) throw new Error('No agregues como extra los materiales o la mano de obra que ya incluye la tarifa.');
  }
  return t;
}

export function configuredTemplates(catalog) {
  return catalog.flatMap(record => {
    try { return record.waterproofTemplate ? [validateWaterproofTemplate(record.waterproofTemplate)] : []; }
    catch { return []; }
  });
}

export function templateDraft(preset, catalog) {
  const configured = configuredTemplates(catalog).find(t => t.presetId === preset.id);
  if (configured) return structuredClone(configured);
  const draft = newWaterproofTemplate(preset);
  const words = { acrylic: /acrílic|acrilic/i, membrane: /prefabricad/i, maintenance: /mantenimiento.*impermeab/i, labor: /mano de obra/i, preparation: /preparación|preparacion/i };
  const record = catalog.find(r => /^(m²|m2)$/i.test(r?.unit || '') && !r.waterproofTemplate && words[preset.id]?.test(r.concept));
  return record ? { ...draft, id: String(record.id), name: record.concept, scope: record.concept, price: String(record.price ?? '') } : draft;
}

export function calculateWaterproof(t, areaInput, selections = {}, options = {}) {
  validateWaterproofTemplate(t, options);
  const area = decimal(areaInput, 'Superficie', { positive: true, max: 100000 });
  const base = { key: 'base', description: t.name, unit: 'm²', quantity: area, unitPrice: scaledDecimal(t.price) / 100 };
  const items = [base];
  for (const id of Object.keys(selections)) {
    const extra = t.extras.find(e => e.id === id);
    if (!extra) throw new Error('Un adicional ya no está configurado. Selecciónalo de nuevo.');
    const quantity = extra.unit === 'm²' ? area : extra.unit === 'fijo' ? 1 : decimal(selections[id], extra.name, { positive: true, max: 100000 });
    items.push({ key: id, description: extra.name, unit: extra.unit === 'fijo' ? 'Lote' : extra.unit === 'pieza' ? 'Pieza' : extra.unit, quantity, unitPrice: scaledDecimal(extra.price) / 100 });
  }
  const lines = items.map(item => ({ ...item, amountCents: roundedProduct(scaledDecimal(item.quantity), scaledDecimal(item.unitPrice), 100) }));
  const subtotalCents = lines.reduce((sum, line) => sum + line.amountCents, 0);
  const taxCents = roundedProduct(subtotalCents, scaledDecimal(t.taxPercent), 10000);
  if (!Number.isSafeInteger(subtotalCents + taxCents)) throw new Error('El importe supera el límite permitido.');
  return { area, lines, subtotalCents, taxCents, totalCents: subtotalCents + taxCents };
}

export function applyWaterproofTemplate(quote, template, area, selections, preliminary, generalTerms = '') {
  const calculation = calculateWaterproof(template, area, selections, { allowDraft: !template.confirmedAt });
  const group = quote.waterproof?.groupId || crypto.randomUUID();
  const items = calculation.lines.map(line => ({ id: `${group}:${line.key}`, description: line.description, unit: line.unit, quantity: line.quantity, unitPrice: line.unitPrice, waterproofManaged: true }));
  const retained = (quote.items || []).filter(item => !item.waterproofManaged && (String(item.description || '').trim() || Number(item.unitPrice || 0) !== 0));
  const includes = { 'materials-labor': 'La tarifa incluye materiales y mano de obra.', labor: 'La tarifa incluye mano de obra; no incluye materiales.', materials: 'La tarifa incluye materiales; no incluye mano de obra.', scope: '' }[template.includes];
  const sameRevision = quote.waterproof?.template.id === template.id && quote.waterproof.template.confirmedAt === template.confirmedAt;
  const conditions = sameRevision ? {
    scope: quote.scope, warrantyInfo: quote.warrantyInfo, exclusions: quote.exclusions, paymentMilestones: quote.paymentMilestones,
    validityDays: quote.validityDays, advancePercent: quote.advancePercent, inflationClause: quote.inflationClause
  } : {
    scope: [template.scope, includes].filter(Boolean).join('\n'), warrantyInfo: template.warranty, exclusions: template.exclusions,
    paymentMilestones: template.terms, validityDays: template.validityDays, advancePercent: template.advancePercent, inflationClause: false
  };
  return {
    ...quote, ...conditions, items: [...retained, ...items], includeIVA: Number(String(template.taxPercent).replace(',', '.')) > 0,
    waterproof: { version: 1, groupId: group, template: structuredClone(template), area: calculation.area, selections: structuredClone(selections), preliminary: Boolean(preliminary), generalTerms: quote.waterproof ? quote.waterproof.generalTerms : String(generalTerms), appliedAt: new Date().toISOString() }
  };
}

export function waterproofIssue(quote) {
  if (!quote.waterproof) return quote.residentialDraft ? 'Selecciona un servicio con tarifa confirmada antes de emitir la cotización.' : '';
  try {
    const w = quote.waterproof;
    const expected = calculateWaterproof(w.template, w.area, w.selections);
    const actual = (quote.items || []).filter(item => item.waterproofManaged);
    if (actual.length !== expected.lines.length || actual.some((item, index) => {
      const line = expected.lines[index];
      return item.id !== `${w.groupId}:${line.key}` || item.description !== line.description || item.unit !== line.unit || Number(item.quantity) !== line.quantity || Number(item.unitPrice) !== line.unitPrice;
    })) throw new Error('Reaplica el servicio para confirmar superficie y adicionales.');
    for (const item of quote.items || []) {
      if (!String(item.description || '').trim()) throw new Error('Completa o quita las partidas vacías.');
      decimal(item.quantity, 'Cantidad', { positive: true, max: 100000 });
      decimal(item.unitPrice, 'Precio unitario');
    }
    decimal(quote.discount || '0', 'Descuento', { max: 100 });
    if (quote.advancePercent !== '') decimal(quote.advancePercent, 'Anticipo', { max: 100 });
    if (quote.validityDays !== '') {
      const days = decimal(quote.validityDays, 'Vigencia', { positive: true, max: 3650 });
      if (!Number.isInteger(days)) throw new Error('La vigencia se expresa en días enteros.');
    }
    return '';
  } catch (error) { return error.message; }
}

export function parseWaterproofCommand(text, templates) {
  const normalized = text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  if (!/impermeabil|azotea|prefabricad|acrilic/.test(normalized)) return null;
  const units = [...normalized.matchAll(/(?:metros?\s*cuadrados?|m[²2])(?=\s|$|[.,;])/g)];
  if (units.length !== 1) return { error: 'Indica una sola superficie, por ejemplo: 60 metros cuadrados.' };
  const prefix = normalized.slice(0, units[0].index).trim();
  const token = prefix.match(/(?:^|\s)(\S+)$/)?.[1];
  if (!token) return { error: 'Indica la superficie con un número válido.' };
  const preceding = prefix.slice(0, prefix.length - token.length).trim();
  if (/[\d.,+−-]$/.test(preceding) || /\b(?:menos|negativo)$/.test(preceding)) return { error: 'La superficie debe ser positiva y sin separadores de miles.' };
  const preset = /prefabricad/.test(normalized) ? 'membrane' : /acrilic/.test(normalized) ? 'acrylic' : /mantenimiento/.test(normalized) ? 'maintenance' : null;
  const candidates = templates.filter(t => !preset || t.presetId === preset);
  if (candidates.length !== 1) return { error: candidates.length ? 'Elige el servicio: hay varias tarifas configuradas.' : 'Configura y confirma la tarifa de ese servicio antes de cotizar.' };
  const area = token === 'sesenta' ? '60' : token;
  try { calculateWaterproof(candidates[0], area); return { templateId: candidates[0].id, area }; }
  catch (error) { return { error: error.message }; }
}
