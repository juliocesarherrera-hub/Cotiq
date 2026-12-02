# Cotia: documento profesional y cierre de cotización

Fecha: 21 noviembre 2026. Trabajo local en `refine/cotiq-documento-profesional`, base limpia `4019a7e`. Recuperación verificable: `checkpoint/cotiq-integrado-4019a7e`. No se publicaron cambios ni se modificaron servidor, autenticación, pagos, créditos, licencias, motor financiero, tarifas o datos reales.

## Referencia y diagnóstico

Se localizó `BORRADOR_COT-2026-0001.pdf` en Descargas, se renderizó su única página y se inspeccionó. El archivo original permanece intacto y no se añade a Git. El concepto genérico de impermeabilización no aclaraba hasta después del total que se vendían únicamente materiales. El estado de borrador era correcto por falta de reserva del folio; sus seis días de vigencia se trataron como dato del archivo, no como condición predeterminada que debiera imponerse.

La referencia mostraba contacto escaso, alcance repetido y una separación excesiva entre metadatos y cliente. No puede inferirse de ese archivo una marca de producto, rendimiento, garantía, plazo de ejecución ni validación del estado de la azotea. La mejora presenta los datos existentes sin inventar ninguno.

En cliente, el código y el recorrido verificaron dos funciones diferentes: `query` filtraba fichas, mientras `quote.clientName` identificaba al destinatario. Escribir una búsqueda sin seleccionar un resultado ni usarla como cliente nuevo no registraba ese nombre. No se reprodujo pérdida del nombre después de una selección explícita. Ahora el primer campo para un cliente nuevo escribe directamente en `clientName`; buscar una ficha guardada tiene una acción propia. No se añadió otra copia del nombre. Las ediciones particulares siguen sin modificar la ficha global.

## Dirección y decisiones

Lectura de diseño: cierre documental para negocios de impermeabilización residencial, con la dirección verde integrada de Cotia. ENERGY 2 / RHYTHM 2 / MOTION 1, conservados del sistema vigente. El foco es comprender servicio e importe antes de leer condiciones. Las herramientas permanecen fuera de la hoja.

- Frontend Design: composición editorial del PDF, identificación compacta, total focal y ritmo distinto entre conceptos, condiciones y evidencia. Se descartaron adornos y nuevas fuentes externas.
- Apple Design, `entering-data.md › Best practices`: reducir entrada repetida con datos existentes. El nombre se escribe en el documento, no en un estado paralelo de revisión. `layout.md › Adaptability` y `typography.md › Ensuring legibility`: lectura y controles conservados en los cuatro tamaños, sin reducir tipografía para acomodar la página.
- AntiSlop DURING, UI, Human y Layoutmobile: controles nativos, confirmación y errores visibles, documento de solo lectura, espacios con función y ninguna cifra sintética incorporada al negocio.
- Web Design Guidelines: nombres accesibles, casilla asociada a etiqueta, foco de teclado y mensajes de estado. El panel de entrega funciona con Tab y Espacio.
- Thermos: lectura explícita del procedimiento global y ambas rúbricas; dos revisores de Codex sobre el mismo diff contra `4019a7e`. Revisión estática separada de las pruebas del agente principal. Se corrigieron foco inicial, nota comercial distinta entre HTML/PDF, encabezados huérfanos, reserva excesiva antes de fotos y protección ante plantilla histórica incompleta. Calidad no encontró bloqueos adicionales. No se afirma carga automática del plugin.

## Cambios funcionales y documentales

Nombre canónico compartido por editor, hoja, revisión, PDF y cliente. Campo inicial directo, búsqueda separada, selección con copia de los datos particulares del documento y foco únicamente tras acciones explícitas. Mi Empresa conserva su instantánea y las fichas globales no se actualizan por editar una cotización.

Las líneas documentales muestran suministro de materiales, solo mano de obra o materiales y mano de obra según la inclusión congelada. La exclusión de instalación/materiales aparece junto al concepto cuando corresponde. No se cambia la descripción almacenada ni se reinterpretan sus especificaciones técnicas.

PDF A4 vectorial: encabezado independiente del ancho del navegador, cantidades e importes alineados, columnas calculadas según el ancho real de las cifras y céntimos indivisibles. Condiciones breves en columnas; párrafos extensos y conceptos continuados fluyen entre páginas. Encabezado de continuación abreviado para nombres muy largos; identidad completa conservada al inicio. Fotos mantienen proporción. El ejemplo de una foto aprovecha el espacio junto al resumen; grupos mayores forman evidencia documental. No se imprime una firma vacía salvo que se solicite expresamente en papel.

