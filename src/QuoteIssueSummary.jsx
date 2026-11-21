import React,{useEffect,useRef,useState} from 'react';
import {documentFolio,nextDocumentFolio} from './commercial-document.js';

export default function QuoteIssueSummary({quote,quotes,readiness,onChange,onPendingChange}) {
  const missing=readiness.metadataFields.includes('validityDays');
  const [editing,setEditing]=useState(missing),[days,setDays]=useState(String(quote.validityDays||'')),[error,setError]=useState('');
  const editButton=useRef(null);
  const pending=editing&&days!==String(quote.validityDays||'');
  useEffect(()=>{onPendingChange(pending);},[pending,onPendingChange]);
  const confirm=()=>{
    if(!/^\d+$/.test(days)||Number(days)<1||Number(days)>3650){setError('Confirma una vigencia entre 1 y 3650 días enteros.');return;}
    onChange({...quote,validityDays:String(Number(days))});setEditing(false);setError('');editButton.current?.focus();
  };
  return <section className="cotiq-issue-summary" aria-label="Folio, fecha y vigencia">
    <dl><div><dt>Folio comercial</dt><dd>{documentFolio(quote)||'Pendiente de asignar'}</dd><small>{readiness.duplicateFolio?'Conflicto de folio':readiness.metadataFields.includes('folio')?'Folio pendiente de validar':readiness.folioReserved?'Reservado en este navegador':'Se reserva al guardar'}</small></div>
      <div><dt>Fecha de emisión</dt><dd>{quote.date||'Pendiente de confirmar'}</dd></div>
      <div><dt>Vigencia</dt><dd>{missing?'Pendiente de confirmar':`${quote.validityDays} días naturales`}</dd><button ref={editButton} type="button" aria-expanded={editing} onClick={()=>{setDays(String(quote.validityDays||''));setError('');setEditing(true);}}>{missing?'Definir vigencia':'Cambiar vigencia'}</button></div></dl>
    {readiness.metadataFields.includes('folio') && <button type="button" onClick={()=>onChange({...quote,folio:nextDocumentFolio(quotes||[])})}>Generar folio automáticamente</button>}
    {editing && <div className="cotiq-validity-edit"><label>Vigencia confirmada (días)<input name="commercialValidity" inputMode="numeric" autoComplete="off" value={days} aria-invalid={Boolean(error)} aria-describedby="validity-help" onChange={e=>{setDays(e.target.value);setError('');}} onKeyDown={e=>{if(e.key==='Enter'){e.preventDefault();confirm();}if(e.key==='Escape'){e.preventDefault();e.stopPropagation();setEditing(false);editButton.current?.focus();}}} /></label>
      <button type="button" onClick={confirm}>Confirmar vigencia</button><button type="button" onClick={()=>{setEditing(false);setError('');editButton.current?.focus();}}>Cancelar cambio de vigencia</button>
      <p id="validity-help">Aplica solo a esta cotización. Usa el plazo confirmado por tu negocio; no se modifica la plantilla.</p>{error && <p role="alert">{error}</p>}
    </div>}
  </section>;
}
