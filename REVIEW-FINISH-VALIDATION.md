# Cierre de cotización: folio, vigencia, presentación y firma

Base comprobada: `refine/cotiq-aceptacion-cliente`, commit `a43e45a`, Git limpio al comenzar. Rama `fix/cotiq-cierre-cotizacion`. Recuperación local `checkpoint/cotiq-aceptacion-a43e45a`. Sin publicaciones.

## Correcciones

1. Franja de lectura con folio, fecha y vigencia. La vigencia tiene acción contextual propia y confirmación explícita, sin abrir datos particulares. Se aceptan días enteros entre 1 y 3650, siguiendo la validación existente. Un cambio aún no confirmado bloquea guardar/PDF/presentación hasta confirmarlo o cancelarlo; un borrador sin vigencia sigue pudiendo guardarse. No hay valor predeterminado de seis días. Se conservan los valores existentes, incluso históricos, sin reinterpretarlos ni actualizarlos automáticamente. La plantilla no cambia al confirmar una vigencia particular.
2. La casilla enorme procedía de `.cotiq-review input`: width 100%, min-height 44px y padding 10px se aplicaban también al checkbox. Se excluyeron checkboxes de esa regla y se fijó la casilla de presentación a 20×20px con accent-color verde. Su etiqueta completa conserva objetivo táctil de al menos 44px. «Incluir espacios para firmas manuscritas» añade líneas al PDF para impresión; no registra aceptación digital. El QR opcional conserva el control existente y el mismo dimensionado, sin invocar su proveedor durante pruebas.
3. Acciones de archivo agrupadas (Guardar, Ver PDF, Compartir) y bloque explícito «Revisión y firma del cliente». Botón «Abrir vista para firma del cliente». Si la versión completa todavía no está guardada, lo explica y usa el guardado existente antes de avanzar. Si falla, no navega. Si faltan datos comerciales, el acceso a firma queda deshabilitado y se permite el borrador. El cliente sigue viendo el documento completo y debe iniciar personalmente la firma y confirmar su consentimiento.

La edición excepcional de folio/fecha sigue en datos particulares. No se pide escribir un folio en el recorrido normal: las cotizaciones nuevas conservan su generación existente; un documento sin folio o con conflicto ofrece generar uno con las reglas locales existentes. El candidato se reserva al guardar, no al mostrarlo. Repetir Guardar actualiza el mismo id. Un conflicto tiene etiqueta propia y bloquea la presentación para firma; no se muestra como reserva válida. Otro documento histórico no se renumera para resolverlo.

## Alcance conservado

Sin cambios en App.jsx, cabecera, navegación, editor principal, firmas, aceptación vinculada, tarifas, impuestos, calculadoras, PDF vectorial, servidor, autenticación, pagos, créditos, licencias, JARVIS o configuración global. Sin dependencias ni migraciones. Los únicos componentes de producto modificados son revisión, campos comerciales y sus estilos; se añade la franja de emisión.

Los documentos conservan su copia del emisor, cliente y condiciones. Modificar vigencia o folio sigue invalidando una aceptación anterior mediante la lógica ya existente. La aceptación preliminar mantiene su carácter preliminar. El proceso no crea portal ni enlaces públicos y no verifica identidad o validez jurídica.

## Diseño y skills

Se mantuvieron colores, tipografía global, proporciones y componentes actuales. Frontend Design: agrupación semántica de emisión, archivo y firma, sin una nueva pantalla. Apple Design: `entering-data.md` sobre reutilizar información y `buttons.md` sobre acción comprensible y objetivo táctil. AntiSlop DURING/UI/Layoutmobile: corregir la causa del checkbox y eliminar la vigencia duplicada, sin decorar ni reconstruir. Web Design Guidelines: etiquetas nativas, aria-expanded, error contextual, teclado Enter/Escape, foco y estados de guardado. ENERGY 1 / RHYTHM 2 / MOTION 1 conservados.

Thermos se invocó por lectura explícita del SKILL.md y ambas rúbricas. Dos revisores recibieron el diff frente a a43e45a y los archivos nuevos. Calidad no encontró problemas materiales; seguridad detectó la etiqueta positiva ante folio duplicado. Se corrigió, se probó el conflicto y el revisor cerró el hallazgo. Inspección estática por subagentes; el agente principal ejecutó navegador, pruebas y revisión visual. No implica carga automática ni certificación de producción.

## Comprobaciones ejecutadas

