import React, { useEffect, useRef, useState } from 'react';
import { Pencil, SlidersHorizontal } from 'lucide-react';

const inspectionOptions = [['damage','Daños o reparación por evaluar'],['leaks','Filtraciones importantes'],['unknown','Condiciones o superficie por confirmar']];

export default function QuoteJobContext({ quote, onChange, reasons, onReasons, onConditions }) {
  const [editing, setEditing] = useState(null);
  const inspectionButton = useRef(null), scopeInput = useRef(null), editButton = useRef(null);
  useEffect(()=>{if(editing==='scope')scopeInput.current?.focus();},[editing]);
  const options = inspectionOptions.concat(reasons.includes('legacy') ? [['legacy','Inspección pendiente del documento anterior']] : []);
  const close = () => { (editing==='scope'?editButton.current:inspectionButton.current)?.focus(); setEditing(null); };
  return <div className="cotiq-job-context" onKeyDown={event=>{if(event.key==='Escape'&&editing){event.stopPropagation();close();}}}>
    <section className="cotiq-scope-inline">
      <button ref={editButton} type="button" className="cq-detail-button" aria-label="Editar alcance" disabled={quote.residentialDraft && !quote.waterproof} aria-expanded={editing==='scope'} onClick={()=>setEditing(editing==='scope'?null:'scope')}><Pencil size={17} aria-hidden="true" /><span>Editar alcance</span></button>
      {editing==='scope' && <div className="cq-context-editor"><label htmlFor="quote-scope">Qué incluye este trabajo</label><textarea ref={scopeInput} id="quote-scope" aria-label="Alcance del documento" rows={5} name="quoteScope" autoComplete="off" value={quote.scope || ''} onChange={event=>{const scope=event.target.value;onChange(current=>({...current,scope}));}} /><p>Solo cambia esta cotización. La plantilla conserva su alcance confirmado.</p><button type="button" onClick={close}>Cerrar edición de alcance</button></div>}
      <button type="button" className="cq-detail-button" onClick={onConditions}><SlidersHorizontal size={17} aria-hidden="true" /><span>Condiciones comerciales</span></button>
    </section>
    <section className="cotiq-inspection-inline">
      <button ref={inspectionButton} type="button" className="cq-detail-button" aria-label="Editar estado de la azotea" aria-expanded={editing==='inspection'} onClick={()=>setEditing(editing==='inspection'?null:'inspection')}><span className="cq-site-indicator" aria-hidden="true"/><span>Estado de la azotea<small>{reasons.length?'Pendiente de inspección':'Sin evaluación registrada'}</small></span><Pencil size={15} aria-hidden="true" /></button>
      {editing==='inspection' && <div className="cq-context-editor"><p>Marca lo observado o lo que falta confirmar. Sin marcas no significa que la azotea esté en buenas condiciones.</p>{options.map(([id,label])=><label key={id}><input type="checkbox" checked={reasons.includes(id)} onChange={event=>onReasons(event.target.checked?[...reasons,id]:reasons.filter(reason=>reason!==id))} />{label}</label>)}<button type="button" onClick={close}>Listo, conservar condiciones</button></div>}
    </section>
  </div>;
}
