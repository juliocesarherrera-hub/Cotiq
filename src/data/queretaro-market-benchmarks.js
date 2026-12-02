/**
 * COTIA — BASE DE DATOS DE PRECIOS Y BENCHMARKS VERIFICADOS PARA QUERÉTARO
 * Fecha de corte y consulta: 24 de noviembre de 2026
 * Ubicación: Santiago de Querétaro, Qro., México
 *
 * REGLAS FUNDAMENTALES:
 * 1. Los precios aquí registrados son PRECIOS DE REFERENCIA de fuentes públicas y verificables.
 * 2. NO constituyen tarifas de venta del negocio ni ofertas comerciales directas al cliente.
 * 3. Las cotizaciones comerciales en Cotia SOLO se emiten con tarifas CONFIRMADAS por el contratista.
 * 4. La duración comercial del fabricante (ej. "5 años") NO es una garantía comercial del instalador.
 */

export const BENCHMARK_METADATA = {
  region: 'Querétaro, Qro., México',
  consultationDate: '2026-11-24',
  version: '2026.11.24-1',
  currency: 'MXN',
  includesTaxNote: 'Precios de mostrador/catálogo incluyen IVA o son de lista verificada.'
};

/**
 * 1. MATERIALES INDIVIDUALES VERIFICADOS EN QUERÉTARO
 */
