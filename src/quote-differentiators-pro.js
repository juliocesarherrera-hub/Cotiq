export const ROOF_DEFECT_PRESETS = [
  {
    id: 'grieta_activa',
    shortLabel: 'Grieta activa',
    label: 'Grieta o fisura activa en losa',
    priority: 'Urgente',
    finding: 'Fisuración lineal en losa con riesgo de filtración capilar hacia el interior.',
    solution: 'Apertura mecánica en "V", limpieza profunda, calafateo con sellador elastomérico de poliuretano y refuerzo con doble banda de membrana poliéster.'
  },
  {
    id: 'pretil_chaflan',
    shortLabel: 'Pretil / chaflán',
    label: 'Pretil o chaflán perimetral desprendido',
    priority: 'Urgente',
    finding: 'Pérdida de adherencia y desprendimiento en unión losa-muro (punto crítico de filtración).',
    solution: 'Demolición de material falso, resane de chaflán a 45° con mortero polimérico, imprimación y refuerzo perimetral con membrana de poliéster.'
  },
  {
    id: 'encharcamiento',
    shortLabel: 'Encharcamiento',
    label: 'Encharcamiento por falta de pendiente',
    priority: 'Preventivo',
    finding: 'Acumulación prolongada de agua pluvial que acelera la degradación del sistema.',
    solution: 'Nivelación puntual en zonas bajas, aplicación de recubrimiento de alta resistencia al estancamiento y refuerzo continuo con malla.'
  },
  {
    id: 'bajante_obstruido',
    shortLabel: 'Bajante pluvial',
    label: 'Bajante pluvial o boquilla crítica',
    priority: 'Urgente',
    finding: 'Desagüe pluvial con sellado fatigado o reducción de flujo que provoca retorno de agua.',
    solution: 'Limpieza profunda de boquilla, sellado perimetral con poliuretano y refuerzo radial con membrana de poliéster.'
  },
  {
    id: 'sistema_cristalizado',
    shortLabel: 'Sistema cristalizado',
    label: 'Impermeabilizante anterior cristalizado / ampollado',
    priority: 'Preventivo',
    finding: 'Recubrimiento previo reseco, pulverizado o con bolsas de aire que impide adherencia directa.',
    solution: 'Retiro mecánico total de material suelto o ampollado, barrido fino e imprimación penetrante para garantizar anclaje del nuevo sistema.'
  }
];

export function buildPhotoDiagnosisCaption({ defectLabel, priority, finding, solution }) {
  const parts = [];
  if (defectLabel) {
    parts.push(`[${(priority || 'Urgente').toUpperCase()} · ${defectLabel}]`);
  }
  if (finding) {
    parts.push(`Hallazgo: ${finding.trim()}`);
  }
  if (solution) {
    parts.push(`Solución incluida: ${solution.trim()}`);
  }
  return parts.join(' ');
}

