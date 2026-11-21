# Composición del editor: validación

20 de noviembre de 2026. Base limpia verificada: `refine/cotiq-editor-continuo`, `8b5b484`. Recuperación local: `checkpoint/cotiq-continuo-8b5b484`. Trabajo: `refine/cotiq-editor-equilibrado`.

## Qué cambió

- Servicio, superficie e importe con revisión inmediata también en escritorio.
- Cliente seleccionado en una fila con nombre, teléfono y acciones Cambiar/Editar. Búsqueda sin lista permanente; nuevo cliente accesible desde Cambiar y Nuevo cliente. Edición termina explícitamente y conserva los datos.
- Alcance resumido, edición directa y condiciones comerciales agrupadas. El resumen de dos líneas no recorta los datos ni el documento.
- Azotea con resumen desconocido o pendiente; condiciones en el mismo lugar solo al editar. Cerrar conserva la selección. No se infiere buen estado al desmarcar todo.
- Adicionales dentro del documento: sin sección vacía cuando no hay trabajos seleccionados; selector directo para los configurados.
- Nota y fotografía después de los adicionales, con miniaturas y eliminación directa. Evita volver hacia arriba para adjuntar la foto. Nota editable sin perder el texto al cerrar.
- Documento más ancho, metadatos legibles, apoyos a 14px y controles de 44px. Preview fijo solo si cabe completo en escritorio; sin scroll interno ni controles fijos sobre teclado.

No se modificaron cálculos, tarifas, almacenamiento, PDF, servidor, autenticación, pagos, créditos, licencias, JARVIS o configuración global. No se publicó nada. Cambios limitados a componentes del editor, estilos, documentación y un script de comprobación. Sin dependencias nuevas.

## Comparación medida

Chromium real, datos sintéticos y contextos desechables, sin sesión simulada. Misma cotización y tarifas sintéticas, viewports 1440×900 y 390×900. Se abre un borrador sintético ya existente, sin saltarse el control de creación con licencia.

Recorrido contado desde el editor: servicio configurado, 60m², buscar/seleccionar cliente, filtraciones pendientes de inspección, adicional lineal/cantidad, fotografía/archivo y revisión. Cada click, selección, campo completado o archivo elegido cuenta como una acción. No son pulsaciones de caracteres ni una medida de tiempo.

| Medida | Antes escritorio | Después escritorio | Antes móvil | Después móvil |
|---|---:|---:|---:|---:|
| Acciones | 10 | 12 | 10 | 12 |
| Desplazamientos explícitos del guion | 2 | 3 | 6 | 4 |
| Distancia explícita acumulada (px) | 429 | 321 | 1936 | 502 |
| Altura del documento web completo (px) | 1556 | 1374 | 2808 | 2434 |

Las dos acciones nuevas abren y cierran la edición de estado. Reducen exposición permanente de opciones, no el número de clicks. En escritorio aumenta el número de desplazamientos cortos; no se afirma una reducción. En móvil se eliminó el retorno desde adicionales hasta el botón de foto anterior.

Política reproducible de scroll: antes de cada acción, revelar el control con desplazamiento mínimo solo si sale del viewport. Se suman esos movimientos y sus píxeles, excluyendo desplazamiento automático de foco, diálogos, selector del sistema y reposicionamientos para captura. Por ello **no es distancia total de todo movimiento de pantalla ni conteo de gestos humanos**. No se afirma que una persona consiga esos mismos números ni la meta de 30 segundos. La altura incluye cabecera y pie. Guardar y ensayos complementarios no forman parte del conteo del recorrido hacia revisión.

## Pruebas

- `npm test`: 52/52. Cálculos, impuestos, adicionales, snapshots históricos, almacenamiento, seguridad local y controles financieros existentes.
- `npm run build`: correcto. Persisten avisos previos de tamaño de bundle e importación estática/dinámica de html2pdf.
- `npm run lint`: sin errores; cinco avisos preexistentes en App.jsx, que no se modificó.
- `scripts/check-editor-composition.mjs`: recorrido completo real en escritorio y móvil, total 6,781.25 con tarifa/impuesto exclusivamente sintéticos, dos partidas sin duplicados, foto y cliente correctos guardados; objeto histórico sintético intacto.
- Regresiones interactivas: alcance editable con Escape y foco restaurado; estado con Escape y foco; editar y cerrar cliente; cliente nuevo; cerrar/reabrir nota conservando texto; panel comercial con Escape y retorno de foco; eliminar foto devuelve foco a Fotografía; quitar adicional actualiza total a 6,510.00.
- Viewports 320/390/768/1024/1440 sin overflow horizontal; preview en flujo móvil y sticky solo cuando cabe a 1440×1200. Navegador sin errores de ejecución.
- Contraste: 17 combinaciones del script existente aprobadas; no se añadieron colores. El texto secundario usa `#52665E` (5.64:1 sobre workspace, 6.14:1 sobre blanco).

PDF deliberadamente sin modificar ni reexportar en esta etapa. Su defecto móvil preexistente descrito en CONTINUOUS-EDITOR-VALIDATION.md sigue pendiente. Tampoco se probaron micrófono físico, teclado virtual real, emisión nueva con cuenta licenciada ni envío externo. No se afirma haberlo hecho.

## Reproducir

Con el entorno aislado habitual ya preparado: `npm run dev`, abrir `http://127.0.0.1:5173/`, o conservar el alias habitual para ver los mismos documentos locales. Si ya está activo, basta recargar.

