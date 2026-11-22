import React, { useEffect, useRef } from 'react';
import { X, Plus } from 'lucide-react';
import { money, scaledDecimal } from './roof-model.js';

export default function QuoteExtrasInline({ template, selections, calculation, onChange }) {
  const configured = template?.extras || [];
  const available = configured.filter(extra => !Object.hasOwn(selections, extra.id));
  const select = useRef(null);
  const focusSelect = useRef(false);
  const rowRefs = useRef(new Map());
  const focusAdded = useRef(null);
  useEffect(()=>{
    if(focusAdded.current){rowRefs.current.get(focusAdded.current)?.querySelector('input,button')?.focus();focusAdded.current=null;}
    else if(focusSelect.current){select.current?.focus();focusSelect.current=false;}
  },[selections]);
  if (!configured.length && !Object.keys(selections).length) return null;
  return <section className="cotiq-extras-inline" aria-label="Trabajos adicionales">
    {Object.keys(selections).length > 0 && <header><h3 id="inline-extras-title">Trabajos adicionales</h3></header>}
    {Object.keys(selections).map(id => {
      const extra = configured.find(e => e.id === id);
      if (!extra) return <p key={id} role="alert">Revisa el adicional que ya no está configurado.</p>;
      const line = calculation?.lines.find(item => item.key === id);
      return <div ref={element=>{if(element)rowRefs.current.set(id,element);else rowRefs.current.delete(id);}} className="cotiq-extra-inline-row" key={id}><div><strong>{extra.name}</strong><small>{money(scaledDecimal(extra.price))} / {extra.unit}</small></div>
        {['ml','pieza'].includes(extra.unit) ? <label>Cantidad<input aria-label={`Cantidad de ${extra.name}`} name={`extra-${id}`} inputMode="decimal" autoComplete="off" value={selections[id]} onChange={e => onChange({ ...selections, [id]:e.target.value })} /></label> : <span className="cotiq-extra-auto">{extra.unit === 'm²' ? `${line?.quantity ?? 'Pendiente'} m²` : 'Importe fijo'}</span>}
        <strong className="cotiq-extra-line-amount">{line ? money(line.amountCents) : 'Pendiente'}</strong><button type="button" aria-label={`Quitar adicional ${extra.name}`} onClick={() => { focusSelect.current=true;const next={...selections};delete next[id];onChange(next); }}><X size={16} aria-hidden="true" /></button>
      </div>;
    })}
    {available.length > 0 ? <label className="cotiq-add-extra"><Plus size={16} aria-hidden="true" /><select ref={select} aria-label="Agregar trabajo adicional" value="" onChange={e => { if (!e.target.value) return; const extra=available.find(item=>item.id===e.target.value);focusAdded.current=extra.id;onChange({...selections,[extra.id]:['m²','fijo'].includes(extra.unit)?'1':''}); }}><option value="">Agregar trabajo adicional</option>{available.map(extra=><option key={extra.id} value={extra.id}>{extra.name} · {money(scaledDecimal(extra.price))} / {extra.unit}</option>)}</select></label> : <span ref={select} tabIndex={-1} className="cotiq-extras-status">{configured.length ? 'Adicionales configurados incorporados' : ''}</span>}
  </section>;
}
