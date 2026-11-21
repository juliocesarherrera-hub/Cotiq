import React, { useEffect, useRef, useState } from 'react';
import { documentLineAmount, quoteTotals } from './quote-totals.js';
import { waterproofIssue } from './waterproofing.js';
import { trapDialogTab } from './dialog-focus.js';

const currency = value => Number(value).toLocaleString('es-MX', { style: 'currency', currency: 'MXN' });

export default function QuoteReview({ quote, generalTerms, onClose, onSave, onPdf, onClient, onShare, onChange }) {
  const dialog = useRef(null);
  const [saving, setSaving] = useState(false);
  const [saveResult, setSaveResult] = useState('');
  useEffect(() => {
    const previous = document.activeElement;
    const element = dialog.current;
    element.showModal();
    return () => { element.close(); if (previous?.isConnected) previous.focus(); };
  }, []);
  const totals = quoteTotals(quote);
  const issue = waterproofIssue(quote) || totals.invalid;
  const save = async () => {
    if (issue || saving) return;
    setSaving(true); setSaveResult('');
    try { setSaveResult(await onSave() ? 'saved' : 'error'); }
    catch { setSaveResult('error'); }
    finally { setSaving(false); }
  };
  return <dialog ref={dialog} tabIndex={-1} className="cotiq-review" aria-labelledby="quote-review-title" onKeyDown={trapDialogTab} onCancel={e => { e.preventDefault(); if (!saving) onClose(); }}>
    <header><div><h2 id="quote-review-title">Revisar cotización</h2><p>{quote.clientName || 'Sin cliente asignado'} · {quote.id}</p></div><button type="button" disabled={saving} onClick={onClose}>Volver al editor</button></header>
    {quote.waterproof?.preliminary && <p className="cotiq-waterproof-warning">Estimación preliminar. Requiere inspección; el importe no es definitivo.</p>}
    <div className="cotiq-review-customer"><strong>{quote.clientName || 'Sin cliente asignado'}</strong>{quote.clientPhone && <span>{quote.clientPhone}</span>}{quote.projectLocation && <span>{quote.projectLocation}</span>}</div>
    <div className="cotiq-review-lines">{(quote.items || []).map(item => <div key={item.id}><span><strong>{item.description}</strong><small>{item.quantity} {item.unit} × {currency(item.unitPrice)}</small></span><strong>{currency(documentLineAmount(quote, item))}</strong></div>)}</div>
    {quote.projectNote && <p className="cotiq-review-project-note"><strong>Nota del trabajo</strong>{quote.projectNote}</p>}
    <dl className="cotiq-review-totals"><div><dt>Subtotal</dt><dd>{currency(totals.grossSubtotal)}</dd></div>{totals.discountVal > 0 && <div><dt>Descuento ({quote.discount}%)</dt><dd>−{currency(totals.discountVal)}</dd></div>}<div><dt>Impuesto ({totals.taxPercent}%)</dt><dd>{currency(totals.ivaVal)}</dd></div><div className="cotiq-review-total"><dt>Total</dt><dd>{currency(totals.totalVal)} MXN</dd></div></dl>
    <details><summary>Alcance y condiciones del documento</summary>
      {[
        ['Alcance', quote.scope], ['Garantía', quote.warrantyInfo], ['Exclusiones', quote.exclusions],
        ['Condiciones comerciales', quote.paymentMilestones], ['Plazo', quote.executionDays],
        ['Anticipo', quote.advancePercent !== '' && quote.advancePercent != null ? `${quote.advancePercent}%` : ''],
        ['Términos generales', quote.waterproof ? quote.waterproof.generalTerms : generalTerms]
      ].map(([label, value]) => <p key={label}><strong>{label}: </strong>{value || 'Sin definir'}</p>)}
      <label>Vigencia (días), si deseas definirla<input name="reviewValidity" inputMode="numeric" disabled={saving} value={quote.validityDays || ''} onChange={e => { setSaveResult(''); onChange({ ...quote, validityDays: e.target.value }); }} /></label>
    </details>
    <p className="cotiq-review-note">WhatsApp comparte un resumen. Descarga el PDF para adjuntar el documento completo; no se crea un enlace público.</p>
    {issue && <p role="alert" className="cotiq-template-error">{issue}</p>}
    {saveResult === 'saved' && <p role="status" className="cotiq-review-note">Documento guardado en este dispositivo.</p>}
    {saveResult === 'error' && <p role="alert" className="cotiq-template-error">No se guardó el documento. Revisa el espacio disponible y mantén esta ventana abierta para volver a intentar.</p>}
    <footer><button type="button" disabled={saving} onClick={save}>{saving ? 'Guardando…' : 'Guardar'}</button><button type="button" disabled={saving} onClick={onPdf}>Ver PDF</button><button type="button" disabled={saving} onClick={onShare}>Compartir por WhatsApp</button><button type="button" disabled={saving} onClick={onClient}>Vista de cliente</button></footer>
  </dialog>;
}
