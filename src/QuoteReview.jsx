import React, { useCallback, useEffect, useRef, useState } from 'react';
import { quoteTotals } from './quote-totals.js';
import CommercialQuoteDocument from './CommercialQuoteDocument.jsx';
import { waterproofIssue } from './waterproofing.js';
import { trapDialogTab } from './dialog-focus.js';
import QuoteCommercialFields from './QuoteCommercialFields.jsx';
import QuoteIssueSummary from './QuoteIssueSummary.jsx';
import { acceptanceStatus, canAcceptDocument } from './quote-acceptance.js';
import './quote-review-finish.css';
import { commercialDocumentData, documentIssuer, documentFolio } from './commercial-document.js';


export default function QuoteReview({ quote, company, quotes, onClose, onSave, onPdf, onClient, onShare, onChange, onSaveBusiness, onSignIssuer }) {
  const dialog = useRef(null);
  const [saving, setSaving] = useState(false);
  const [saveResult, setSaveResult] = useState('');
  const [validityPending, setValidityPending] = useState(false);
  const handleValidityPending = useCallback(pending => { setValidityPending(pending); if (pending) setSaveResult(''); }, []);
  const changeQuote = next => { setSaveResult(''); onChange(next); };
  useEffect(() => {
    const previous = document.activeElement;
    const element = dialog.current;
    element.showModal();
    return () => { element.close(); if (previous?.isConnected) previous.focus(); };
  }, []);
  const totals = quoteTotals(quote);
  const issue = waterproofIssue(quote) || totals.invalid;
  const readiness = commercialDocumentData(quote, company, quotes);
  const issuer = documentIssuer(quote, company);
  const readyLabel = quote.waterproof?.preliminary ? 'Estimación preliminar lista para compartir' : 'Lista para emitir';
  const savedVersion = canAcceptDocument(quote, quotes || []);
  const save = async () => {
    if (issue || saving || validityPending) return false;
    setSaving(true); setSaveResult('');
    try { const saved = Boolean(await onSave()); setSaveResult(saved ? 'saved' : 'error'); return saved; }
    catch { setSaveResult('error'); return false; }
    finally { setSaving(false); }
  };
  const openClient = async () => {
    if (saving || validityPending || !readiness.metadataComplete || !readiness.financialValid || issue) return;
    if (!savedVersion && !await save()) return;
    onClient();
  };
  return <dialog ref={dialog} tabIndex={-1} className="cotiq-review cq-review-page" aria-labelledby="quote-review-title" onKeyDown={trapDialogTab} onCancel={event => { event.preventDefault(); if (!saving) onClose(); }}>
    <header className="cq-review-heading"><div><h2 id="quote-review-title">Revisar cotización</h2><p>{quote.clientName || 'Sin cliente asignado'} · {documentFolio(quote) || 'Folio pendiente'}</p></div><button type="button" disabled={saving} onClick={onClose}>Volver al editor</button></header>
    <div className="cq-review-layout">
      <section className="cq-review-document" aria-label="Documento para revisar"><CommercialQuoteDocument documentId="review-quote-document" quote={quote} company={company} quotes={quotes} /></section>
      <aside className="cq-review-actions">
        <section className={'cotiq-readiness' + (readiness.ready ? '' : ' is-incomplete')} aria-live="polite"><strong>{readiness.ready ? readyLabel : readiness.metadataComplete && readiness.missing.length === 1 && !readiness.folioReserved ? 'Datos completos · falta guardar esta versión' : 'Borrador: revisa los datos pendientes'}</strong>{!readiness.ready && <ul>{readiness.missing.map(message => <li key={message}>{message}</li>)}</ul>}{!readiness.folioReserved && <p>Guarda para reservar el folio en este navegador. Repetir Guardar actualiza este mismo documento.</p>}</section>
        {quote.clientAcceptance && <p role="status">{acceptanceStatus(quote).message}</p>}
        {quote.waterproof?.preliminary && <p className="cotiq-waterproof-warning">Estimación preliminar. Requiere inspección; el importe no es definitivo.</p>}
        <fieldset disabled={saving}>
          <QuoteIssueSummary quote={quote} quotes={quotes} readiness={readiness} onChange={changeQuote} onPendingChange={handleValidityPending} />
          <QuoteCommercialFields quote={quote} company={company} quotes={quotes} onChange={changeQuote} onSaveBusiness={onSaveBusiness} />
        </fieldset>
        {issue && <p role="alert" className="cotiq-template-error">{issue}</p>}
        {saveResult === 'saved' && <p role="status" className="cq-save-result">Documento guardado en este dispositivo.</p>}
        {saveResult === 'error' && <p role="alert" className="cotiq-template-error">No se guardó el documento. Revisa el espacio disponible y mantén esta ventana abierta para volver a intentar.</p>}
        {validityPending && <p role="status">Confirma o cancela el cambio de vigencia antes de guardar, generar el PDF o presentar el documento.</p>}
        <footer className="cotiq-review-finish">
          <section className="cotiq-presentation-options" aria-labelledby="document-delivery-title"><h3 id="document-delivery-title">Documento y entrega</h3><p>Descarga el PDF o preséntalo aquí para aceptación digital.</p>
            {onSignIssuer && (
              <div className="cotiq-issuer-sign-row">
                <button
                  type="button"
                  disabled={saving || validityPending}
                  onClick={onSignIssuer}
                >
                  {quote.signatureIssuer ? '✓ Firma del emisor lista (cambiar)' : 'Firmar como emisor'}
                </button>
              </div>
            )}
            <label><input name="handwrittenSignatureSpaces" type="checkbox" disabled={saving || validityPending} checked={Boolean(quote.requestAcceptance)} onChange={event => changeQuote({ ...quote, requestAcceptance: event.target.checked })} />Incluir espacios para firmas manuscritas</label>
            <p>Opcional para imprimir y firmar en papel. No registra una aceptación digital.</p>
            {issuer.clabe && <details><summary>QR de pago opcional</summary><label><input name="paymentQr" type="checkbox" disabled={saving || validityPending} checked={Boolean(quote.includePaymentQr)} onChange={event => changeQuote({ ...quote, includePaymentQr: event.target.checked })} />Incluir QR de CLABE mediante el servicio externo existente (comparte la CLABE con ese proveedor)</label></details>}
          </section>
          <div className="cotiq-review-files"><button type="button" disabled={saving || validityPending} onClick={save}>{saving ? 'Guardando…' : 'Guardar'}</button><button type="button" disabled={saving || validityPending} onClick={onPdf}>Ver PDF</button><button type="button" disabled={saving || validityPending} onClick={onShare}>Compartir por WhatsApp</button></div>
          <p className="cotiq-review-note">WhatsApp comparte un resumen. Adjunta el PDF descargado para enviar el documento completo.</p>
          <section className="cotiq-review-client-action" aria-label="Presentar al cliente"><strong>Presenta la cotización a tu cliente</strong><p>{!readiness.metadataComplete || !readiness.financialValid ? 'Completa los datos pendientes para presentar una versión lista para firma. Puedes guardar un borrador sin firma.' : savedVersion ? 'Esta versión está guardada. El cliente revisará el presupuesto y sus condiciones antes de firmar.' : 'Al abrir la vista se guardará esta versión para vincular la firma al contenido exacto. Si falla, permanecerás aquí.'}</p><button type="button" disabled={saving || validityPending || !readiness.metadataComplete || !readiness.financialValid || Boolean(issue)} onClick={openClient}>Abrir vista para firma del cliente</button><p>En este dispositivo. El cliente firma personalmente; no se crea un enlace remoto.</p></section>
        </footer>
      </aside>
    </div>
  </dialog>;
}