import React from 'react';
import CommercialQuoteDocument from './CommercialQuoteDocument.jsx';

export default function QuoteLivePreview({ quote, totals, company, quotes, readiness, pending }) {
  const ready = !pending && !totals.invalid && readiness?.financialValid !== false && (quote.items || []).some(item => String(item.description || '').trim());
  return <aside className="cotiq-live-preview cq-document-stage" aria-labelledby="live-preview-title">
    <header className="cq-document-caption"><h2 id="live-preview-title">Así la verá tu cliente</h2><span>Vista previa del documento</span></header>
    {ready
      ? <CommercialQuoteDocument documentId="live-quote-document" quote={quote} company={company} quotes={quotes} />
      : <div className="cq-document-empty" role="status"><span>{quote.type || 'Cotización'}</span><h3>{pending ? 'Completa la superficie y las cantidades.' : 'Tu próxima cotización empieza aquí.'}</h3><p>{pending ? 'Los importes se actualizarán cuando los datos sean válidos.' : totals.invalid || 'Selecciona un servicio con tu tarifa confirmada e introduce los metros cuadrados. El documento se prepara automáticamente.'}</p>{quote.clientName && <p>Para {quote.clientName}</p>}</div>}
  </aside>;
}