| Caso | Resultado |
|---|---|
| Folio vacío | Generación automática por acción explícita, candidato legible y reserva después de guardar |
| Repetir guardado | Dos documentos en el conjunto inicial/final, sin duplicación de id |
| Duplicidad de folio | Aviso de conflicto, sin reserva positiva y firma bloqueada; nueva asignación no modifica el otro documento |
| Vigencia desconocida | Campo vacío, sin seis días ni otra condición inventada; borrador guardado con vigencia vacía |
| Vigencia inválida | Rechazados 0, negativo, decimal, texto y 3651 |
| Confirmar/cancelar | Confirmar 12 aplica solo al documento; escribir 6 y cancelar conserva 12; plantilla conserva 10 sintéticos |
| Checkbox | 20×20px medidos en 320/390/768/1440, acento rgb(8,115,72), escala de página 1 |
| Guardado previo automático | Guarda antes de abrir la vista, sin alterar el control de autorización existente |
| Cuota fallida | Vista de revisión permanece abierta, error visible y reintento correcto |
| Recorrido combinado | Borrador sintético, revisión, confirmar vigencia, guardar, vista del cliente, firma, consentimiento, PDF con mismo folio y 12 días |
| Firma cancelada, con/sin firma, posterior modificación y preliminar | Suite de aceptación aprobada en los cuatro anchos |
| Datos comerciales y Mi Empresa | Regresión completa/parcial aprobada; histórico sintético conservado por igualdad |
| Editor original | Flujo de servicio, superficie, adicional, fotografía, herramientas y recuperación aprobado en cuatro anchos |
| PDF | Exportación real, texto de folio/vigencia/total y SHA-256 comprobado; páginas renderizadas e inspeccionadas |

Comandos ejecutados: `check-review-finish.mjs`, `check-quote-acceptance.mjs`, `check-product-workflow.mjs`, `check-commercial-review-ux.mjs`, `check-product-edge-cases.mjs`, `npm test`, `npm run build`, `npm run lint`. La suite unitaria conserva 64 aprobadas. Build correcto, con aviso heredado del chunk PDF. Lint: cero errores y los cinco avisos previos.

Contextos de Chromium desechables y datos sintéticos. El ensayo empieza con borradores sintéticos existentes para respetar la autenticación/licencia original; la creación/autocompletado se cubre por la prueba unitaria existente. No se afirma un alta nueva con cuenta real licenciada. Se probaron mouse y tacto emulado por CDP, no un dispositivo táctil físico. Escala de página 1, sin zoom reducido. No se midió ni se afirma una prueba humana de 30 segundos.

## Capturas y PDF

| Vista | Celular | Escritorio |
|---|---|---|
| Folio, fecha y vigencia | [Ver](test-results/review-finish-issue-390.png) | [Ver](test-results/review-finish-issue-1440.png) |
| Casilla seleccionada | [Ver](test-results/review-finish-checkbox-390.png) | [Ver](test-results/review-finish-checkbox-1440.png) |
| Acciones antes de guardar | [Ver](test-results/review-finish-actions-390.png) | [Ver](test-results/review-finish-actions-1440.png) |
| Acciones con versión guardada | [Ver](test-results/review-finish-ready-390.png) | [Ver](test-results/review-finish-ready-1440.png) |

Hay capturas adicionales en 320 y 768px. Comparación anterior disponible en `test-results/acceptance-review-390.png` y `acceptance-review-1440.png` de la etapa anterior. Los screenshots del diálogo muestran su posición real de desplazamiento, no composiciones simuladas. [PDF del recorrido firmado](output/pdf/cotiq-cierre-revisado.pdf): dos páginas, folio COT-2026-0001, vigencia de prueba 12 días y total sintético $6,781.25. El trazo de prueba no pertenece a un cliente real.

## Probar localmente

Si el entorno está activo, recarga http://127.0.0.1:5173/. Si no, `npm run check:local` y `npm run dev` desde esta carpeta. Conserva tu alias habitual de navegador para consultar el mismo almacenamiento. Se comprobó configuración aislada en 127.0.0.1:55432; no se arrancó el backend con la configuración remota heredada. Los folios siguen teniendo ámbito local, sin numeración global entre dispositivos. No se publicaron cambios.

## AntiSlop: gate de entrega

Ejecutado por el agente principal sobre estos componentes y la regresión indicada. Las reglas de sistema conservadas se respaldan con las pruebas ya repetidas; no certifica servicios externos.

Alcance: interfaces modificadas, recorridos registrados y documentos sintéticos; no certifica servicios externos ni todas las combinaciones de datos heredados.

