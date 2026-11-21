import React, { useEffect, useRef, useState } from 'react';
import { UserRound, Plus, Camera, StickyNote, SlidersHorizontal, Mic, ShieldCheck, AlertTriangle, X } from 'lucide-react';
import { applyWaterproofTemplate, calculateWaterproof, configuredTemplates, templateDraft, WATERPROOF_PRESETS } from './waterproofing.js';
import { decimal, money, scaledDecimal } from './roof-model.js';
import WaterproofTemplateForm from './WaterproofTemplateForm.jsx';
import EditorToolDialog from './EditorToolDialog.jsx';
import QuoteLivePreview from './QuoteLivePreview.jsx';
import { quoteTotals } from './quote-totals.js';

const inspectionOptions = [['damage', 'Daños o reparación por evaluar'], ['leaks', 'Filtraciones importantes'], ['unknown', 'Condiciones o superficie por confirmar']];
const signature = (template, area, extras, reasons) => JSON.stringify([template?.id, template?.confirmedAt, String(area), extras, reasons]);

export default function WaterproofQuotePanel({ quote, catalog, generalTerms, companyName, onApply, onSaveTemplate, onPendingChange, voiceRequest, onVoiceHandled, onReview, tool, onTool, onPhotoUpload }) {
  const [selected, setSelected] = useState(quote.waterproof?.template.id || '');
  const [area, setArea] = useState(String(quote.waterproof?.area || ''));
  const [extras, setExtras] = useState(() => structuredClone(quote.waterproof?.selections || {}));
  const [reasons, setReasons] = useState(() => quote.waterproof?.inspectionReasons || (quote.waterproof?.preliminary ? ['legacy'] : []));
  const [chosenTemplate, setChosenTemplate] = useState(() => quote.waterproof ? structuredClone(quote.waterproof.template) : null);
  const [editing, setEditing] = useState(null);
  const photoInput = useRef(null);
  const templates = configuredTemplates(catalog);
  const template = chosenTemplate;
  const latest = templates.find(t => t.id === selected);
  let calculated, issue = '';
  if (template && area) { try { calculated = calculateWaterproof(template, area, extras); } catch (error) { issue = error.message; } }
  const applied = quote.waterproof;
  const appliedReasons = applied?.inspectionReasons || (applied?.preliminary ? ['legacy'] : []);
  const pending = Boolean(applied || selected || area) && (!calculated || signature(template, calculated.area, extras, reasons) !== signature(applied?.template, applied?.area, applied?.selections, appliedReasons));
  useEffect(() => { onPendingChange(pending); }, [pending, onPendingChange]);
  useEffect(() => () => onPendingChange(false), [onPendingChange]);
  useEffect(() => {
    const warn = event => { if (pending) { event.preventDefault(); event.returnValue = ''; } };
    window.addEventListener('beforeunload', warn); return () => window.removeEventListener('beforeunload', warn);
  }, [pending]);
  const publish = (t, nextArea, nextExtras, nextReasons) => {
    try {
      calculateWaterproof(t, nextArea, nextExtras);
      onApply(current => {
        const updated = applyWaterproofTemplate(current, t, nextArea, nextExtras, nextReasons.length > 0, generalTerms);
        updated.waterproof.inspectionReasons = [...nextReasons]; return updated;
      });
    } catch { /* Keep invalid input editable and prevent emission of the last valid calculation. */ }
  };
  const selectTemplate = (t, nextArea = area) => {
    if (applied && (applied.template.id !== t.id || applied.template.confirmedAt !== t.confirmedAt) && !window.confirm('Cambiar de plantilla o tarifa sustituye la tarifa, el alcance, las condiciones y los adicionales seleccionados de este documento. ¿Usar la selección nueva?')) return false;
    const nextExtras = template?.id === t.id && template?.confirmedAt === t.confirmedAt ? extras : {};
    setSelected(t.id); setChosenTemplate(structuredClone(t)); setArea(nextArea); setExtras(nextExtras);
    publish(t, nextArea, nextExtras, reasons); return true;
  };
  const choose = event => {
    const id = event.target.value;
    if (id.startsWith('preset:')) setEditing(templateDraft(WATERPROOF_PRESETS.find(p => p.id === id.slice(7)), catalog));
    else if (id) { const t = id === template?.id ? template : templates.find(t => t.id === id); if (t) selectTemplate(t); }
    else { setSelected(''); setChosenTemplate(null); }
  };
  const changeArea = value => { setArea(value); publish(template, value, extras, reasons); };
  const step = delta => {
    try { const next = decimal(area, 'Superficie') + delta; if (next > 0 && next <= 100000) changeArea(String(Math.round(next * 100) / 100)); }
    catch { if (delta > 0) changeArea('1'); }
  };
  const changeExtras = next => { setExtras(next); publish(template, area, next, reasons); };
  const changeReasons = next => { setReasons(next); publish(template, area, extras, next); };
  const request = voiceRequest?.quoteId === quote.id ? voiceRequest : null;
  const interpreted = request && templates.find(t => t.id === request.templateId);
  const totals = quoteTotals(quote);
  const mobileTotal = !pending && !totals.invalid && (calculated || (!quote.residentialDraft && quote.items?.some(i => i.description || Number(i.unitPrice) > 0)));

  return <section className="cotiq-workbench" aria-label="Preparar cotización">
    <div className="cotiq-composer">
      <div className="cotiq-composer-heading"><div><p>Azoteas residenciales · Querétaro</p><h2>Tu próxima cotización.</h2></div><button type="button" aria-label="Texto o voz" className="cotiq-voice-access" onClick={() => onTool('voice')}><Mic size={18} aria-hidden="true" /><span>Texto o voz</span></button></div>
      {request && <div className="cotiq-voice-review" role="status"><strong>Revisa la interpretación</strong><p>{interpreted?.name || 'Servicio no disponible'} · {request.area} m²{interpreted ? ` · ${money(scaledDecimal(interpreted.price))} / m²` : ''}</p><div><button type="button" disabled={!interpreted} onClick={() => { if (selectTemplate(interpreted, request.area)) onVoiceHandled(null); }}>Usar interpretación</button><button type="button" onClick={() => onVoiceHandled(null)}>Descartar</button></div></div>}
      <label className="cotiq-service-label" htmlFor="waterproof-service">Servicio habitual</label>
      <select className="cotiq-service-select" id="waterproof-service" name="waterproofService" value={selected} onChange={choose}>
        <option value="">Selecciona tu servicio</option>
        {templates.length > 0 && <optgroup label="Tarifas confirmadas">{templates.map(t => <option key={t.id} value={t.id}>{template?.id === t.id ? template.name : t.name}</option>)}</optgroup>}
        {!latest && template && <option value={template.id}>{template.name} (tarifa del documento)</option>}
        <optgroup label="Configurar servicio">{WATERPROOF_PRESETS.filter(p => !templates.some(t => t.presetId === p.id)).map(p => <option key={p.id} value={`preset:${p.id}`}>{p.name}</option>)}</optgroup>
      </select>
      <div className="cotiq-measurement"><label htmlFor="waterproof-area">Superficie a impermeabilizar</label><div className="cotiq-measurement-control"><button type="button" aria-label="Restar 1 m²" onClick={() => step(-1)} disabled={!area || Number(area.replace(',', '.')) <= 1}>−</button><div><input id="waterproof-area" aria-label="Superficie (m²)" name="surfaceArea" inputMode="decimal" autoComplete="off" aria-invalid={Boolean(issue)} aria-describedby={issue ? 'waterproof-error' : undefined} value={area} onChange={e => changeArea(e.target.value)} placeholder="0" /><span>m²</span></div><button type="button" aria-label="Sumar 1 m²" onClick={() => step(1)}>+</button></div></div>
      {template ? <div className="cotiq-rate-confirmation"><div><ShieldCheck size={18} aria-hidden="true" /><span><strong>{money(scaledDecimal(template.price))} <small>/ m²</small></strong><small>Confirmada {new Date(template.confirmedAt).toLocaleDateString('es-MX')}</small></span></div><button type="button" onClick={() => setEditing(structuredClone(latest || template))}>Editar plantilla</button><p>{({ 'materials-labor': 'Materiales y mano de obra', materials: 'Solo materiales · no incluye instalación', labor: 'Solo mano de obra · materiales no incluidos', scope: 'Incluye el alcance definido por tu negocio' })[template.includes]}</p>{latest && latest.confirmedAt !== template.confirmedAt && <button type="button" onClick={() => selectTemplate(latest)}>Usar la tarifa actual del catálogo</button>}</div> : <p className="cotiq-composer-help">Configura una tarifa una vez. Reutilízala en tus siguientes cotizaciones.</p>}
      {(issue || (pending && !area)) && <p id="waterproof-error" role="alert" className="cotiq-surface-error">{issue || 'Introduce una superficie mayor que cero para calcular.'}</p>}
      <div className="cotiq-mobile-summary"><div><span>Importe actual · MXN</span><strong aria-live="polite">{mobileTotal ? money(Math.round(totals.totalVal * 100)) : 'Sin calcular'}</strong></div><button type="button" onClick={onReview}>Revisar cotización</button></div>
      <div className="cotiq-context-heading"><h3>Hazla tuya</h3><span>Solo lo que necesita este trabajo</span></div>
      <div className="cotiq-context-actions">
        <button type="button" onClick={() => onTool('client')}><UserRound size={18} aria-hidden="true" /><span>{quote.clientName || 'Cliente'}</span>{quote.clientName && <span className="cotiq-action-dot" aria-label="Con cliente" />}</button>
        <button type="button" onClick={() => onTool('extras')}><Plus size={18} aria-hidden="true" /><span>Trabajo adicional</span>{Object.keys(extras).length > 0 && <b>{Object.keys(extras).length}</b>}</button>
        <button type="button" onClick={() => photoInput.current?.click()}><Camera size={18} aria-hidden="true" /><span>Fotografía</span></button>
        <button type="button" onClick={() => onTool('note')}><StickyNote size={18} aria-hidden="true" /><span>{quote.projectNote ? 'Editar nota' : 'Nota'}</span></button>
      </div>
      <input ref={photoInput} type="file" accept="image/*" multiple onChange={onPhotoUpload} className="cotiq-file-input" tabIndex={-1} aria-label="Adjuntar fotografías del trabajo" />
      {quote.photos?.length > 0 && <div className="cotiq-photo-strip" aria-label="Fotografías adjuntas">{quote.photos.map((photo, index) => <div key={index}><img src={photo} width="96" height="80" alt={`Evidencia ${index + 1}`} /><button type="button" aria-label={`Quitar fotografía ${index + 1}`} onClick={() => onApply(current => ({ ...current, photos: current.photos.filter((_, i) => i !== index) }))}><X size={14} aria-hidden="true" /></button></div>)}</div>}
      <div className="cotiq-composer-options"><button type="button" onClick={() => onTool('conditions')}><SlidersHorizontal size={16} aria-hidden="true" />Alcance y condiciones</button><button type="button" onClick={() => onTool('inspection')}><AlertTriangle size={16} aria-hidden="true" />{reasons.length ? 'Requiere inspección' : 'Indicar daños o dudas'}</button></div>
      {reasons.length > 0 && <p className="cotiq-waterproof-warning">Estimación preliminar. El importe está sujeto a inspección.</p>}
    </div>
    <QuoteLivePreview quote={quote} totals={totals} companyName={companyName} pending={pending} onReview={onReview} onClient={() => onTool('client')} />
    {tool === 'extras' && <EditorToolDialog title="Trabajos adicionales" description="Elige solo trabajos que no estén incluidos en el servicio." onClose={() => onTool(null)}>{template?.extras.length ? template.extras.map(extra => <div className="cotiq-extra-choice" key={extra.id}><label><input type="checkbox" checked={Object.hasOwn(extras, extra.id)} onChange={e => { const next = { ...extras }; if (e.target.checked) next[extra.id] = ['m²', 'fijo'].includes(extra.unit) ? '1' : ''; else delete next[extra.id]; changeExtras(next); }} /><span><strong>{extra.name}</strong><small>{money(scaledDecimal(extra.price))} / {extra.unit}</small></span></label>{Object.hasOwn(extras, extra.id) && !['m²', 'fijo'].includes(extra.unit) && <label className="cotiq-extra-quantity">Cantidad de {extra.name}<input name={`extra-${extra.id}`} autoComplete="off" inputMode="decimal" value={extras[extra.id]} onChange={e => changeExtras({ ...extras, [extra.id]: e.target.value })} /></label>}</div>) : <p>No hay adicionales confirmados para este servicio. Puedes configurarlos en su plantilla, sin añadir cargos de ejemplo.</p>}{issue && <p role="alert" className="cotiq-surface-error">{issue}</p>}</EditorToolDialog>}
    {tool === 'inspection' && <EditorToolDialog title="Estado de la azotea" description="Marca únicamente lo que observaste o todavía no conoces." onClose={() => onTool(null)}>{inspectionOptions.concat(reasons.includes('legacy') ? [['legacy', 'Inspección pendiente del documento anterior']] : []).map(([id, label]) => <label className="cotiq-inspection-choice" key={id}><input type="checkbox" checked={reasons.includes(id)} onChange={e => changeReasons(e.target.checked ? [...reasons, id] : reasons.filter(r => r !== id))} />{label}</label>)}</EditorToolDialog>}
    {editing && <WaterproofTemplateForm initial={editing} onClose={() => setEditing(null)} onSave={(t, previous) => { onSaveTemplate(t, previous); setEditing(null); selectTemplate(t); }} />}
  </section>;
}