La revisión distingue guardar, ver/descargar PDF y presentar para aceptación digital en este dispositivo. La casilla de papel está visible, mide 20 × 20 px y no implica aceptación. Una estimación completa se rotula **Estimación preliminar lista para compartir**, sin convertirla en oferta definitiva.

El control opcional del QR de pago se abrió, marcó y desmarcó con una CLABE sintética en el contexto privado de prueba. No se llamó a su proveedor externo ni se certifica aquí su disponibilidad. La CLABE no se sustituye ni se transmite por añadir líneas para firmas en papel.

## Pruebas ejecutadas

| Comprobación | Resultado y evidencia |
|---|---|
| `npm test` | 65 pruebas: modelos, redondeo, seguridad, catálogos, cliente, documentos y aceptación. Incluye plantilla incompleta sin excepción y modalidad derivada sin mutaciones. |
| `npm run lint` | Sin errores ni advertencias nuevas; permanecen cinco advertencias anteriores en `App.jsx`. |
| `npm run build` | Compilación correcta. Continúa el aviso anterior del chunk de `html2pdf`. |
| `check-client-consistency.mjs` | 320, 390, 768 y 1440 px: nombre escrito directamente, ficha guardada, cliente nuevo, revisión, regreso, PDF, vista del cliente, guardado, reapertura y duplicación. Ficha global y documento histórico iguales a su fixture original. |
| `check-review-finish.mjs` | Cuatro anchos, zoom 100 %, vigencia confirmada, folio reservado, duplicado rechazado, casilla normal, fallo de guardado y conservación del documento. |
| `check-quote-acceptance.mjs` | Cuatro anchos: firma real del componente, borrar, cancelar, consentimiento, fallo de almacenamiento, PDF firmado/sin firma/modificado. Cambiar el nombre particular invalida la aceptación y conserva su evidencia; renovar archiva el registro anterior. Aceptar preliminar no lo vuelve aprobado. |
| `check-product-workflow.mjs` | Configurar servicio, 60 m², cliente guardado, adicional, inspección, foto, revisión, guardado, PDF y recuperación. 14 acciones de configuración y 13 hasta revisión; no se consumen créditos para editar el documento existente de prueba. |
| `check-product-edge-cases.mjs` | Fallos de almacenamiento de clientes, catálogo y empresa, conservación de contenido, logotipo SVG y revisión bloqueada mientras hay cambios pendientes. |
| `check-commercial-pdf.mjs` | Dos ejemplos breves de una página y documento extenso de ocho. A4, texto seleccionable, mismos totales, texto final conservado y datos originales inmutables. |
| `check-document-quality.mjs` | 16 escenarios, 29 páginas renderizadas: una partida, materiales, mano de obra, fotos, descripciones largas, condiciones largas, firma, preliminar aceptada, firma histórica, papel, borrador, encabezado largo, importes grandes, panorámicas, logo y párrafo próximo a salto. Límites A4, ausencia de superposición horizontal en la misma línea y encabezados unidos a su texto. Inspección visual adicional de las páginas. |
| `check-document-experience.mjs` | Cuatro anchos, zoom 1: recorrido hasta revisión guardada en 14 acciones, teclado, descarga y apertura/cancelación de firma. Documento sin controles, datos históricos y cliente global intactos; cero solicitudes a generación, consumo de créditos o pagos. |
| `check-roof-contrast.mjs` | 33 combinaciones cumplen sus umbrales AA de texto o controles. |

El primer `npm test` dentro del sandbox produjo `spawn EPERM`; se repitió con permiso para procesos locales y pasó. No era un fallo funcional. El cambio intencional de casilla siempre visible requirió actualizar dos expectativas antiguas: ya no se abre el acordeón ni se exige cero casillas en revisión.

## Mediciones y capturas

`test-results/document-experience-validation.json` conserva acciones y posiciones. Recorrido ampliado: 14 acciones hasta guardar; se registraron 3, 1, 1 y 3 cambios del desplazamiento del documento en 320, 390, 768 y 1440 px. No incluye el desplazamiento interno completo del diálogo ni cuenta pulsaciones individuales de texto. El tiempo automatizado incluye descarga y apertura de firma; no representa el tiempo de una persona. No se declara conseguida la meta de 30 segundos ni una reducción de desplazamientos respecto a una línea base no medida.

