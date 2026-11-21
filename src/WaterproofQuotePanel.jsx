import React, { useEffect, useState } from 'react';
import { applyWaterproofTemplate, calculateWaterproof, configuredTemplates, templateDraft, WATERPROOF_PRESETS } from './waterproofing.js';
import { decimal, money, scaledDecimal } from './roof-model.js';
import { quoteTotals } from './quote-totals.js';
import WaterproofTemplateForm from './WaterproofTemplateForm.jsx';

const inspectionOptions = [
  ['damage', 'Daños o reparación por evaluar'],
  ['leaks', 'Filtraciones importantes'],
  ['unknown', 'Condiciones o superficie por confirmar']
];
const signature = (template, area, extras, reasons) => JSON.stringify([template?.id, template?.confirmedAt, String(area), extras, reasons]);

export default function WaterproofQuotePanel({ quote, catalog, generalTerms, onApply, onSaveTemplate, onPendingChange, voiceRequest, onVoiceHandled, onReview }) {
  const [selected, setSelected] = useState(quote.waterproof?.template.id || '');
  const [area, setArea] = useState(String(quote.waterproof?.area || ''));
  const [extras, setExtras] = useState(() => structuredClone(quote.waterproof?.selections || {}));
  const [reasons, setReasons] = useState(() => quote.waterproof?.inspectionReasons || (quote.waterproof?.preliminary ? ['legacy'] : []));
  const [chosenTemplate, setChosenTemplate] = useState(() => quote.waterproof ? structuredClone(quote.waterproof.template) : null);
  const [editing, setEditing] = useState(null);
  const templates = configuredTemplates(catalog);
  const template = chosenTemplate;
  const latest = templates.find(t => t.id === selected);
  let calculated, issue = '';
  if (template && area) {
    try { calculated = calculateWaterproof(template, area, extras); } catch (error) { issue = error.message; }
  }
  const applied = quote.waterproof;
  const appliedReasons = applied?.inspectionReasons || (applied?.preliminary ? ['legacy'] : []);
  const pending = Boolean(applied || selected || area) && (!calculated || signature(template, calculated.area, extras, reasons) !== signature(applied?.template, applied?.area, applied?.selections, appliedReasons));
  useEffect(() => { onPendingChange(pending); }, [pending, onPendingChange]);
  useEffect(() => () => onPendingChange(false), [onPendingChange]);
  useEffect(() => {
    const warn = event => { if (pending) { event.preventDefault(); event.returnValue = ''; } };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [pending]);

  const publish = (t, nextArea, nextExtras, nextReasons) => {
    try {
      calculateWaterproof(t, nextArea, nextExtras);
      onApply(current => {
        const updated = applyWaterproofTemplate(current, t, nextArea, nextExtras, nextReasons.length > 0, generalTerms);
        updated.waterproof.inspectionReasons = [...nextReasons];
        return updated;
      });
    } catch { /* Invalid drafts stay visible; the last valid document cannot be emitted until corrected. */ }
  };
  const confirmReplacement = t => !applied || (applied.template.id === t.id && applied.template.confirmedAt === t.confirmedAt) || window.confirm('Cambiar de plantilla o tarifa sustituye la tarifa, el alcance, las condiciones y los adicionales seleccionados de este documento. ¿Usar la selección nueva?');
  const selectTemplate = (t, nextArea = area) => {
    if (!confirmReplacement(t)) return false;
    const sameRevision = template?.id === t.id && template?.confirmedAt === t.confirmedAt;
    const nextExtras = sameRevision ? extras : {};
    setSelected(t.id); setChosenTemplate(structuredClone(t)); setArea(nextArea); setExtras(nextExtras);
    publish(t, nextArea, nextExtras, reasons);
    return true;
  };
  const choose = event => {
    const id = event.target.value;
    if (id.startsWith('preset:')) {
      setEditing(templateDraft(WATERPROOF_PRESETS.find(p => p.id === id.slice(7)), catalog));
    } else if (id) {
      const t = id === template?.id ? template : templates.find(t => t.id === id);
      if (t) selectTemplate(t);
    } else { setSelected(''); setChosenTemplate(null); }
  };
  const changeArea = value => { setArea(value); publish(template, value, extras, reasons); };
  const step = delta => {
    try { const next = decimal(area, 'Superficie') + delta; if (next > 0 && next <= 100000) changeArea(String(Math.round(next * 100) / 100)); }
    catch { if (delta > 0) changeArea('1'); }
  };
  const changeExtras = next => { setExtras(next); publish(template, area, next, reasons); };
  const changeReasons = next => { setReasons(next); publish(template, area, extras, next); };
  const totals = quoteTotals(quote);
  const validTotal = calculated && !pending && !totals.invalid;
  const request = voiceRequest?.quoteId === quote.id ? voiceRequest : null;
  const interpreted = request && templates.find(t => t.id === request.templateId);

  return <section className="cotiq-surface cotiq-waterproof" aria-labelledby="waterproof-title">
    <div className="cotiq-surface-heading"><div><h2 id="waterproof-title">Cotiza por superficie</h2><p>Elige el servicio y escribe los metros medidos.</p></div>{template && <button className="cotiq-template-link" type="button" onClick={() => setEditing(structuredClone(latest || template))}>Editar plantilla</button>}</div>
    {request && <div className="cotiq-voice-review" role="status"><strong>Revisa la interpretación</strong><p>{interpreted?.name || 'Servicio no disponible'} · {request.area} m²{interpreted ? ` · ${money(scaledDecimal(interpreted.price))} / m²` : ''}</p><div><button type="button" disabled={!interpreted} onClick={() => { if (selectTemplate(interpreted, request.area)) onVoiceHandled(null); }}>Usar interpretación</button><button type="button" onClick={() => onVoiceHandled(null)}>Descartar</button></div></div>}
    <div className="cotiq-surface-fields">
      <div className="cotiq-surface-service"><label htmlFor="waterproof-service">Servicio habitual</label><select id="waterproof-service" value={selected} onChange={choose}>
        <option value="">Elige un servicio</option>
        {templates.length > 0 && <optgroup label="Tarifas confirmadas">{templates.map(t => <option key={t.id} value={t.id}>{template?.id === t.id ? template.name : t.name}</option>)}</optgroup>}
        {!latest && template && <option value={template.id}>{template.name} (tarifa del documento)</option>}
        <optgroup label="Configurar servicio">{WATERPROOF_PRESETS.filter(p => !templates.some(t => t.presetId === p.id)).map(p => <option key={p.id} value={`preset:${p.id}`}>{p.name}</option>)}</optgroup>
      </select></div>
      <div><label htmlFor="waterproof-area">Superficie (m²)</label><div className="cotiq-waterproof-area"><button type="button" aria-label="Restar 1 m²" onClick={() => step(-1)} disabled={!area || Number(area.replace(',', '.')) <= 1}>−</button><input id="waterproof-area" name="surfaceArea" inputMode="decimal" autoComplete="off" aria-describedby={issue ? 'waterproof-error' : undefined} aria-invalid={Boolean(issue)} value={area} onChange={e => changeArea(e.target.value)} placeholder="Ej. 50" /><button type="button" aria-label="Sumar 1 m²" onClick={() => step(1)}>+</button></div></div>
      <div className="cotiq-surface-amount"><span>Total de la cotización</span><strong aria-live="polite">{validTotal ? money(Math.round(totals.totalVal * 100)) : 'Sin calcular'}</strong></div>
    </div>
    {!template && <p className="cotiq-surface-empty">Configura y confirma la tarifa una vez para reutilizarla.</p>}
    {template && <>
      <p className="cotiq-waterproof-rate"><strong>{money(scaledDecimal(template.price))} / m²</strong> · {({ 'materials-labor': 'Materiales y mano de obra', materials: 'Solo materiales', labor: 'Solo mano de obra', scope: 'Alcance definido' })[template.includes]} · Impuesto {template.taxPercent}%</p>
      <p className="cotiq-waterproof-confirmed">Tarifa confirmada {new Date(template.confirmedAt).toLocaleDateString('es-MX')}{latest && latest.confirmedAt !== template.confirmedAt && <button type="button" className="cotiq-template-link" onClick={() => selectTemplate(latest)}>Usar la tarifa actual del catálogo</button>}</p>
      {template.extras.length > 0 && <details className="cotiq-waterproof-extras"><summary>Agregar trabajos adicionales{Object.keys(extras).length ? ` (${Object.keys(extras).length})` : ''}</summary><p>Solo trabajos que no están incluidos en el servicio.</p>{template.extras.map(extra => <div key={extra.id} className="cotiq-waterproof-extra"><label className="cotiq-template-check"><input type="checkbox" checked={Object.hasOwn(extras, extra.id)} onChange={e => { const next = { ...extras }; if (e.target.checked) next[extra.id] = ['m²', 'fijo'].includes(extra.unit) ? '1' : ''; else delete next[extra.id]; changeExtras(next); }} />{extra.name} · {money(scaledDecimal(extra.price))} / {extra.unit}</label>{Object.hasOwn(extras, extra.id) && !['m²', 'fijo'].includes(extra.unit) && <label>Cantidad de {extra.name}<input name={`extra-${extra.id}`} autoComplete="off" inputMode="decimal" value={extras[extra.id]} onChange={e => changeExtras({ ...extras, [extra.id]: e.target.value })} /></label>}</div>)}</details>}
      <details className="cotiq-waterproof-inspection"><summary>Daños o condiciones por revisar{reasons.length ? ' · Requiere inspección' : ''}</summary><p>Marca únicamente lo que observaste o todavía no conoces.</p>{inspectionOptions.concat(reasons.includes('legacy') ? [['legacy', 'Inspección pendiente del documento anterior']] : []).map(([id, label]) => <label className="cotiq-template-check" key={id}><input type="checkbox" checked={reasons.includes(id)} onChange={e => changeReasons(e.target.checked ? [...reasons, id] : reasons.filter(r => r !== id))} />{label}</label>)}</details>
      {reasons.length > 0 && <p className="cotiq-waterproof-warning">Estimación preliminar. El importe está sujeto a inspección de las condiciones indicadas.</p>}
    </>}
    {(issue || (pending && !area)) && <p id="waterproof-error" role="alert" className="cotiq-surface-error">{issue || 'Introduce una superficie mayor que cero para calcular.'}</p>}
    <div className="cotiq-surface-actions"><button type="button" onClick={onReview}>Revisar cotización</button><span>Sin guardar hasta que tú lo decidas.</span></div>
    {editing && <WaterproofTemplateForm initial={editing} onClose={() => setEditing(null)} onSave={(t, previous) => { onSaveTemplate(t, previous); setEditing(null); selectTemplate(t); }} />}
  </section>;
}
