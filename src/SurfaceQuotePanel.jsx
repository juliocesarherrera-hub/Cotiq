import React, { useState } from 'react';
import { calculateAreaLine, money } from './roof-model.js';
import { SURFACE_PRESETS, surfaceCatalogItems, surfaceItems } from './surface-quote.js';

export default function SurfaceQuotePanel({ catalog, quoteItems, onConfigure, onApply }) {
  const [selected, setSelected] = useState('');
  const [area, setArea] = useState('');
  const [confirmed, setConfirmed] = useState(false);
  const [status, setStatus] = useState('');
  const [applied, setApplied] = useState(null);
  const items = surfaceCatalogItems(catalog);
  const selectedItem = items.find(item => String(item.id) === selected);
  let calculation, issue = '';
  if (selectedItem && area) {
    try { calculation = calculateAreaLine(selectedItem.concept, selectedItem.price, area); }
    catch (error) { issue = error.message; }
  }
  const currentSignature = calculation ? JSON.stringify([selected, calculation.quantity, calculation.rateCents]) : '';
  const appliedLine = quoteItems.find(item => item.id === applied?.id);
  const unchanged = applied?.signature === currentSignature && appliedLine?.quantity === calculation?.quantity && appliedLine?.unitPrice === calculation?.rateCents / 100 && appliedLine?.description === selectedItem?.concept;
  return <section className="cotiq-surface" aria-labelledby="surface-title">
    <div className="cotiq-surface-heading"><div><h2 id="surface-title">Cotizar por superficie</h2><p>Tarifas guardadas en tu catálogo.</p></div><span className="cotiq-surface-unit" aria-hidden="true">m²</span></div>
    {items.length > 0 ? <>
      <div className="cotiq-surface-fields"><div className="cotiq-surface-service"><label htmlFor="surface-service">Servicio guardado</label><select id="surface-service" value={selected} onChange={e => { setSelected(e.target.value); setConfirmed(false); setStatus(''); }}><option value="">Selecciona un servicio</option>{items.map(item => <option value={String(item.id)} key={item.id}>{item.concept}</option>)}</select></div>
        <label htmlFor="surface-area">Superficie (m²)<input id="surface-area" inputMode="decimal" autoComplete="off" placeholder="Metros medidos" value={area} onChange={e => { setArea(e.target.value); setStatus(''); }} aria-describedby={issue ? 'surface-issue' : undefined} /></label>
        <div className="cotiq-surface-amount"><span>Importe antes de impuestos</span><strong aria-live="polite">{calculation ? money(calculation.amountCents) : 'Sin calcular'}</strong></div></div>
      {selectedItem && <label className="cotiq-surface-confirm"><input type="checkbox" checked={confirmed} onChange={e => setConfirmed(e.target.checked)} />Confirmo la tarifa del catálogo para este trabajo.</label>}
      {issue && <p className="cotiq-surface-error" id="surface-issue" role="alert">{issue}</p>}
      <div className="cotiq-surface-actions"><button type="button" disabled={!calculation || !confirmed || unchanged} onClick={() => {
        const id = applied?.id || crypto.randomUUID();
        onApply(surfaceItems(selectedItem.concept, selectedItem.price, area, id));
        setApplied({ id, signature: currentSignature });
        setStatus(applied ? 'Superficie actualizada.' : 'Partida agregada. Puedes ajustar los m² aquí.');
      }}>{unchanged ? 'Partida aplicada' : applied ? 'Actualizar partida' : 'Agregar a partidas'}</button></div>
    </> : <p className="cotiq-surface-empty">Prepara tu primer servicio. Solo necesitas definir su tarifa en el catálogo que ya conoces.</p>}
    <details className="cotiq-surface-setup"><summary>{items.length ? 'Preparar otro servicio' : 'Elegir un servicio habitual'}</summary><p>Estas opciones solo completan nombre y unidad. No agregan precios, garantías ni alcances técnicos.</p><div>{SURFACE_PRESETS.map(preset => <button type="button" key={preset.concept} onClick={() => onConfigure(preset)}>{preset.concept}</button>)}</div><small>El alcance, la garantía y los pagos se revisan en las secciones existentes del editor. Las condiciones generales de tu negocio siguen en Mi Empresa.</small></details>
    <p role="status" className="cotiq-surface-status sr-only">{status}</p>
  </section>;
}