Capturas conservadas de la etapa integrada: `test-results/document-before-{editor,review}-{390,1440}.png`. Nuevas: `document-editor-*`, `document-review-*`, `document-delivery-*` y `document-signature-*`, con los cuatro anchos. Son estados documentales distintos, no una comparación de píxeles con datos idénticos. El PDF de referencia del usuario se renderizó como `referencia-original-pdf-page-1.png`.

Accesos locales: [editor en computadora](test-results/document-editor-1440.png), [editor en celular](test-results/document-editor-390.png), [entrega en computadora](test-results/document-delivery-1440.png), [entrega en celular](test-results/document-delivery-390.png), [firma en celular](test-results/document-signature-390.png), [revisión anterior en computadora](test-results/document-before-review-1440.png), [revisión anterior en celular](test-results/document-before-review-390.png).

Se revisaron escritorio, 320/390 px, entrega y superficie de firma a zoom 100 %. Los PDFs se renderizan a escala 1.4 para inspección editorial; su tamaño físico es A4 y no depende del zoom de la aplicación. Las pruebas móviles usan emulación Chromium; no se probó un teléfono físico ni lectores de pantalla reales.

## Ejemplos entregados y reproducción

- `output/pdf/cotiq-terminada.pdf`: 60 m² × $100 + 10 ml × $25 = $6,250; impuesto sintético de 8.5 % = $531.25; total $6,781.25. Una página, sin firma inventada.
- `output/pdf/cotiq-preliminar.pdf`: mismos importes sintéticos, filtraciones pendientes y carácter preliminar explícito. Una página. La aceptación de este tipo conserva su condición preliminar.

Todo el emisor, cliente, tarifas, impuesto e imágenes de esos ejemplos son sintéticos; no se guardan en el catálogo ni en el perfil real. Son pruebas del documento, no referencias de precios ni ofertas comerciales. Las garantías no se rellenan artificialmente.

Con los servicios ya activos, recargar `http://127.0.0.1:5173/`. Para arrancar el entorno ya preparado: `npm run check:local`, después `npm run dev`. El launcher local usa PostgreSQL aislado en 55432. No ejecutar `npm start` ni arrancar directamente `server/start.js` usando el `.env` remoto. Conservar el origen que se usaba previamente para consultar los documentos del navegador; cambiar localhost por 127.0.0.1 cambia su almacenamiento visible, no borra los datos.

Pruebas de navegador: establecer `COTIQ_PLAYWRIGHT_MODULE` en una instalación existente de Playwright y ejecutar los scripts indicados. Durante esta entrega se leyó la instalación existente en JARVIS sin instalar, escribir ni cambiar su configuración. Los scripts crean contextos nuevos de navegador y documentos sintéticos existentes; no simulan sesión, conceden saldo ni prueban una cuenta comercial privilegiada. La creación de documentos nuevos sigue sujeta a los permisos y créditos reales.

## AntiSlop Delivery Gate del alcance modificado

