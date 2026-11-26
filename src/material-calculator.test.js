import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateMaterialRequirements,
  calculateLaborEstimate,
  calculateServiceBreakdown,
  benchmarkToTemplateDraft,
  findBenchmarkService,
  findMatchingBenchmark,
  getAllBenchmarkServices
} from './material-calculator.js';
import { validateWaterproofTemplate } from './waterproofing.js';

test('calcula requerimientos para 60 m² con Fester A3 redondeando cubetas al entero superior', () => {
  const service = findBenchmarkService('rec-acrilico-3-fester');
  assert.ok(service);
  const result = calculateMaterialRequirements(service, 60);

  assert.equal(result.areaM2, 60);
  assert.equal(result.materials.length, 2);

  // Primario / Sellador: 60 m² * 0.15 L/m² = 9 L teóricos -> 1 cubeta de 19 L
  const sellador = result.materials.find(m => m.materialId === 'mat-fester-acriton-sellador');
  assert.ok(sellador);
  assert.equal(sellador.packagesToBuy, 1);
  assert.equal(sellador.commercialQuantity, 19);
  assert.equal(sellador.theoreticalQuantity, 9);
  assert.equal(sellador.purchaseCost, 1450.00);

  // Fester A3: 60 m² * 1.0 L/m² = 60 L teóricos -> ceil(60/19) = 4 cubetas (76 L comprados)
  const festerA3 = result.materials.find(m => m.materialId === 'mat-fester-a3');
  assert.ok(festerA3);
  assert.equal(festerA3.packagesToBuy, 4);
  assert.equal(festerA3.commercialQuantity, 76);
  assert.equal(festerA3.theoreticalQuantity, 60);
  assert.equal(festerA3.unitPricePublished, 1928.00);
  assert.equal(festerA3.purchaseCost, 7712.00);

  // Total compra comercial
  assert.equal(result.totalCommercialCost, 1450.00 + 7712.00); // 9,162.00 MXN
});

test('calcula requerimientos para 60 m² con Fester A5 y Malla Revaflex', () => {
  const service = findBenchmarkService('rec-acrilico-5-fester');
  assert.ok(service);
  const result = calculateMaterialRequirements(service, 60);

  assert.equal(result.materials.length, 3);

  // Sellador: 60 * 0.20 = 12 L -> 1 cubeta de 19 L ($1,450)
  const sellador = result.materials.find(m => m.materialId === 'mat-fester-acriton-sellador');
  assert.equal(sellador.packagesToBuy, 1);
  assert.equal(sellador.purchaseCost, 1450.00);

  // Fester A5: 60 * 1.10 = 66 L -> ceil(66/19) = 4 cubetas de 19 L (76 L, $2,217 c/u = $8,868)
  const festerA5 = result.materials.find(m => m.materialId === 'mat-fester-a5');
  assert.equal(festerA5.packagesToBuy, 4);
  assert.equal(festerA5.commercialQuantity, 76);
  assert.equal(festerA5.purchaseCost, 8868.00);

  // Malla Revaflex: 60 m² -> 1 rollo de 110 m² ($2,850)
  const malla = result.materials.find(m => m.materialId === 'mat-fester-revaflex');
  assert.equal(malla.packagesToBuy, 1);
  assert.equal(malla.purchaseCost, 2850.00);

  assert.equal(result.totalCommercialCost, 1450.00 + 8868.00 + 2850.00); // 13,168.00 MXN
});

test('calcula membrana prefabricada con traslapes de 10 cm (8.8 m² útiles por rollo de 10 m²)', () => {
  const service = findBenchmarkService('rec-prefabricado-sbs-40');
  assert.ok(service);
  const result = calculateMaterialRequirements(service, 60);

  // 60 m² / 8.8 m²/rollo = 6.818 rollos -> Se deben comprar 7 rollos completos
  const manto = result.materials.find(m => m.materialId === 'mat-festermip-sbs-40');
  assert.ok(manto);
  assert.equal(manto.packagesToBuy, 7);
  assert.equal(manto.commercialQuantity, 70); // 7 rollos × 10 m² nominales
  assert.equal(manto.purchaseCost, 7 * 3650.00); // 25,550.00 MXN

  // Primario asfáltico: 60 * 0.22 = 13.2 L -> 1 cubeta de 19 L ($2,350)
  const primario = result.materials.find(m => m.materialId === 'mat-primario-asfaltico');
  assert.equal(primario.packagesToBuy, 1);
  assert.equal(primario.purchaseCost, 2350.00);

  // Gas LP y consumibles: 7 unidades de termofusión ($75 c/u = $525)
  const gas = result.materials.find(m => m.materialId === 'mat-gas-lp-soplete');
  assert.equal(gas.packagesToBuy, 7);
  assert.equal(gas.purchaseCost, 525.00);

  assert.equal(result.totalCommercialCost, 2350.00 + 25550.00 + 525.00); // 28,425.00 MXN
});

test('calcula rangos de mano de obra para Querétaro según el sistema', () => {
  const laborAcrilico = calculateLaborEstimate('rec-acrilico-3-fester', 60);
  assert.equal(laborAcrilico.rateMin, 45);
  assert.equal(laborAcrilico.rateAverage, 65);
  assert.equal(laborAcrilico.rateMax, 85);
  assert.equal(laborAcrilico.totalAverage, 60 * 65); // 3,900 MXN

  const laborReforzado = calculateLaborEstimate('rec-acrilico-5-fester', 60);
  assert.equal(laborReforzado.rateAverage, 90);
  assert.equal(laborReforzado.totalAverage, 60 * 90); // 5,400 MXN

  const laborPrefabricado = calculateLaborEstimate('rec-prefabricado-sbs-40', 60);
  assert.equal(laborPrefabricado.rateAverage, 120);
  assert.equal(laborPrefabricado.totalAverage, 60 * 120); // 7,200 MXN
});