export const VERIFIED_MATERIALS = [
  {
    id: 'mat-fester-a3',
    brand: 'Fester',
    name: 'Fester A3 Blanco / Rojo',
    category: 'impermeabilizante_acrilico',
    description: 'Impermeabilizante elastomérico base agua de secado rápido, 3 años de duración comercial.',
    packaging: 'Cubeta 19 L',
    packagingUnit: 'cubeta',
    packageVolumeLiters: 19,
    pricePublished: 1928.00,
    currency: 'MXN',
    taxIncluded: true,
    coveragePerLiter: 1.0, // 1 L/m² a 2 manos
    coverageUnit: 'm²/L',
    layersRequired: 2,
    provider: 'Prokon Querétaro',
    providerLocation: 'Ejército Republicano #59, Col. San Francisquito / Av. 5 de Febrero, Querétaro, Qro.',
    providerPhone: '(442) 223 5333',
    sourceUrl: 'https://prokon.com.mx/impermeabilizantes/acrilicos/fester-a3-anos/',
    sourceType: 'distribuidor_autorizado',
    verificationDate: '2026-11-24',
    verified: true,
    notes: 'Rendimiento recomendado en ficha técnica: 1.0 L/m² a dos capas sobre superficie sellada.'
  },
  {
    id: 'mat-fester-a5',
    brand: 'Fester',
    name: 'Fester A5 Blanco / Rojo',
    category: 'impermeabilizante_acrilico',
    description: 'Impermeabilizante elastomérico de secado rápido, 5 años de duración comercial.',
    packaging: 'Cubeta 19 L',
    packagingUnit: 'cubeta',
    packageVolumeLiters: 19,
    pricePublished: 2217.00,
    currency: 'MXN',
    taxIncluded: true,
    coveragePerLiter: 0.909, // 1.1 L/m² a 2 manos
    coverageUnit: 'm²/L',
    layersRequired: 2,
    provider: 'Prokon Querétaro',
    providerLocation: 'Ejército Republicano #59, Col. San Francisquito, Querétaro, Qro.',
    providerPhone: '(442) 223 5333',
    sourceUrl: 'https://prokon.com.mx/impermeabilizantes/acrilicos/fester-a5-anos/',
    sourceType: 'distribuidor_autorizado',
    verificationDate: '2026-11-24',
    verified: true,
    notes: 'Ficha técnica especifica de 1.0 a 1.2 L/m² a dos capas según rugosidad del sustrato.'
  },
  {
    id: 'mat-fester-a5-fibratado',
    brand: 'Fester',
    name: 'Fester A5 Fibratado Blanco / Rojo',
    category: 'impermeabilizante_acrilico',
    description: 'Impermeabilizante elastomérico reforzado con fibra de vidrio, 5 años.',
    packaging: 'Cubeta 19 L',
    packagingUnit: 'cubeta',
    packageVolumeLiters: 19,
    pricePublished: 2420.00,
    currency: 'MXN',
    taxIncluded: true,
    coveragePerLiter: 0.833, // 1.2 L/m²
    coverageUnit: 'm²/L',
    layersRequired: 2,
    provider: 'Prokon Querétaro',
    providerLocation: 'Ejército Republicano #59, Col. San Francisquito, Querétaro, Qro.',
    providerPhone: '(442) 223 5333',
    sourceUrl: 'https://prokon.com.mx/impermeabilizantes/acrilicos/fester-a5-fibratado/',
    sourceType: 'distribuidor_autorizado',
    verificationDate: '2026-11-24',
    verified: true,
    notes: 'La fibra incorporada ayuda a puentear microfisuras capilares de hasta 0.7 mm.'
  },
  {
    id: 'mat-fester-a7',
    brand: 'Fester',
    name: 'Fester A7 Blanco / Rojo',
    category: 'impermeabilizante_acrilico',
    description: 'Impermeabilizante elastomérico de alto desempeño de secado rápido, 7 años.',
    packaging: 'Cubeta 19 L',
    packagingUnit: 'cubeta',
    packageVolumeLiters: 19,
    pricePublished: 2582.00,
    currency: 'MXN',
    taxIncluded: true,
    coveragePerLiter: 0.833, // 1.2 L/m²
    coverageUnit: 'm²/L',
    layersRequired: 2,
    provider: 'Prokon Querétaro',
    providerLocation: 'Ejército Republicano #59, Col. San Francisquito, Querétaro, Qro.',
    providerPhone: '(442) 223 5333',
    sourceUrl: 'https://prokon.com.mx/impermeabilizantes/acrilicos/fester-a7-anos/',
    sourceType: 'distribuidor_autorizado',
    verificationDate: '2026-11-24',
    verified: true,
    notes: 'Mayor contenido de resinas poliméricas para resistir intemperismo severo y radiación UV.'
  },
  {
    id: 'mat-fester-acriton-sellador',
    brand: 'Fester',
    name: 'Fester Acriton Sellador Acrílico',
    category: 'primario_acrilico',
    description: 'Sellador y primario concentrado base agua para imprimación de losas de concreto.',
    packaging: 'Cubeta 19 L',
    packagingUnit: 'cubeta',
    packageVolumeLiters: 19,
    pricePublished: 1450.00,
    currency: 'MXN',
    taxIncluded: true,
    coveragePerLiter: 5.0, // 5 m² por litro
    coverageUnit: 'm²/L',
    layersRequired: 1,
    provider: 'Distribuidor Fester Querétaro / Prokon',
    providerLocation: 'Santiago de Querétaro, Qro.',
    sourceUrl: 'https://prokon.com.mx/impermeabilizantes/primarios/acriton-sellador/',
    sourceType: 'distribuidor_autorizado',
    verificationDate: '2026-11-24',
    verified: true,
    notes: 'Dilución hasta 1:1 en agua limpia para superficies porosas. 1 cubeta rinde ~95 m².'
  },
  {
    id: 'mat-fester-revaflex',
    brand: 'Fester',
    name: 'Fester Revaflex Malla de Refuerzo de Poliéster',
    category: 'malla_refuerzo',
    description: 'Membrana sintética no tejida de poliéster multidireccional para refuerzo total de sistemas acrílicos.',
    packaging: 'Rollo 1.10 m × 100 m (110 m²)',
    packagingUnit: 'rollo',
    nominalAreaM2: 110,
    effectiveAreaM2: 100, // Descontando 10% traslapes de 10 cm
    pricePublished: 2850.00,
    currency: 'MXN',
    taxIncluded: true,
    coverageUnit: 'm²',
    provider: 'Prokon Querétaro',
    providerLocation: 'Querétaro, Qro.',
    sourceUrl: 'https://prokon.com.mx/impermeabilizantes/mallas-refuerzo/revaflex/',
    sourceType: 'distribuidor_autorizado',
    verificationDate: '2026-11-24',
    verified: true,
    notes: 'Dimensiones nominales: 110 m². Considera traslapes perimetrales y entre lienzos de 10 cm.'
  },
  {
    id: 'mat-sika-manto-app-35',
    brand: 'Sika',
    name: 'Sika Manto APP 3.5 mm Poliéster Gravilla Blanca/Roja',
    category: 'membrana_prefabricada',
    description: 'Membrana prefabricada de asfalto modificado APP con refuerzo de poliéster y acabado de gravilla mineral.',
    packaging: 'Rollo 10 m × 1 m (10 m² nominal)',
    packagingUnit: 'rollo',
    nominalAreaM2: 10,
    effectiveAreaM2: 8.8, // 10 cm traslape longitudinal + 15 cm transversal en cabeceras = ~12% merma de traslape
    pricePublished: 3209.00,
    currency: 'MXN',
    taxIncluded: true,
    coverageUnit: 'm²',
    provider: 'The Home Depot Querétaro',
    providerLocation: 'Bernardo Quintana / Juriquilla, Querétaro',
    sourceUrl: 'https://www.homedepot.com.mx/materiales-de-construccion/impermeabilizantes-y-recubrimientos/impermeabilizantes-prefabricados/sika-manto-app-35mm-122633',
    sourceType: 'tienda_departamental_construccion',
    verificationDate: '2026-11-24',
    verified: true,
    notes: 'SKU Home Depot: 122633. Aplicación con soplete a gas LP. Requiere primario asfáltico previo.'
  },
  {
    id: 'mat-sika-manto-app-40',
    brand: 'Sika',
    name: 'Sika Manto APP 4.0 mm Poliéster Gravilla Blanca',
    category: 'membrana_prefabricada',
    description: 'Membrana prefabricada de asfalto modificado APP espesor 4.0 mm con refuerzo de poliéster 180 g/m².',
    packaging: 'Rollo 10 m × 1 m (10 m² nominal)',
    packagingUnit: 'rollo',
    nominalAreaM2: 10,
    effectiveAreaM2: 8.8,
    pricePublished: 3499.00,
    currency: 'MXN',
    taxIncluded: true,
    coverageUnit: 'm²',
    provider: 'The Home Depot Querétaro',
    providerLocation: 'Bernardo Quintana / Juriquilla, Querétaro',
    sourceUrl: 'https://www.homedepot.com.mx/materiales-de-construccion/impermeabilizantes-y-recubrimientos/impermeabilizantes-prefabricados/sika-manto-app-40mm-122637',
    sourceType: 'tienda_departamental_construccion',
    verificationDate: '2026-11-24',
    verified: true,
    notes: 'SKU Home Depot: 122637. Alta resistencia a punzonamiento y deformaciones térmicas.'
  },
  {
    id: 'mat-festermip-sbs-40',
    brand: 'Fester',
    name: 'Festermip 8 SBS PS 4.00 mm Gravilla',
    category: 'membrana_prefabricada',
    description: 'Membrana prefabricada elastomérica SBS de 4 mm con refuerzo central de poliéster.',
    packaging: 'Rollo 10 m × 1 m (10 m² nominal)',
    packagingUnit: 'rollo',
    nominalAreaM2: 10,
    effectiveAreaM2: 8.8,
    pricePublished: 3650.00,
    currency: 'MXN',
    taxIncluded: true,
    coverageUnit: 'm²',
    provider: 'Fester de Querétaro / Prokon',
    providerLocation: 'Artesanos #61, Col. San Pedrito Peñuelas, Querétaro, Qro.',
    sourceUrl: 'https://prokon.com.mx/impermeabilizantes/prefabricados/festermip-8-sbs-ps-4mm/',
    sourceType: 'distribuidor_autorizado',
    verificationDate: '2026-11-24',
    verified: true,
    notes: 'Mayor flexibilidad a bajas temperaturas que APP. Cobertura efectiva neta: 8.8 m² por rollo.'
  },
  {
    id: 'mat-primario-asfaltico',
    brand: 'Fester / Sika',
    name: 'Primario asfáltico base solvente / agua (Fester Hidroprimer / Sika Primer)',
    category: 'primario_asfaltico',
    description: 'Emulsión asfáltica de baja viscosidad para imprimación de losas antes de termofusión.',
    packaging: 'Cubeta 19 L',
    packagingUnit: 'cubeta',
    packageVolumeLiters: 19,
    pricePublished: 2350.00,
    currency: 'MXN',
    taxIncluded: true,
    coveragePerLiter: 4.5, // 4 a 5 m²/L
    coverageUnit: 'm²/L',
    layersRequired: 1,
    provider: 'Prokon / The Home Depot Querétaro',
    providerLocation: 'Querétaro, Qro.',
    sourceUrl: 'https://prokon.com.mx/impermeabilizantes/asfalticos/hidroprimer/',
    sourceType: 'distribuidor_autorizado',
    verificationDate: '2026-11-24',
    verified: true,
    notes: '1 cubeta de 19 L rinde entre 80 y 90 m² según rugosidad del concreto.'
  },
  {
    id: 'mat-sellador-poliuretano',
    brand: 'Sika / Henkel Duretan',
    name: 'Sellador elastomérico de poliuretano (Sikaflex 1A / Duretan)',
    category: 'sellador_juntas',
    description: 'Sellador elástico monocomponente de poliuretano para calafateo de grietas y juntas.',
    packaging: 'Cartucho 300 ml',
    packagingUnit: 'pieza',
    pricePublished: 165.00,
    currency: 'MXN',
    taxIncluded: true,
    coverageUnit: 'ml (metros lineales)',
    provider: 'The Home Depot / Ferreterías en Querétaro',
    providerLocation: 'Querétaro, Qro.',
    sourceUrl: 'https://www.homedepot.com.mx/adhesivos-y-selladores/selladores-de-poliuretano/sikaflex-1a',
    sourceType: 'tienda_departamental_construccion',
    verificationDate: '2026-11-24',
    verified: true,
    notes: 'Rinde aproximadamente 3 metros lineales en ranuras de 1 cm × 1 cm.'
  },
  {
    id: 'mat-gas-lp-soplete',
    brand: 'Genérico',
    name: 'Gas LP y consumible de termofusión',
    category: 'consumible_instalacion',
    description: 'Combustible en cilindro portátil para calentamiento de soplete de termofusión.',
    packaging: 'Consumo por rollo',
    packagingUnit: 'rollo instalado',
    pricePublished: 75.00,
    currency: 'MXN',
    taxIncluded: true,
    coverageUnit: 'rollo',
    provider: 'Gas Express Nieto / Gas LP Querétaro',
    providerLocation: 'Querétaro, Qro.',
    sourceUrl: 'https://prokon.com.mx/accesorios/sopletes-instalacion/',
    sourceType: 'referencia_mercado',
    verificationDate: '2026-11-24',
    verified: true,
    notes: 'Consumo promedio estimado: 2 a 2.5 kg de gas LP por rollo colocado.'
  }
];

