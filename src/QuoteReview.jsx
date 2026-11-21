import React, { useEffect, useRef, useState } from 'react';
import { documentLineAmount, quoteTotals } from './quote-totals.js';
import { waterproofIssue } from './waterproofing.js';
import { trapDialogTab } from './dialog-focus.js';
import { commercialDocumentData, commercialSummaryRows, documentReadiness, documentIssuer, documentFolio, nextDocumentFolio } from './commercial-document.js';

const currency = value => Number(value).toLocaleString('es-MX', { style: 'currency', currency: 'MXN' });

export default function QuoteReview({ quote, company, quotes, onClose, onSave, onPdf, onClient, onShare, onChange }) {
  const dialog = useRef(null);
  const [saving, setSaving] = useState(false);
  const [saveResult, setSaveResult] = useState('');
  const [metadataOpen,setMetadataOpen] = useState(()=>!documentReadiness(quote,company,quotes).metadataComplete);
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
    <section className={`cotiq-readiness${readiness.ready?'':' is-incomplete'}`} aria-live="polite"><strong>{readiness.ready ? readiness.preliminary?'Estimación preliminar lista para revisar':'Datos completos para emitir' : 'Borrador: completa estos datos antes de emitir'}</strong>{!readiness.ready && <ul>{readiness.missing.map(message=><li key={message}>{message}</li>)}</ul>}<p>Los datos pendientes se identificarán como borrador en el PDF.</p></section>
    <fieldset disabled={saving}><details open={metadataOpen} onToggle={e=>setMetadataOpen(e.currentTarget.open)}><summary>Datos de emisión y contacto</summary><div className="cotiq-issue-fields">
      <label>Folio comercial<input name="commercialFolio" value={documentFolio(quote)} maxLength={32} onChange={e=>changeQuote({...quote,folio:e.target.value})} /></label>
      <label>Vigencia confirmada (días)<input name="commercialValidity" inputMode="numeric" value={quote.validityDays || ''} onChange={e=>changeQuote({...quote,validityDays:e.target.value})} /></label>
      <label>Fecha de emisión<input name="commercialDate" value={quote.date || ''} onChange={e=>changeQuote({...quote,date:e.target.value})} /></label>
      <label>Nombre del cliente<input name="documentClient" value={quote.clientName || ''} onChange={e=>changeQuote({...quote,clientName:e.target.value})} /></label>
      {[['name','Nombre del negocio emisor'],['phone','Teléfono del negocio'],['email','Correo del negocio']].map(([key,label])=><label key={key}>{label}<input name={`issuer-${key}`} value={issuer[key] || ''} onChange={e=>changeQuote({...quote,issuerSnapshot:{...issuer,[key]:e.target.value}})} /></label>)}
    </div>{!readiness.folio && <button type="button" onClick={()=>changeQuote({...quote,folio:nextDocumentFolio(quotes || [])})}>Asignar siguiente folio local</button>}<button type="button" onClick={()=>changeQuote({...quote,issuerSnapshot:structuredClone(company || {})})}>Usar datos actuales de Mi Empresa</button><p>Actualiza solo el emisor de este documento. No cambia sus tarifas ni condiciones.</p></details>
    <div className="cotiq-review-customer"><strong>{quote.clientName || 'Sin cliente asignado'}</strong>{quote.clientPhone && <span>{quote.clientPhone}</span>}{quote.projectLocation && <span>{quote.projectLocation}</span>}</div>
    <div className="cotiq-review-lines">{(quote.items || []).map(item => <div key={item.id}><span><strong>{item.description}</strong><small>{item.quantity} {item.unit} × {amount(item.unitPrice)}</small></span><strong>{amount(documentLineAmount(quote, item))}</strong></div>)}</div>
    {quote.projectNote && <p className="cotiq-review-project-note"><strong>Nota del trabajo</strong>{quote.projectNote}</p>}
    <dl className="cotiq-review-totals">{commercialSummaryRows(quote,totals).map(row=><div key={row.key} className={row.key==='total'?'cotiq-review-total':undefined}><dt>{row.label}</dt><dd>{amount(row.value)}</dd></div>)}</dl>
    <details><summary>Alcance y condiciones del documento</summary>
      {readiness.conditions.map(([label,value])=><p key={label}><strong>{label}: </strong>{value}</p>)}
      <label>Vigencia (días), si deseas definirla<input name="reviewValidity" inputMode="numeric" disabled={saving} value={quote.validityDays || ''} onChange={e => { setSaveResult(''); changeQuote({ ...quote, validityDays: e.target.value }); }} /></label>
      <label><input type="checkbox" checked={Boolean(quote.requestAcceptance)} onChange={e=>changeQuote({...quote,requestAcceptance:e.target.checked})} />Incluir espacios de aceptación en el documento</label>
      {issuer.clabe && <label><input type="checkbox" checked={Boolean(quote.includePaymentQr)} onChange={e=>changeQuote({...quote,includePaymentQr:e.target.checked})} />Incluir QR de CLABE mediante el servicio externo existente (comparte la CLABE con ese proveedor)</label>}
    </details></fieldset>
    <p className="cotiq-review-note">WhatsApp comparte un resumen. Descarga el PDF para adjuntar el documento completo; no se crea un enlace público.</p>
    {issue && <p role="alert" className="cotiq-template-error">{issue}</p>}
    {saveResult === 'saved' && <p role="status" className="cotiq-review-note">Documento guardado en este dispositivo.</p>}
    {saveResult === 'error' && <p role="alert" className="cotiq-template-error">No se guardó el documento. Revisa el espacio disponible y mantén esta ventana abierta para volver a intentar.</p>}
    <footer><button type="button" disabled={saving} onClick={save}>{saving ? 'Guardando…' : 'Guardar'}</button><button type="button" disabled={saving} onClick={onPdf}>Ver PDF</button><button type="button" disabled={saving} onClick={onShare}>Compartir por WhatsApp</button><button type="button" disabled={saving} onClick={onClient}>Vista de cliente</button></footer>
  </dialog>;
}
