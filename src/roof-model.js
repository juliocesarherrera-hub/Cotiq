export const money = cents => new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(cents / 100);

export function scaledDecimal(value, label = 'Valor', options) {
  decimal(value, label, options);
  const [whole, fraction = ''] = String(value).trim().replace(',', '.').split('.');
  return Number(whole) * 100 + Number(fraction.padEnd(2, '0'));
}

export const roundedProduct = (a, b, denominator) => {
  const value = (BigInt(a) * BigInt(b) + BigInt(denominator / 2)) / BigInt(denominator);
  if (value > BigInt(Number.MAX_SAFE_INTEGER)) throw new Error('El importe supera el límite permitido.');
  return Number(value);
};

export function calculateAreaLine(name, price, areaInput) {
  const quantity = decimal(areaInput, 'Superficie', { positive: true, max: 100000 });
  const rateCents = scaledDecimal(price, 'Tarifa por m²', { positive: true });
  return { name, unit: 'm²', quantity, rateCents, amountCents: roundedProduct(rateCents, scaledDecimal(areaInput, 'Superficie'), 100) };
}

export function decimal(value, label, { positive = false, max = 1000000 } = {}) {
  const text = String(value ?? '').trim();
  if (!/^\d+(?:[.,]\d{1,2})?$/.test(text)) throw new Error(`${label}: escribe un número válido con hasta dos decimales.`);
  const number = Number(text.replace(',', '.'));
  if (!Number.isFinite(number) || number < 0 || (positive && number === 0) || number > max) throw new Error(`${label}: valor fuera de rango.`);
  return number;
}

export const blankService = () => ({
  id: crypto.randomUUID(), name: '', system: '', price: '', scope: '', preparation: '',
  materials: '', labor: '', terms: '', warranty: '', validityDays: '', taxPercent: '',
  confirmed: false, frequent: false, extras: []
});

export function validateService(service) {
  for (const field of ['name', 'system', 'scope', 'preparation', 'materials', 'labor', 'terms', 'warranty']) {
    if (typeof service[field] !== 'string' || !service[field].trim()) throw new Error('Completa el servicio, alcance y condiciones. Si algo no se incluye, indícalo expresamente.');
  }
  decimal(service.price, 'Tarifa por m²', { positive: true });
  decimal(service.taxPercent, 'Impuesto', { max: 100 });
  const days = decimal(service.validityDays, 'Vigencia', { positive: true, max: 3650 });
  if (!Number.isInteger(days)) throw new Error('La vigencia debe ser un número entero de días.');
  if (!service.confirmed) throw new Error('Confirma que las tarifas y condiciones son las autorizadas por el negocio.');
  if (!Array.isArray(service.extras)) throw new Error('Los adicionales no tienen un formato válido.');
  for (const extra of service.extras) {
    if (!extra || typeof extra.id !== 'string' || typeof extra.name !== 'string' || !extra.name.trim()) throw new Error('Escribe el nombre de cada adicional.');
    if (!['m²', 'unidad'].includes(extra.unit)) throw new Error('Unidad de adicional inválida.');
    decimal(extra.price, 'Tarifa del adicional', { positive: true });
  }
  return service;
}

export function calculate(service, areaInput, selections = {}) {
  validateService(service);
  const area = decimal(areaInput, 'Superficie', { positive: true, max: 100000 });
  const areaHundredths = scaledDecimal(areaInput, 'Superficie');
  const lines = [calculateAreaLine(service.name, service.price, areaInput)];
  for (const extra of service.extras) {
    if (!Object.hasOwn(selections, extra.id)) continue;
    const quantity = extra.unit === 'm²' ? area : decimal(selections[extra.id], extra.name, { positive: true, max: 100000 });
    const rate = scaledDecimal(extra.price, extra.name);
    const quantityHundredths = extra.unit === 'm²' ? areaHundredths : scaledDecimal(selections[extra.id], extra.name);
    lines.push({ name: extra.name, unit: extra.unit, quantity, rateCents: rate, amountCents: roundedProduct(rate, quantityHundredths, 100) });
  }
  const subtotalCents = lines.reduce((sum, line) => sum + line.amountCents, 0);
  const taxPercent = decimal(service.taxPercent, 'Impuesto', { max: 100 });
  const taxCents = roundedProduct(subtotalCents, scaledDecimal(service.taxPercent, 'Impuesto'), 10000);
  const totalCents = subtotalCents + taxCents;
  if (!Number.isSafeInteger(totalCents)) throw new Error('El importe supera el límite permitido.');
  return { area, lines, subtotalCents, taxPercent, taxCents, totalCents };
}

export function createRoofQuote(service, area, selections, details = {}) {
  return {
    version: 1, id: crypto.randomUUID(), createdAt: new Date().toISOString(),
    service: structuredClone(validateService(service)), calculation: calculate(service, area, selections),
    client: String(details.client || '').trim(), location: String(details.location || '').trim(),
    preliminary: Boolean(details.preliminary), notes: String(details.notes || '').trim(),
    issuer: structuredClone(details.issuer || { name: '', phone: '' })
  };
}
