import React, { useEffect, useRef, useState } from 'react';
import { Pencil, SlidersHorizontal, StickyNote } from 'lucide-react';

const inspectionOptions = [['damage','Daños o reparación por evaluar'],['leaks','Filtraciones importantes'],['unknown','Condiciones o superficie por confirmar']];

export default function QuoteJobContext({ quote, onChange, reasons, onReasons, onConditions }) {
  const [editingScope, setEditingScope] = useState(false);
  const [editingNote, setEditingNote] = useState(false);
  const scopeInput = useRef(null);
  const editButton = useRef(null);
  useEffect(()=>{if(editingScope)scopeInput.current?.focus();},[editingScope]);
  const options = inspectionOptions.concat(reasons.includes('legacy') ? [['legacy','Inspección pendiente del documento anterior']] : []);
  return <div className="cotiq-job-context">
    <section className="cotiq-scope-inline" aria-labelledby="inline-scope-title"><header><h3 id="inline-scope-title">Alcance del servicio</h3><button ref={editButton} type="button" disabled={quote.residentialDraft && !quote.waterproof} aria-expanded={editingScope} onClick={()=>setEditingScope(!editingScope)}><Pencil size={14} aria-hidden="true" />{editingScope?'Cerrar edición de alcance':'Editar alcance'}</button></header>
      {editingScope ? <label>Alcance del documento<textarea ref={scopeInput} aria-label="Alcance del documento" rows={4} name="quoteScope" autoComplete="off" value={quote.scope || ''} onKeyDown={e=>{if(e.key==='Escape'){e.stopPropagation();setEditingScope(false);editButton.current?.focus();}}} onChange={e=>onChange({...quote,scope:e.target.value})} /></label> : <p>{quote.scope || 'El alcance se cargará con el servicio y su tarifa confirmada.'}</p>}
      <button type="button" className="cotiq-inline-secondary" onClick={onConditions}><SlidersHorizontal size={15} aria-hidden="true" />Condiciones comerciales</button>
    </section>
    <section className="cotiq-inspection-inline" aria-labelledby="inline-inspection-title"><header><h3 id="inline-inspection-title">Estado de la azotea</h3><span>{reasons.length?'Pendiente de inspección':'Sin evaluación registrada'}</span></header><p>{reasons.length?'La cotización se presenta como estimación preliminar.':'No se han registrado condiciones del sitio. Marca solo lo observado o lo que falta confirmar.'}</p>
      <div>{options.map(([id,label])=><label key={id}><input type="checkbox" checked={reasons.includes(id)} onChange={e=>onReasons(e.target.checked?[...reasons,id]:reasons.filter(r=>r!==id))} />{label}</label>)}</div>
    </section>
    <section className="cotiq-note-inline">{editingNote || quote.projectNote ? <label>Nota para el cliente<textarea aria-label="Nota para el cliente" rows={2} name="projectNote" autoComplete="off" value={quote.projectNote || ''} onChange={e=>onChange({...quote,projectNote:e.target.value})} placeholder="Detalles particulares de este trabajo…" /></label> : <button type="button" className="cotiq-inline-secondary" onClick={()=>setEditingNote(true)}><StickyNote size={16} aria-hidden="true" />Agregar nota para el cliente</button>}</section>
  </div>;
}
