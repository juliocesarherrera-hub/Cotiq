import React, { useEffect, useRef, useState } from 'react';
import { documentLineAmount } from './quote-totals.js';

const currency = amount => Number(amount).toLocaleString('es-MX', { style: 'currency', currency: 'MXN' });

export default function QuoteLivePreview({ quote, totals, companyName, readiness, pending, onReview, onClient, extrasEditor, attachments }) {
  const documentRef = useRef(null);
  const [fitsViewport, setFitsViewport] = useState(false);
  useEffect(()=>{
    const element=documentRef.current;
    const measure=()=>setFitsViewport(element.getBoundingClientRect().height <= window.innerHeight - 104);
    const observer=new ResizeObserver(measure);
    observer.observe(element);window.addEventListener('resize',measure);measure();
    return ()=>{observer.disconnect();window.removeEventListener('resize',measure);};
  },[]);
  const lines = quote.items || [];
  const visibleLines = extrasEditor ? lines.filter(item=>!item.waterproofManaged || item.id===`${quote.waterproof?.groupId}:base`) : lines;
  const ready = !pending && !totals.invalid && readiness?.financialValid !== false && lines.some(item => String(item.description || '').trim() || Number(item.unitPrice) > 0);
  return <aside ref={documentRef} className={`cotiq-live-preview${fitsViewport?' cotiq-preview-pinned':''}`} aria-labelledby="live-preview-title">
    <div className="cotiq-document-top"><span>Documento en preparación</span><span>{quote.waterproof?.preliminary ? 'Preliminar' : readiness?.ready?'Datos completos':'Borrador'}</span></div>
    <div className="cotiq-document-heading"><p>{companyName || 'Tu negocio'}</p><h2 id="live-preview-title">{quote.type || 'Cotización'}</h2><span>{readiness?.folio || 'Folio pendiente'}</span></div>
    <button type="button" className="cotiq-document-client" onClick={onClient}><span>Preparada para</span><strong>{quote.clientName || 'Agregar cliente'}</strong></button>
    {quote.waterproof?.preliminary && <p className="cotiq-document-warning">Sujeta a inspección. El importe no es definitivo.</p>}
    {!ready && <p className="cotiq-document-empty" role="status">{pending ? 'Completa la superficie y las cantidades para actualizar el documento.' : totals.invalid || 'Elige un servicio y escribe los m². Aquí verás tu cotización.'}</p>}
    {ready && <>
      <div className="cotiq-document-lines">{visibleLines.map(item => <div key={item.id}><span><strong>{item.description || 'Partida sin descripción'}</strong><small>{item.quantity} {item.unit} × {currency(item.unitPrice)}</small></span><strong>{currency(documentLineAmount(quote, item))}</strong></div>)}</div>
    </>}
    {extrasEditor}
    {attachments}
    {ready && <>
      {quote.scope && <div className="cotiq-document-scope"><h3>Alcance incluido</h3><p>{quote.scope}</p></div>}
      {quote.projectNote && <div className="cotiq-document-scope"><h3>Nota del trabajo</h3><p>{quote.projectNote}</p></div>}
    </>}
    <dl className="cotiq-document-totals"><div><dt>Subtotal</dt><dd>{ready ? currency(totals.grossSubtotal) : 'Pendiente'}</dd></div>{ready && totals.discountVal > 0 && <div><dt>Descuento ({quote.discount}%)</dt><dd>−{currency(totals.discountVal)}</dd></div>}<div><dt>Impuesto{ready ? ` (${totals.taxPercent}%)` : ''}</dt><dd>{ready ? currency(totals.ivaVal) : 'Pendiente'}</dd></div><div className="cotiq-document-total"><dt>Total <small>MXN</small></dt><dd aria-live="polite">{ready ? currency(totals.totalVal) : 'Sin calcular'}</dd></div></dl>
    <button type="button" className="cotiq-document-review" onClick={onReview}>Revisar cotización <span aria-hidden="true">→</span></button>
    <p className="cotiq-document-footnote">Revisa antes de guardar o compartir.</p>
  </aside>;
}
