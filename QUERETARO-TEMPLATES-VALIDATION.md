# COTIQ — REPORTE DE VALIDACIÓN TÉCNICA Y FUNCIONAL
## Biblioteca de Plantillas y Precios Verificables para Querétaro

**Fecha de validación:** 24 de noviembre de 2026  
**Rama de trabajo:** `feature/cotiq-biblioteca-queretaro`  
**Base de recuperación:** `checkpoint/cotiq-composicion-b8e446b` (commit `b8e446b`)

---

## 1. OBJETIVO Y ALCANCE DE LA ETAPA

Implementar una biblioteca de servicios y cotizaciones predeterminadas especializada en **impermeabilización de azoteas residenciales en Querétaro, México**, con fecha de corte de investigación del **24 de noviembre de 2026**.

El objetivo es que un usuario abra Cotiq, seleccione el servicio requerido, ingrese los metros cuadrados (ej. 60 m²), y obtenga una cotización prácticamente preparada con conceptos, cantidades, desglose técnico de materiales comerciales redondeados al entero superior y referencias de precios reales de Querétaro, sin construir la cotización desde cero y conservando intacta la capacidad de modificar cualquier partida.

---

## 2. ARQUITECTURA TÉCNICA IMPLEMENTADA

### 2.1. Base de Datos de Mercado Independiente (`src/data/queretaro-market-benchmarks.js`)
- Almacena de forma desacoplada las referencias investigadas de distribuidores locales (**Prokon Querétaro**, **The Home Depot Querétaro Sucursal Bernardo Quintana / Juriquilla**).
- Incluye:
  - `VERIFIED_MATERIALS`: 12 insumos verificados (Fester A3, A5, A5 fibratado, A7, Sellador Acriton, Malla Revaflex, Sika Manto APP 3.5 y 4.0 mm, Festermip SBS 4.0 mm, Primario Asfáltico, Sellador de Poliuretano Sikaflex 1A, Gas LP para soplete).
  - `LABOR_BENCHMARKS`: Rangos de mano de obra en Querétaro (acrílico estándar, acrílico con malla, prefabricado con soplete, raspado y retiro, sellado de grietas, chaflanes, bajantes).
  - `RECOMMENDED_SERVICES` (Grupo 1): Fester A3, Fester A5 + Malla Revaflex, Prefabricado SBS 4.0 mm.
  - `OTHER_SYSTEMS` (Grupo 2): Acrílico 7 años Fester A7, Prefabricado APP 4.0 mm Sika Manto, Mantenimiento preventivo.
  - `VERIFIED_EXTRAS`: Trabajos adicionales con unidad y tarifa de mercado.

### 2.2. Motor de Cálculo de Materiales (`src/material-calculator.js`)
- **Regla de traslapes en mantos:** Rendimiento efectivo de **8.8 m² por rollo de 10 m²** (traslapes de 10 cm longitudinales y 15 cm en cabeceras).
- **Regla de malla sintética:** Rendimiento efectivo de **100 m² por rollo de 110 m²**.
- **Redondeo comercial superior:** $\lceil \text{cantidad teórica} / \text{unidad de empaque} \rceil$.
- **Cálculo de mano de obra:** Rangos mínimo, promedio y máximo por sistema.
- **Borrador de adopción (`benchmarkToTemplateDraft`):** Convierte una referencia de mercado en un borrador listo para adopción y confirmación en el catálogo personal del contratista.

### 2.3. Biblioteca de Plantillas (`src/WaterproofLibrary.jsx`)
- Organiza los servicios en 3 grupos estructurados:
  1. **Servicios Recomendados (Querétaro)**: Sistemas de alta disponibilidad local con proveedor verificado.
  2. **Otros Sistemas Especializados**: Sistemas de 7 años, mantos APP y mantenimiento.
  3. **Mis Tarifas Confirmadas**: Tarifas oficiales activas en el catálogo del contratista.
