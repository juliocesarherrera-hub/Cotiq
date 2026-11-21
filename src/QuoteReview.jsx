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
  const [editAll,setEditAll] = useState(false);
  const [pendingFields] = useState(()=>documentReadiness(quote,company,quotes).missing);
  const showField = (...messages) => editAll || messages.some(message=>pendingFields.includes(message));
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
    <section className={`cotiq-readiness${readiness.ready?'':' is-incomplete'}`} aria-live="polite"><strong>{readiness.ready ? readiness.preliminary?'Estimación preliminar lista para revisar':'Datos completos para emitir' : 'Borrador: completa estos datos antes de emitir'}</strong>{!readiness.ready && <><ul>{readiness.missing.map(message=><li key={message}>{message}</li>)}</ul><p>Los datos pendientes se identificarán como borrador en el PDF.</p></>}{!readiness.metadataComplete && !metadataOpen && <button type="button" disabled={saving} onClick={()=>{setEditAll(false);setMetadataOpen(true);}}>Completar datos pendientes</button>}</section>
    <fieldset disabled={saving}>
    <section className="cotiq-review-customer" aria-label="Emisor y emisión"><strong>{issuer.name || 'Emisor pendiente de confirmar'}</strong>{issuer.phone && <span>{issuer.phone}</span>}{issuer.email && <span>{issuer.email}</span>}<span>{documentFolio(quote) || 'Folio pendiente'} · {quote.date || 'Fecha pendiente'}{quote.validityDays ? ` · Vigencia: ${quote.validityDays} días naturales` : ''}</span></section>
    <button type="button" aria-expanded={metadataOpen} onClick={()=>{setEditAll(true);setMetadataOpen(true);}}>Editar datos particulares</button>
    {metadataOpen && <section aria-label="Datos pendientes de emisión"><h3>{editAll?'Datos particulares de esta cotización':'Completa únicamente lo pendiente'}</h3><div className="cotiq-issue-fields">
      {showField('Folio comercial legible (hasta 32 caracteres)','Folio distinto al de otras cotizaciones de este dispositivo') && <label>Folio comercial<input name="commercialFolio" value={documentFolio(quote)} maxLength={32} onChange={e=>changeQuote({...quote,folio:e.target.value})} /></label>}
      {showField('Vigencia confirmada en días') && <label>Vigencia confirmada (días)<input name="commercialValidity" inputMode="numeric" value={quote.validityDays || ''} onChange={e=>changeQuote({...quote,validityDays:e.target.value})} /></label>}
      {showField('Fecha de emisión válida (por ejemplo, 21 nov 2026)') && <label>Fecha de emisión<input name="commercialDate" value={quote.date || ''} onChange={e=>changeQuote({...quote,date:e.target.value})} /></label>}
      {showField('Nombre del cliente') && <label>Nombre del cliente<input name="documentClient" autoComplete="name" value={quote.clientName || ''} onChange={e=>changeQuote({...quote,clientName:e.target.value})} /></label>}
      {[['name','Nombre del negocio emisor','Nombre del negocio emisor'],['phone','Teléfono del negocio','Teléfono o correo del negocio'],['email','Correo del negocio','Teléfono o correo del negocio']].filter(([, ,message])=>showField(message)).map(([key,label])=><label key={key}>{label}<input name={`issuer-${key}`} type={key==='email'?'email':key==='phone'?'tel':'text'} value={issuer[key] || ''} onChange={e=>changeQuote({...quote,issuerSnapshot:{...issuer,[key]:e.target.value}})} /></label>)}
    </div>{(!readiness.folio || readiness.duplicateFolio) && <button type="button" onClick={()=>changeQuote({...quote,folio:nextDocumentFolio(quotes || [])})}>Asignar siguiente folio local</button>}
    {editAll && <><button type="button" onClick={()=>{if(window.confirm('¿Reemplazar el emisor de esta cotización por los datos actuales de Mi Empresa?'))changeQuote({...quote,issuerSnapshot:structuredClone(company || {})});}}>Reemplazar emisor con Mi Empresa</button><p>No cambia otros documentos ni sus tarifas.</p></>}
    <button type="button" onClick={()=>setMetadataOpen(false)}>Listo, volver a la revisión</button></section>}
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
    <footer><button type="button" disabled={saving} onClick={save}>{saving ? 'Guardando…' : 'Guardar'}</button><button type="button" disabled={saving} onClick={onPdf}>Ver PDF</button><button type="button" disabled={saving} onClick={onShare}>Compartir por WhatsApp</button><button type="button" disabled={saving} onClick={onClient}>Vista de cliente</button></footer>
  </dialog>;
}
