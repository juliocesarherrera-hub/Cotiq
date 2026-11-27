import React, { useEffect, useState, useMemo, useRef } from 'react';
import { Mic, ShieldCheck, ChevronDown, Search, Layers, Check, Plus, AlertTriangle, RotateCcw, Copy } from 'lucide-react';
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
import {
  buildThreeTierComparison,
  formatSupplierShoppingList,
  estimateSurplusOffer
} from './quote-differentiators.js';

const signature = (template, area, extras, reasons, hasComparison, hasSurplus) =>
  JSON.stringify([template?.id, template?.confirmedAt, String(area), extras, reasons, Boolean(hasComparison), Boolean(hasSurplus)]);

const EXPRESS_SERVICES = [
  { id: 'rec-acrilico-5-fester', title: 'Impermeabilización Acrílica 5 Años + Malla', highlight: 'Fester A5 + Malla Revaflex', badge: 'Recomendado' },
  { id: 'rec-prefabricado-sbs-40', title: 'Manto Prefabricado SBS 4.0 mm Gravilla', highlight: 'Festermip 8 SBS Gravilla', badge: 'Alta resistencia' },
  { id: 'rec-acrilico-3-fester', title: 'Impermeabilización Acrílica 3 Años', highlight: 'Fester A3 estándar', badge: 'Económico' },
  { id: 'oth-mantenimiento-preventivo', title: 'Mantenimiento Preventivo de Azotea', highlight: 'Lavado + Calafateo + Acrílico', badge: 'Mantenimiento' }
];

const SELECTOR_TABS = [
  { id: 'all', label: 'Todos' },
  { id: 'confirmed', label: 'Mis tarifas' },
  { id: 'acrylic', label: 'Acrílicos' },
  { id: 'prefab', label: 'Prefabricados' },
  { id: 'maintenance', label: 'Mantenimiento' }
];

const QUICK_AREAS = [50, 80, 100, 150];

function cleanSystemTitle(raw = '') {
  return String(raw).replace(/\s*·\s*Sugerencia Qro/gi, '').trim();
}

function inferCategory(text = '') {
  const normalized = String(text).toLowerCase();
  if (normalized.includes('mantenimiento') || normalized.includes('preventivo')) return 'maintenance';
  if (normalized.includes('prefabricado') || normalized.includes('manto') || normalized.includes('sbs') || normalized.includes('app')) return 'prefab';
  return 'acrylic';
}