- Incluye probador de superficie en vivo (por defecto 60 m²).
- Ficha interactiva con botón de **«Ver desglose técnico»** que despliega el desglose comercial de compra en mostrador vs. mano de obra y margen proyectado.
- Botón de adopción con 1 clic que abre el formulario de configuración prellenado para que el usuario confirme su tarifa oficial.

### 2.4. Integración en el Editor de Cotizaciones (`src/WaterproofQuotePanel.jsx`)
- El selector `<select>` organiza las opciones en `<optgroup>`s:
  - *Tarifas confirmadas (Mis servicios)*.
  - *Servicios recomendados (Querétaro)*.
  - *Otros sistemas verificados*.
  - *Configurar en blanco*.
- Selección fluida: al elegir una sugerencia de Querétaro no configurada previamente, abre el formulario prellenado para adoptarla y confirmarla de inmediato.
- Desglose técnico de materiales contextual en el editor: cajón desplegable no intrusivo bajo los adicionales que detalla cubetas/rollos a comprar en mostrador Querétaro y mano de obra de referencia para la superficie ingresada.

---

## 3. VALIDACIÓN DE PRUEBAS AUTOMATIZADAS

### 3.1. Pruebas Unitarias del Motor (`src/material-calculator.test.js`)
Se ejecutaron 8 pruebas exhaustivas con Node Test Runner nativo:
1. `calcula requerimientos para 60 m² con Fester A3 redondeando cubetas al entero superior` $\to$ **PASS** (1 cubeta sellador, 4 cubetas A3, compra $9,162 MXN).
2. `calcula requerimientos para 60 m² con Fester A5 y Malla Revaflex` $\to$ **PASS** (1 cubeta sellador, 4 cubetas A5, 1 rollo Revaflex, compra $13,168 MXN).
3. `calcula membrana prefabricada con traslapes de 10 cm (8.8 m² útiles por rollo de 10 m²)` $\to$ **PASS** (1 cubeta primario, 7 rollos SBS, 7 consumibles gas, compra $28,425 MXN).
4. `calcula rangos de mano de obra para Querétaro según el sistema` $\to$ **PASS** ($65/m² acrílico, $90/m² reforzado, $120/m² prefabricado).
5. `calculateServiceBreakdown integra materiales, mano de obra, precio venta y margen bruto` $\to$ **PASS**.
6. `benchmarkToTemplateDraft genera un borrador que valida correctamente al confirmar fecha` $\to$ **PASS**.
7. `findMatchingBenchmark mapea nombres de plantillas a benchmarks verificados` $\to$ **PASS**.
8. `getAllBenchmarkServices expone los 6 sistemas investigados en Querétaro` $\to$ **PASS**.

### 3.2. Suite Completa Frontend (`src/*.test.js`)
- **Total de pruebas ejecutadas:** 65
- **Pruebas aprobadas:** 65 (100%)
- **Pruebas fallidas:** 0
- **Tiempo de ejecución:** ~190 ms

### 3.3. Compilación de Producción (`npm run build`)
- Compilador Vite / Rolldown: **0 errores**.
- Tiempo de build: **1.15 segundos**.

### 3.4. Linter de Código (`npm run lint`)
- Oxlint: **0 errores**, sin variables no utilizadas en los módulos nuevos.

---

## 4. CUMPLIMIENTO DE REGLAS DE NEGOCIO Y SEGURIDAD

1. **Separación estricta de precios:** Ninguna referencia de mercado sustituye silenciosamente las tarifas confirmadas del contratista.
2. **Imposibilidad de emitir documentos no confirmados:** El emisor de cotizaciones de Cotiq valida que `template.confirmedAt` sea una fecha válida antes de permitir la emisión comercial del documento.
3. **No rediseño de interfaz:** Se respetó la cabecera verde aprobada, la navegación de 5 pestañas, la composición del editor a dos columnas, la vista previa en vivo y el generador de PDF existente.
4. **Modo AntiSlop:** Se mantuvo la directiva `DURING` configurada en `AGENTS.md`.
5. **Aislamiento local:** No se realizaron despliegues en Vercel, no se hicieron pushes a GitHub ni se modificaron credenciales, autenticación o esquemas de base de datos.
