import {
  BENCHMARK_METADATA,
  VERIFIED_MATERIALS,
  RECOMMENDED_SERVICES,
  OTHER_SYSTEMS,
  VERIFIED_EXTRAS
} from './data/queretaro-market-benchmarks.js';

/**
 * COTIQ — MOTOR TÉCNICO DE CÁLCULO DE MATERIALES Y MANO DE OBRA
 * Zona: Santiago de Querétaro, Qro. (Fecha de corte: 24 de noviembre de 2026)
 *
 * REGLAS TÉCNICAS:
 * 1. Rendimiento y traslapes en mantos prefabricados:
 *    Rollo nominal 10 m × 1 m (10 m²).
 *    Traslape longitudinal de 10 cm + traslape transversal en cabeceras de 15 cm = ~12% merma.
 *    Rendimiento efectivo neto = 8.8 m² por rollo (factor 0.1136 rollos/m²).
 * 2. Malla de refuerzo acrílica (Revaflex):
 *    Rollo nominal 110 m². Traslape entre lienzos de 10 cm = 100 m² efectivos por rollo.
 * 3. Redondeo a unidades comerciales completas:
 *    Los materiales de mostrador en Querétaro se compran por cubeta, rollo o cartucho entero.
 *    El costo de compra comercial debe redondearse al entero superior (Math.ceil).
 * 4. Distinción de costos:
 *    - Costo de compra comercial (lo que desembolsa el instalador en mostrador).
 *    - Costo teórico proporcional (el valor exacto de lo consumido en la superficie).
 *    - Estimación de mano de obra según rango local observado en Querétaro.
 *    - Precio sugerido de venta al cliente (referencia de mercado).
 */

export function getVerifiedMaterial(materialId) {
  return VERIFIED_MATERIALS.find(m => m.id === materialId) || null;
}

export function findBenchmarkService(serviceId) {
  return (
    RECOMMENDED_SERVICES.find(s => s.id === serviceId) ||
    OTHER_SYSTEMS.find(s => s.id === serviceId) ||
    null
  );
}

export function getAllBenchmarkServices() {
  return [...RECOMMENDED_SERVICES, ...OTHER_SYSTEMS];
}

/**
 * Calcula los requerimientos detallados de materiales para una superficie en m².
 * @param {Object|string} service - Objeto de servicio o ID del servicio
 * @param {number|string} areaM2 - Superficie en m²
 * @returns {Object} Desglose completo de materiales con redondeo comercial
 */