/**
 * 2. REFERENCIAS DE MANO DE OBRA EN QUERÉTARO (Solo Mano de Obra, sin materiales)
 * Rango observado en servicios profesionales en la zona metropolitana de Querétaro.
 */
export const LABOR_BENCHMARKS = [
  {
    id: 'labor-acrilico-estandar',
    name: 'Mano de obra para aplicación de acrílico estándar (2 capas + sellador)',
    system: 'acrilico',
    unit: 'm²',
    rateMin: 45.00,
    rateAverage: 65.00,
    rateMax: 85.00,
    currency: 'MXN',
    verificationDate: '2026-11-24',
    source: 'Encuesta de instaladores locales y registros de contratistas en Querétaro',
    sourceType: 'referencia_mercado',
    notes: 'Incluye barrido simple, aplicación de primario y dos manos cruzadas de impermeabilizante.'
  },
  {
    id: 'labor-acrilico-malla',
    name: 'Mano de obra para acrílico con tendido de malla de refuerzo completa',
    system: 'acrilico_reforzado',
    unit: 'm²',
    rateMin: 65.00,
    rateAverage: 90.00,
    rateMax: 115.00,
    currency: 'MXN',
    verificationDate: '2026-11-24',
    source: 'Registros de mercado en Querétaro',
    sourceType: 'referencia_mercado',
    notes: 'Requiere mano de obra especializada para embeber la malla sin arrugas ni burbujas.'
  },
  {
    id: 'labor-prefabricado-soplete',
    name: 'Mano de obra para colocación de membrana prefabricada con soplete',
    system: 'prefabricado',
    unit: 'm²',
    rateMin: 85.00,
    rateAverage: 120.00,
    rateMax: 155.00,
    currency: 'MXN',
    verificationDate: '2026-11-24',
    source: 'Registros de contratistas impermeabilizadores en Querétaro',
    sourceType: 'referencia_mercado',
    notes: 'Incluye imprimación, alineación de rollos, traslapes de 10 cm y remates perimetrales.'
  },
  {
    id: 'labor-limpieza-preparacion',
    name: 'Mano de obra de limpieza profunda y desprendimiento superficial',
    system: 'preparacion',
    unit: 'm²',
    rateMin: 20.00,
    rateAverage: 30.00,
    rateMax: 45.00,
    currency: 'MXN',
    verificationDate: '2026-11-24',
    source: 'Registros de mercado en Querétaro',
    sourceType: 'referencia_mercado'
  },
  {
    id: 'labor-retiro-impermeabilizante',
    name: 'Mano de obra de raspado y retiro de impermeabilizante anterior dañado',
    system: 'preparacion',
    unit: 'm²',
    rateMin: 35.00,
    rateAverage: 45.00,
    rateMax: 65.00,
    currency: 'MXN',
    verificationDate: '2026-11-24',
    source: 'Registros de mercado en Querétaro',
    sourceType: 'referencia_mercado'
  },
  {
    id: 'labor-sellado-grietas',
    name: 'Mano de obra y material para calafateo de grietas con poliuretano',
    system: 'reparacion',
    unit: 'ml',
    rateMin: 40.00,
    rateAverage: 60.00,
    rateMax: 85.00,
    currency: 'MXN',
    verificationDate: '2026-11-24',
    source: 'Registros de mercado en Querétaro',
    sourceType: 'referencia_mercado'
  },
  {
    id: 'labor-chaflanes',
    name: 'Elaboración y refuerzo de chaflanes perimetrales en pretiles',
    system: 'reparacion',
    unit: 'ml',
    rateMin: 65.00,
    rateAverage: 90.00,
    rateMax: 125.00,
    currency: 'MXN',
    verificationDate: '2026-11-24',
    source: 'Registros de mercado en Querétaro',
    sourceType: 'referencia_mercado'
  },
  {
    id: 'labor-bajantes',
    name: 'Sellado y refuerzo de embudos y bajantes pluviales',
    system: 'reparacion',
    unit: 'pieza',
    rateMin: 200.00,
    rateAverage: 300.00,
    rateMax: 450.00,
    currency: 'MXN',
    verificationDate: '2026-11-24',
    source: 'Registros de mercado en Querétaro',
    sourceType: 'referencia_mercado'
  }
];

