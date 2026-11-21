# Cotiq: propuesta completa del espacio de cotización

Estado: propuesta aislada para evaluación, **sin aprobación para implementar en la aplicación principal**. Base `444b51f`; recuperación `checkpoint/cotiq-propuesta-444b51f`; rama `design/cotiq-propuesta-flujo-completo`. La aplicación principal y sus reglas comerciales no se modificaron en esta etapa.

## Probar la demostración

Con Vite local disponible, abrir **http://127.0.0.1:5173/design-proposal/?view=editor**. Si no está activo, `npm run dev:web` desde la raíz basta para esta propuesta: no requiere API, PostgreSQL ni sesión. Esta instrucción no configura el inicio de sesión de la aplicación real.

La muestra inicial tiene impermeabilización acrílica, 60 m², cliente Elena, alcance, exclusiones, condiciones y trabajo en pretiles de 10 ml. Tarifa sintética $100/m²; adicional sintético $25/ml; impuesto sintético 8.5%; vigencia sintética 10 días. No son recomendaciones ni datos del negocio. Subtotal $6,250.00, impuesto $531.25 y total **$6,781.25**.

Recorrido: ajustar superficie si se desea → Revisar cotización → Guardar borrador de muestra → Abrir vista para firma del cliente → leer documento/condiciones → Probar firma del cliente → dibujar un trazo de prueba → confirmar consentimiento de demostración → Confirmar firma de demostración → Descargar PDF de muestra. Todo ocurre dentro del prototipo, sin entrar a Cotiq real.

Guardar conserva únicamente una huella de la versión en esta pestaña. Recargar reinicia la demostración. La firma no verifica identidad ni registra una aceptación comercial, y se solicita expresamente no utilizar firmas reales. No hay enlaces públicos ni envío remoto. El PDF usa el generador vectorial existente y permanece como borrador porque no reserva un folio real.

## Diagnóstico y decisión de diseño

El problema anterior no era el color: la hoja contenía búsqueda de clientes, listas de resultados, opciones de adicionales y campos. El usuario tenía que distinguir dos superficies de edición aparentemente equivalentes.

La decisión es separar **preparar** y **leer**, manteniendo una sola cotización canónica:

1. Franja de trabajo: servicio, superficie, tarifa, importe y única acción principal para revisar. La acción está visible en el primer viewport de 844px de alto en los cuatro anchos comprobados.
2. Ajustes del trabajo: cliente compacto y acciones explícitas para adicional, foto, alcance y estado de azotea. Una sola edición contextual abierta; cambiar de tarea la sustituye sin perder cambios. No hay diálogo ni capas superpuestas en este recorrido.
3. Documento: solo lectura, con emisor, destinatario, fechas, conceptos, total y condiciones. **Cero inputs, selects, textareas, botones o enlaces en la hoja**, comprobado en navegador. El mismo componente se usa para editor, revisión y vista del cliente.

En escritorio la franja cruza todo el ancho. Los ajustes ocupan una columna estrecha y el documento una superficie editorial ancha. En celular la franja reagrupa superficie e importe, mantiene revisión visible y coloca los ajustes antes de la hoja. No se encoge el documento hasta convertirlo en una miniatura: se lee con desplazamiento normal. La hoja completa y el recorrido de firma siguen siendo largos cuando el contenido lo requiere; no se afirma haber eliminado ese desplazamiento.

La identidad se apoya en la franja de medición verde y el contraste entre herramientas y papel, con una hoja comercial sobria. Se conservaron cabecera, marca y cinco destinos. Se quitaron botones de la hoja, flecha decorativa del CTA principal, card verde de texto explicativo y segundo lugar de edición. Los avisos del recorrido se integraron junto a la tarea en lugar de tapar controles.

## Criterios de las skills aplicados

Las skills locales se leyeron por sus rutas instaladas; no se instalaron herramientas. No se presenta el nombre de una skill como prueba de haber ejecutado una auditoría externa.

