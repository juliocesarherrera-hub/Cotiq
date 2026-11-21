import { quoteLineAmount } from './surface-quote.js';
import { decimal, scaledDecimal, roundedProduct } from './roof-model.js';

function itemCents(item) {
  decimal(item.quantity, 'Cantidad', { positive: true, max: 100000 }); decimal(item.unitPrice, 'Precio unitario');
  return roundedProduct(scaledDecimal(item.quantity), scaledDecimal(item.unitPrice), 100);
}

export function documentLineAmount(quote, item) {
  if (!quote.waterproof) return quoteLineAmount(item);
  try { return itemCents(item) / 100; } catch { return 0; }
}

export function quoteTotals(quote) {
  if (!quote.waterproof) {
    const grossSubtotal = (quote.items || []).reduce((sum, item) => sum + quoteLineAmount(item), 0);
    const discountVal = grossSubtotal * (Number(quote.discount) || 0) / 100;
    const netSubtotal = grossSubtotal - discountVal;
    const ivaVal = quote.includeIVA ? netSubtotal * 0.16 : 0;
    const totalVal = netSubtotal + ivaVal;
    return { grossSubtotal, discountVal, netSubtotal, ivaVal, totalVal, advanceVal: totalVal * (Number(quote.advancePercent) || 0) / 100, taxPercent: quote.includeIVA ? 16 : 0 };
  }
  try {
    let subtotal = 0;
    for (const item of quote.items || []) {
      subtotal += itemCents(item);
    }
    const discount = roundedProduct(subtotal, scaledDecimal(quote.discount || '0', 'Descuento', { max: 100 }), 10000);
    const net = subtotal - discount;
    const taxPercent = decimal(quote.waterproof.template.taxPercent, 'Impuesto', { max: 100 });
    const tax = roundedProduct(net, scaledDecimal(quote.waterproof.template.taxPercent), 10000);
    const total = net + tax;
    const advance = roundedProduct(total, scaledDecimal(quote.advancePercent || '0', 'Anticipo', { max: 100 }), 10000);
    if (!Number.isSafeInteger(total) || total < 0) throw new Error('Importe fuera de rango.');
    return { grossSubtotal: subtotal / 100, discountVal: discount / 100, netSubtotal: net / 100, ivaVal: tax / 100, totalVal: total / 100, advanceVal: advance / 100, taxPercent };
  } catch (error) { return { grossSubtotal: 0, discountVal: 0, netSubtotal: 0, ivaVal: 0, totalVal: 0, advanceVal: 0, taxPercent: 0, invalid: error.message }; }
}