export function calculateMaterialRequirements(service, areaM2) {
  const s = typeof service === 'string' ? findBenchmarkService(service) : service;
  const numArea = typeof areaM2 === 'string' ? parseFloat(areaM2.replace(',', '.')) : Number(areaM2);

  if (!s || !s.materialsBreakdown || !Number.isFinite(numArea) || numArea <= 0) {
    return {
      areaM2: 0,
      materials: [],
      totalCommercialCost: 0,
      totalTheoreticalCost: 0,
      summaryList: []
    };
  }

  const materials = [];
  let totalCommercialCost = 0;
  let totalTheoreticalCost = 0;

  for (const item of s.materialsBreakdown) {
    const mat = getVerifiedMaterial(item.materialId);
    if (!mat) continue;

    let theoreticalQuantity = 0;
    let theoreticalUnit = '';
    let packagesToBuy = 0;
    let packagingUnit = mat.packagingUnit || 'unidad';
    let commercialQuantity = 0;
    let commercialUnit = '';
    let packagingLabel = '';
    let unitPrice = mat.pricePublished || 0;

    if (item.litersPerM2) {
      // Líquido por litro (impermeabilizantes acrílicos, primarios, selladores)
      const packageVol = mat.packageVolumeLiters || 19;
      theoreticalQuantity = Math.round(numArea * item.litersPerM2 * 100) / 100;
      theoreticalUnit = 'L';
      packagesToBuy = Math.ceil(theoreticalQuantity / packageVol);
      commercialQuantity = packagesToBuy * packageVol;
      commercialUnit = 'L';
      packagingLabel = `${packagesToBuy} ${packagesToBuy === 1 ? 'cubeta' : 'cubetas'} de ${packageVol} L (${commercialQuantity} L)`;
    } else if (item.rollsPerM2 || mat.category === 'membrana_prefabricada') {
      // Manto prefabricado con traslapes (8.8 m² útiles por rollo de 10 m²)
      const effectiveAreaPerRoll = mat.effectiveAreaM2 || 8.8;
      const nominalRollArea = mat.nominalAreaM2 || 10;
      const exactRolls = numArea / effectiveAreaPerRoll;
      theoreticalQuantity = Math.round(exactRolls * 100) / 100;
      theoreticalUnit = 'rollos teóricos';
      packagesToBuy = Math.ceil(exactRolls);
      commercialQuantity = packagesToBuy * nominalRollArea;
      commercialUnit = 'm² nominales';
      packagingLabel = `${packagesToBuy} ${packagesToBuy === 1 ? 'rollo' : 'rollos'} de ${nominalRollArea} m² (${mat.brand})`;
    } else if (item.m2PerM2 || mat.category === 'malla_refuerzo') {
      // Malla de refuerzo en rollo continuo (ej. Revaflex 110 m² nominal, 100 m² neto con traslapes)
      const effectiveAreaPerRoll = mat.effectiveAreaM2 || 100;
      const nominalArea = mat.nominalAreaM2 || 110;
      theoreticalQuantity = Math.round(numArea * (item.m2PerM2 || 1.1) * 100) / 100;
      theoreticalUnit = 'm² con traslape';
      packagesToBuy = Math.ceil(numArea / effectiveAreaPerRoll);
      commercialQuantity = packagesToBuy * nominalArea;
      commercialUnit = 'm²';
      packagingLabel = `${packagesToBuy} ${packagesToBuy === 1 ? 'rollo' : 'rollos'} (${mat.packaging})`;
    } else if (item.unitsPerM2) {
      // Consumibles asociados (ej. gas LP por rollo colocado, o sellador)
      if (mat.category === 'consumible_instalacion') {
        const rollsNeeded = Math.ceil(numArea / 8.8);
        theoreticalQuantity = Math.round(numArea * item.unitsPerM2 * 100) / 100;
        theoreticalUnit = 'cargas';
        packagesToBuy = rollsNeeded;
        commercialQuantity = rollsNeeded;
        commercialUnit = 'rollos a termofusionar';
        packagingLabel = `${packagesToBuy} ${packagesToBuy === 1 ? 'unidad' : 'unidades'} de gas/consumible soplete`;
      } else {
        theoreticalQuantity = Math.round(numArea * item.unitsPerM2 * 100) / 100;
        theoreticalUnit = 'unidades';
        packagesToBuy = Math.ceil(theoreticalQuantity);
        commercialQuantity = packagesToBuy;
        commercialUnit = 'piezas';
        packagingLabel = `${packagesToBuy} ${mat.packaging}`;
      }
    }

    const purchaseCost = Math.round(packagesToBuy * unitPrice * 100) / 100;
    const theoreticalCost =
      theoreticalQuantity > 0 && commercialQuantity > 0
        ? Math.round((theoreticalQuantity / commercialQuantity) * purchaseCost * 100) / 100
        : purchaseCost;

    totalCommercialCost += purchaseCost;
    totalTheoreticalCost += theoreticalCost;

    materials.push({
      materialId: mat.id,
      brand: mat.brand,
      name: mat.name,
      category: mat.category,
      role: item.role,
      packagingDescription: mat.packaging,
      packagingLabel,
      packagesToBuy,
      packagingUnit,
      commercialQuantity,
      commercialUnit,
      theoreticalQuantity,
      theoreticalUnit,
      unitPricePublished: unitPrice,
      purchaseCost,
      theoreticalCost,
      provider: mat.provider,
      providerLocation: mat.providerLocation,
      notes: mat.notes
    });
  }

  totalCommercialCost = Math.round(totalCommercialCost * 100) / 100;
  totalTheoreticalCost = Math.round(totalTheoreticalCost * 100) / 100;

  const summaryList = materials.map(m => `${m.packagingLabel} — ${m.name}`);

  return {
    areaM2: numArea,
    materials,
    totalCommercialCost,
    totalTheoreticalCost,
    summaryList
  };
}

/**
 * Calcula la estimación de mano de obra para un sistema y superficie en Querétaro.
 * @param {Object|string} service
 * @param {number|string} areaM2
 * @returns {Object} Rangos mínimo, promedio y máximo de mano de obra
 */
