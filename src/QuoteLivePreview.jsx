import React from 'react';
import CommercialQuoteDocument from './CommercialQuoteDocument.jsx';

export default function QuoteLivePreview({ quote, totals, company, quotes, readiness, pending, onSelectTier }) {
  const ready = !pending && !totals.invalid && readiness?.financialValid !== false && (quote.items || []).some(item => String(item.description || '').trim());
  return <aside className="cotiq-live-preview cq-document-stage" aria-labelledby="live-preview-title">
    <header className="cq-document-caption"><h2 id="live-preview-title">Así la verá tu cliente</h2><span>Vista previa del documento</span></header>
    {ready
      ? <CommercialQuoteDocument documentId="live-quote-document" quote={quote} company={company} quotes={quotes} onSelectTier={onSelectTier} />
      : <div className="cq-document-empty" role="status">
          <div className="cq-empty-card-inner">
            <span className="cq-empty-document-badge">{quote.type || 'Cotización'}</span>
            <h3>{pending ? 'Completa la superficie y las cantidades' : 'Tu próxima cotización empieza aquí'}</h3>
            <p>
              {pending
                ? 'Los importes y condiciones se actualizarán automáticamente cuando la información sea válida.'
                : 'Selecciona un servicio con tu tarifa confirmada e introduce los metros cuadrados. El documento comercial se preparará en tiempo real.'}
            </p>
            {quote.clientName && (
              <div className="cq-empty-client-notice">
                <span>Preparada para</span>
                <strong>{quote.clientName}</strong>
              </div>
            )}
            <div className="cq-empty-skeleton" aria-hidden="true">
              <div className="cq-skeleton-header">
                <span className="cq-skeleton-line cq-skeleton-line--lg"></span>
                <span className="cq-skeleton-line cq-skeleton-line--sm"></span>
              </div>
              <div className="cq-skeleton-table">
                <div className="cq-skeleton-row cq-skeleton-row--head"></div>
                <div className="cq-skeleton-row"></div>
                <div className="cq-skeleton-row"></div>
              </div>
              <div className="cq-skeleton-footer">
                <span className="cq-skeleton-line cq-skeleton-line--md"></span>
              </div>
            </div>
          </div>
        </div>}
  </aside>;
}