```powershell
$env:COTIQ_PLAYWRIGHT_MODULE='C:/Users/julio/Desktop/Jarvis/node_modules/playwright/index.mjs'
$env:COTIQ_COMPOSITION_VERSION='after'
node scripts/check-editor-composition.mjs
```

El módulo Playwright se importa en lectura; JARVIS no se modifica. Para referencia `before`, servir el frontend de `.local-dev/composition-8b` en 5175 y definir `COTIQ_COMPOSITION_URL=http://127.0.0.1:5175/`. Solo se sirvió Vite, sin backend nuevo ni conexión a otra base. Capturas/JSON en `test-results`, ignorado por Git.

| Capturas reales del mismo caso | Antes | Después |
|---|---|---|
| Escritorio completo | [Ver](test-results/composition-before-complete-1440.png) | [Ver](test-results/composition-after-complete-1440.png) |
| Móvil completo | [Ver](test-results/composition-before-complete-390.png) | [Ver](test-results/composition-after-complete-390.png) |
| Inicio móvil | [Ver](test-results/composition-before-initial-390.png) | [Ver](test-results/composition-after-initial-390.png) |

## Revisiones de skills

Frontend Design: composición de medición/documento, acciones de contenido, no sustitución de marca. Apple Design: referencias de layout, introducción de datos, tipografía, botones, color y accesibilidad leídas; decisiones en DESIGN.md. Web Design Guidelines: revisión del diff de QuoteClientFields, QuoteJobContext, QuoteExtrasInline, QuoteAttachments, QuoteLivePreview y estilos. Se corrigieron etiquetas de sección sin destino, controles ocultos enfocables y foco tras eliminar fotos. Sin hallazgos materiales restantes en esos cambios. AntiSlop DURING aplicado durante la implementación, no como auditoría simulada. Thermos no se volvió a invocar en esta etapa.

## AntiSlop Delivery Gate del cambio

R-02 PASS: textos nuevos sin raya larga.
R-03 PASS: cinco anchos sin overflow en navegador.
R-17 PASS: tabla procede de JSON de recorridos, con método y límites.
R-18 PASS: no testimonios añadidos.
R-23 PASS: marca intacta; foto sintética identificada solo en pruebas.
R-24 PASS: navegación intacta; sin enlaces públicos nuevos.
R-25 PASS: contraste ejecutado, secundarios medidos.
R-26 PASS: controles cambiados ejecutados en navegador.
R-27 PASS: búsqueda vacía y valores inválidos conservan respuestas existentes; no nuevo servicio asíncrono.
R-28 PASS: sin FAQ.
R-32 PASS: controles nativos, foco visible y Escape comprobado en ediciones/panel.
R-33 PASS: componentes escritos en fuente con apply_patch; scripts solo prueban.
R-34 PASS: sin cambio de tema.
R-35 PASS: build y recorridos reales registrados arriba; límites explícitos.
R-36 PASS: sin afirmaciones comerciales, de seguridad o rapidez inventadas.
R-37 PASS: Design Read y diales previos, documentados en DESIGN.md.
R-38 PASS: sin datos comerciales fabricados; pruebas aisladas claramente sintéticas.
R-39 PASS: nombres accesibles, controles nativos, foco, objetivos de 44px; sin animación nueva o bloqueo de zoom.
R-40 PASS: no medios de producción nuevos; miniaturas con dimensiones explícitas.
R-01 PASS: sin gradientes nuevos.
R-04 PASS: iconos existentes representan tareas concretas: editar, nota, fotografía.
R-06 PASS: sistema tipográfico original para continuidad; cifras tabulares existentes.
R-07 PASS: sin patrón decorativo.
R-08 PASS: flecha existente de revisión solo comunica progreso.
R-09 PASS: estados muestran borrador/inspección, no marketing.
R-10 PASS: sin vidrio nuevo.
R-12 PASS: papel diferenciado con sombra existente; controles planos.
R-13 PASS: sin glow.
R-14 PASS: secciones responden a contenido, no tarjetas repetidas.
R-19 PASS: sin animaciones de plantilla; actualización inmediata de datos.
R-22 PASS: sin ilustraciones.
Diales PASS: ENERGY 1 / RHYTHM 2 / MOTION 1 coherentes con capturas.
Foco visual PASS: superficie y total, también arriba en escritorio.
Espacio PASS: columnas equilibradas y detalles resumidos, alturas medidas.
Acento PASS: verde de Cotiq en acción; ámbar de inspección existente.
Motivo PASS: cabecera verde y regla del documento conservadas.
Design Read PASS: dirección de medición y documento definida antes de editar.
C-1 PASS: decisiones explicadas en DESIGN.md.
C-2 PASS: nuevo recorrido y controles secundarios ejecutados.
C-3 PASS: todas las secciones sirven a cotización.
C-4 PASS: estados editados/cerrados, móvil/escritorio y foco comprobados.
C-5 PASS: métricas propias y límites declarados.
R-05 PASS: composición de producto existente, sin landing ni wizard.
R-11 PASS: radios originales de campo/acción/papel conservados.
R-15 PASS: acciones concretas: Cambiar, Editar alcance, Revisar cotización.
R-16 PASS: sin promesas de IA ni frases de marketing nuevas.
R-20 PASS: marca, navegación y verde reconocibles de Cotiq.
R-21 PASS: modo claro existente conservado.
R-29 PASS: paleta existente, sin colores nuevos.
R-30 PASS: sin copiar interfaz Apple ni otro producto.
R-31 PASS: razones de layout, tamaño tipográfico y controles documentadas.
