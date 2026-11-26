import React, { useEffect, useState } from 'react';
import { Mic, ShieldCheck } from 'lucide-react';
import { applyWaterproofTemplate, calculateWaterproof, configuredTemplates, templateDraft, WATERPROOF_PRESETS } from './waterproofing.js';
import { decimal, money, scaledDecimal } from './roof-model.js';
import WaterproofTemplateForm from './WaterproofTemplateForm.jsx';
import QuoteClientFields from './QuoteClientFields.jsx';
import QuoteExtrasInline from './QuoteExtrasInline.jsx';
import QuoteJobContext from './QuoteJobContext.jsx';
import QuoteLivePreview from './QuoteLivePreview.jsx';
import QuoteAttachments from './QuoteAttachments.jsx';
import { quoteTotals } from './quote-totals.js';
import { documentReadiness } from './commercial-document.js';
import { RECOMMENDED_SERVICES, OTHER_SYSTEMS } from './data/queretaro-market-benchmarks.js';
import {
  calculateServiceBreakdown,
  benchmarkToTemplateDraft,
  findBenchmarkService,
  findMatchingBenchmark
} from './material-calculator.js';

const signature = (template, area, extras, reasons) => JSON.stringify([template?.id, template?.confirmedAt, String(area), extras, reasons]);

const EXPRESS_SERVICES = [
  { id: 'rec-acrilico-5-fester', title: 'Acrílico 5 Años + Malla', highlight: 'Fester A5 + Malla Revaflex', badge: 'Recomendado' },
  { id: 'rec-prefabricado-sbs-40', title: 'Manto SBS 4.0 mm', highlight: 'Festermip 8 SBS Gravilla', badge: 'Alta resistencia' },
  { id: 'rec-acrilico-3-fester', title: 'Acrílico 3 Años', highlight: 'Fester A3 estándar', badge: 'Económico' },
  { id: 'oth-mantenimiento-preventivo', title: 'Mantenimiento Preventivo', highlight: 'Lavado + Calafateo + Acrílico', badge: 'Mantenimiento' }
];