| Herramienta | Aplicación concreta |
|---|---|
| Frontend Design | Composición específica de medición, herramientas y documento; retirada de controles de la hoja antes de trabajar estilos. La personalidad procede del trabajo de cotización, no de efectos o nuevas tarjetas. |
| Apple Design | `hig/layout.md` › Visual hierarchy: diferenciar controles y contenido; `entering-data.md` › Best practices: reutilizar datos y validar al escribir; `modality.md` › Best practices: evitar una aplicación dentro de otra; `buttons.md` › Style/Content: una acción prominente y etiquetas concretas. Se aplican principios a React web, no convenciones nativas copiadas. |
| AntiSlop Core/UI, DURING | Juicio crítico de la propuesta anterior, motivo funcional para cada superficie, cero cifras de rendimiento humano inventadas, avisos y funciones no disponibles identificados. |
| AntiSlop Layoutmobile/Human | Composición propia a ancho compacto, controles táctiles, contraste calculado, foco restaurado y teclado reducido simulado. No se validó hardware físico. |
| AntiSlop Copywriting/Code | Textos con acción específica, sin promesas de IA o validez jurídica. Code se limita a higiene de comentarios; no se presenta como analizador de código ejecutable. |
| Web Design Guidelines | Semántica nativa, labels explícitas, Escape/Tab/Enter, foco visible, estados status/alert, imágenes dimensionadas y reducción de movimiento. |
| Thermos explícito | Skill global y dos rúbricas leídas; dos subagentes recibieron el mismo alcance/diff respecto de `444b51f`. Revisiones estáticas independientes de corrección/seguridad y calidad. |

