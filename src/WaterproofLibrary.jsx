import React, { useState } from 'react';
import { configuredTemplates, templateDraft, WATERPROOF_PRESETS } from './waterproofing.js';
import { money, scaledDecimal } from './roof-model.js';
import WaterproofTemplateForm from './WaterproofTemplateForm.jsx';
import {
  RECOMMENDED_SERVICES,
  OTHER_SYSTEMS
} from './data/queretaro-market-benchmarks.js';
import {
  calculateServiceBreakdown,
  benchmarkToTemplateDraft,
  findMatchingBenchmark
} from './material-calculator.js';
import {
  CheckCircle2,
  Calculator,
  ShieldCheck,
  Building2,
  ChevronDown,
  ChevronUp,
  Info,
  Calendar,
  Layers,
  Sparkles
} from 'lucide-react';

export default function WaterproofLibrary({ catalog, onSave }) {
  const [editing, setEditing] = useState(null);
  const [expandedBreakdown, setExpandedBreakdown] = useState(null);
  const [sampleArea, setSampleArea] = useState('60');

  const templates = configuredTemplates(catalog);
  const numArea = parseFloat(sampleArea.replace(',', '.')) || 60;

  const isConfirmed = benchmarkService => {
    return templates.find(t => {
      if (t.benchmarkOrigin?.serviceId === benchmarkService.id) return true;
      const matched = findMatchingBenchmark(t);
      return matched?.id === benchmarkService.id;
    });
  };

  const handleOpenBenchmark = benchmarkService => {
    const existing = isConfirmed(benchmarkService);
    if (existing) {
      setEditing(structuredClone(existing));
    } else {
      const draft = benchmarkToTemplateDraft(benchmarkService);
      setEditing(draft);
    }
  };

  const renderBenchmarkCard = (service, isPrimary = false) => {
    const confirmedTemplate = isConfirmed(service);
    const isExpanded = expandedBreakdown === service.id;
    const breakdown = calculateServiceBreakdown(service, numArea);
    const materialsSummary = breakdown.materialRequirements.summaryList;

    return (
      <article
        key={service.id}
        className={`cotiq-benchmark-card ${isPrimary ? 'cotiq-benchmark-primary' : ''}`}
      >
        <div className="cotiq-benchmark-header">
          <div className="cotiq-benchmark-title-wrap">
            <span className="cotiq-benchmark-tag">
              {service.system.startsWith('acrilico')
                ? 'Sistema Acrílico'
                : service.system === 'prefabricado'
                ? 'Manto Prefabricado'
                : 'Mantenimiento'}
            </span>
            <span className="cotiq-benchmark-durability">
              {service.commercialYears} años comercial
            </span>
            {confirmedTemplate && (
              <span className="cotiq-benchmark-confirmed-badge">
                <CheckCircle2 size={13} aria-hidden="true" />
                Tarifa activa en catálogo
              </span>
            )}
            <h3>{service.name}</h3>
            <p className="cotiq-benchmark-desc">{service.description}</p>
          </div>
          <div className="cotiq-benchmark-pricing">
            <div className="cotiq-benchmark-rate">
              <span className="cotiq-benchmark-rate-label">Referencia Querétaro</span>
              <strong>{money(service.referenceSellingRate * 100)} / m²</strong>
              <small>Venta promedio sugerida</small>
            </div>
            {confirmedTemplate && (
              <div className="cotiq-benchmark-my-rate">
                <span>Tu tarifa confirmada:</span>
                <strong>{money(scaledDecimal(confirmedTemplate.price))} / m²</strong>
              </div>
            )}
          </div>
        </div>

        <div className="cotiq-benchmark-meta">
          <span>
            <Building2 size={14} aria-hidden="true" />
            Proveedor verificado: {service.materialsBreakdown[0] ? 'Prokon / Home Depot Qro.' : 'Querétaro'}
          </span>
          <span>
            <Calendar size={14} aria-hidden="true" />
            Corte: 24 nov 2026
          </span>
        </div>

        {/* Resumen rápido para la superficie de muestra (ej. 60 m²) */}
        <div className="cotiq-benchmark-sample-summary">
          <p>
            <strong>Para {numArea} m²:</strong> Compra estimada de materiales en mostrador{' '}
            <strong>{money(breakdown.materialRequirements.totalCommercialCost * 100)}</strong>
            {' · '}Mano de obra ref.{' '}
            <strong>{money(breakdown.laborEstimate.totalAverage * 100)}</strong>
          </p>
          <ul className="cotiq-benchmark-bullet-materials">
            {materialsSummary.map((item, idx) => (
              <li key={idx}>{item}</li>
            ))}
          </ul>
        </div>

        <div className="cotiq-benchmark-actions">
          <button
            type="button"
            className="cotiq-btn-breakdown"
            onClick={() => setExpandedBreakdown(isExpanded ? null : service.id)}
            aria-expanded={isExpanded}
          >
            <Calculator size={15} aria-hidden="true" />
            {isExpanded ? 'Ocultar desglose técnico' : `Ver desglose técnico (${numArea} m²)`}
            {isExpanded ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
          </button>

          <button
            type="button"
            className={`cotiq-btn-adopt ${confirmedTemplate ? 'cotiq-btn-edit' : 'cotiq-btn-confirm'}`}
            onClick={() => handleOpenBenchmark(service)}
          >
            {confirmedTemplate ? 'Editar mi tarifa' : 'Configurar y confirmar mi tarifa'}
          </button>
        </div>

        {/* Desglose técnico expandible */}
        {isExpanded && (
          <div className="cotiq-benchmark-drawer" role="region" aria-label="Desglose de cálculo">
            <header className="cotiq-drawer-heading">
              <h4>Desglose técnico para {numArea} m² (Mostrador Querétaro)</h4>
              <p className="cotiq-drawer-note">
                Cantidades redondeadas a unidades comerciales completas (cubetas de 19 L o rollos enteros).
              </p>
            </header>

            <div className="cotiq-drawer-table-wrap">
              <table className="cotiq-drawer-table">
                <thead>
                  <tr>
                    <th>Material / Insumo</th>
                    <th>Consumo teórico</th>
                    <th>Compra mostrador</th>
                    <th>Precio unitario</th>
                    <th>Costo de compra</th>
                  </tr>
                </thead>
                <tbody>
                  {breakdown.materialRequirements.materials.map(mat => (
                    <tr key={mat.materialId}>
                      <td>
                        <strong>{mat.name}</strong>
                        <small>{mat.role} · {mat.provider}</small>
                      </td>
                      <td>
                        {mat.theoreticalQuantity} {mat.theoreticalUnit}
                      </td>
                      <td>
                        <strong>{mat.packagingLabel}</strong>
                      </td>
                      <td>{money(mat.unitPricePublished * 100)}</td>
                      <td>
                        <strong>{money(mat.purchaseCost * 100)}</strong>
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr>
                    <td colSpan="4">
                      <strong>Costo total de materiales a comprar en mostrador</strong>
                    </td>
                    <td>
                      <strong>{money(breakdown.materialRequirements.totalCommercialCost * 100)}</strong>
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>

            <div className="cotiq-drawer-labor-box">
              <div className="cotiq-drawer-labor-col">
                <h5>Mano de obra estimada en Querétaro</h5>
                <p>
                  Rango promedio observado: <strong>{money(breakdown.laborEstimate.rateAverage * 100)} / m²</strong>{' '}
                  (mín. {money(breakdown.laborEstimate.rateMin * 100)} — máx. {money(breakdown.laborEstimate.rateMax * 100)}).
                </p>
                <p>
                  Mano de obra estimada para {numArea} m²:{' '}
                  <strong>{money(breakdown.laborEstimate.totalAverage * 100)}</strong>
                </p>
              </div>

              <div className="cotiq-drawer-margin-col">
                <h5>Referencia comercial de venta</h5>
                <p>
                  Precio sugerido de mercado:{' '}
                  <strong>{money(breakdown.referenceSellingTotal * 100)}</strong>
                </p>
                <p>
                  Costo directo estimado (Material + MO):{' '}
                  <strong>{money(breakdown.estimatedDirectCost * 100)}</strong>
                </p>
                <p className="cotiq-drawer-margin-highlight">
                  Margen bruto proyectado:{' '}
                  <strong>{money(breakdown.estimatedGrossMargin * 100)}</strong>{' '}
                  ({breakdown.estimatedGrossMarginPercent}%)
                </p>
              </div>
            </div>

            <p className="cotiq-benchmark-disclaimer">
              <Info size={14} aria-hidden="true" />
              Precios verificados con proveedores de Querétaro al 24 de noviembre de 2026.
              Esta estimación técnica no sustituye la inspección de la losa ni constituye una cotización oficial
              hasta que confirmes las tarifas de tu negocio.
            </p>
          </div>
        )}
      </article>
    );
  };

  return (
    <section className="cotiq-template-library" aria-label="Biblioteca de cotizaciones de impermeabilización">
      <header className="cotiq-library-hero">
        <div className="cotiq-library-hero-text">
          <h2>Biblioteca de cotizaciones predeterminadas — Querétaro</h2>
          <p>
            Sistemas residenciales con materiales, rendimientos, mano de obra y precios verificados en mostrador
            al <strong>24 de noviembre de 2026</strong> en la zona metropolitana de Querétaro.
          </p>
        </div>
        <div className="cotiq-library-area-tester">
          <label htmlFor="library-sample-area">Calcular para:</label>
          <div className="cotiq-tester-input-wrap">
            <input
              id="library-sample-area"
              type="text"
              inputMode="decimal"
              value={sampleArea}
              onChange={e => setSampleArea(e.target.value)}
              placeholder="60"
            />
            <span>m²</span>
          </div>
        </div>
      </header>

      {/* GRUPO 1: SERVICIOS RECOMENDADOS */}
      <section className="cotiq-library-section" aria-labelledby="heading-recommended">
        <div className="cotiq-section-title-wrap">
          <div className="cotiq-section-badge cotiq-badge-recommended">
            <Sparkles size={14} aria-hidden="true" />
            Grupo 1
          </div>
          <div>
            <h3 id="heading-recommended">Servicios Recomendados (Querétaro)</h3>
            <p>Sistemas estándar de alta disponibilidad en distribuidores locales (Fester Prokon / Home Depot).</p>
          </div>
        </div>
        <div className="cotiq-benchmark-grid">
          {RECOMMENDED_SERVICES.map(s => renderBenchmarkCard(s, true))}
        </div>
      </section>

      {/* GRUPO 2: OTROS SISTEMAS VERIFICADOS */}
      <section className="cotiq-library-section" aria-labelledby="heading-other">
        <div className="cotiq-section-title-wrap">
          <div className="cotiq-section-badge cotiq-badge-other">
            <Layers size={14} aria-hidden="true" />
            Grupo 2
          </div>
          <div>
            <h3 id="heading-other">Otros Sistemas Especializados</h3>
            <p>Sistemas de alto desempeño de 7 años, membranas APP y mantenimientos preventivos.</p>
          </div>
        </div>
        <div className="cotiq-benchmark-grid">
          {OTHER_SYSTEMS.map(s => renderBenchmarkCard(s, false))}
        </div>
      </section>

      {/* GRUPO 3: MIS SERVICIOS (TARIFAS CONFIRMADAS) */}
      <section className="cotiq-library-section cotiq-my-templates" aria-labelledby="heading-confirmed">
        <div className="cotiq-section-title-wrap">
          <div className="cotiq-section-badge cotiq-badge-confirmed">
            <ShieldCheck size={14} aria-hidden="true" />
            Mis Tarifas
          </div>
          <div>
            <h3 id="heading-confirmed">Tarifas confirmadas de mi negocio ({templates.length})</h3>
            <p>Estas son las tarifas activas que se aplican automáticamente en el editor de cotizaciones.</p>
          </div>
        </div>

        {templates.length === 0 ? (
          <div className="cotiq-empty-templates">
            <p>Aún no has confirmado tarifas propias en tu catálogo.</p>
            <p>Selecciona un servicio recomendado arriba para adoptar y confirmar tu tarifa en un solo paso.</p>
          </div>
        ) : (
          <div className="cotiq-confirmed-grid">
            {templates.map(t => (
              <div key={t.id} className="cotiq-confirmed-item">
                <div className="cotiq-confirmed-info">
                  <h4>{t.name}</h4>
                  <p>
                    <strong>{money(scaledDecimal(t.price))} / m²</strong> · {t.extras.length} adicionales
                  </p>
                  <small>
                    Confirmada el {new Date(t.confirmedAt).toLocaleDateString('es-MX')}
                  </small>
                </div>
                <button
                  type="button"
                  className="cotiq-btn-edit-confirmed"
                  onClick={() => setEditing(structuredClone(t))}
                >
                  Editar tarifa
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* PLANTILLAS EN BLANCO (Configurar desde cero) */}
      <details className="cotiq-blank-presets">
        <summary>Configurar servicio desde cero (sin plantilla predeterminada)</summary>
        <p>Si manejas un sistema distinto, puedes crear una tarifa personalizada sin base predefinida:</p>
        <div className="cotiq-template-presets">
          {WATERPROOF_PRESETS.map(preset => (
            <button
              key={preset.id}
              type="button"
              onClick={() => setEditing(templateDraft(preset, catalog))}
            >
              {preset.name}
              <span>
                {templates.some(t => t.presetId === preset.id) ? 'Editar existente' : 'Crear en blanco'}
              </span>
            </button>
          ))}
        </div>
      </details>

      {editing && (
        <WaterproofTemplateForm
          initial={editing}
          onClose={() => setEditing(null)}
          onSave={(template, previous) => {
            onSave(template, previous);
            setEditing(null);
          }}
        />
      )}
    </section>
  );
}
