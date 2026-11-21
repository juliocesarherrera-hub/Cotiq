import React,{useState} from 'react';
import {documentIssuer,documentReadiness,documentFolio,nextDocumentFolio} from './commercial-document.js';

export default function QuoteCommercialFields({quote,company,quotes,onChange,onSaveBusiness}) {
  const readiness=documentReadiness(quote,company,quotes),issuer=documentIssuer(quote);
  const remaining=readiness.metadataFields.filter(field=>!['folio','validityDays'].includes(field));
  const [mode,setMode]=useState(remaining.length?'pending':'closed');
  const [pending,setPending]=useState(remaining);
  const [result,setResult]=useState(''),[saving,setSaving]=useState(false);
  const visible=mode==='all'||remaining.length>0||(mode==='pending'&&pending.length>0);
  const fields=mode==='all'?null:[...new Set([...pending,...remaining])];
  const show=key=>fields===null||fields.includes(key);
  const change=next=>{setResult('');onChange(next);};
  const saveBusiness=async()=>{
    if(readiness.metadataFields.some(field=>field.startsWith('issuer')))return;
    if(['name','phone','email'].some(key=>company?.[key] && company[key]!==issuer[key]) && !window.confirm('¿Reemplazar nombre y contacto de Mi Empresa por estos datos? Los documentos anteriores no cambian.'))return;
    setSaving(true);setResult('');
    try{setResult(await onSaveBusiness(issuer)?'saved':'error');}catch{setResult('error');}finally{setSaving(false);}
  };
  return <section aria-label="Datos del documento">
    <button type="button" disabled={saving} aria-expanded={visible} onClick={()=>{setMode('all');setPending(remaining);}}>Editar datos particulares</button>
    {visible && <fieldset disabled={saving}><legend>{mode==='all'?'Datos particulares de esta cotización':'Solo falta confirmar'}</legend><div className="cotiq-issue-fields">
      {show('folio') && <label>Folio comercial<input name="commercialFolio" maxLength={32} value={documentFolio(quote)} onChange={e=>change({...quote,folio:e.target.value})} /></label>}
      {show('date') && <label>Fecha de emisión<input name="commercialDate" value={quote.date||''} onChange={e=>change({...quote,date:e.target.value})} /></label>}
      {show('clientName') && <label>Nombre del cliente<input name="documentClient" autoComplete="name" value={quote.clientName||''} onChange={e=>{const name=e.target.value;change(current=>({...current,clientName:name}));}} /></label>}
      {[['name','Nombre del negocio emisor','issuerName'],['phone','Teléfono del negocio','issuerContact'],['email','Correo del negocio','issuerContact']].filter(([, ,key])=>show(key)).map(([key,label])=><label key={key}>{label}<input name={`issuer-${key}`} type={key==='email'?'email':key==='phone'?'tel':'text'} value={issuer[key]||''} onChange={e=>change({...quote,issuerSnapshot:{...issuer,[key]:e.target.value}})} /></label>)}
    </div>
    {show('folio') && <button type="button" onClick={()=>change({...quote,folio:nextDocumentFolio(quotes||[])})}>Asignar siguiente folio local</button>}
    {mode==='all' && (company?.name||company?.phone||company?.email) && <button type="button" onClick={()=>{if(window.confirm('¿Reemplazar el emisor de este documento por Mi Empresa? Solo cambia esta cotización; deberá revisarse de nuevo si estaba aceptada.'))change({...quote,issuerSnapshot:structuredClone(company)});}}>Usar Mi Empresa en este documento</button>}
    {(show('issuerName')||show('issuerContact')) && <><p>Estos cambios son solo del documento. Puedes conservar nombre y contacto para próximas cotizaciones.</p><button type="button" disabled={!onSaveBusiness||readiness.metadataFields.some(field=>field.startsWith('issuer'))} onClick={saveBusiness}>{saving?'Guardando empresa…':'Guardar también en Mi Empresa'}</button></>}
    {result==='saved' && <p role="status">Nombre y contacto guardados en Mi Empresa. Los documentos anteriores no cambian.</p>}
    {result==='error' && <p role="alert">No se guardaron los datos en Mi Empresa. Siguen disponibles en esta cotización; vuelve a intentar.</p>}
    <button type="button" onClick={()=>{setPending(remaining);setMode(remaining.length?'pending':'closed');}}>Listo, volver a la revisión</button>
    </fieldset>}
  </section>;
}