/**
 * 3. SERVICIOS PRECONFIGURADOS RECOMENDADOS (Grupo 1)
 * Sistemas con amplia disponibilidad comercial y ficha técnica completa en Querétaro.
 */
export const RECOMMENDED_SERVICES = [
  {
    id: 'rec-acrilico-5-fester',
    name: 'Impermeabilización Acrílica 5 Años con Fester A5 y Malla',
    shortName: 'Acrílico 5 Años (Fester A5 + Malla)',
    group: 'recommended',
    system: 'acrilico_reforzado',
    commercialYears: 5,
    warrantyYears: 5,
    estimatedDays: '2 a 3 días hábiles (losa hasta 100 m²)',
    sources: 'Prokon Querétaro (Ejército Republicano #59 / Av. 5 de Febrero, Tel. 442 223 5333) / The Home Depot Querétaro',
    cutoffDate: '2026-11-24',
    technicalNote: 'Rendimiento real certificado: 1.10 L/m² de Fester A5 a 2 capas. Compra en mostrador en cubetas cerradas de 19 L (redondeo al entero superior). Malla Revaflex: 100 m² efectivos por rollo de 110 m² considerando 10% de traslapes.',
    description: 'Sistema elastomérico completo con Fester Acriton Sellador, malla de refuerzo de poliéster y dos capas de Fester A5 de secado rápido.',
    surfaceType: 'Azoteas de losa de concreto con pendiente mayor al 2% sin encharcamientos severos.',
    includes: 'materials-labor',
    scope: 'Limpieza mecánica profunda de losa, imprimación con Fester Acriton Sellador, tendido continuo de membrana de poliéster Revaflex embebida en primera capa de Fester A5 y segunda capa de acabado impermeable cruzada.',
    includedWorkSteps: [
      'Limpieza mecánica profunda de la losa, retiro de polvo acumulado y desprendimiento de partes falsas o mal adheridas.',
      'Imprimación y sellado de porosidad en toda la superficie con Fester Acriton Sellador diluido en agua limpia (rendimiento 5 m²/L).',
      'Aplicación de primera capa impermeable de Fester A5 a razón de 0.55 L/m².',
      'Tendido simultáneo y embebido continuo de malla de refuerzo de poliéster Fester Revaflex (traslapes de 10 cm entre lienzos sin arrugas ni burbujas).',
      'Aplicación de segunda capa impermeable de Fester A5 en sentido cruzado a 0.55 L/m² para lograr película protectora uniforme (consumo total 1.10 L/m²).',
      'Sellado perimetral reforzado en pretiles, chaflanes y puntos críticos de la azotea.'
    ],
    exclusions: 'No incluye retiro de mantos asfálticos anteriores soplados, demolición de enladrillado fracturado, renivelación de encharcamientos severos, chaflanes de albañilería mayor ni bajantes pluviales adicionales.',
    referenceSellingRate: 265.00, // $/m² promedio en Querétaro
    referenceLaborRate: 90.00,
    materialsBreakdown: [
      { materialId: 'mat-fester-acriton-sellador', litersPerM2: 0.20, role: 'Primario y sellador de porosidad' },
      { materialId: 'mat-fester-a5', litersPerM2: 1.10, role: 'Impermeabilizante principal (2 manos)' },
      { materialId: 'mat-fester-revaflex', m2PerM2: 1.10, role: 'Malla de refuerzo sintética (incluye 10% traslapes)' }
    ],
    recommendedExtras: ['extra-retiro-viejo', 'extra-grietas-poliuretano', 'extra-chaflan-ml'],
    verificationDate: '2026-11-24',
    verified: true
  },
  {
    id: 'rec-acrilico-3-fester',
    name: 'Impermeabilización Acrílica 3 Años con Fester A3',
    shortName: 'Acrílico 3 Años (Fester A3)',
    group: 'recommended',
    system: 'acrilico',
    commercialYears: 3,
    warrantyYears: 3,
    estimatedDays: '1 a 2 días hábiles (losa hasta 100 m²)',
    sources: 'Prokon Querétaro (Ejército Republicano #59 / Av. 5 de Febrero) / The Home Depot Querétaro',
    cutoffDate: '2026-11-24',
    technicalNote: 'Rendimiento técnico: 1.00 L/m² a dos capas sobre superficie previamente sellada. Compra comercial en mostrador en cubetas de 19 L cerradas. Para 60 m² se adquieren 4 cubetas completas (76 L).',
    description: 'Sistema elastomérico económico de mantenimiento con sellador acrílico y dos capas de Fester A3.',
    surfaceType: 'Losas en buen estado, libres de polvo y humedad atrapada.',
    includes: 'materials-labor',
    scope: 'Barrido y limpieza básica de la superficie, sellado de porosidad con primario acrílico diluido, y aplicación de dos manos de impermeabilizante Fester A3.',
    includedWorkSteps: [
      'Barrido y limpieza superficial manual de la losa, retirando polvo, restos de tierra y hojas.',
      'Aplicación de primario acrílico Fester Acriton diluido 1:1 en agua limpia para consolidar la losa.',
      'Primera mano uniforme de impermeabilizante elastomérico Fester A3 a razón de 0.50 L/m².',
      'Segunda mano cruzada de Fester A3 a 0.50 L/m² respetando secado intermedio de 3 horas (consumo total 1.00 L/m²).'
    ],
    exclusions: 'No incluye malla de refuerzo en toda el área, resane de fisuras mayores a 1 mm, retiro de mantos asfálticos previos ni albañilería en pretiles.',
    referenceSellingRate: 185.00,
    referenceLaborRate: 65.00,
    materialsBreakdown: [
      { materialId: 'mat-fester-acriton-sellador', litersPerM2: 0.15, role: 'Imprimación básica' },
      { materialId: 'mat-fester-a3', litersPerM2: 1.00, role: 'Impermeabilizante acrílico 3 años (2 capas)' }
    ],
    recommendedExtras: ['extra-retiro-viejo', 'extra-grietas-poliuretano'],
    verificationDate: '2026-11-24',
    verified: true
  },
  {
    id: 'rec-prefabricado-sbs-40',
    name: 'Impermeabilización Prefabricada SBS 4.0 mm con Gravilla',
    shortName: 'Manto Prefabricado SBS 4.0 mm Gravilla',
    group: 'recommended',
    system: 'prefabricado',
    commercialYears: 8,
    warrantyYears: 8,
    estimatedDays: '3 a 4 días hábiles (losa hasta 100 m²)',
    sources: 'Prokon Querétaro (Artesanos #61 / San Francisquito) / The Home Depot Querétaro (Bernardo Quintana y Juriquilla)',
    cutoffDate: '2026-11-24',
    technicalNote: 'Rendimiento real comprobado con traslapes: 8.8 m² útiles por cada rollo de 10 m² nominales (10 cm traslape longitudinal + 15 cm transversal en cabeceras). Para 60 m² se calculan 7 rollos enteros de 10 m². Consumo de gas LP estimado en 2 a 2.5 kg por rollo termofusionado.',
    description: 'Sistema prefabricado de alto desempeño con manto asfáltico SBS 4 mm con refuerzo de poliéster y acabado de gravilla mineral termofusionado con soplete.',
    surfaceType: 'Azoteas de concreto con pendientes hacia bajantes pluviales.',
    includes: 'materials-labor',
    scope: 'Limpieza de losa, aplicación de primario asfáltico, termofusión con soplete de manto prefabricado SBS 4.0 mm con traslapes de 10 cm y sellado hermético perimetral.',
    includedWorkSteps: [
      'Barrido exhaustivo, sopleteo de polvo fino e inspección minuciosa del sustrato de concreto.',
      'Imprimación general de la losa con primario asfáltico Hidroprimer (rendimiento 4.5 m²/L) para fijar el polvo y asegurar anclaje térmico.',
      'Alineación y corte previo de lienzos de manto elastomérico SBS de 4.0 mm con refuerzo de poliéster y gravilla.',
      'Termofusión controlada con soplete industrial a gas LP fundiendo el polietileno inferior adherible al firme.',
      'Sellado hermético de traslapes longitudinales de 10 cm y transversales de 15 cm en cabeceras con cuchara caliente.',
      'Remate y anclaje perimetral sobre pretiles con subida mínima de 15 cm sobre el chaflán.'
    ],
    exclusions: 'No incluye renivelación de losas con encharcamientos severos, demolición de enladrillado suelto, retiro de mantos previos soplados, chaflanes nuevos de mortero ni bajadas pluviales nuevas.',
    referenceSellingRate: 410.00,
    referenceLaborRate: 120.00,
    materialsBreakdown: [
      { materialId: 'mat-primario-asfaltico', litersPerM2: 0.22, role: 'Primario asfáltico de adherencia' },
      { materialId: 'mat-festermip-sbs-40', rollsPerM2: 0.1136, role: 'Membrana SBS 4 mm (rendimiento 8.8 m²/rollo con traslapes)' },
      { materialId: 'mat-gas-lp-soplete', unitsPerM2: 0.1136, role: 'Gas LP y consumible para termofusión' }
    ],
    recommendedExtras: ['extra-retiro-viejo', 'extra-chaflan-ml', 'extra-bajante-pz'],
    verificationDate: '2026-11-24',
    verified: true
  }
];

