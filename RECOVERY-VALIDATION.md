# Recuperación visual de Cotia

## Referencia y versiones

- Original del repositorio: `2f5c936`; último estado previo al desarrollo especializado. `App.jsx` se mantuvo salvo dos correcciones pequeñas de conservación de claves y eliminación de un enlace ficticio.
- Versión especializada preservada: `50552e0`, rama `redesign/cotiq-impermeabilizacion`.
- Trabajo actual: `refine/cotiq-original-superficie`, creada sin reset, borrados ni sobrescritura de archivos sin seguimiento. Git estaba limpio al comenzar.
- Vercel: `https://cotiq-alpha.vercel.app/` respondió HTTP 200 en Chromium real aislado. La pantalla inicial sin sesión y su captura coinciden con la identidad local original: marca Cotia, cabecera verde, cinco secciones, resumen, filtros y estado vacío. No se inició sesión en producción ni se comprobó allí el editor privado.

| Elemento | Original | Versión especializada anterior | Recuperación |
| --- | --- | --- | --- |
| Inicio | Cotizaciones, resumen y filtros | Introducción y servicios | Original restaurado |
| Navegación | Cotizaciones, Clientes, Catálogo, Mi Empresa, Licencia | Cotizar, Guardadas, Mis servicios, Respaldo | Cinco secciones originales |
| Edición | Un editor con todas las herramientas | Tres pantallas | Editor original y un panel compacto de superficie |
| Configuración | Conceptos en catálogo | Formulario largo de servicios | Bases acrílica/prefabricada: nombre preparado y tarifa del negocio |
| Datos | Claves originales del navegador | `cotiq_roof_v1` separado | Sin migración: escritura original y consulta especializada de solo lectura |
| Documento | Plantilla PDF original | Documento especializado | PDF original para cotizaciones del editor; documentos especializados conservados |

## Qué cambió y qué se protegió

La raíz vuelve a `App.jsx`. `?classic=1` abre el mismo producto; no queda una ruta al cotizador paralelo. Se conservaron sus fuentes y cálculos para recuperación y reutilización, sin eliminar archivos.

El panel selecciona conceptos de impermeabilización por m² del catálogo existente, valida superficie y tarifa, muestra el importe antes de impuestos y agrega o actualiza únicamente su propia partida. Las demás partidas, cliente, alcance, pagos y garantía no se sustituyen. La tarifa se copia a la partida: cambiar el catálogo no modifica su valor.

Se reutiliza el cálculo decimal con enteros del modelo comprobado. Las partidas creadas por el panel llevan la marca opcional `surfacePriced`; las partidas históricas sin esa marca conservan exactamente su aritmética anterior. Se mantienen las claves, los handlers de guardado y las reglas de pagos y sesión. No hay migración, reasignación ni nuevo backend.

La configuración abre el formulario ya existente del catálogo con nombre y unidad preparados. Solo muestra nombre y tarifa para ese acceso; el catálogo normal conserva sus campos. La unidad m² y categoría se preparan sin inventar alcances, garantías, rendimientos o precios. Las condiciones siguen en los campos originales y en Mi Empresa.

Los documentos de `cotiq_roof_v1` se consultan y descargan desde un desplegable en Cotizaciones. No se escriben ni convierten. Las condiciones completas por plantilla y los adicionales especializados no se incorporan automáticamente al editor en esta entrega: requieren una decisión posterior sobre el contrato de las plantillas y los impuestos compatibles.

## Comprobaciones

