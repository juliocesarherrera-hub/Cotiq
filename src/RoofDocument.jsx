import React from 'react';
import { money } from './roof-model.js';

export default function RoofDocument({ quote }) {
  const { service, calculation: c } = quote;
  return <article className="roof-document">
    <header><span>Cotia / Cotización residencial</span><h2>{quote.issuer?.name || 'Impermeabilización de azotea'}</h2>
      {quote.issuer?.phone && <p>{quote.issuer.phone}</p>}
      <p>{new Date(quote.createdAt).toLocaleDateString('es-MX')} · Folio {quote.id.slice(0, 8)}</p>
      {quote.preliminary && <p className="roof-warning"><strong>Estimación preliminar. Requiere inspección antes de confirmar el trabajo.</strong></p>}
    </header>
    {quote.client && <p><strong>Cliente:</strong> {quote.client}</p>}
    {quote.location && <p><strong>Ubicación:</strong> {quote.location}</p>}
    <h3>{service.name}</h3><p>{service.system}</p>
    <dl>{[['Alcance', service.scope], ['Preparación', service.preparation], ['Materiales', service.materials], ['Mano de obra', service.labor]].map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
    <div className="roof-lines">{c.lines.map((line, index) => <div key={index}><span>{line.name}<small>{line.quantity} {line.unit} × {money(line.rateCents)}</small></span><strong>{money(line.amountCents)}</strong></div>)}</div>
    <dl className="roof-totals"><div><dt>Subtotal</dt><dd>{money(c.subtotalCents)}</dd></div><div><dt>Impuesto ({c.taxPercent}%)</dt><dd>{money(c.taxCents)}</dd></div><div className="roof-grand"><dt>Total MXN</dt><dd>{money(c.totalCents)}</dd></div></dl>
    <section><h3>Condiciones del servicio</h3><p>{service.terms}</p><h3>Garantía confirmada</h3><p>{service.warranty}</p><p>Vigencia: {service.validityDays} días desde la fecha de emisión.</p>{quote.notes && <p>Observaciones: {quote.notes}</p>}</section>
    <footer>Importes y condiciones conservados al crear esta cotización. No es una factura.</footer>
  </article>;
}