- R-02 PASS: textos nuevos sin raya larga; títulos y mensajes revisados.
- R-03 PASS: capturas y recorrido sin overflow en 320/390/768/1440.
- R-17 PASS: no se añaden estadísticas de clientes o rendimiento; tiempos identificados como automatizados.
- R-18 PASS: no se añadieron testimonios.
- R-23 PASS: marca y navegación existentes; imágenes de ejemplo identificadas como sintéticas.
- R-24 PASS: los cinco destinos existentes abren su sección en navegador.
- R-25 PASS: 24 pares de contraste comprobados, incluida superficie de firma.
- R-26 PASS: controles modificados conectados a acciones reales; recorrido y herramientas registrados.
- R-27 PASS: vacíos, cuota fallida, preparación de fotos y errores de lectura comprobados.
- R-28 PASS: no se añadió FAQ de relleno.
- R-32 PASS: foco visible, Escape, bloqueo/restauración de diálogos y navegación por teclado comprobados.
- R-33 PASS: cambios escritos en fuentes mediante parches; scripts de pruebas no reescriben la aplicación.
- R-34 PASS: no existe nuevo selector de temas ni modo oscuro añadido.
- R-35 PASS: aplicación ejecutada, build y recorridos de controles modificados registrados; integraciones externas pendientes declaradas.
- R-36 PASS: se retiraron afirmaciones SSL/RLS/popularidad no verificadas; no se promete la meta de 30s.
- R-37 PASS: dirección previa de medición junto a documento; ENERGY 1 / RHYTHM 2 / MOTION 1.
- R-38 PASS: información de ejemplos identificada como prueba, sin tarifas comerciales precargadas.
- R-39 PASS: controles nativos, etiquetas y nombres accesibles; foco, estados y reduced-motion compartidos.
- R-40 PASS: sin nuevos scripts externos bloqueantes ni fuentes remotas; fotos con área acotada y sin métricas de rendimiento inventadas.
- R-01 PASS: no se añadieron gradientes o brillos decorativos; verde para jerarquía de marca.
- R-04 PASS: iconos existentes conservados por continuidad, con significado de acción y etiquetas.
- R-06 PASS: sans del sistema por legibilidad/continuidad; números tabulares para comparar importes.
- R-07 PASS: no se añadieron patrones de fondo.
- R-08 PASS: no se añadieron flechas como decoración repetida de botones.
- R-09 PASS: estados de borrador/preliminar indican condición real, sin insignias promocionales.
- R-10 PASS: no se añadió glassmorphism.
- R-12 PASS: documento y paneles distinguen elevación; listas y campos no flotan sobre sombras grandes.
- R-13 PASS: no se añadieron glows.
- R-14 PASS: directorio, catálogo, empresa y documento mantienen composiciones por tarea.
- R-19 PASS: respuesta discreta de 120ms y respeto de movimiento reducido.
- R-22 PASS: no se añadieron ilustraciones genéricas.
- Liveliness/diales PASS: intensidad baja, ritmo variable y movimiento discreto visibles en capturas.
- Liveliness/foco PASS: importe/medición en editor, búsqueda en directorio e identidad en empresa.
- Liveliness/espacio PASS: dos columnas cuando caben y documento fijo solo si cabe bajo cabecera.
- Liveliness/acento PASS: verde para acción principal y selección, neutros para lectura.
- Liveliness/motivo PASS: cabecera verde y tratamiento tipográfico de medición/documento repetidos.
- Liveliness/Design Read PASS: dirección y decisiones registradas en el sistema de diseño antes del cierre visual.
- C-1 PASS: decisiones justificadas en Cotia-DESIGN-SYSTEM.md.
- C-2 PASS: acciones modificadas verificadas; servicios externos conservan límites explícitos.
- C-3 PASS: sin secciones añadidas para rellenar una plantilla.
- C-4 PASS: cuatro anchos, almacenamiento fallido, imágenes inválidas y teclado probados.
- C-5 PASS: no se presentan ejemplos sintéticos ni automatización como evidencia comercial real.
- R-05 PASS: composiciones específicas, sin hero/bento/dashboard añadido.
- R-11 PASS: controles, paneles y documento conservan proporciones y radios diferenciados.
- R-15 PASS: acciones concretas como Guardar, Revisar cotización, Cambiar y Adjuntar fotografía.
- R-16 PASS: textos nuevos sin promesas de IA o seguridad no disponibles.
- R-20 PASS: cabecera, cinco secciones y herramienta de superficie conservan identidad Cotia.
- R-21 PASS: papel claro por lectura e impresión; no se impuso tema oscuro.
- R-29 PASS: paleta semántica compartida, verde y neutros con estados funcionales.
- R-30 PASS: continuidad del producto original comprobada con capturas, sin copiar otra aplicación.
- R-31 PASS: razones de color, tipografía, composición y controles documentadas.