Se conservaron los tokens existentes (verde #173c2b, acción #087348, tinta #21372c, secundario #566b5d, fondo #f2f4f0, papel blanco). Cuerpo Segoe UI/sistema 16px, campos 16px, controles 13–14px y documento 14px. No se redujo la tipografía general por capturas anteriores. La medición usa 48px en escritorio y 42px en compacto; importe 34/26px, 23px solo en el ancho de 320 para caber sin cortar el importe. Bordes de controles #708879, objetivos 44px o mayores, foco de 3px. Sin nuevas fuentes, dependencias, imágenes decorativas, blur ni animaciones de entrada.

Resolución de tensiones: la diferenciación de controles/contenido se realiza con jerarquía y superficies, sin copiar Liquid Glass; la navegación de cinco secciones prevalece sobre introducir otra estructura; el documento se desplaza en móvil en vez de reducir su texto. Se preserva sentence case en español frente a Title Case propuesto en algunas guías.

Design Read aplicado antes de generar: ENERGY 2, RHYTHM 2, MOTION 1. Un foco numérico en la franja; ritmo compacto en herramientas y más pausado en documento; respuesta de controles sin animaciones de desplazamiento que muevan la superficie de firma.

## Pruebas y mediciones reales

`scripts/check-design-proposal.mjs` abre Chromium y prueba los anchos 320, 390, 768 y 1440, alto 844, escala de página 1. Genera capturas de 11 vistas, registro, documento y firma. El recorrido adicional ejercita clientes guardados y nuevos, regreso al editor, alcance, foco/Escape/Tab/Enter, foto añadida/eliminada, foto tardía rechazada, vigencia inválida/confirmada, cantidad adicional, firma cancelada/borrada, contenido modificado, nueva firma conservando evidencia y estimación preliminar aceptada sin convertirse en definitiva.

Caso contado: desde Cotizaciones → Nueva → seleccionar servicio → 60 m² → buscar/seleccionar cliente → adicional/selección/cantidad → revisión. **9 operaciones de interfaz**, incluyendo Nueva y Revisar. El alcance y condiciones se reutilizan, no se vuelven a escribir.

Continuación contada: guardar muestra → vista del cliente → iniciar firma → trazo (un gesto) → consentimiento → confirmar → PDF. **16 operaciones totales**. No incluye fotografía, edición de alcance/inspección, configuración de negocio ni lectura/escritura humanas. Elegir una opción nativa se cuenta como una operación lógica, no como cada pulsación física. La muestra precargada puede revisarse con un clic; no se presenta eso como prueba de preparar una cotización desde cero.

Última ejecución completa:

| Ancho | Preparar / hasta PDF | Ajustes de scroll de automatización: preparar / completo | Distancia acumulada: preparar / completo | Tiempo automatizado: preparar / completo |
|---|---|---|---|---|
| 320 | 9 / 16 | 4 / 10 | 1,334 / 7,865 px | 282 / 1,350 ms |
| 390 | 9 / 16 | 3 / 9 | 1,182 / 7,057 px | 240 / 1,192 ms |
| 768 | 9 / 16 | 3 / 9 | 1,182 / 5,687 px | 258 / 1,241 ms |
| 1440 | 9 / 16 | 4 / 8 | 966 / 2,922 px | 264 / 1,388 ms |

Scroll se mide como cambio mayor de 2px de posición de ventana o columna entre operaciones, incluyendo desplazamientos automáticos al enfocar/hacer clic y reinicio al navegar. No son cantidades de swipes humanos y no describen cuánto contenido leyó una persona. Los tiempos incluyen instrumentación, capturas y generación de PDF, sin lectura humana. No se atribuye mejora temporal frente a la propuesta anterior porque no se midió el mismo recorrido completo allí; tampoco se demuestra la meta humana de 30 segundos. Los valores varían entre ejecuciones. Registro: `test-results/proposal-workspace-metrics.json`.

- PASS: 4 recorridos completos, cero errores JavaScript, cero peticiones `/api/` y centinela de almacenamiento existente intacto.
- PASS: comprobación adicional real en Chromium 390px de cerrar feedback, estado de voz no disponible, abrir/cerrar herramientas, adicional inválido, ausencia de partidas duplicadas al cambiar superficie y edición de exclusiones/condiciones.
- PASS: 11 vistas × 4 anchos sin overflow horizontal y viewport scale 1.
- PASS: $6,781.25 en documento y PDF; ajuste de adicional a 12 ml produce $6,835.50. Tarifa sintética 125 e impuesto 16% producen $8,700.00 para 60m² sin adicionales. Documento anterior de muestra conserva tarifa 100 e impuesto 8.5%.
- PASS: solo materiales y solo mano de obra usan su inclusión canónica sin texto contradictorio de instalación completa.
- PASS: 64 pruebas unitarias existentes; compilaciones de aplicación y prototipo. Lint sin errores, cinco avisos preexistentes de App.jsx. La compilación principal mantiene advertencia de tamaño del chunk PDF y la aislada las dos advertencias `use client` de Lucide.
- PASS: 18 pares de contraste; nuevos textos de condiciones #43594a/blanco 7.59:1; navegación #526c58/blanco 5.76:1; borde sobre medición 3.10:1.
- PASS: PDF vectorial de demostración descargado y texto extraído. Dos páginas A4 renderizadas y revisadas, con contenido, importes y trazo correctos. Su composición es la del generador existente, no un rediseño del PDF. La segunda página conserva el lenguaje técnico del motor de aceptación; sus nombres y el trazo son muestras, no evidencia de un cliente real.

El primer intento de npm test/build dentro de la restricción de procesos devolvió EPERM antes de ejecutar casos; se repitió con autorización local para subprocesos y pasó. Durante el desarrollo fallaron pruebas por etiquetas envolventes y por un aviso sobre el lienzo; se corrigieron y el recorrido completo final pasó. No se ocultan esos fallos como pruebas exitosas iniciales.

Thermos detectó inclusiones contradictorias en el nuevo texto sintético y, después, avisos borrados al navegar. Se corrigieron, se añadieron pruebas y ambos revisores cerraron sin hallazgos materiales pendientes. La prueba de navegador del agente principal detectó el aviso que interceptaba el trazo; el feedback ahora es contextual. Las revisiones estáticas no se presentan como pruebas de navegador de los subagentes.

## Capturas y PDF

| Vista | Escritorio | Celular |
|---|---|---|
| Propuesta anterior, contenido más corto | [Anterior](../test-results/proposal-editor-1440.png) | [Anterior](../test-results/proposal-editor-390.png) |
| Editor completo | [Nuevo](../test-results/proposal-workspace-editor-1440.png) | [Nuevo](../test-results/proposal-workspace-editor-390.png) |
| Hoja de solo lectura | [Ver](../test-results/proposal-workspace-document-1440.png) | [Ver](../test-results/proposal-workspace-document-390.png) |
| Revisión | [Ver](../test-results/proposal-workspace-review-1440.png) | [Ver](../test-results/proposal-workspace-review-390.png) |
| Acciones de revisión | Incluidas en captura anterior | [Ver](../test-results/proposal-workspace-review-actions-390.png) |
| Superficie de firma con trazo | [Ver](../test-results/proposal-workspace-signature-1440.png) | [Ver](../test-results/proposal-workspace-signature-390.png) |
| Resultado de firma | [Ver](../test-results/proposal-workspace-acceptance-result-1440.png) | [Ver](../test-results/proposal-workspace-acceptance-result-390.png) |

[PDF sintético de recorrido](../output/pdf/cotiq-propuesta-recorrido-firma.pdf). [Página 1 renderizada](../test-results/proposal-workspace-pdf-1.png), [página 2](../test-results/proposal-workspace-pdf-2.png). La comparación con capturas anteriores sirve para composición, no para medir velocidad: tienen contenido diferente. No se modificó ni borró el conjunto anterior.

## Delivery Gate AntiSlop

Alcance: componentes de esta propuesta y su recorrido. No certifica WCAG de todo Cotiq ni aprobación estética del usuario.

- R-02 PASS: textos nuevos sin em dash; redacción específica de tareas.
- R-03 PASS: cuatro anchos sin overflow, controles táctiles y CTA comprobado por geometría encima de navegación móvil.
- R-17 PASS: métricas medidas por script, con método y límites; no promesa humana de 30s.
- R-18 PASS: sin testimonios ni clientes reales fingidos; nombres identificados como muestra.
- R-23 PASS: se conserva marca/iconografía existente; no se crearon logotipos, retratos ni estadísticas.
- R-24 PASS: destinos de navegación existentes y recorridos en navegador; firma termina dentro del prototipo.
- R-25 PASS: 18 cálculos de contraste en el script de contraste.
- R-26 PASS: campos/acciones de cliente, adicional, alcance, sitio, foto, revisión, vigencia, guardado de muestra, firma, borrado, cancelación y PDF ejercitados. Voz/herramientas explican su alcance de demostración.
- R-27 PASS: área inválida, búsqueda vacía, foto tardía, vigencia inválida y estados de preparación/reintento visibles.
- R-28 PASS: no se agregó FAQ.
- R-32 PASS: teclado nativo, Escape cierra edición sin perder cambios, foco vuelve al control y Tab/Enter funcionan. El trazo manuscrito es una tarea de puntero explícita y opcional; revisión/PDF/cancelación no requieren dibujar.
- R-33 PASS: implementación directa mediante parches de código fuente; sin script externo de sustitución CSS.
- R-34 PASS: no se agregó selector de tema; se conserva el tema claro de la propuesta.
- R-35 PASS: build, recorridos completos y capturas de navegador ejecutados y revisados.
- R-36 PASS: no se inventan rendimiento humano, aceptación jurídica ni integraciones activas.
- R-37 PASS: dirección preparar/leer declarada antes de generar; diales y decisiones registradas aquí.
- R-38 PASS: empresa, contacto, tarifas, impuestos y trazo se presentan como demostración.
- R-39 PASS: botones nativos, campos etiquetados explícitamente, imágenes con alt, foco y status/alert; zoom no bloqueado.
- R-40 PASS: imágenes con dimensiones, sin recursos de terceros nuevos ni cifras Web Vitals no medidas.
- R-01 PASS: verde derivado de Cotiq para jerarquía; sin gradientes ni glow.
- R-04 PASS: iconos existentes para cliente, foto, edición y voz; no se introduce una biblioteca ni símbolos decorativos de IA.
- R-06 PASS: sistema tipográfico existente conservado; medición numérica específica y documento legible.
- R-07 PASS: sin fondos de rejilla ni patrones técnicos decorativos.
- R-08 PASS: se retiró flecha del CTA principal; las restantes pertenecen a navegación existente.
- R-09 PASS: estados de muestra/documento tienen función informativa; sin badges de marketing.
- R-10 PASS: sin glassmorphism.
- R-12 PASS: sombra leve únicamente para separar el papel del espacio de herramientas.
- R-13 PASS: sin glow.
- R-14 PASS: franja de medición, lista de herramientas y hoja cumplen funciones y composiciones distintas.
- R-19 PASS: sin animaciones de entrada ni scroll suave que desplace el lienzo durante la firma; reduced motion existente conservado.
- R-22 PASS: sin ilustraciones ni imágenes ornamentales añadidas.
- Liveliness/diales PASS: ENERGY 2 / RHYTHM 2 / MOTION 1 se reflejan en franja principal, herramientas compactas y lectura pausada.
- Liveliness/foco PASS: superficie/importe en editor; documento y acciones finales en revisión; trazo en firma.
- Liveliness/espacio PASS: herramientas separadas del papel, sin formulario en la hoja; documento completo se desplaza sin encogerlo.
- Liveliness/acento PASS: verde Cotiq concentra jerarquía en medición y acción de revisión.
- Liveliness/motivo PASS: medición y documento comercial conectados por el mismo contenido.
- Liveliness/Design Read PASS: problema, tesis y patrón de trabajo declarados antes de editar.
- C-1 PASS: cada superficie representa preparar o leer; ninguna se añade por plantilla.
- C-2 PASS: recorrido completo disponible sin abrir la aplicación real; límites visibles para funciones no ejecutadas.
- C-3 PASS: contenido comercial real de muestra determina longitud y composición.
- C-4 PASS: regresión de estados, anchos y teclado realizada, con la excepción explícita del trazo de puntero.
- C-5 PASS: datos sintéticos rotulados y resultados de prueba verificables.
- R-05 PASS: no se añadieron dashboard, bento, estadísticas ni secciones de landing.
- R-11 PASS: controles 8–12px, hoja 2px; radios según función.
- R-15 PASS: etiquetas expresan revisar, guardar, descargar, editar o probar firma.
- R-16 PASS: sin promesas de IA ni textos promocionales genéricos nuevos.
- R-20 PASS: franja de medición y hoja de cotización dan carácter vinculado al trabajo de Cotiq; juicio de diseño sujeto a evaluación del usuario.
- R-21 PASS: tema claro para lectura en campo/papel, conservado de Cotiq, sin modo oscuro impuesto.
- R-29 PASS: paleta verde y neutra existente con señales de error/advertencia.
- R-30 PASS: no se copió la estructura visual de Apple ni otra aplicación.
- R-31 PASS: razones de composición, tipografía, controles y espaciado descritas arriba; comentarios nuevos sin narración ornamental.

## Límites y siguiente decisión

Pendientes: evaluación del usuario, ensayo humano en campo y tiempo de 30s, teclado/cámara/puntero físicos y revisión jurídica externa si correspondiera. No hay cuenta real ni pago ensayados en este prototipo. El PDF mantiene su motor y composición existentes; la maqueta de documento comparte sus datos, no promete coincidencia píxel por píxel.

No hay cambios en `src/`, `server/`, autenticación, tarifas reales, créditos, licencias, almacenamiento, configuración global o JARVIS respecto de la base de esta etapa. No se arrancó backend, no se conectó base de datos, no se publicó. **La adopción general continúa detenida.**