export default function WaterproofQuotePanel({ quote, catalog, clients, company, quotes, generalTerms, onApply, onSelectClient, onSaveClient, onSaveTemplate, onPendingChange, voiceRequest, onVoiceHandled, onReview, onTool, onPhotoUpload }) {
  const [selected, setSelected] = useState(quote.waterproof?.template.id || '');
  const [area, setArea] = useState(String(quote.waterproof?.area || ''));
  const [extras, setExtras] = useState(() => structuredClone(quote.waterproof?.selections || {}));
  const [reasons, setReasons] = useState(() => quote.waterproof?.inspectionReasons || (quote.waterproof?.preliminary ? ['legacy'] : []));
  const [chosenTemplate, setChosenTemplate] = useState(() => quote.waterproof ? structuredClone(quote.waterproof.template) : null);
  const [editing, setEditing] = useState(null);
  const [clientSearching, setClientSearching] = useState(false);
  const templates = configuredTemplates(catalog);
  const template = chosenTemplate;
  const latest = templates.find(t => t.id === selected);
  let calculated, issue = '';
  if (template && area) { try { calculated = calculateWaterproof(template, area, extras, { allowDraft: !template.confirmedAt }); } catch (error) { issue = error.message; } }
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
      calculateWaterproof(t, nextArea, nextExtras, { allowDraft: !t.confirmedAt });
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
  const handleSelectExpress = (serviceId) => {
    const bService = findBenchmarkService(serviceId);
    if (!bService) return;

    const currentNum = parseFloat(String(area || '').replace(',', '.'));
    const targetArea = Number.isFinite(currentNum) && currentNum > 0 ? String(currentNum) : '60';

    const confirmed = templates.find(t =>
      t.benchmarkOrigin?.serviceId === serviceId ||
      findMatchingBenchmark(t)?.id === serviceId
    );

    const t = confirmed ? structuredClone(confirmed) : benchmarkToTemplateDraft(bService);
    selectTemplate(t, targetArea);
  };
  const choose = event => {
    const id = event.target.value;
    if (id.startsWith('benchmark:')) {
      const bId = id.slice(10);
      handleSelectExpress(bId);
    } else if (id.startsWith('preset:')) {
      setEditing(templateDraft(WATERPROOF_PRESETS.find(p => p.id === id.slice(7)), catalog));
    } else if (id) {
      const t = id === template?.id ? template : templates.find(t => t.id === id);
      if (t) {
        const currentNum = parseFloat(String(area || '').replace(',', '.'));
        const targetArea = Number.isFinite(currentNum) && currentNum > 0 ? String(currentNum) : '60';
        selectTemplate(t, targetArea);
      }
    } else {
      setSelected('');
      setChosenTemplate(null);
    }
  };
  const handleConfirmAsMyTemplate = () => {
    if (!template) return;
    const confirmed = {
      ...template,
      confirmedAt: new Date().toISOString()
    };
    onSaveTemplate(confirmed, null);
    setChosenTemplate(structuredClone(confirmed));
    setSelected(confirmed.id);
    publish(confirmed, area, extras, reasons);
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
  const readiness=documentReadiness(quote,company,quotes);
  const mobileTotal = !pending && readiness.financialValid && !totals.invalid && (calculated || (!quote.residentialDraft && quote.items?.some(i => i.description || Number(i.unitPrice) > 0)));

  const benchmarkMatch = template ? findMatchingBenchmark(template) : null;
  const numArea = parseFloat(String(area || '').replace(',', '.'));
  const techBreakdown = benchmarkMatch && Number.isFinite(numArea) && numArea > 0
    ? calculateServiceBreakdown(benchmarkMatch, numArea)
    : null;

  const isConfirmedInCatalog = Boolean(template?.confirmedAt && templates.some(t => t.id === template.id && t.confirmedAt === template.confirmedAt));

  return <section className="cotiq-workbench cq-studio" aria-label="Preparar cotización">
    {request && <div className="cotiq-voice-review" role="status"><strong>Revisa la interpretación</strong><p>{interpreted?.name || 'Servicio no disponible'} · {request.area} m²{interpreted ? ` · ${money(scaledDecimal(interpreted.price))} / m²` : ''}</p><div><button type="button" disabled={!interpreted} onClick={() => { if (selectTemplate(interpreted, request.area)) onVoiceHandled(null); }}>Usar interpretación</button><button type="button" onClick={() => onVoiceHandled(null)}>Descartar</button></div></div>}
    <div className="cq-command">
      <div className="cq-service-block">
        <label className="cotiq-service-label" htmlFor="waterproof-service">Servicio habitual</label>
        <select className="cotiq-service-select" id="waterproof-service" name="waterproofService" value={selected} onChange={choose}>
          <option value="">Selecciona tu servicio</option>
          {templates.length > 0 && <optgroup label="Tarifas confirmadas (Mis servicios)">{templates.map(t => <option key={t.id} value={t.id}>{template?.id === t.id ? template.name : t.name}</option>)}</optgroup>}
          {!latest && template && <option value={template.id}>{template.name} (tarifa del documento)</option>}
          <optgroup label="Servicios recomendados (Querétaro)">
            {RECOMMENDED_SERVICES.map(s => {
              const confirmed = templates.find(t => t.benchmarkOrigin?.serviceId === s.id || findMatchingBenchmark(t)?.id === s.id);
              return (
                <option key={s.id} value={confirmed ? confirmed.id : `benchmark:${s.id}`}>
                  {s.shortName || s.name} {!confirmed ? '· Sugerencia Qro' : ''}
                </option>
              );
            })}
          </optgroup>
          <optgroup label="Otros sistemas verificados">
            {OTHER_SYSTEMS.map(s => {
              const confirmed = templates.find(t => t.benchmarkOrigin?.serviceId === s.id || findMatchingBenchmark(t)?.id === s.id);
              return (
                <option key={s.id} value={confirmed ? confirmed.id : `benchmark:${s.id}`}>
                  {s.shortName || s.name} {!confirmed ? '· Sugerencia Qro' : ''}
                </option>
              );
            })}
          </optgroup>
          <optgroup label="Configurar en blanco">{WATERPROOF_PRESETS.filter(p => !templates.some(t => t.presetId === p.id)).map(p => <option key={p.id} value={`preset:${p.id}`}>{p.name}</option>)}</optgroup>
        </select>
        {template ? <button type="button" className="cq-template-edit" onClick={() => setEditing(structuredClone(latest || template))}>Editar plantilla</button> : <p className="cotiq-composer-help">Confirma tu tarifa una vez. Cotiq la reutiliza en cada trabajo.</p>}
      </div>
      <div className="cq-measure-block">
        <div className="cotiq-measurement"><label htmlFor="waterproof-area">Superficie a impermeabilizar</label><div className="cotiq-measurement-control"><button type="button" aria-label="Restar 1 m²" onClick={() => step(-1)} disabled={!area || Number(area.replace(',', '.')) <= 1}>−</button><div><input id="waterproof-area" aria-label="Superficie (m²)" name="surfaceArea" inputMode="decimal" autoComplete="off" aria-invalid={Boolean(issue)} aria-describedby={issue ? 'waterproof-error' : undefined} value={area} onChange={e => changeArea(e.target.value)} placeholder="0" /><span>m²</span></div><button type="button" aria-label="Sumar 1 m²" onClick={() => step(1)}>+</button></div></div>
        {template && <div className="cotiq-rate-confirmation"><span><strong>{money(scaledDecimal(template.price))} / m²</strong><small>Confirmada {new Date(template.confirmedAt).toLocaleDateString('es-MX')}</small></span>{latest && latest.confirmedAt !== template.confirmedAt && <button type="button" onClick={() => selectTemplate(latest)}>Usar la tarifa actual del catálogo</button>}</div>}
      </div>
      <div className="cotiq-mobile-summary cq-amount-block"><div><span>Importe actual · MXN</span><strong aria-live="polite">{mobileTotal ? money(Math.round(totals.totalVal * 100)) : 'Sin calcular'}</strong></div><button type="button" onClick={onReview}>Revisar cotización</button><small>Revisa antes de guardar o compartir.</small></div>
    </div>
    {(issue || (pending && !area)) && <p id="waterproof-error" role="alert" className="cotiq-surface-error">{issue || 'Introduce una superficie mayor que cero para calcular.'}</p>}
    <div className="cq-workspace">
      <section className="cq-work-details" aria-label="Detalles del trabajo">
        <header className="cq-details-heading"><h2>Detalles del trabajo</h2><button type="button" aria-label="Texto o voz" className="cotiq-voice-access" onClick={() => onTool('voice')}><Mic size={18} aria-hidden="true" /><span>Texto o voz</span></button></header>
        {!template && (
          <section className="cotiq-express-templates" aria-label="Plantillas Express (1 clic)">
            <div className="cotiq-express-banner">
              <div className="cotiq-express-title-wrap">
                <span className="cotiq-express-pill">1 Clic</span>
                <h3>Plantillas Rápidas de Cotización</h3>
              </div>
              <p>
                Selecciona un sistema para cargar automáticamente <strong>60 m²</strong>, cantidades cerradas de compra,
                partidas de obra, garantía y precios verificados en Querétaro.
              </p>
            </div>
            <div className="cotiq-express-grid">
              {EXPRESS_SERVICES.map(item => {
                const s = findBenchmarkService(item.id);
                if (!s) return null;
                const confirmed = templates.find(t => t.benchmarkOrigin?.serviceId === s.id || findMatchingBenchmark(t)?.id === s.id);
                const rate = confirmed ? scaledDecimal(confirmed.price) / 100 : s.referenceSellingRate;

                return (
                  <button
                    key={s.id}
                    type="button"
                    className="cotiq-express-card"
                    onClick={() => handleSelectExpress(s.id)}
                  >
                    <div className="cotiq-express-card-head">
                      <span className="cotiq-express-badge">{item.badge}</span>
                      <span className="cotiq-express-warranty">{s.warrantyYears || s.commercialYears} años garantía</span>
                    </div>
                    <h4>{s.name}</h4>
                    <p className="cotiq-express-highlight">{item.highlight}</p>
                    <div className="cotiq-express-card-foot">
                      <div className="cotiq-express-price">
                        <strong>{money(rate * 100)} / m²</strong>
                        <small>{confirmed ? 'Tarifa confirmada' : 'Referencia Qro'}</small>
                      </div>
                      <span className="cotiq-express-stamp">
                        Verificado Qro · Nov 2026
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        )}
        <QuoteClientFields quote={quote} clients={clients || []} onChange={onApply} onSelect={onSelectClient} onSave={onSaveClient} searching={clientSearching} onSearchingChange={setClientSearching} />
        {template && !isConfirmedInCatalog && (
          <div className="cotiq-template-unconfirmed-notice" role="status">
            <div className="cotiq-unconfirmed-text">
              <span className="cotiq-badge-unconfirmed">Plantilla sugerida · Verificada en Querétaro</span>
              <p>
                Esta cotización utiliza la tarifa de referencia de Querétaro (<strong>{money(scaledDecimal(template.price))} / m²</strong>).
                Para emitir documentos oficiales con validez comercial, confirma esta tarifa en tu catálogo.
              </p>
            </div>
            <div className="cotiq-unconfirmed-actions">
              <button
                type="button"
                className="cotiq-btn-confirm-express"
                onClick={handleConfirmAsMyTemplate}
              >
                ⚡ Confirmar como mi plantilla (1 clic)
              </button>
              <button
                type="button"
                className="cotiq-btn-customize-draft"
                onClick={() => setEditing(structuredClone(template))}
              >
                Personalizar precio o condiciones
              </button>
            </div>
          </div>
        )}
        {template && <p className="cq-inclusions"><ShieldCheck size={16} aria-hidden="true" />{({ 'materials-labor': 'Materiales y mano de obra', materials: 'Solo materiales · no incluye instalación', labor: 'Solo mano de obra · materiales no incluidos', scope: 'Alcance definido por tu negocio' })[template.includes]}</p>}
        {template && <QuoteExtrasInline template={template} selections={extras} calculation={calculated} onChange={changeExtras} />}
        {techBreakdown && (
          <details className="cotiq-editor-tech-breakdown">
            <summary>
              <span>Desglose técnico de materiales ({techBreakdown.areaM2} m²)</span>
              <small>{money(techBreakdown.materialRequirements.totalCommercialCost * 100)} en mostrador</small>
            </summary>
            <div className="cotiq-tech-breakdown-content">
              <p>
                <strong>Compra recomendada en Querétaro ({benchmarkMatch.materialsBreakdown[0] ? 'Prokon / Home Depot Qro.' : 'Distribuidor local'}):</strong>
              </p>
              <ul className="cotiq-tech-materials-list">
                {techBreakdown.materialRequirements.materials.map(m => (
                  <li key={m.materialId}>
                    <strong>{m.packagingLabel}</strong> — {m.name} ({money(m.purchaseCost * 100)})
                  </li>
                ))}
              </ul>
              <div className="cotiq-tech-totals-row">
                <div>
                  <span>Materiales mostrador:</span>
                  <strong>{money(techBreakdown.materialRequirements.totalCommercialCost * 100)}</strong>
                </div>
                <div>
                  <span>Mano obra ref. Qro:</span>
                  <strong>{money(techBreakdown.laborEstimate.totalAverage * 100)}</strong>
                </div>
                <div>
                  <span>Costo directo:</span>
                  <strong>{money(techBreakdown.estimatedDirectCost * 100)}</strong>
                </div>
              </div>

              {benchmarkMatch && (
                <details className="cotiq-verified-source-drawer">
                  <summary>
                    <span>Ficha y fuente verificada (Querétaro)</span>
                  </summary>
                  <div className="cotiq-verified-source-body">
                    <dl className="cotiq-source-meta-grid">
                      <div>
                        <dt>Distribuidor de referencia</dt>
                        <dd>{benchmarkMatch.sources || 'Prokon Querétaro / The Home Depot Querétaro'}</dd>
                      </div>
                      <div>
                        <dt>Fecha de corte</dt>
                        <dd>{benchmarkMatch.cutoffDate || '2026-11-24'}</dd>
                      </div>
                      <div>
                        <dt>Plazo de ejecución estimado</dt>
                        <dd>{benchmarkMatch.estimatedDays || '2 a 3 días hábiles'}</dd>
                      </div>
                      <div>
                        <dt>Garantía de servicio</dt>
                        <dd>{benchmarkMatch.warrantyYears || benchmarkMatch.commercialYears} años</dd>
                      </div>
                    </dl>
                    {benchmarkMatch.technicalNote && (
                      <div className="cotiq-source-tech-note">
                        <strong>Cálculo de rendimiento y traslapes:</strong>
                        <p>{benchmarkMatch.technicalNote}</p>
                      </div>
                    )}
                    {benchmarkMatch.includedWorkSteps && benchmarkMatch.includedWorkSteps.length > 0 && (
                      <div className="cotiq-source-steps">
                        <strong>Partidas y etapas de ejecución:</strong>
                        <ol>
                          {benchmarkMatch.includedWorkSteps.map((step, idx) => (
                            <li key={idx}>{step}</li>
                          ))}
                        </ol>
                      </div>
                    )}
                  </div>
                </details>
              )}
            </div>
          </details>
        )}
        <QuoteJobContext quote={quote} onChange={onApply} reasons={reasons} onReasons={changeReasons} onConditions={()=>onTool('conditions')} />
        <QuoteAttachments quote={quote} onChange={onApply} onPhotoUpload={onPhotoUpload} />
      </section>
      <QuoteLivePreview quote={quote} totals={totals} company={company} quotes={quotes} readiness={readiness} pending={pending} />
    </div>
    {editing && <WaterproofTemplateForm initial={editing} onClose={() => setEditing(null)} onSave={(t, previous) => { onSaveTemplate(t, previous); setEditing(null); selectTemplate(t); }} />}
  </section>;
}
