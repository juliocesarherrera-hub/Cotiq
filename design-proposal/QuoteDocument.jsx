import React from 'react';
import { commercialSummaryRows } from '../src/commercial-document.js';
import { documentLineAmount } from '../src/quote-totals.js';
import { acceptanceStatus } from '../src/quote-acceptance.js';

const money = value => Number(value).toLocaleString('es-MX', { style: 'currency', currency: 'MXN' });

export default function QuoteDocument({ quote, data, calculationError }) {
  const acceptance = acceptanceStatus(quote);
  return (
    <article className="quote-paper finished-paper" aria-label="Documento de muestra">
      <header className="document-letterhead">
        <div><strong>{quote.issuerSnapshot.name}</strong><span>{quote.issuerSnapshot.phone}</span><span>{quote.issuerSnapshot.email}</span></div>
        <div className="document-title"><span>{quote.waterproof?.preliminary ? 'Estimación preliminar' : 'Cotización'}</span><strong>{quote.folio}</strong><span>Borrador de muestra</span></div>
      </header>
      <div className="document-parties">
        <section className="document-client"><span className="label">Preparada para</span><strong>{quote.clientName || 'Cliente por confirmar'}</strong><span>{quote.clientPhone}</span>{quote.clientEmail && <span>{quote.clientEmail}</span>}{quote.projectLocation && <span>{quote.projectLocation}</span>}</section>
        <dl className="document-dates"><div><dt>Emisión</dt><dd>{quote.date}</dd></div><div><dt>Vigencia de muestra</dt><dd>{quote.validityDays ? `${quote.validityDays} días naturales` : 'Por confirmar'}</dd></div></dl>
      </div>
      <h2 className="document-project">Impermeabilización de azotea residencial</h2>
      <p className="document-location">Querétaro · {calculationError ? 'Superficie por confirmar' : `${quote.waterproof?.area} m²`}</p>
      <div className="line-head"><span>Concepto y cantidad</span><span>Importe</span></div>
      {quote.items.map(item => <div className="document-line" key={item.id}><div><strong>{item.description}</strong><span>{item.quantity} {item.unit} × {money(item.unitPrice)}</span></div><strong>{calculationError ? 'Pendiente' : money(documentLineAmount(quote, item))}</strong></div>)}
      {!quote.items.length && <p className="empty-inline">Selecciona un servicio e indica la superficie para preparar los conceptos.</p>}
      <div className="document-total">{commercialSummaryRows(quote, data.totals).map(row => <div key={row.key} className={row.key === 'total' ? 'grand-total' : ''}><span>{row.label}</span><strong>{calculationError ? 'Pendiente' : money(row.value)}</strong></div>)}</div>
      <div className="document-terms">{data.conditions.map(([title, value]) => <section key={title}><h3>{title}</h3><p>{value}</p></section>)}</div>
      {quote.photos.length > 0 && <section className="document-evidence"><h3>Fotografías del trabajo</h3><div className="photo-strip">{quote.photos.map((src, index) => <img key={index} src={src} width="120" height="90" alt={`Evidencia del documento ${index + 1}`} loading="lazy" />)}</div></section>}
      {acceptance.kind === 'accepted' && <section className="document-acceptance"><h3>Firma de demostración</h3><img src={acceptance.signature} width="200" height="90" alt="Trazo de demostración del cliente" /><p>Simulación en memoria. No constituye una aceptación real.</p></section>}
      {acceptance.kind === 'changed' && <p className="document-changed">El contenido cambió. La firma anterior de demostración ya no corresponde a este documento.</p>}
      <footer className="paper-footer">Datos, tarifas e impuesto sintéticos. Documento de demostración sin oferta comercial.</footer>
    </article>
  );
}