export function syncPhotoDiagnosisMetadata(photo, updates = {}) {
  const base = typeof photo === 'string'
    ? { id: `photo-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, dataUrl: photo }
    : { ...photo };

  const merged = {
    ...base,
    ...updates
  };

  if (merged.defectLabel || merged.finding || merged.solution) {
    const formatted = buildPhotoDiagnosisCaption(merged);
    merged.caption = formatted;
    merged.note = formatted;
    merged.description = formatted;
  }

  return merged;
}

function splitLitersToContainers(rawLiters) {
  const liters = Math.max(0, Number(rawLiters) || 0);
  if (liters <= 0) return { buckets19: 0, gallons4: 0, totalSuppliedLiters: 0, summary: '0 L' };

  let buckets19 = Math.floor(liters / 19);
  const remainder = liters - buckets19 * 19;
  let gallons4 = 0;

  // Si el sobrante supera 12 L, conviene más comprar una cubeta de 19 L adicional que 4 galones de 4 L
  if (remainder > 12) {
    buckets19 += 1;
  } else if (remainder > 0) {
    gallons4 = Math.ceil(remainder / 4);
  }

  const totalSuppliedLiters = buckets19 * 19 + gallons4 * 4;
  const parts = [];
  if (buckets19 > 0) parts.push(`${buckets19} cubeta${buckets19 > 1 ? 's' : ''} de 19 L`);
  if (gallons4 > 0) parts.push(`${gallons4} galón${gallons4 > 1 ? 'es' : ''} de 4 L`);

  return {
    buckets19,
    gallons4,
    totalSuppliedLiters,
    summary: parts.join(' + ')
  };
}

export function detectQuoteAreaAndSystem(quote) {
  const wp = quote?.waterproof || {};
  let area = Number(wp.area) || 0;

  const items = Array.isArray(quote?.items) ? quote.items : [];
  if (area <= 0) {
    const areaItem = items.find(
      (item) => ['m²', 'm2', 'metros cuadrados'].includes(String(item?.unit || '').toLowerCase().trim()) && Number(item?.quantity) > 0
    );
    if (areaItem) area = Number(areaItem.quantity) || 0;
  }

  const textFingerprint = [
    wp.templateName,
    wp.systemName,
    wp.category,
    quote?.scope,
    ...items.map((i) => i?.description)
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();

  let systemType = 'acrilico';
  let systemLabel = wp.templateName || 'Sistema Acrílico Elastomérico con Malla';

  if (textFingerprint.includes('prefabricado') || textFingerprint.includes('sbs') || textFingerprint.includes('manto') || textFingerprint.includes('soplete')) {
    systemType = 'sbs';
    if (!wp.templateName) systemLabel = 'Manto Prefabricado SBS Termofusionado';
  } else if (textFingerprint.includes('poliuretano')) {
    systemType = 'poliuretano';
    if (!wp.templateName) systemLabel = 'Sistema Impermeable de Poliuretano';
  }

  return { area, systemType, systemLabel };
}

export function buildWarehouseOrderList(quote, { overrideArea, wastePercent = 10 } = {}) {
  const detected = detectQuoteAreaAndSystem(quote);
  const area = overrideArea !== undefined && overrideArea !== '' ? Math.max(0, Number(overrideArea) || 0) : detected.area;
  const wasteFactor = 1 + Math.max(0, Number(wastePercent) || 0) / 100;
  const effectiveArea = area * wasteFactor;

  const materials = [];

  if (area > 0) {
    if (detected.systemType === 'sbs') {
      const primerLiters = effectiveArea * 0.25;
      const primerPack = splitLitersToContainers(primerLiters);
      const rolls10m2 = Math.max(1, Math.ceil(effectiveArea / 9)); // 10 m² nominales, ~9 m² útiles con traslapes de 10 cm
      const gasTanks = Math.max(1, Math.ceil(area / 35));
      const sealantCartridges = Math.max(1, Math.ceil(area / 25));

      materials.push(
        {
          id: 'primer-asfaltico',
          name: 'Primario asfáltico de secado rápido',
          theoretical: `${primerLiters.toFixed(1)} L teóricos`,
          commercialQty: primerPack.summary,
          note: `Suministra ${primerPack.totalSuppliedLiters} L`
        },
        {
          id: 'rollo-sbs',
          name: 'Rollo Manto Prefabricado SBS (1.0 m × 10 m)',
          theoretical: `${effectiveArea.toFixed(1)} m² con traslapes`,
          commercialQty: `${rolls10m2} rollo${rolls10m2 > 1 ? 's' : ''} de 10 m²`,
          note: 'Considera traslape longitudinal y transversal de 10 cm'
        },
        {
          id: 'gas-lp',
          name: 'Carga de Gas LP para soplete',
          theoretical: `Rendimiento ~35 m² por tanque`,
          commercialQty: `${gasTanks} tanque${gasTanks > 1 ? 's' : ''} de 10 kg`,
          note: 'Verificar regulador y manguera antes de subir a losa'
        },
        {
          id: 'poliuretano-remates',
          name: 'Sellador de poliuretano (chaflanes y bajantes)',
          theoretical: `Puntos críticos y remates perimetrales`,
          commercialQty: `${sealantCartridges} cartucho${sealantCartridges > 1 ? 's' : ''} de 300 ml`,
          note: 'Aplicar en boquillas, bases de tinaco y pretiles'
        }
      );
    } else if (detected.systemType === 'poliuretano') {
      const primerLiters = effectiveArea * 0.20;
      const primerPack = splitLitersToContainers(primerLiters);
      const puLiters = effectiveArea * 1.20;
      const puPack = splitLitersToContainers(puLiters);
      const bandRolls = Math.max(1, Math.ceil(area / 45));

      materials.push(
        {
          id: 'primario-pu',
          name: 'Primario de adherencia para poliuretano',
          theoretical: `${primerLiters.toFixed(1)} L teóricos`,
          commercialQty: primerPack.summary,
          note: `Suministra ${primerPack.totalSuppliedLiters} L`
        },
        {
          id: 'imper-pu',
          name: 'Impermeabilizante de poliuretano (2 capas)',
          theoretical: `${puLiters.toFixed(1)} L teóricos (1.20 L/m²)`,
          commercialQty: puPack.summary,
          note: `Suministra ${puPack.totalSuppliedLiters} L`
        },
        {
          id: 'banda-refuerzo',
          name: 'Banda de refuerzo poliéster para puntos críticos',
          theoretical: `Pretiles, grietas y bajantes`,
          commercialQty: `${bandRolls} rollo${bandRolls > 1 ? 's' : ''} de refuerzo`,
          note: 'Reforzar ángulos de 90° antes de la segunda mano'
        }
      );
    } else {
      // Sistema Acrílico Elastomérico con Malla (predeterminado)
      const sealerLiters = effectiveArea * 0.20;
      const sealerPack = splitLitersToContainers(sealerLiters);
      const acrylicLiters = effectiveArea * 1.10;
      const acrylicPack = splitLitersToContainers(acrylicLiters);
      const useSmallRolls = effectiveArea <= 24;
      const meshRolls = useSmallRolls
        ? Math.max(1, Math.ceil(effectiveArea / 18))
        : Math.max(1, Math.ceil(effectiveArea / 98));
      const plasticCementGallons = Math.max(1, Math.ceil(area / 35));

      materials.push(
        {
          id: 'sellador-acrilico',
          name: 'Sellador acrílico concentrado (imprimación)',
          theoretical: `${sealerLiters.toFixed(1)} L teóricos`,
          commercialQty: sealerPack.summary,
          note: `Suministra ${sealerPack.totalSuppliedLiters} L`
        },
        {
          id: 'acrilico-elastomerico',
          name: 'Impermeabilizante acrílico elastomérico (2 manos)',
          theoretical: `${acrylicLiters.toFixed(1)} L teóricos (1.10 L/m²)`,
          commercialQty: acrylicPack.summary,
          note: `Suministra ${acrylicPack.totalSuppliedLiters} L`
        },
        {
          id: 'membrana-poliester',
          name: useSmallRolls
            ? 'Membrana de refuerzo poliéster (1.10 m × 20 m)'
            : 'Membrana de refuerzo poliéster (1.10 m × 100 m)',
          theoretical: `${effectiveArea.toFixed(1)} m² con traslapes`,
          commercialQty: useSmallRolls
            ? `${meshRolls} rollo${meshRolls > 1 ? 's' : ''} chico(s) de 20 m`
            : `${meshRolls} rollo${meshRolls > 1 ? 's' : ''} de 100 m`,
          note: 'Incluye traslape de 10 cm entre lienzos'
        },
        {
          id: 'cemento-plastico',
          name: 'Cemento plástico acrílico / resanador de grietas',
          theoretical: `Tratamiento de fisuras y chaflanes`,
          commercialQty: `${plasticCementGallons} galón${plasticCementGallons > 1 ? 'es' : ''} de 4 L`,
          note: 'Para calafateo previo a la primera mano'
        }
      );
    }
  }

  // Partidas adicionales manuales (no m² del sistema base) para que no se olviden en bodega
  const extraTasks = (Array.isArray(quote?.items) ? quote.items : [])
    .filter((item) => !item?.waterproofManaged && (item?.description || '').trim() !== '')
    .map((item) => ({
      id: `extra-${item.id}`,
      description: item.description.trim(),
      quantity: item.quantity || 1,
      unit: item.unit || 'Servicio'
    }));

  return {
    area,
    wastePercent: Math.max(0, Number(wastePercent) || 0),
    effectiveArea,
    systemType: detected.systemType,
    systemLabel: detected.systemLabel,
    materials,
    extraTasks
  };
}

export function formatWarehouseOrderWhatsApp(order, { clientName, folio, selectedIds } = {}) {
  const activeMaterials = order.materials.filter(
    (m) => !selectedIds || selectedIds.includes(m.id)
  );

  const lines = [
    `*LISTA DE SURTIDO / MATERIALES DE OBRA*`,
    folio ? `Folio referencia: *${folio}*` : null,
    clientName ? `Obra / Cliente: *${clientName}*` : null,
    `Sistema: ${order.systemLabel} (${order.area} m² + ${order.wastePercent}% traslapes)`,
    ``,
    `*Materiales a surtir:*`,
    ...activeMaterials.map((m) => `• *${m.commercialQty}* — ${m.name} _(${m.theoretical})_`)
  ].filter(Boolean);

  if (order.extraTasks.length > 0) {
    lines.push(
      ``,
      `*Trabajos adicionales contemplados (verificar insumos):*`,
      ...order.extraTasks.map((t) => `• ${t.quantity} ${t.unit}: ${t.description}`)
    );
  }

  lines.push(``, `Favor de confirmar existencia y precio de surtido.`);
  return lines.join('\n');
}