export default function WaterproofQuotePanel({ quote, catalog, clients, company, quotes, generalTerms, onApply, onSelectClient, onSaveClient, onSaveTemplate, onPendingChange, voiceRequest, onVoiceHandled, onReview, onTool, onPhotoUpload }) {
  const [selected, setSelected] = useState(quote.waterproof?.template.id || '');
  const [area, setArea] = useState(String(quote.waterproof?.area || ''));
  const [extras, setExtras] = useState(() => structuredClone(quote.waterproof?.selections || {}));
  const [reasons, setReasons] = useState(() => quote.waterproof?.inspectionReasons || (quote.waterproof?.preliminary ? ['legacy'] : []));
  const [chosenTemplate, setChosenTemplate] = useState(() => quote.waterproof ? structuredClone(quote.waterproof.template) : null);
  const [editing, setEditing] = useState(null);
  const [clientSearching, setClientSearching] = useState(false);

  // Estados de diferenciadores comerciales
  const [compareThreeTiers, setCompareThreeTiers] = useState(() => Boolean(quote.waterproof?.comparisonOptions?.length));
  const [includeSurplusOffer, setIncludeSurplusOffer] = useState(() => Boolean(quote.waterproof?.surplusNote));
  const [copiedStoreList, setCopiedStoreList] = useState(false);

  // Estados del selector personalizado
  const [selectorOpen, setSelectorOpen] = useState(false);
  const [selectorTab, setSelectorTab] = useState('all');
  const [selectorQuery, setSelectorQuery] = useState('');
  const [showBlankPresets, setShowBlankPresets] = useState(false);
  const selectorRef = useRef(null);

  useEffect(() => {
    const handleOutside = (event) => {
      if (selectorRef.current && !selectorRef.current.contains(event.target)) {
        setSelectorOpen(false);
        setShowBlankPresets(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const templates = configuredTemplates(catalog);
  const template = chosenTemplate;
  const latest = templates.find(t => t.id === selected);

  let calculated, issue = '';
  if (template && area) {
    try {
      calculated = calculateWaterproof(template, area, extras, { allowDraft: !template.confirmedAt });
    } catch (error) {
      issue = error.message;
    }
  }

  const benchmarkMatch = template ? findMatchingBenchmark(template) : null;
  const numArea = parseFloat(String(area || '').replace(',', '.'));
  const techBreakdown = benchmarkMatch && Number.isFinite(numArea) && numArea > 0
    ? calculateServiceBreakdown(benchmarkMatch, numArea)
    : null;
  const surplusOffer = estimateSurplusOffer(techBreakdown);

  const applied = quote.waterproof;
  const appliedReasons = applied?.inspectionReasons || (applied?.preliminary ? ['legacy'] : []);
  const pending = Boolean(applied || selected || area) && (
    !calculated ||
    signature(template, calculated.area, extras, reasons, compareThreeTiers && numArea > 0, includeSurplusOffer && Boolean(surplusOffer)) !==
    signature(applied?.template, applied?.area, applied?.selections, appliedReasons, Boolean(applied?.comparisonOptions?.length), Boolean(applied?.surplusNote))
  );

  useEffect(() => { onPendingChange(pending); }, [pending, onPendingChange]);
  useEffect(() => () => onPendingChange(false), [onPendingChange]);
  useEffect(() => {
    const warn = event => { if (pending) { event.preventDefault(); event.returnValue = ''; } };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [pending]);

  const publish = (
    t,
    nextArea,
    nextExtras,
    nextReasons,
    nextCompare = compareThreeTiers,
    nextSurplus = includeSurplusOffer
  ) => {
    try {
      calculateWaterproof(t, nextArea, nextExtras, { allowDraft: !t.confirmedAt });
      const parsedArea = parseFloat(String(nextArea || '').replace(',', '.'));
      const taxPct = quote.includeIVA ? 16 : 0;
      const comparisonOptions = nextCompare
        ? buildThreeTierComparison({ areaM2: parsedArea, catalog, taxPercent: taxPct })
        : [];

      const matchedB = findMatchingBenchmark(t);
      const nextBreakdown = matchedB && Number.isFinite(parsedArea) && parsedArea > 0
        ? calculateServiceBreakdown(matchedB, parsedArea)
        : null;
      const surplusInfo = nextSurplus ? estimateSurplusOffer(nextBreakdown) : null;

      onApply(current => {
        const updated = applyWaterproofTemplate(current, t, nextArea, nextExtras, nextReasons.length > 0, generalTerms);
        updated.waterproof.inspectionReasons = [...nextReasons];
        updated.waterproof.comparisonOptions = comparisonOptions;
        updated.waterproof.surplusNote = surplusInfo ? surplusInfo.clauseText : '';
        return updated;
      });
    } catch { /* Mantiene la entrada editable sin emitir cálculos inválidos */ }
  };

  const selectTemplate = (t, nextArea = area, { skipConfirm = false } = {}) => {
    if (!skipConfirm && applied && (applied.template.id !== t.id || applied.template.confirmedAt !== t.confirmedAt) && !window.confirm('Cambiar de plantilla o tarifa sustituye la tarifa, el alcance, las condiciones y los adicionales seleccionados de este documento. ¿Usar la selección nueva?')) return false;
    const nextExtras = template?.id === t.id && template?.confirmedAt === t.confirmedAt ? extras : {};
    setSelected(t.id);
    setChosenTemplate(structuredClone(t));
    setArea(nextArea);
    setExtras(nextExtras);
    publish(t, nextArea, nextExtras, reasons, compareThreeTiers, includeSurplusOffer);
    return true;
  };

  const handleSelectExpress = (serviceId, { skipConfirm = false } = {}) => {
    const bService = findBenchmarkService(serviceId);
    if (!bService) return;

    const currentNum = parseFloat(String(area || '').replace(',', '.'));
    const targetArea = Number.isFinite(currentNum) && currentNum > 0 ? String(currentNum) : '60';

    const confirmed = templates.find(t =>
      t.benchmarkOrigin?.serviceId === serviceId ||
      findMatchingBenchmark(t)?.id === serviceId
    );

    const t = confirmed ? structuredClone(confirmed) : benchmarkToTemplateDraft(bService);
    selectTemplate(t, targetArea, { skipConfirm });
  };

  const handleSelectComparisonTier = (serviceId) => {
    handleSelectExpress(serviceId, { skipConfirm: true });
  };

  const chooseById = (id) => {
    setSelectorOpen(false);
    setShowBlankPresets(false);
    setSelectorQuery('');

    if (id.startsWith('benchmark:')) {
      handleSelectExpress(id.slice(10));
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
    publish(confirmed, area, extras, reasons, compareThreeTiers, includeSurplusOffer);
  };

  const handleSyncToBenchmarkRate = (targetBenchmark) => {
    if (!template || !targetBenchmark) return;
    const updated = {
      ...template,
      price: targetBenchmark.referenceSellingRate,
      confirmedAt: new Date().toISOString()
    };
    onSaveTemplate(updated, template);
    setChosenTemplate(structuredClone(updated));
    setSelected(updated.id);
    publish(updated, area, extras, reasons, compareThreeTiers, includeSurplusOffer);
  };

  const changeArea = value => { setArea(value); publish(template, value, extras, reasons, compareThreeTiers, includeSurplusOffer); };
  const step = delta => {
    try {
      const next = decimal(area, 'Superficie') + delta;
      if (next > 0 && next <= 100000) changeArea(String(Math.round(next * 100) / 100));
    } catch {
      if (delta > 0) changeArea('1');
    }
  };
  const changeExtras = next => { setExtras(next); publish(template, area, next, reasons, compareThreeTiers, includeSurplusOffer); };
  const changeReasons = next => { setReasons(next); publish(template, area, extras, next, compareThreeTiers, includeSurplusOffer); };

  const handleCopyStoreList = async () => {
    const text = formatSupplierShoppingList(techBreakdown);
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedStoreList(true);
      setTimeout(() => setCopiedStoreList(false), 2500);
    } catch { /* Ignora si el navegador bloquea el portapapeles */ }
  };

  const request = voiceRequest?.quoteId === quote.id ? voiceRequest : null;
  const interpreted = request && templates.find(t => t.id === request.templateId);
  const totals = quoteTotals(quote);
  const readiness = documentReadiness(quote, company, quotes);
  const mobileTotal = !pending && readiness.financialValid && !totals.invalid && (calculated || (!quote.residentialDraft && quote.items?.some(i => i.description || Number(i.unitPrice) > 0)));

  const isConfirmedInCatalog = Boolean(template?.confirmedAt && templates.some(t => t.id === template.id && t.confirmedAt === template.confirmedAt));
  const currentRatePerM2 = template ? scaledDecimal(template.price) / 100 : 0;
  const isOutdatedRate = Boolean(isConfirmedInCatalog && benchmarkMatch && currentRatePerM2 < benchmarkMatch.referenceSellingRate);

  const selectorOptions = useMemo(() => {
    const confirmedItems = templates.map(t => {
      const b = findMatchingBenchmark(t);
      const years = t.warrantyYears || b?.warrantyYears || b?.commercialYears;
      return {
        value: t.id,
        title: cleanSystemTitle(t.name),
        subtitle: `${years ? `${years} años garantía · ` : ''}Tarifa confirmada en catálogo`,
        badgeText: `Tu tarifa · ${money(scaledDecimal(t.price))}/m²`,
        isConfirmed: true,
        category: inferCategory(`${t.name} ${b?.name || ''}`)
      };
    });

    const benchmarkItems = [...RECOMMENDED_SERVICES, ...OTHER_SYSTEMS]
      .filter(s => !templates.some(t => t.benchmarkOrigin?.serviceId === s.id || findMatchingBenchmark(t)?.id === s.id))
      .map(s => {
        const years = s.warrantyYears || s.commercialYears;
        return {
          value: `benchmark:${s.id}`,
          title: cleanSystemTitle(s.shortName || s.name),
          subtitle: `${years ? `${years} años garantía · ` : ''}Sistema verificado Querétaro`,
          badgeText: `Ref. Qro · ~${money(s.referenceSellingRate * 100)}/m²`,
          isConfirmed: false,
          category: inferCategory(`${s.name} ${s.shortName || ''}`)
        };
      });

    return { confirmedItems, benchmarkItems };
  }, [templates]);

  const filterOption = (opt) => {
    const matchesTab =
      selectorTab === 'all' ||
      (selectorTab === 'confirmed' && opt.isConfirmed) ||
      opt.category === selectorTab;
    const q = selectorQuery.trim().toLowerCase();
    const matchesQuery = !q || opt.title.toLowerCase().includes(q) || opt.subtitle.toLowerCase().includes(q);
    return matchesTab && matchesQuery;
  };

  const visibleConfirmed = selectorOptions.confirmedItems.filter(filterOption);
  const visibleBenchmarks = selectorOptions.benchmarkItems.filter(filterOption);
  const blankPresets = WATERPROOF_PRESETS.filter(p => !templates.some(t => t.presetId === p.id));

  return (
    <section className="cotiq-workbench cq-studio" aria-label="Preparar cotización">
      {request && (
        <div className="cotiq-voice-review" role="status">
          <strong>Revisa la interpretación</strong>
          <p>{interpreted?.name || 'Servicio no disponible'} · {request.area} m²{interpreted ? ` · ${money(scaledDecimal(interpreted.price))} / m²` : ''}</p>
          <div>
            <button type="button" disabled={!interpreted} onClick={() => { if (selectTemplate(interpreted, request.area)) onVoiceHandled(null); }}>Usar interpretación</button>
            <button type="button" onClick={() => onVoiceHandled(null)}>Descartar</button>
          </div>
        </div>
      )}

      {/* BARRA DE CONTROL SUPERIOR */}
      <div className="cq-command">
        <div className="cq-service-block" ref={selectorRef}>
          <label className="cotiq-service-label" htmlFor="waterproof-service-trigger">
            Sistema de impermeabilización
          </label>

          <button
            id="waterproof-service-trigger"
            type="button"
            aria-expanded={selectorOpen}
            className={`cotiq-custom-trigger ${selectorOpen ? 'is-open' : ''}`}
            onClick={() => setSelectorOpen(prev => !prev)}
          >
            <span className="cotiq-trigger-left">
              <Layers size={17} aria-hidden="true" className="cotiq-trigger-icon" />
              {template ? (
                <span className="cotiq-trigger-active-title">{cleanSystemTitle(template.name)}</span>
              ) : (
                <span className="cotiq-trigger-placeholder">Selecciona sistema, mantenimiento o partida...</span>
              )}
            </span>
            <span className="cotiq-trigger-right">
              {template && (
                <span className={`cotiq-selector-badge ${isConfirmedInCatalog ? 'is-confirmed' : 'is-ref'}`}>
                  {isConfirmedInCatalog ? `Tu tarifa · ${money(scaledDecimal(template.price))}/m²` : `Ref. Qro · ~${money(scaledDecimal(template.price))}/m²`}
                </span>
              )}
              <ChevronDown size={17} aria-hidden="true" className={`cotiq-trigger-chevron ${selectorOpen ? 'is-rotated' : ''}`} />
            </span>
          </button>

          {selectorOpen && (
            <div className="cotiq-selector-popover" role="dialog" aria-label="Catálogo de sistemas de impermeabilización">
              <div className="cotiq-popover-search">
                <Search size={15} aria-hidden="true" />
                <input
                  type="text"
                  placeholder="Buscar por marca, años de garantía o tipo..."
                  value={selectorQuery}
                  onChange={e => setSelectorQuery(e.target.value)}
                  autoFocus
                />
              </div>

              <div className="cotiq-popover-tabs" role="tablist">
                {SELECTOR_TABS.map(tab => (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={selectorTab === tab.id}
                    className={`cotiq-popover-tab ${selectorTab === tab.id ? 'is-active' : ''}`}
                    onClick={() => setSelectorTab(tab.id)}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="cotiq-popover-list">
                {visibleConfirmed.length > 0 && (
                  <div className="cotiq-popover-group">
                    <div className="cotiq-popover-group-title">MIS TARIFAS CONFIRMADAS</div>
                    {visibleConfirmed.map(opt => {
                      const isCurrent = selected === opt.value;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          className={`cotiq-popover-row ${isCurrent ? 'is-selected' : ''}`}
                          onClick={() => chooseById(opt.value)}
                        >
                          <div className="cotiq-popover-row-info">
                            <strong>{opt.title} {isCurrent && <Check size={14} aria-hidden="true" />}</strong>
                            <span>{opt.subtitle}</span>
                          </div>
                          <span className="cotiq-selector-badge is-confirmed">{opt.badgeText}</span>
                        </button>
                      );
                    })}
                  </div>
                )}

                {visibleBenchmarks.length > 0 && (
                  <div className="cotiq-popover-group">
                    <div className="cotiq-popover-group-title">SISTEMAS VERIFICADOS · QUERÉTARO</div>
                    {visibleBenchmarks.map(opt => (
                      <button
                        key={opt.value}
                        type="button"
                        className="cotiq-popover-row"
                        onClick={() => chooseById(opt.value)}
                      >
                        <div className="cotiq-popover-row-info">
                          <strong>{opt.title}</strong>
                          <span>{opt.subtitle}</span>
                        </div>
                        <span className="cotiq-selector-badge is-ref">{opt.badgeText}</span>
                      </button>
                    ))}
                  </div>
                )}

                {visibleConfirmed.length === 0 && visibleBenchmarks.length === 0 && (
                  <p className="cotiq-popover-empty">No se encontraron sistemas con ese filtro.</p>
                )}
              </div>

              <div className="cotiq-popover-footer">
                {!showBlankPresets ? (
                  <button type="button" className="cotiq-popover-custom-btn" onClick={() => setShowBlankPresets(true)}>
                    <Plus size={15} aria-hidden="true" /> Crear partida personalizada o configurar en blanco
                  </button>
                ) : (
                  <div className="cotiq-popover-presets">
                    {blankPresets.map(p => (
                      <button key={p.id} type="button" onClick={() => chooseById(`preset:${p.id}`)}>
                        + {p.name}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {template ? (
            <div className="cotiq-sub-actions">
              <button type="button" className="cq-template-edit" onClick={() => setEditing(structuredClone(latest || template))}>
                Editar plantilla
              </button>
              <button type="button" className="cq-template-edit" onClick={() => chooseById('')}>
                Cambiar plantilla
              </button>
            </div>
          ) : (
            <p className="cotiq-composer-help">Confirma tu tarifa una vez. Cotiq la reutiliza en cada trabajo.</p>
          )}
        </div>

        <div className="cq-measure-block">
          <div className="cotiq-measurement">
            <label htmlFor="waterproof-area">Superficie a impermeabilizar</label>
            <div className="cotiq-measurement-control">
              <button type="button" aria-label="Restar 1 m²" onClick={() => step(-1)} disabled={!area || Number(area.replace(',', '.')) <= 1}>−</button>
              <div>
                <input
                  id="waterproof-area"
                  aria-label="Superficie (m²)"
                  name="surfaceArea"
                  inputMode="decimal"
                  autoComplete="off"
                  aria-invalid={Boolean(issue)}
                  aria-describedby={issue ? 'waterproof-error' : undefined}
                  value={area}
                  onChange={e => changeArea(e.target.value)}
                  placeholder="0"
                />
                <span>m²</span>
              </div>
              <button type="button" aria-label="Sumar 1 m²" onClick={() => step(1)}>+</button>
            </div>
            <div className="cotiq-quick-areas" role="group" aria-label="Superficies frecuentes">
              {QUICK_AREAS.map(m2 => (
                <button
                  key={m2}
                  type="button"
                  className={`cotiq-quick-area-pill ${numArea === m2 ? 'is-active' : ''}`}
                  onClick={() => changeArea(String(m2))}
                >
                  {m2} m²
                </button>
              ))}
            </div>
          </div>
          {template && (
            <div className="cotiq-rate-confirmation">
              <span>
                <strong>{money(scaledDecimal(template.price))} / m²</strong>
                <small>{template.confirmedAt ? `Confirmada ${new Date(template.confirmedAt).toLocaleDateString('es-MX')}` : 'Referencia verificada Qro'}</small>
              </span>
              {latest && latest.confirmedAt !== template.confirmedAt && (
                <button type="button" onClick={() => selectTemplate(latest)}>Usar la tarifa actual del catálogo</button>
              )}
            </div>
          )}
        </div>

        <div className="cotiq-mobile-summary cq-amount-block">
          <div>
            <span>Importe actual · MXN</span>
            <strong aria-live="polite">{mobileTotal ? money(Math.round(totals.totalVal * 100)) : 'Sin calcular'}</strong>
            {mobileTotal && template && (
              <small className="cotiq-amount-breakdown">
                {money(scaledDecimal(template.price))}/m²
                {numArea > 0 ? ` · ${numArea} m²` : ''}
              </small>
            )}
          </div>
          <button type="button" onClick={onReview}>Revisar cotización</button>
          <small>Revisa antes de guardar o compartir.</small>
        </div>
      </div>

      {(issue || (pending && !area)) && (
        <p id="waterproof-error" role="alert" className="cotiq-surface-error">
          {issue || 'Introduce una superficie mayor que cero para calcular.'}
        </p>
      )}

      {/* ÁREA DE TRABAJO EN 2 COLUMNAS SIN SCROLL INICIAL */}
      <div className="cq-workspace">
        <section className="cq-work-details" aria-label="Detalles del trabajo">
          <header className="cq-details-heading">
            <h2>Detalles del trabajo</h2>
            <button type="button" aria-label="Texto o voz" className="cotiq-voice-access" onClick={() => onTool('voice')}>
              <Mic size={18} aria-hidden="true" />
              <span>Texto o voz</span>
            </button>
          </header>

          <QuoteClientFields
            quote={quote}
            clients={clients || []}
            onChange={onApply}
            onSelect={onSelectClient}
            onSave={onSaveClient}
            searching={clientSearching}
            onSearchingChange={setClientSearching}
          />

          {template && !isConfirmedInCatalog && (
            <div className="cotiq-template-unconfirmed-notice" role="status">
              <div className="cotiq-unconfirmed-text">
                <span className="cotiq-badge-unconfirmed">Plantilla sugerida · Verificada en Querétaro</span>
                <p>
                  Esta cotización utiliza la tarifa de referencia de Querétaro (<strong>{money(scaledDecimal(template.price))} / m²</strong>).
                  Confírmala para reutilizarla como tarifa oficial de tu negocio.
                </p>
              </div>
              <div className="cotiq-unconfirmed-actions">
                <button type="button" className="cotiq-btn-confirm-express" onClick={handleConfirmAsMyTemplate}>
                  Confirmar como mi plantilla (1 clic)
                </button>
                <button type="button" className="cotiq-btn-customize-draft" onClick={() => setEditing(structuredClone(template))}>
                  Personalizar precio o condiciones
                </button>
              </div>
            </div>
          )}

          {isOutdatedRate && (
            <div className="cotiq-outdated-rate-notice" role="status">
              <span>
                <AlertTriangle size={14} aria-hidden="true" /> Tarifa guardada ({money(scaledDecimal(template.price))}/m²) menor a ref. Qro ({money(benchmarkMatch.referenceSellingRate * 100)}/m²).
              </span>
              <button type="button" onClick={() => handleSyncToBenchmarkRate(benchmarkMatch)}>
                <RotateCcw size={13} aria-hidden="true" /> Actualizar a ref. Qro
              </button>
            </div>
          )}

          {template && (
            <p className="cq-inclusions">
              <ShieldCheck size={16} aria-hidden="true" />
              {({
                'materials-labor': 'Materiales y mano de obra',
                materials: 'Solo materiales · no incluye instalación',
                labor: 'Solo mano de obra · materiales no incluidos',
                scope: 'Alcance definido por tu negocio'
              })[template.includes]}
            </p>
          )}

          {template && Number.isFinite(numArea) && numArea > 0 && (
            <div className="cotiq-compare-toggle-box">
              <label className="cotiq-compare-toggle-label">
                <input
                  type="checkbox"
                  checked={compareThreeTiers}
                  onChange={(e) => {
                    const nextVal = e.target.checked;
                    setCompareThreeTiers(nextVal);
                    publish(template, area, extras, reasons, nextVal, includeSurplusOffer);
                  }}
                />
                <span>
                  <strong>Incluir comparativa de 3 sistemas en el documento</strong>
                  <small>Muestra Económica (3 años), Recomendada (5 años) y Máxima duración (8 años) para {numArea} m².</small>
                </span>
              </label>
            </div>
          )}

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

                <div className="cotiq-store-actions-row">
                  <button
                    type="button"
                    className="cotiq-btn-copy-store"
                    onClick={handleCopyStoreList}
                  >
                    {copiedStoreList ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
                    {copiedStoreList ? 'Lista copiada para tienda' : 'Copiar lista para mostrador'}
                  </button>
                </div>

                {surplusOffer && (
                  <div className="cotiq-surplus-box">
                    <p>
                      <strong>Sobrante cerrado estimado: ~{surplusOffer.extraM2} m²</strong> disponibles del empaque comercial ({surplusOffer.materialName}).
                    </p>
                    <label className="cotiq-surplus-check">
                      <input
                        type="checkbox"
                        checked={includeSurplusOffer}
                        onChange={(e) => {
                          const nextVal = e.target.checked;
                          setIncludeSurplusOffer(nextVal);
                          publish(template, area, extras, reasons, compareThreeTiers, nextVal);
                        }}
                      />
                      <span>Ofrecer aplicación de sobrante en pretiles sin costo adicional</span>
                    </label>
                  </div>
                )}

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
                            {benchmarkMatch.includedWorkSteps.map((stepItem, idx) => (
                              <li key={idx}>{stepItem}</li>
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

          <QuoteJobContext quote={quote} onChange={onApply} reasons={reasons} onReasons={changeReasons} onConditions={() => onTool('conditions')} />
          <QuoteAttachments quote={quote} onChange={onApply} onPhotoUpload={onPhotoUpload} />
        </section>

        {/* COLUMNA DERECHA: PLANTILLAS EXPRESS (ESTADO INICIAL) O VISTA PREVIA DEL DOCUMENTO */}
        {!template ? (
          <section className="cotiq-express-right-panel" aria-label="Plantillas Rápidas de Cotización">
            <div className="cotiq-express-banner">
              <div className="cotiq-express-title-wrap">
                <h3>Plantillas Rápidas de Cotización (1 clic)</h3>
              </div>
              <p>
                Selecciona un sistema para cargar automáticamente <strong>{numArea > 0 ? `${numArea} m²` : '60 m²'}</strong>, cantidades cerradas de compra,
                partidas de obra, garantía y precios verificados en Querétaro.
              </p>
            </div>

            <div className="cotiq-express-grid-2x2">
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
                    <h4>{item.title}</h4>
                    <p className="cotiq-express-highlight">{item.highlight}</p>
                    <div className="cotiq-express-card-foot">
                      <div className="cotiq-express-price">
                        <strong>{money(rate * 100)} / m²</strong>
                        <small>{confirmed ? 'Tu tarifa confirmada' : 'Referencia Qro'}</small>
                      </div>
                      <span className="cotiq-express-stamp">Verificado Qro · Nov 2026</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        ) : (
          <QuoteLivePreview
            quote={quote}
            totals={totals}
            company={company}
            quotes={quotes}
            readiness={readiness}
            pending={pending}
            onSelectTier={handleSelectComparisonTier}
          />
        )}
      </div>

      {editing && (
        <WaterproofTemplateForm
          initial={editing}
          onClose={() => setEditing(null)}
          onSave={(t, previous) => {
            onSaveTemplate(t, previous);
            setEditing(null);
            selectTemplate(t);
          }}
        />
      )}
    </section>
  );
}