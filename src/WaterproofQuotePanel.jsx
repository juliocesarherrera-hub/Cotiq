import React, { useEffect, useState } from 'react';
import { applyWaterproofTemplate, calculateWaterproof, configuredTemplates, templateDraft, WATERPROOF_PRESETS } from './waterproofing.js';
import { decimal, money } from './roof-model.js';
import WaterproofTemplateForm from './WaterproofTemplateForm.jsx';

export default function WaterproofQuotePanel({ quote, catalog, generalTerms, onApply, onSaveTemplate, onPendingChange, voiceRequest, onVoiceHandled }) {
  const [selected, setSelected] = useState(quote.waterproof?.template.id || '');
  const [area, setArea] = useState(String(quote.waterproof?.area || ''));
  const [extras, setExtras] = useState(() => structuredClone(quote.waterproof?.selections || {}));
  const [preliminary, setPreliminary] = useState(Boolean(quote.waterproof?.preliminary));
  const [snapshot, setSnapshot] = useState(Boolean(quote.waterproof));
  const [editing, setEditing] = useState(null);
  const [handledVoice, setHandledVoice] = useState(null);
  if (voiceRequest && voiceRequest.quoteId === quote.id && voiceRequest.requestId !== handledVoice) {
    setHandledVoice(voiceRequest.requestId); setSelected(voiceRequest.templateId); setArea(voiceRequest.area); setExtras({}); setSnapshot(false);
  }
  const templates = configuredTemplates(catalog);
  const template = snapshot ? quote.waterproof?.template : templates.find(t => t.id === selected);
  const latest = templates.find(t => t.id === selected);
  let calculated, issue = '';
  if (template && area) { try { calculated = calculateWaterproof(template, area, extras); } catch (error) { issue = error.message; } }
  const signature = JSON.stringify([template?.id, template?.confirmedAt, calculated?.area, extras, preliminary]);
  const applied = quote.waterproof;
  const appliedSignature = applied ? JSON.stringify([applied.template.id, applied.template.confirmedAt, applied.area, applied.selections, applied.preliminary]) : '';
  const pending = Boolean(applied || selected || area) && signature !== appliedSignature;
  useEffect(() => { onPendingChange(pending); }, [pending, onPendingChange]);
  useEffect(() => () => onPendingChange(false), [onPendingChange]);
  useEffect(() => {
    const warn = event => { if (pending) { event.preventDefault(); event.returnValue = ''; } };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [pending]);
  useEffect(() => {
    if (voiceRequest && voiceRequest.requestId === handledVoice) onVoiceHandled(null);
  }, [voiceRequest, handledVoice, onVoiceHandled]);
  const choose = e => {
    const id = e.target.value;
    if (id.startsWith('preset:')) { const preset = WATERPROOF_PRESETS.find(p => p.id === id.slice(7)); setEditing(templateDraft(preset, catalog)); return; }
    setSelected(id); setExtras({}); setSnapshot(false);
  };
  const step = delta => { try { const next = decimal(area, 'Superficie') + delta; if (next > 0 && next <= 100000) setArea(String(Math.round(next * 100) / 100)); } catch { if (delta > 0) setArea('1'); } };
  return <section className="cotiq-surface cotiq-waterproof" aria-labelledby="waterproof-title">
    <div className="cotiq-surface-heading"><div><h2 id="waterproof-title">Impermeabilización por m²</h2><p>Servicio, superficie y detalles del trabajo. Todo en este editor.</p></div>{template && <button className="cotiq-template-link" type="button" onClick={() => setEditing(structuredClone(latest || template))}>Editar plantilla</button>}</div>
    <div className="cotiq-surface-fields"><div className="cotiq-surface-service"><label htmlFor="waterproof-service">Servicio habitual</label><select id="waterproof-service" value={selected} onChange={choose}>
      <option value="">Elige un servicio</option>{templates.length > 0 && <optgroup label="Tarifas confirmadas">{templates.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}</optgroup>}
      {snapshot && !latest && template && <option value={template.id}>{template.name} (tarifa del documento)</option>}
      <optgroup label="Preparar o configurar">{WATERPROOF_PRESETS.map(p => <option key={p.id} value={`preset:${p.id}`}>{p.name}</option>)}</optgroup>
    </select></div>
    <div><label htmlFor="waterproof-area">Superficie (m²)</label><div className="cotiq-waterproof-area"><button type="button" aria-label="Restar 1 m²" onClick={() => step(-1)} disabled={!area || Number(area.replace(',', '.')) <= 1}>−</button><input id="waterproof-area" name="surfaceArea" inputMode="decimal" autoComplete="off" value={area} onChange={e => setArea(e.target.value)} placeholder="Metros medidos" /><button type="button" aria-label="Sumar 1 m²" onClick={() => step(1)}>+</button></div></div>
    <div className="cotiq-surface-amount"><span>Total del servicio con impuesto</span><strong aria-live="polite">{calculated ? money(calculated.totalCents) : 'Sin calcular'}</strong></div></div>
    {!template && <p className="cotiq-surface-empty">Elige un servicio y confirma su tarifa para comenzar. No usamos precios de ejemplo.</p>}
    {template && <>
      <p className="cotiq-waterproof-rate">{money(Math.round(Number(String(template.price).replace(',', '.')) * 100))} / m² · Confirmada {new Date(template.confirmedAt).toLocaleDateString('es-MX')}{snapshot && latest?.confirmedAt !== template.confirmedAt && <button type="button" className="cotiq-template-link" onClick={() => setSnapshot(false)}>Usar la tarifa actual del catálogo</button>}</p>
      {applied && (template.id !== applied.template.id || template.confirmedAt !== applied.template.confirmedAt) && <p className="cotiq-waterproof-warning">Al aplicar esta plantilla se sustituirán la tarifa, el alcance y las condiciones del documento. Revisa los detalles particulares antes de guardar.</p>}
      {template.extras.length > 0 && <details className="cotiq-waterproof-extras"><summary>Trabajos adicionales ({Object.keys(extras).length} seleccionados)</summary><p>Selecciona solo trabajos que necesitas y que no están incluidos.</p>{template.extras.map(extra => <div key={extra.id} className="cotiq-waterproof-extra"><label className="cotiq-template-check"><input type="checkbox" checked={Object.hasOwn(extras, extra.id)} onChange={e => setExtras(current => { const next = { ...current }; if (e.target.checked) next[extra.id] = ['m²', 'fijo'].includes(extra.unit) ? '1' : ''; else delete next[extra.id]; return next; })} />{extra.name} · {money(Math.round(Number(String(extra.price).replace(',', '.')) * 100))} / {extra.unit}</label>{Object.hasOwn(extras, extra.id) && !['m²', 'fijo'].includes(extra.unit) && <label>Cantidad de {extra.name}<input inputMode="decimal" value={extras[extra.id]} onChange={e => setExtras({ ...extras, [extra.id]: e.target.value })} /></label>}</div>)}</details>}
      {calculated && <details className="cotiq-waterproof-breakdown"><summary>Ver desglose del servicio</summary>{calculated.lines.map(line => <div key={line.key}><span>{line.description}<small>{line.quantity} {line.unit}</small></span><strong>{money(line.amountCents)}</strong></div>)}<div><span>Impuesto ({template.taxPercent}%)</span><strong>{money(calculated.taxCents)}</strong></div></details>}
      <label className="cotiq-template-check cotiq-waterproof-inspection"><input type="checkbox" checked={preliminary} onChange={e => setPreliminary(e.target.checked)} />Requiere inspección: emitir como estimación preliminar.</label>
      {preliminary && <p className="cotiq-waterproof-warning">El importe no es definitivo. Revisa los daños y condiciones antes de confirmar el trabajo.</p>}
    </>}
    {issue && <p role="alert" className="cotiq-surface-error">{issue}</p>}
    <div className="cotiq-surface-actions"><button type="button" disabled={!calculated || !pending} onClick={() => onApply(current => applyWaterproofTemplate(current, template, area, extras, preliminary, generalTerms))}>{applied ? pending ? 'Aplicar cambios al documento' : 'Servicio aplicado' : 'Preparar cotización'}</button>{pending && <span className="cotiq-waterproof-pending" role="status">Cambios sin aplicar</span>}</div>
    {editing && <WaterproofTemplateForm initial={editing} onClose={() => setEditing(null)} onSave={(t, previous) => { onSaveTemplate(t, previous); setSelected(t.id); setExtras({}); setSnapshot(false); setEditing(null); }} />}
  </section>;
}
