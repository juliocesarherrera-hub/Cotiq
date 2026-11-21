import { calculateAreaLine, scaledDecimal, roundedProduct } from './roof-model.js';

export const SURFACE_PRESETS = [
  { concept: 'Impermeabilización acrílica', unit: 'm²', category: 'Acabados' },
  { concept: 'Impermeabilización prefabricada', unit: 'm²', category: 'Acabados' }
];

export function surfaceCatalogItems(catalog) {
  return catalog.filter(item => /^(m²|m2)$/i.test(String(item?.unit || '').trim()) && /impermeab|azotea/i.test(item?.concept || ''));
}

export function surfaceItems(name, price, area, id) {
  const line = calculateAreaLine(name, price, area);
  return { id, quantity: line.quantity, unit: 'm²', description: name, unitPrice: line.rateCents / 100, surfacePriced: true };
}

export function quoteLineAmount(item) {
  if (item?.waterproofManaged) {
    try { return roundedProduct(scaledDecimal(item.quantity, 'Cantidad', { positive: true }), scaledDecimal(item.unitPrice, 'Tarifa', { positive: true }), 100) / 100; }
    catch { return 0; }
  }
  if (item?.surfacePriced && item.unit === 'm²') {
    try { return calculateAreaLine(item.description, item.unitPrice, item.quantity).amountCents / 100; }
    catch { return Number(item?.quantity || 0) * Number(item?.unitPrice || 0); }
  }
  return Number(item?.quantity || 0) * Number(item?.unitPrice || 0);
}

export function appendSurfaceItem(quote, item) {
  if ((quote.items || []).some(line => line.id === item.id && line.surfacePriced)) {
    return { ...quote, items: quote.items.map(line => line.id === item.id && line.surfacePriced ? item : line) };
  }
  return { ...quote, items: [...(quote.items || []).filter(line => String(line.description || '').trim() || Number(line.unitPrice || 0) > 0), item] };
}