export function calculateLaborEstimate(service, areaM2) {
  const s = typeof service === 'string' ? findBenchmarkService(service) : service;
  const numArea = typeof areaM2 === 'string' ? parseFloat(areaM2.replace(',', '.')) : Number(areaM2);

  if (!Number.isFinite(numArea) || numArea <= 0) {
    return {
      rateMin: 0,
      rateAverage: 0,
      rateMax: 0,
      totalMin: 0,
      totalAverage: 0,
      totalMax: 0,
      benchmarkSource: ''
    };
  }

  let rateMin = 45;
  let rateAverage = 65;
  let rateMax = 85;
  let benchmarkSource = 'Promedio acrílico estándar en Querétaro';

  if (s) {
    if (s.system === 'acrilico') {
      rateMin = 45;
      rateAverage = s.referenceLaborRate || 65;
      rateMax = 85;
      benchmarkSource = 'Acrílico estándar a 2 capas con sellador en Querétaro';
    } else if (s.system === 'acrilico_reforzado') {
      rateMin = 65;
      rateAverage = s.referenceLaborRate || 90;
      rateMax = 115;
      benchmarkSource = 'Acrílico con tendido de malla Revaflex (instalación calificada)';
    } else if (s.system === 'prefabricado') {
      rateMin = 85;
      rateAverage = s.referenceLaborRate || 120;
      rateMax = 155;
      benchmarkSource = 'Termofusión de manto prefabricado con soplete y primario';
    } else if (s.system === 'mantenimiento') {
      rateMin = 35;
      rateAverage = s.referenceLaborRate || 55;
      rateMax = 75;
      benchmarkSource = 'Mantenimiento superficial y sellado puntual';
    } else if (s.referenceLaborRate) {
      rateAverage = s.referenceLaborRate;
      rateMin = Math.round(rateAverage * 0.75);
      rateMax = Math.round(rateAverage * 1.3);
      benchmarkSource = 'Tarifa de mano de obra referenciada para Querétaro';
    }
  }

  return {
    rateMin,
    rateAverage,
    rateMax,
    totalMin: Math.round(rateMin * numArea * 100) / 100,
    totalAverage: Math.round(rateAverage * numArea * 100) / 100,
    totalMax: Math.round(rateMax * numArea * 100) / 100,
    benchmarkSource
  };
}

/**
 * Combina el desglose técnico de materiales, la mano de obra y el precio de venta de mercado.
 * @param {Object|string} service
 * @param {number|string} areaM2
 * @returns {Object} Desglose completo de costo directo, venta y margen sugerido
 */
export function calculateServiceBreakdown(service, areaM2) {
  const s = typeof service === 'string' ? findBenchmarkService(service) : service;
  const numArea = typeof areaM2 === 'string' ? parseFloat(areaM2.replace(',', '.')) : Number(areaM2);
  const materialReqs = calculateMaterialRequirements(s, numArea);
  const laborEst = calculateLaborEstimate(s, numArea);

  const referenceSellingRate = s?.referenceSellingRate || 0;
  const referenceSellingTotal = Math.round(referenceSellingRate * numArea * 100) / 100;
  const estimatedDirectCost = Math.round((materialReqs.totalCommercialCost + laborEst.totalAverage) * 100) / 100;
  const estimatedGrossMargin = Math.round((referenceSellingTotal - estimatedDirectCost) * 100) / 100;
  const estimatedGrossMarginPercent =
    referenceSellingTotal > 0
      ? Math.round((estimatedGrossMargin / referenceSellingTotal) * 1000) / 10
      : 0;

  return {
    service: s,
    areaM2: numArea,
    materialRequirements: materialReqs,
    laborEstimate: laborEst,
    referenceSellingRate,
    referenceSellingTotal,
    estimatedDirectCost,
    estimatedGrossMargin,
    estimatedGrossMarginPercent,
    consultationDate: BENCHMARK_METADATA.consultationDate,
    region: BENCHMARK_METADATA.region
  };
}

/**
 * Convierte un servicio de benchmark verificado en una plantilla borrador para Cotiq.
 * Permite que el instalador la adopte y confirme como tarifa oficial en su catálogo.
 * @param {Object} benchmarkService
 * @returns {Object} Plantilla válida lista para WaterproofTemplateForm
 */