/**
 * 4. OTROS SISTEMAS ESPECIALIZADOS (Grupo 2)
 */
export const OTHER_SYSTEMS = [
  {
    id: 'oth-acrilico-7-fester',
    name: 'Impermeabilización Acrílica 7 Años con Fester A7 Reforzado',
    shortName: 'Acrílico 7 Años de Alto Desempeño',
    group: 'other',
    system: 'acrilico_reforzado',
    commercialYears: 7,
    warrantyYears: 7,
    estimatedDays: '2 a 3 días hábiles',
    sources: 'Prokon Querétaro / Henkel Fester',
    cutoffDate: '2026-11-24',
    technicalNote: 'Consumo técnico 1.20 L/m² a 2 capas con malla continua Revaflex. Compra en cubetas de 19 L.',
    description: 'Sistema premium de polímeros elastoméricos de secado rápido con malla de poliéster de alto gramaje para máxima protección solar.',
    surfaceType: 'Losas de concreto residenciales con alta exposición solar en Querétaro.',
    includes: 'materials-labor',
    scope: 'Preparación de losa, sellador Acriton, doble mano de Fester A7 con malla embebida continua.',
    includedWorkSteps: [
      'Limpieza profunda y desbaste de impurezas en losa de concreto.',
      'Imprimación acrílica concentrada Fester Acriton Sellador.',
      'Tendido de malla de poliéster Revaflex continua con traslapes de 10 cm.',
      'Aplicación de dos capas de alto gramaje de Fester A7 (1.20 L/m² total) de secado rápido.',
      'Remates perimetrales y refuerzos en pretiles.'
    ],
    exclusions: 'No incluye nivelación de charcos ni retiro de capas múltiples anteriores.',
    referenceSellingRate: 310.00,
    referenceLaborRate: 95.00,
    materialsBreakdown: [
      { materialId: 'mat-fester-acriton-sellador', litersPerM2: 0.20, role: 'Primario acrílico' },
      { materialId: 'mat-fester-a7', litersPerM2: 1.20, role: 'Impermeabilizante acrílico 7 años' },
      { materialId: 'mat-fester-revaflex', m2PerM2: 1.10, role: 'Malla poliéster Revaflex' }
    ],
    recommendedExtras: ['extra-retiro-viejo', 'extra-grietas-poliuretano'],
    verificationDate: '2026-11-24',
    verified: true
  },
  {
    id: 'oth-prefabricado-app-40',
    name: 'Impermeabilización Prefabricada APP 4.0 mm Sika Manto',
    shortName: 'Manto Prefabricado Sika APP 4.0 mm',
    group: 'other',
    system: 'prefabricado',
    commercialYears: 7,
    warrantyYears: 7,
    estimatedDays: '3 a 4 días hábiles',
    sources: 'The Home Depot Querétaro (Bernardo Quintana y Juriquilla)',
    cutoffDate: '2026-11-24',
    technicalNote: 'Rendimiento neto comprobado: 8.8 m²/rollo de 10 m² considerando traslapes de 10 cm longitudinales y 15 cm en cabeceras.',
    description: 'Membrana prefabricada de asfalto modificado atáctico (APP) 4 mm con refuerzo de poliéster y gravilla reflectiva.',
    surfaceType: 'Azoteas planas residenciales e industriales.',
    includes: 'materials-labor',
    scope: 'Imprimación asfáltica, colocación con soplete de Sika Manto APP 4.0 mm, remates en pretiles.',
    includedWorkSteps: [
      'Limpieza y sopleteo de polvo fino en losa de concreto.',
      'Imprimación asfáltica con emulsión/solvente Fester Hidroprimer / Sika Primer.',
      'Termofusión con soplete de membrana Sika Manto APP 4.0 mm con gravilla mineral.',
      'Sellado hermético de traslapes longitudinales de 10 cm y remates en pretiles.'
    ],
    exclusions: 'No incluye retiro de escombro pesado ni reparación de losas fisuradas estructuralmente.',
    referenceSellingRate: 385.00,
    referenceLaborRate: 115.00,
    materialsBreakdown: [
      { materialId: 'mat-primario-asfaltico', litersPerM2: 0.22, role: 'Primario asfáltico' },
      { materialId: 'mat-sika-manto-app-40', rollsPerM2: 0.1136, role: 'Membrana Sika Manto APP 4 mm' },
      { materialId: 'mat-gas-lp-soplete', unitsPerM2: 0.1136, role: 'Gas LP para soplete' }
    ],
    recommendedExtras: ['extra-retiro-viejo', 'extra-chaflan-ml'],
    verificationDate: '2026-11-24',
    verified: true
  },
  {
    id: 'oth-mantenimiento-preventivo',
    name: 'Mantenimiento y Recubrimiento Preventivo de Sistema Acrílico',
    shortName: 'Mantenimiento Preventivo de Azotea',
    group: 'other',
    system: 'mantenimiento',
    commercialYears: 2,
    warrantyYears: 2,
    estimatedDays: '1 día hábil (losa hasta 100 m²)',
    sources: 'Registros de mantenimiento preventivo residencial en Querétaro / The Home Depot Querétaro',
    cutoffDate: '2026-11-24',
    technicalNote: 'Rendimiento de refrescamiento: 0.60 L/m² en capa única de protección solar más cartuchos de sellador poliuretano Sikaflex/Duretan para calafateo puntual de juntas y pretiles.',
    description: 'Lavado con hidrolavadora, calafateo de fisuras detectadas y aplicación de una capa de refrescamiento acrílico.',
    surfaceType: 'Azoteas con sistema acrílico existente en estado regular a bueno.',
    includes: 'materials-labor',
    scope: 'Limpieza con agua a presión, resane de grietas capilares y una capa general de impermeabilizante acrílico para extender la vida útil.',
    includedWorkSteps: [
      'Lavado y desincrustación de suciedad acumulada con hidrolavadora de alta presión.',
      'Inspección minuciosa de la losa y apertura en "V" de fisuras capilares detectadas.',
      'Calafateo y sellado elástico de grietas con poliuretano Sikaflex 1A / Duretan.',
      'Aplicación de capa continua de refrescamiento acrílico a 0.60 L/m² sobre el sistema existente para restaurar protección UV y elasticidad.'
    ],
    exclusions: 'No apto para techos con desprendimiento generalizado del sistema previo ni con filtraciones estructurales graves (requiere cambio total de sistema).',
    referenceSellingRate: 135.00,
    referenceLaborRate: 55.00,
    materialsBreakdown: [
      { materialId: 'mat-fester-a3', litersPerM2: 0.60, role: 'Capa única de refrescamiento' },
      { materialId: 'mat-sellador-poliuretano', unitsPerM2: 0.03, role: 'Sellador para grietas detectadas' }
    ],
    recommendedExtras: ['extra-grietas-poliuretano'],
    verificationDate: '2026-11-24',
    verified: true
  }
];

