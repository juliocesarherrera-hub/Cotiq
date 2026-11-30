import React from 'react';
import { documentLineAmount } from './quote-totals.js';
import { commercialDocumentData, commercialSummaryRows } from './commercial-document.js';
import './commercial-document.css';
import { acceptanceStatus } from './quote-acceptance.js';
import { findMatchingBenchmark } from './material-calculator.js';

const currency = amount => Number(amount).toLocaleString('es-MX', { style: 'currency', currency: 'MXN', minimumFractionDigits: 2 });

export default function CommercialQuoteDocument({ quote, company, quotes = [], qrUrl, documentId = 'pdf-content', onSelectTier }) {
  const acceptance = acceptanceStatus(quote);
  const clientSignatureLabel = acceptance.kind === 'legacy'
    ? 'Firma histórica, sin versión verificada'
    : acceptance.signature
      ? 'Aceptación del cliente'
      : 'Firma del cliente en papel';

  const { ready, missing, preliminary, folio, issuer, totals, conditions, financialValid, inclusions, lines } = commercialDocumentData(quote, company, quotes);
  const amount = financialValid ? currency : () => 'Pendiente';

  const comparisonOptions = quote.waterproof?.comparisonOptions || [];
  const surplusNote = quote.waterproof?.surplusNote || '';
  const activeBenchmarkId = quote.waterproof?.template
    ? (quote.waterproof.template.benchmarkOrigin?.serviceId || findMatchingBenchmark(quote.waterproof.template)?.id)
    : null;
  const isInteractive = typeof onSelectTier === 'function';

  return (
    <article id={documentId} className="commercial-document cotiq-document-preview">
      {!ready && (
        <section className="commercial-status">
          <strong>BORRADOR · NO LISTO PARA EMITIR</strong>
          <p>Pendiente: {missing.join('; ')}.</p>
        </section>
      )}
      {preliminary && (
        <section className="commercial-status commercial-preliminary">
          <strong>ESTIMACIÓN PRELIMINAR · REQUIERE INSPECCIÓN</strong>
          <p>El importe no es definitivo. Las condiciones pendientes deben revisarse antes de confirmar el trabajo.</p>
        </section>
      )}

      <header className="commercial-heading">
        <div className="commercial-issuer">
          {issuer.logo && <img src={issuer.logo} width="160" height="64" alt="Logotipo del negocio emisor" />}
          <h1>{issuer.name || 'Emisor pendiente de confirmar'}</h1>
          {issuer.tagline && <p>{issuer.tagline}</p>}
          {issuer.phone && <p>Tel. {issuer.phone}</p>}
          {issuer.email && <p>{issuer.email}</p>}
          {issuer.address && <p>{issuer.address}</p>}
          {issuer.rfc && <p>RFC: {issuer.rfc}</p>}
        </div>
        <div className="commercial-reference">
          <h2>{preliminary ? 'Estimación preliminar' : quote.type || 'Cotización'}</h2>
          <dl>
            <div><dt>Folio</dt><dd>{folio || 'Pendiente'}</dd></div>
            <div><dt>Fecha</dt><dd>{quote.date || 'Pendiente'}</dd></div>
            {quote.validityDays && <div><dt>Vigencia</dt><dd>{quote.validityDays} días naturales</dd></div>}
          </dl>
        </div>
      </header>

      <section className="commercial-customer">
        <h3>Preparada para</h3>
        <strong>{quote.clientName || 'Cliente pendiente de confirmar'}</strong>
        {quote.clientContact && <p>Contacto: {quote.clientContact}</p>}
        {quote.clientPhone && <p>{quote.clientPhone}</p>}
        {quote.clientEmail && <p>{quote.clientEmail}</p>}
        {quote.clientRfc && <p>RFC: {quote.clientRfc}</p>}
        {quote.projectLocation && <p>Trabajo: {quote.projectLocation}</p>}
      </section>

      {inclusions && !lines.some(item => item.offering) && <p className="commercial-inclusions">{inclusions}</p>}

      <table className="commercial-lines" role="table" aria-colcount={4}>
        <thead>
          <tr>
            <th scope="col">Concepto</th>
            <th scope="col">Cantidad</th>
            <th scope="col">Precio unitario</th>
            <th scope="col">Importe</th>
          </tr>
        </thead>
        <tbody>
          {lines.map((item, index) => (
            <tr key={item.id || index} role="row">
              <td role="cell" aria-colindex={1}>
                <strong className="commercial-item-title">{item.description || 'Concepto pendiente'}</strong>
                {item.offering && <span className="commercial-offering">{item.offering}</span>}
                {item.offeringNote && <span className="commercial-offering-note">{item.offeringNote}</span>}
                <small className="commercial-mobile-unit">{item.quantity} {item.unit} × {amount(item.unitPrice || 0)}</small>
              </td>
              <td role="cell" aria-colindex={2}>{item.quantity} {item.unit}</td>
              <td role="cell" aria-colindex={3}>{amount(item.unitPrice || 0)}</td>
              <td role="cell" aria-colindex={4}>{amount(documentLineAmount(quote, item))}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <section className="commercial-summary">
        <dl>
          {commercialSummaryRows(quote, totals).map(row => (
            <div key={row.key} className={row.key === 'total' ? 'commercial-total' : undefined}>
              <dt>{row.label}</dt>
              <dd>{amount(row.value)}</dd>
            </div>
          ))}
        </dl>
      </section>

      {surplusNote && (
        <section className="commercial-condition">
          <h3>Beneficio adicional incluido</h3>
          <p>{surplusNote}</p>
        </section>
      )}

      {comparisonOptions.length > 0 && (
        <section className="cotiq-doc-comparison" aria-label="Comparativa de sistemas de impermeabilización">
          <div className="cotiq-doc-comparison-head">
            <h4>Comparativa de sistemas para tu superficie ({quote.waterproof?.area} m²)</h4>
            <p>
              {isInteractive
                ? 'Haz clic en cualquiera de las opciones para aplicarla como sistema principal:'
                : 'Opciones alternativas evaluadas para el mismo metraje (el total principal corresponde al sistema seleccionado arriba):'}
            </p>
          </div>
          <div className="cotiq-doc-comparison-grid">
            {comparisonOptions.map(opt => {
              const isSelectedBase = activeBenchmarkId === opt.serviceId;
              const interactiveProps = isInteractive
                ? {
                    role: 'button',
                    tabIndex: isSelectedBase ? -1 : 0,
                    'aria-pressed': isSelectedBase,
                    style: { cursor: isSelectedBase ? 'default' : 'pointer' },
                    onClick: () => {
                      if (!isSelectedBase) onSelectTier(opt.serviceId);
                    },
                    onKeyDown: (e) => {
                      if (!isSelectedBase && (e.key === 'Enter' || e.key === ' ')) {
                        e.preventDefault();
                        onSelectTier(opt.serviceId);
                      }
                    }
                  }
                : {};

              return (
                <div
                  key={opt.serviceId}
                  {...interactiveProps}
                  className={`cotiq-doc-tier-card ${opt.recommended ? 'is-recommended' : ''} ${isSelectedBase ? 'is-selected-base' : ''}`}
                >
                  <div className="cotiq-doc-tier-top">
                    <span className="cotiq-doc-tier-badge">
                      {opt.recommended ? '★ Recomendada' : opt.tierLabel}
                    </span>
                    {isSelectedBase && <span className="cotiq-doc-tier-current">Cotizada</span>}
                  </div>
                  <strong>{opt.title}</strong>
                  <small>{opt.highlight}</small>
                  <small>Garantía: <b>{opt.warrantyYears} años</b> · {currency(opt.unitRate)} / m²</small>
                  <div className="cotiq-doc-tier-price">
                    <span>{currency(opt.total)}</span>
                    <small>{quote.includeIVA ? 'IVA incluido' : 'Subtotal MXN'}</small>
                  </div>
                  {isInteractive && !isSelectedBase && (
                    <small style={{ color: '#059669', fontWeight: 600, marginTop: '6px', display: 'block' }}>
                      Seleccionar este sistema →
                    </small>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {conditions.map(([title, value]) => (
        <section className="commercial-condition" key={title}>
          <h3>{title}</h3>
          <p>{value}</p>
        </section>
      ))}

      {issuer.clabe && (
        <section className="commercial-condition">
          <h3>Datos de pago confirmados</h3>
          {issuer.bankHolder && <p>Titular: {issuer.bankHolder}</p>}
          {issuer.bank && <p>Banco: {issuer.bank}</p>}
          <p>CLABE: {issuer.clabe}</p>
          {quote.includePaymentQr && qrUrl && <img src={qrUrl} width="96" height="96" alt="QR de CLABE, servicio externo" />}
        </section>
      )}

      {quote.photos?.length > 0 && (
        <section className="commercial-photos">
          <h3>Evidencia fotográfica</h3>
          <div>
            {quote.photos.map((photo, index) => {
              const imgSrc = typeof photo === 'string' ? photo : (photo?.dataUrl || photo?.url || photo?.src || '');
              const captionText = (typeof photo === 'object' && photo?.caption) ? photo.caption : `Fotografía ${index + 1}`;
              return (
                <figure key={photo?.id || index}>
                  <img src={imgSrc} width="300" height="190" alt={`${documentId === 'live-quote-document' ? 'Fotografía del documento' : 'Evidencia'} ${index + 1}`} />
                  <figcaption style={{ whiteSpace: 'pre-line', lineHeight: 1.4 }}>{captionText}</figcaption>
                </figure>
              );
            })}
          </div>
        </section>
      )}

      {acceptance.kind !== 'unsigned' && (
        <section className="commercial-condition">
          <h3>Aceptación</h3>
          <p>{acceptance.message}</p>
          {acceptance.kind === 'accepted' && (
            <>
              <p>{quote.clientAcceptance.consentText}</p>
              <p>Referencia SHA-256: {quote.clientAcceptance.sha256}</p>
              <p>Registro local, sin verificación de identidad ni certificación jurídica.</p>
            </>
          )}
        </section>
      )}

      {(quote.signatureIssuer || acceptance.signature || quote.requestAcceptance) && (
        <section className="commercial-signatures">
          {[
            ['Emisor', quote.signatureIssuer, issuer.name],
            [clientSignatureLabel, acceptance.signature, quote.clientName]
          ]
            .filter(([, signature]) => signature || quote.requestAcceptance)
            .map(([label, signature, name]) => (
              <div key={label}>
                {signature ? <img src={signature} width="180" height="70" alt={label} /> : <div className="commercial-signature-space" />}
                <strong>{name}</strong>
                <p>{label}</p>
              </div>
            ))}
        </section>
      )}

      <footer className="commercial-footer">
        {folio || 'Borrador sin folio'} · {issuer.name || 'Emisor pendiente'}
        {!ready ? ' · Borrador' : preliminary ? ' · Importe sujeto a inspección' : ''}
      </footer>
    </article>
  );
}