- `npm test`: 32 pruebas aprobadas; incluye pagos, API con PostgreSQL simulado, parsers y modelos anteriores, cálculo por superficie, redondeo de medio centavo, entradas inválidas, conservación de campos históricos y actualización sin duplicados.
- `npm run lint`: sin errores; las cinco advertencias conocidas del `App.jsx` original siguen presentes.
- `npm run build`: aprobado; conserva advertencia de tamaño por la biblioteca PDF original y su importación estática. No es una medición de velocidad de uso.
- `scripts/cotiq-recovery-check.mjs`: navegador Chromium real, contexto desechable con sesión simulada y datos sintéticos. No se arrancó la API contra datos reales.
- Recorrido: raíz original, cinco destinos, configuración de tarifa en dos campos visibles, aplicación y actualización por superficie, coma decimal, redondeo 100.25 × 1.14 = 114.29, rechazo de superficie negativa, guardado y recarga, consulta de catálogo/clientes/empresa/licencia, PDF original real y conservación exacta de `cotiq_roof_v1`.
- Las funciones existentes de fotografía se probaron con una imagen sintética. El manejador de voz se probó mediante un reconocedor simulado; no se probó micrófono ni transcripción externa real.
- Responsive: sin desbordamiento de página a 320, 390 y 1440 px en el editor. Se corrigió el desbordamiento del bloque original de voz y se repartieron las partidas en dos filas móviles para evitar precios y descripciones comprimidos.
- Capturas reales inspeccionadas de Vercel, original local, recuperación en escritorio y celular y configuración corta de tarifa.
- PDF original generado y renderizado con PDF.js y canvas instalado; cotización sintética de prueba con dos partidas y foto en una página legible. No se sustituyó el generador ni se certifican todos los documentos extensos posibles.

## Delivery Gate de AntiSlop

Este control cubre los componentes añadidos o refinados. No equivale a una auditoría total del producto original ni de servicios externos.

- Hard Gate PASS: entradas validadas, estados vacíos y errores reales, controles semánticos y etiquetas, foco en el diálogo de catálogo, targets de 44px, reducción de movimiento y responsive comprobado. Sin precios, testimonios, garantías o enlaces nuevos inventados. Código escrito en fuente y compilado; PDF y pantallas abiertos realmente.
- Purpose-Gate PASS: se conservan la paleta y la tipografía originales. El panel usa el verde suave del generador existente; m² indica la unidad de trabajo. Sin logotipos, imágenes, iconos decorativos nuevos, títulos enormes, efectos o navegación alternativa.
- Liveliness PASS: ENERGY 1 / RHYTHM 1 / MOTION 1. Dirección aprobada: mejorar Cotia reconocible. Selección de servicio, superficie e importe comparten un panel; el resto conserva la composición original.
- Craftsmanship PASS: cálculo compartido, componentes nuevos separados del archivo grande, conservación de valores históricos y consulta especializada sin escritura. Pruebas de regresión distinguen funcionalidad antigua y nueva.

El contraste de los nuevos controles se calcula mediante la fórmula WCAG de la skill, ejecutada en Node porque Python no está disponible. Las fuentes permanecen en la pila del sistema. No se afirma conformidad completa del editor heredado, que conserva componentes no revisados en esta etapa.

Ratios ejecutados: texto del panel/fondo 7.46:1, importe/fondo 7.85:1, borde/blanco 3.83:1, texto de cerrar sesión/cabecera 10.67:1 y texto/hover del botón 12.10:1. El script reproducible es `scripts/check-roof-contrast.mjs`.

Las referencias de Apple aplicadas fueron `layout.md` (Visual hierarchy), `entering-data.md` (Best practices), `typography.md` (Ensuring legibility) y los capítulos de campos, botones y accesibilidad. Se utilizaron para conservar jerarquía y reducir captura, sin reproducir componentes nativos ni afirmar una certificación HIG. Frontend Design y Web Design Guidelines se aplicaron a ese alcance conservador.

## Límites y siguientes decisiones

Crear cotizaciones nuevas conserva la autenticación/licencia original. Vite solo sirve la interfaz; no agrega acceso gratuito ni inicia la API. La sesión de las capturas está simulada para la prueba local.

Queda pendiente integrar condiciones completas por plantilla, adicionales y estimaciones preliminares al modelo original, sin imponer un nuevo editor ni una migración. También medir el tiempo con trabajadores y probar voz, WhatsApp y dispositivos físicos con autorización. No se publicaron cambios ni se modificaron producción, JARVIS o configuraciones globales.