test('calculateServiceBreakdown integra materiales, mano de obra, precio venta y margen bruto', () => {
  const breakdown = calculateServiceBreakdown('rec-acrilico-5-fester', 60);
  assert.equal(breakdown.areaM2, 60);
  assert.equal(breakdown.referenceSellingRate, 265.00);
  assert.equal(breakdown.referenceSellingTotal, 60 * 265.00); // 15,900.00 MXN

  // Costo directo = Materiales comerciales (13,168) + Mano de obra promedio (5,400) = 18,568
  assert.equal(breakdown.materialRequirements.totalCommercialCost, 13168.00);
  assert.equal(breakdown.laborEstimate.totalAverage, 5400.00);
  assert.equal(breakdown.estimatedDirectCost, 13168.00 + 5400.00);

  // Margen estimado
  const expectedMargin = Math.round((15900.00 - 18568.00) * 100) / 100;
  assert.equal(breakdown.estimatedGrossMargin, expectedMargin);
});

test('benchmarkToTemplateDraft genera un borrador que valida correctamente al confirmar fecha', () => {
  const service = findBenchmarkService('rec-acrilico-5-fester');
  const draft = benchmarkToTemplateDraft(service);

  assert.equal(draft.presetId, 'acrylic');
  assert.equal(draft.price, '265');
  assert.equal(draft.includes, 'materials-labor');
  assert.equal(draft.confirmedAt, null); // Debe requerir confirmación explícita
  assert.ok(draft.extras.length >= 2);
  assert.ok(draft.scope.includes('Etapas de ejecución incluidas'));
  assert.ok(draft.warranty.includes('5 años'));
  assert.ok(draft.terms.includes('Plazo estimado de obra'));
  assert.ok(draft.exclusions.includes('retiro de mantos asfálticos'));
  assert.equal(draft.benchmarkOrigin.referenceDate, '2026-11-24');
  assert.ok(draft.benchmarkOrigin.sources.includes('Prokon Querétaro'));
  assert.ok(draft.benchmarkOrigin.technicalNote.includes('1.10 L/m²'));

  // Al agregar confirmedAt válido, la plantilla pasa la validación canónica de Cotiq
  const confirmed = { ...draft, confirmedAt: new Date().toISOString() };
  assert.doesNotThrow(() => validateWaterproofTemplate(confirmed));
});

test('los servicios recomendados incluyen metadatos completos de verificación en Querétaro', () => {
  const s5 = findBenchmarkService('rec-acrilico-5-fester');
  assert.equal(s5.warrantyYears, 5);
  assert.ok(s5.includedWorkSteps.length >= 4);
  assert.ok(s5.sources.includes('Prokon'));
  assert.equal(s5.cutoffDate, '2026-11-24');
  assert.ok(s5.technicalNote.includes('1.10 L/m²'));

  const sbs = findBenchmarkService('rec-prefabricado-sbs-40');
  assert.equal(sbs.warrantyYears, 8);
  assert.ok(sbs.technicalNote.includes('8.8 m²'));
  assert.ok(sbs.sources.includes('Home Depot'));

  const a3 = findBenchmarkService('rec-acrilico-3-fester');
  assert.equal(a3.warrantyYears, 3);
  assert.ok(a3.technicalNote.includes('1.00 L/m²'));

  const mant = findBenchmarkService('oth-mantenimiento-preventivo');
  assert.equal(mant.warrantyYears, 2);
  assert.ok(mant.technicalNote.includes('0.60 L/m²'));
});

test('findMatchingBenchmark mapea nombres de plantillas a benchmarks verificados', () => {
  assert.equal(findMatchingBenchmark('Impermeabilización Acrílica 5 Años')?.id, 'rec-acrilico-5-fester');
  assert.equal(findMatchingBenchmark('Impermeabilizante Fester A3 3 años')?.id, 'rec-acrilico-3-fester');
  assert.equal(findMatchingBenchmark('Manto Prefabricado SBS 4mm')?.id, 'rec-prefabricado-sbs-40');
  assert.equal(findMatchingBenchmark('Acrílico 7 años Fester A7')?.id, 'oth-acrilico-7-fester');
  assert.equal(findMatchingBenchmark('Sika Manto APP 4.0')?.id, 'oth-prefabricado-app-40');
  assert.equal(findMatchingBenchmark('Mantenimiento azotea')?.id, 'oth-mantenimiento-preventivo');
});

test('getAllBenchmarkServices expone los 6 sistemas investigados en Querétaro', () => {
  const all = getAllBenchmarkServices();
  assert.equal(all.length, 6);
  assert.ok(all.some(s => s.id === 'rec-acrilico-5-fester'));
  assert.ok(all.some(s => s.id === 'rec-acrilico-3-fester'));
  assert.ok(all.some(s => s.id === 'rec-prefabricado-sbs-40'));
  assert.ok(all.some(s => s.id === 'oth-acrilico-7-fester'));
  assert.ok(all.some(s => s.id === 'oth-prefabricado-app-40'));
  assert.ok(all.some(s => s.id === 'oth-mantenimiento-preventivo'));
});