export function benchmarkToTemplateDraft(benchmarkService) {
  if (!benchmarkService) return null;

  let presetId = 'acrylic';
  if (benchmarkService.system === 'prefabricado') presetId = 'membrane';
  else if (benchmarkService.system === 'mantenimiento') presetId = 'maintenance';

  const extras = (benchmarkService.recommendedExtras || []).map(extraId => {
    const ex = VERIFIED_EXTRAS.find(e => e.id === extraId);
    if (!ex) return null;
    return {
      id: crypto.randomUUID(),
      name: ex.name,
      unit: ex.unit,
      price: String(ex.referencePrice),
      component: 'work', // Trabajo adicional independiente no incluido en la tarifa
      separate: true
    };
  }).filter(Boolean);

  const stepsText = benchmarkService.includedWorkSteps && benchmarkService.includedWorkSteps.length > 0
    ? '\n\nEtapas de ejecución incluidas:\n' + benchmarkService.includedWorkSteps.map((step, idx) => `${idx + 1}. ${step}`).join('\n')
    : '';
  const fullScope = `${benchmarkService.scope}${stepsText}`;

  const warrantyYears = benchmarkService.warrantyYears || benchmarkService.commercialYears;
  const warrantyText = `Garantía de servicio: ${warrantyYears} años sobre correcta aplicación y hermeticidad (sujeto a losa con pendiente pluvial mínima del 2%). Durabilidad comercial estimada de materiales según fabricante: ${benchmarkService.commercialYears || warrantyYears} años.`;

  const termsText = `Anticipo del 50% al suministro de materiales y 50% contra entrega terminada a entera satisfacción.${benchmarkService.estimatedDays ? ` Plazo estimado de obra: ${benchmarkService.estimatedDays}.` : ''}`;

  return {
    version: 1,
    id: crypto.randomUUID(),
    presetId,
    name: benchmarkService.name,
    price: String(benchmarkService.referenceSellingRate),
    includes: benchmarkService.includes || 'materials-labor',
    taxPercent: '16',
    validityDays: '15',
    scope: fullScope,
    terms: termsText,
    warranty: warrantyText,
    exclusions: benchmarkService.exclusions || '',
    advancePercent: '50',
    extras,
    confirmedAt: null, // Requiere confirmación explícita del usuario para ser tarifa oficial
    benchmarkOrigin: {
      serviceId: benchmarkService.id,
      system: benchmarkService.system,
      referenceDate: benchmarkService.cutoffDate || benchmarkService.verificationDate,
      commercialYears: benchmarkService.commercialYears,
      warrantyYears: benchmarkService.warrantyYears,
      estimatedDays: benchmarkService.estimatedDays,
      sources: benchmarkService.sources,
      technicalNote: benchmarkService.technicalNote,
      source: 'Verificado Querétaro (Prokon / The Home Depot)'
    }
  };
}

/**
 * Encuentra el servicio de referencia que mejor coincide con una plantilla del catálogo.
 * @param {Object|string} template
 * @returns {Object|null}
 */
export function findMatchingBenchmark(template) {
  if (!template) return null;
  const rawName = typeof template === 'string' ? template : (template.name || '');
  const normalized = rawName.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

  if (template.benchmarkOrigin?.serviceId) {
    const match = findBenchmarkService(template.benchmarkOrigin.serviceId);
    if (match) return match;
  }

  if (normalized.includes('a5') || normalized.includes('malla') || (normalized.includes('acrilic') && normalized.includes('5'))) {
    return findBenchmarkService('rec-acrilico-5-fester');
  }
  if (normalized.includes('a3') || (normalized.includes('acrilic') && normalized.includes('3'))) {
    return findBenchmarkService('rec-acrilico-3-fester');
  }
  if (normalized.includes('sbs') || (normalized.includes('prefabricad') && normalized.includes('sbs'))) {
    return findBenchmarkService('rec-prefabricado-sbs-40');
  }
  if (normalized.includes('a7') || (normalized.includes('acrilic') && normalized.includes('7'))) {
    return findBenchmarkService('oth-acrilico-7-fester');
  }
  if (normalized.includes('app') || normalized.includes('sika manto')) {
    return findBenchmarkService('oth-prefabricado-app-40');
  }
  if (normalized.includes('mantenimiento') || normalized.includes('refrescamiento')) {
    return findBenchmarkService('oth-mantenimiento-preventivo');
  }
  if (template.presetId === 'membrane' || normalized.includes('prefabricad')) {
    return findBenchmarkService('rec-prefabricado-sbs-40');
  }
  if (template.presetId === 'acrylic' || normalized.includes('acrilic')) {
    return findBenchmarkService('rec-acrilico-5-fester');
  }
  if (template.presetId === 'maintenance') {
    return findBenchmarkService('oth-mantenimiento-preventivo');
  }

  return null;
}
