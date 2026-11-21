import { validateWaterproofTemplate } from './waterproofing.js';
import { scaledDecimal } from './roof-model.js';

export function saveWaterproofTemplate(storage, currentCatalog, template, previousConfirmedAt) {
  validateWaterproofTemplate(template);
  const raw = storage.getItem('cotiq_catalog');
  const latest = raw === null ? currentCatalog : JSON.parse(raw);
  if (!Array.isArray(latest)) throw new Error('El catálogo no se pudo leer. Exporta un respaldo antes de continuar.');
  const existing = latest.find(record => String(record.id) === template.id);
  if ((existing?.waterproofTemplate?.confirmedAt || null) !== (previousConfirmedAt || null)) throw new Error('Esta tarifa cambió en otra pestaña. Cierra y vuelve a abrir su configuración.');
  const record = { ...existing, id: existing?.id ?? template.id, concept: template.name, unit: 'm²', price: scaledDecimal(template.price) / 100, category: existing?.category || 'Acabados', waterproofTemplate: structuredClone(template) };
  const next = existing ? latest.map(item => item.id === record.id ? record : item) : [record, ...latest];
  const serialized = JSON.stringify(next);
  storage.setItem('cotiq_catalog', serialized);
  if (storage.getItem('cotiq_catalog') !== serialized) throw new Error('No se pudo verificar el guardado del catálogo.');
  return { catalog: next, record };
}
