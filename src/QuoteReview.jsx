import React, { useEffect, useRef, useState } from 'react';
import { documentLineAmount, quoteTotals } from './quote-totals.js';
import { waterproofIssue } from './waterproofing.js';
import { trapDialogTab } from './dialog-focus.js';
import QuoteCommercialFields from './QuoteCommercialFields.jsx';
import {acceptanceStatus} from './quote-acceptance.js';
import { commercialDocumentData, commercialSummaryRows, documentIssuer, documentFolio } from './commercial-document.js';

const currency = value => Number(value).toLocaleString('es-MX', { style: 'currency', currency: 'MXN' });

export default function QuoteReview({ quote, company, quotes, onClose, onSave, onPdf, onClient, onShare, onChange, onSaveBusiness }) {
  const dialog = useRef(null);
  const [saving, setSaving] = useState(false);
  const [saveResult, setSaveResult] = useState('');
  const changeQuote=next=>{setSaveResult('');onChange(next);};
  useEffect(() => {
    const previous = document.activeElement;
    const element = dialog.current;
    element.showModal();
    return () => { element.close(); if (previous?.isConnected) previous.focus(); };
  }, []);
  const totals = quoteTotals(quote);
  const issue = waterproofIssue(quote) || totals.invalid;
  const readiness = commercialDocumentData(quote, company, quotes);
  const amount=readiness.financialValid?currency:()=> 'Pendiente';
  const issuer = documentIssuer(quote, company);
  const save = async () => {
    if (issue || saving) return;
    setSaving(true); setSaveResult('');
    try { setSaveResult(await onSave() ? 'saved' : 'error'); }
    catch { setSaveResult('error'); }
    finally { setSaving(false); }
  };
  return <dialog ref={dialog} tabIndex={-1} className="cotiq-review" aria-labelledby="quote-review-title" onKeyDown={trapDialogTab} onCancel={e => { e.preventDefault(); if (!saving) onClose(); }}>
    <header><div><h2 id="quote-review-title">Revisar cotización</h2><p>{quote.clientName || 'Sin cliente asignado'} · {documentFolio(quote) || 'Folio pendiente'}</p></div><button type="button" disabled={saving} onClick={onClose}>Volver al editor</button></header>
    {quote.waterproof?.preliminary && <p className="cotiq-waterproof-warning">Estimación preliminar. Requiere inspección; el importe no es definitivo.</p>}
    <section className={`cotiq-readiness${readiness.ready?'':' is-incomplete'}`} aria-live="polite"><strong>{readiness.ready ? 'Datos completos para emitir' : readiness.metadataComplete && readiness.missing.length===1 && !readiness.folioReserved ? 'Datos comerciales completos · falta guardar esta versión' : 'Borrador: revisa los datos pendientes'}</strong>{!readiness.ready && <ul>{readiness.missing.map(message=><li key={message}>{message}</li>)}</ul>}{!readiness.folioReserved && <p>Guarda para reservar el folio en este navegador. Repetir Guardar actualiza este mismo documento.</p>}</section>
    {quote.clientAcceptance && <p role="status">{acceptanceStatus(quote).message}</p>}
    <fieldset disabled={saving}>
    <section className="cotiq-review-customer" aria-label="Emisor y emisión"><strong>{issuer.name || 'Emisor pendiente de confirmar'}</strong>{issuer.phone && <span>{issuer.phone}</span>}{issuer.email && <span>{issuer.email}</span>}<span>{documentFolio(quote) || 'Folio pendiente'} · {quote.date || 'Fecha pendiente'}{quote.validityDays ? ` · Vigencia: ${quote.validityDays} días naturales` : ''}</span></section>
    <QuoteCommercialFields quote={quote} company={company} quotes={quotes} onChange={changeQuote} onSaveBusiness={onSaveBusiness} />
    <div className="cotiq-review-customer"><strong>{quote.clientName || 'Sin cliente asignado'}</strong>{quote.clientPhone && <span>{quote.clientPhone}</span>}{quote.projectLocation && <span>{quote.projectLocation}</span>}</div>
    <div className="cotiq-review-lines">{(quote.items || []).map(item => <div key={item.id}><span><strong>{item.description}</strong><small>{item.quantity} {item.unit} × {amount(item.unitPrice)}</small></span><strong>{amount(documentLineAmount(quote, item))}</strong></div>)}</div>
    {quote.projectNote && <p className="cotiq-review-project-note"><strong>Nota del trabajo</strong>{quote.projectNote}</p>}
    <dl className="cotiq-review-totals">{commercialSummaryRows(quote,totals).map(row=><div key={row.key} className={row.key==='total'?'cotiq-review-total':undefined}><dt>{row.label}</dt><dd>{amount(row.value)}</dd></div>)}</dl>
    <section aria-label="Alcance y condiciones del documento">
      {readiness.inclusions && <p>{readiness.inclusions}</p>}
      {readiness.conditions.map(([label,value])=><p key={label}><strong>{label}: </strong>{value}</p>)}
    </section>
    <details><summary>Opciones de presentación</summary>
      <label><input type="checkbox" checked={Boolean(quote.requestAcceptance)} onChange={e=>changeQuote({...quote,requestAcceptance:e.target.checked})} />Incluir espacios de aceptación en el documento</label>
      {issuer.clabe && <label><input type="checkbox" checked={Boolean(quote.includePaymentQr)} onChange={e=>changeQuote({...quote,includePaymentQr:e.target.checked})} />Incluir QR de CLABE mediante el servicio externo existente (comparte la CLABE con ese proveedor)</label>}
    </details></fieldset>
    <p className="cotiq-review-note">WhatsApp comparte un resumen. Descarga el PDF para adjuntar el documento completo; no se crea un enlace público.</p>
    {issue && <p role="alert" className="cotiq-template-error">{issue}</p>}
    {saveResult === 'saved' && <p role="status" className="cotiq-review-note">Documento guardado en este dispositivo.</p>}
    {saveResult === 'error' && <p role="alert" className="cotiq-template-error">No se guardó el documento. Revisa el espacio disponible y mantén esta ventana abierta para volver a intentar.</p>}
    <footer><button type="button" disabled={saving} onClick={save}>{saving ? 'Guardando…' : 'Guardar'}</button><button type="button" disabled={saving} onClick={onPdf}>Ver PDF</button><button type="button" disabled={saving} onClick={onShare}>Compartir por WhatsApp</button><button type="button" disabled={saving} onClick={onClient}>Revisión y aceptación del cliente</button></footer>
  </dialog>;
}
