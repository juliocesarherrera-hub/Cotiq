import React, { useEffect, useRef, useState } from 'react';
import { Pencil, SlidersHorizontal } from 'lucide-react';

const inspectionOptions = [['damage','Daños o reparación por evaluar'],['leaks','Filtraciones importantes'],['unknown','Condiciones o superficie por confirmar']];

export default function QuoteJobContext({ quote, onChange, reasons, onReasons, onConditions }) {
  const [editingScope, setEditingScope] = useState(false);
  const [editingInspection, setEditingInspection] = useState(false);
  const inspectionButton = useRef(null);
  const scopeInput = useRef(null);
  const editButton = useRef(null);
  useEffect(()=>{if(editingScope)scopeInput.current?.focus();},[editingScope]);
  const options = inspectionOptions.concat(reasons.includes('legacy') ? [['legacy','Inspección pendiente del documento anterior']] : []);
  return <div className="cotiq-job-context">
    <section className="cotiq-scope-inline" aria-labelledby="inline-scope-title"><header><h3 id="inline-scope-title">Alcance del servicio</h3><div className="cotiq-scope-actions"><button ref={editButton} type="button" disabled={quote.residentialDraft && !quote.waterproof} aria-expanded={editingScope} onClick={()=>setEditingScope(!editingScope)}><Pencil size={14} aria-hidden="true" />{editingScope?'Cerrar edición de alcance':'Editar alcance'}</button><button type="button" className="cotiq-inline-secondary" onClick={onConditions}><SlidersHorizontal size={15} aria-hidden="true" />Condiciones comerciales</button></div></header>
      {editingScope ? <label>Qué incluye este trabajo<textarea ref={scopeInput} aria-label="Alcance del documento" rows={4} name="quoteScope" autoComplete="off" value={quote.scope || ''} onKeyDown={e=>{if(e.key==='Escape'){e.stopPropagation();setEditingScope(false);editButton.current?.focus();}}} onChange={e=>onChange({...quote,scope:e.target.value})} /><span>Solo cambia esta cotización. La plantilla conserva su alcance confirmado.</span></label> : <p>{quote.scope || 'El alcance se cargará con el servicio y su tarifa confirmada.'}</p>}
    </section>
    <section className="cotiq-inspection-inline" aria-labelledby="inline-inspection-title"><header><div><h3 id="inline-inspection-title">Estado de la azotea</h3><p>{reasons.length?'Pendiente de inspección':'Sin evaluación registrada'}</p></div><button ref={inspectionButton} type="button" className="cotiq-inline-secondary" aria-label="Editar estado de la azotea" aria-expanded={editingInspection} aria-controls={editingInspection?'inspection-editor':undefined} onClick={()=>setEditingInspection(!editingInspection)}>Editar estado</button></header>
      {reasons.length > 0 && !editingInspection && <p className="cotiq-inspection-summary">{options.filter(([id])=>reasons.includes(id)).map(([,label])=>label).join(' · ')}. Estimación preliminar.</p>}
      {editingInspection && <div id="inspection-editor" onKeyDown={e=>{if(e.key==='Escape'){e.stopPropagation();setEditingInspection(false);inspectionButton.current?.focus();}}}><p>Marca lo observado o lo que falta confirmar. Sin marcas no significa que la azotea esté en buenas condiciones.</p>{options.map(([id,label])=><label key={id}><input type="checkbox" checked={reasons.includes(id)} onChange={e=>onReasons(e.target.checked?[...reasons,id]:reasons.filter(r=>r!==id))} />{label}</label>)}<button type="button" className="cotiq-inline-secondary" onClick={()=>{setEditingInspection(false);inspectionButton.current?.focus();}}>Listo, conservar condiciones</button></div>}
    </section>
  </div>;
}