| Regla | Estado y evidencia |
|---|---|
| R-02 | PASS: textos nuevos sin rayas largas decorativas. |
| R-03 | PASS: recorridos 320/390/768/1440 y capturas, sin desbordamiento horizontal. |
| R-17 | PASS: cifras de ejemplos identificadas como sintéticas; medidas limitadas al navegador automatizado. |
| R-18 | PASS: no se añaden testimonios. |
| R-23 | PASS: no se crea marca ni fotografía real; imágenes de prueba rotuladas sintéticas. |
| R-24 | PASS: no se añaden rutas ni portales; firma local existente. |
| R-25 | PASS: 33 contrastes comprobados y colores documentales derivados de los tokens existentes. |
| R-26 | PASS: guardar, PDF, casilla, búsqueda, edición y presentación ejecutados en navegador. |
| R-27 | PASS: pendientes, guardado, error de cuota y documento sin cliente probados. |
| R-28 | PASS: no se añade FAQ. |
| R-32 | PASS: foco, Tab, Espacio, Escape, cancelación y retorno al editor comprobados. |
| R-33 | PASS: cambios escritos mediante apply_patch, sin script externo que reescriba CSS. |
| R-34 | PASS: no hay un nuevo selector de tema. |
| R-35 | PASS: aplicación ejecutada, compilación y recorridos reales; 16 variantes documentales renderizadas. |
| R-36 | PASS: no se atribuye validación jurídica, identidad certificada, uso humano medido ni prueba táctil física. |
| R-37 | PASS: dirección verde y diales conservados del sistema; composición limitada al documento y cierre. |
| R-38 | PASS: ejemplos rotulados de prueba, sin precios ficticios escritos en datos del negocio. |
| R-39 | PASS: casilla nativa de 20 px con etiqueta, foco y teclado, controles reales y movimiento existente reducido. |
| R-40 | PASS: imágenes con dimensiones en HTML, proporciones medidas en PDF y ninguna dependencia o carga externa nueva. |
| R-01 | PASS: no se añaden gradientes ni brillos; banda de total identifica resumen. |
| R-04 | PASS: iconos existentes de buscar, persona y lápiz comunican sus acciones. |
| R-06 | PASS: Helvetica en PDF mantiene texto vectorial y pesos legibles sin descargar fuentes; UI conserva tipografía. |
| R-07 | PASS: no se añaden patrones de fondo. |
| R-08 | PASS: no se añaden flechas decorativas. |
| R-09 | PASS: etiquetas indican estado real, no promoción. |
| R-10 | PASS: no se añade cristal ni desenfoque. |
| R-12 | PASS: el documento se organiza con alineación y espacio, sin nuevas sombras. |
| R-13 | PASS: no se añaden resplandores. |
| R-14 | PASS: composición documental, no una serie de tarjetas repetidas. |
| R-19 | PASS: sin animación nueva; controles conservan feedback y reduced motion existentes. |
| R-22 | PASS: no se añaden ilustraciones genéricas. |
| Liveliness: diales | PASS: ENERGY 2 / RHYTHM 2 / MOTION 1; intervención limitada y coherente con el sistema. |
| Liveliness: foco | PASS: total destacado y modalidad junto al concepto en las capturas y PDFs. |
| Liveliness: espacio | PASS: cabecera compacta, condiciones cortas en columnas y foto junto al resumen cuando es una. |
| Liveliness: acento | PASS: verde para identificación/total; ámbar solo para preliminar. |
| Liveliness: identidad | PASS: marca verde conservada; formato centrado en superficie, alcance y condiciones de impermeabilización. |
| C-1 | PASS: decisiones editoriales justificadas arriba por comprensión comercial y legibilidad. |
| C-2 | PASS: acciones probadas, sin controles ficticios. |
| C-3 | PASS: secciones opcionales vacías no se imprimen; firma en papel solo si se solicita. |
| C-4 | PASS: cuatro anchos, estados incompletos, fallos y teclado comprobados. |
| C-5 | PASS: resultados y límites diferenciados; no se atribuye corrección comercial definitiva por generar un archivo. |
| R-05 | PASS: no se reconstruye la aplicación; documento organizado por contenido. |
| R-11 | PASS: sin cambios generales de radios ni botones convertidos en cápsulas. |
| R-15 | PASS: acciones nombran guardar, ver PDF y abrir vista para firma. |
| R-16 | PASS: textos nuevos describen tareas, sin promesas de IA. |
| R-20 | PASS: servicio, alcance, m² y estado de azotea dan identidad funcional al documento. |
| R-21 | PASS: conserva el modo visual actual, sin cambio de tema impuesto. |
| R-29 | PASS: paleta existente y ámbar de inspección, sin nuevas familias cromáticas. |
| R-30 | PASS: no se copian componentes de Apple ni otra aplicación. |
| R-31 | PASS: cada cambio tiene finalidad descrita y evidencia de prueba. |

## Límites

La evidencia de firma es local y no verifica identidad ni certifica validez jurídica. WhatsApp conserva su resumen y requiere adjuntar el PDF descargado para enviar el documento completo. No existe un portal remoto nuevo. Los anexos de evidencia o aceptación pueden necesitar otra página; no se comprime texto para forzarlos en una sola hoja. La aritmética histórica heredada se conserva, incluidas sus reglas previas de coma flotante; la especialización mantiene su motor canónico de centavos. La revisión de condiciones comerciales concretas corresponde al negocio, y cualquier validación jurídica o contable sigue pendiente de un profesional competente.