/**
 * 5. TRABAJOS ADICIONALES PREPARADOS
 */
export const VERIFIED_EXTRAS = [
  {
    id: 'extra-retiro-viejo',
    name: 'Retiro y raspado de impermeabilizante anterior deteriorado',
    category: 'preparacion',
    unit: 'm²',
    referencePrice: 45.00,
    component: 'labor',
    separate: true,
    description: 'Levantamiento de manto asfáltico soplado o raspado de acrílico descascarado hasta descubrir el firme de concreto.'
  },
  {
    id: 'extra-grietas-poliuretano',
    name: 'Apertura y calafateo de grietas con sellador de poliuretano',
    category: 'reparacion',
    unit: 'ml',
    referencePrice: 65.00,
    component: 'work',
    separate: true,
    description: 'Apertura en V de grietas existentes, limpieza y sellado con poliuretano elastomérico tipo Sikaflex o Duretan.'
  },
  {
    id: 'extra-chaflan-ml',
    name: 'Tratamiento y sellado de chaflán perimetral en pretiles',
    category: 'reparacion',
    unit: 'ml',
    referencePrice: 95.00,
    component: 'work',
    separate: true,
    description: 'Refuerzo de unión losa-pretil con mortero y membrana para evitar filtraciones en ángulos rectos.'
  },
  {
    id: 'extra-bajante-pz',
    name: 'Refuerzo hermético en embudos y bajantes pluviales',
    category: 'reparacion',
    unit: 'pieza',
    referencePrice: 320.00,
    component: 'work',
    separate: true,
    description: 'Detalle de calafateo y colocación de cuello flexible alrededor de tuberías de desagüe pluvial.'
  },
  {
    id: 'extra-limpieza-profunda',
    name: 'Limpieza profunda de losa y retiro de polvo/grasa',
    category: 'preparacion',
    unit: 'm²',
    referencePrice: 28.00,
    component: 'labor',
    separate: true,
    description: 'Barrido exhaustivo, lavado con agua y retiro de lodo y residuos para asegurar adherencia.'
  }
];
