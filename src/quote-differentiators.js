import { configuredTemplates } from './waterproofing.js';
import { scaledDecimal } from './roof-model.js';
import {
  calculateServiceBreakdown,
  findBenchmarkService,
  findMatchingBenchmark
} from './material-calculator.js';

const TIER_DEFINITIONS = [
  {
    serviceId: 'rec-acrilico-3-fester',
    tierLabel: 'Económica',
    fallbackTitle: 'Acrílico 3 Años (Fester A3)',
    highlight: 'Recubrimiento acrílico estándar a 2 manos',
    recommended: false
  },
  {
    serviceId: 'rec-acrilico-5-fester',
    tierLabel: 'Recomendada',
    fallbackTitle: 'Acrílico 5 Años + Malla Revaflex',
    highlight: 'Sistema elastomérico reforzado con membrana',
    recommended: true
  },
  {
    serviceId: 'rec-prefabricado-sbs-40',
    tierLabel: 'Máxima duración',
    fallbackTitle: 'Manto Prefabricado SBS 4.0 mm',
    highlight: 'Termofusionado con soplete · alta resistencia',
    recommended: false
  }
];

/**
 * Genera las 3 opciones comparativas (Económica, Recomendada, Máxima duración)
 * respetando tarifas confirmadas en catálogo o usando benchmarks verificados de Querétaro.
 */
export function buildThreeTierComparison({ areaM2, catalog = [], taxPercent = 16 }) {
  const numericArea = Number(areaM2);
  if (!Number.isFinite(numericArea) || numericArea <= 0) return [];

  const confirmedTemplates = configuredTemplates(catalog);

  return TIER_DEFINITIONS.map((tier) => {
    const benchmark = findBenchmarkService(tier.serviceId);
    if (!benchmark) return null;

    const confirmed = confirmedTemplates.find(
      (t) =>
        t.benchmarkOrigin?.serviceId === tier.serviceId ||
        findMatchingBenchmark(t)?.id === tier.serviceId
    );

    const breakdown = calculateServiceBreakdown(benchmark, numericArea);
    const unitRate = confirmed
      ? scaledDecimal(confirmed.price) / 100
      : benchmark.referenceSellingRate;

    const subtotal = Math.round(unitRate * numericArea * 100) / 100;
    const taxAmount = taxPercent > 0 ? Math.round(subtotal * (taxPercent / 100) * 100) / 100 : 0;
    const total = Math.round((subtotal + taxAmount) * 100) / 100;

    return {
      serviceId: tier.serviceId,
      tierLabel: tier.tierLabel,
      recommended: tier.recommended,
      title: confirmed?.name || benchmark.shortName || tier.fallbackTitle,
      highlight: tier.highlight,
      warrantyYears: confirmed?.warrantyYears || benchmark.warrantyYears || benchmark.commercialYears || 3,
      areaM2: numericArea,
      unitRate,
      subtotal,
      total,
      isConfirmedRate: Boolean(confirmed),
      materialsSummary: breakdown.materialRequirements.materials
        .map((m) => m.packagingLabel)
        .join(' + ')
    };
  }).filter(Boolean);
}

/**
 * Formatea una lista limpia de compra para enviar por WhatsApp al distribuidor
 * (sin precios de venta, sin margen ni mano de obra).
 */
export function formatSupplierShoppingList(techBreakdown) {
  if (!techBreakdown?.materialRequirements?.materials?.length) return '';

  const lines = techBreakdown.materialRequirements.materials.map(
    (m) => `• ${m.packagingLabel} — ${m.name}`
  );

  return [
    `Lista de materiales para compra (obra ${techBreakdown.areaM2} m²):`,
    ...lines
  ].join('\n');
}

/**
 * Calcula si el redondeo a cubetas/rollos cerrados del impermeabilizante principal
 * deja material sobrante útil (entre 3 y 25 m²) para pretiles o chaflanes.
 */
export function estimateSurplusOffer(techBreakdown) {
  const materials = techBreakdown?.materialRequirements?.materials || [];
  const areaM2 = Number(techBreakdown?.areaM2 || 0);
  if (!materials.length || areaM2 <= 0) return null;

  const isSecondaryAccessory = (mat) => {
    const label = `${mat.materialId || ''} ${mat.name || ''}`.toLowerCase();
    return (
      label.includes('sellador') ||
      label.includes('primer') ||
      label.includes('malla') ||
      label.includes('membrana')
    );
  };

  const coatingCandidates = materials.filter((m) => !isSecondaryAccessory(m));
  const pool = coatingCandidates.length > 0 ? coatingCandidates : materials;
  const primary = [...pool].sort(
    (a, b) => Number(b.purchaseCost || 0) - Number(a.purchaseCost || 0)
  )[0];
  if (!primary) return null;

  const purchased = Number(primary.purchaseCost || 0);
  const theoretical = Number(primary.theoreticalCost ?? primary.consumedCost ?? 0);

  if (theoretical <= 0 || purchased <= theoretical) return null;

  const rawExtraM2 = Math.floor(areaM2 * ((purchased - theoretical) / theoretical));
  const extraM2 = Math.min(rawExtraM2, 25);
  if (extraM2 < 3) return null;

  return {
    extraM2,
    materialName: primary.name,
    clauseText: `Incluye aplicación sin costo adicional en pretiles, chaflanes o cuarto de lavado (hasta ${extraM2} m² adicionales) aprovechando el rendimiento cerrado del material adquirido para su obra.`
  };
}