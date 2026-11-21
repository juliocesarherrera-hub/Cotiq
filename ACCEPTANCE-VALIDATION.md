# Revisión final, firma y aceptación local

Base comprobada limpia: `fix/cotiq-alcance-revision`, `cab05f0`. Rama `refine/cotiq-aceptacion-cliente`. Recuperación `checkpoint/cotiq-revision-cab05f0`. Sin publicaciones ni cambios de producción.

## Experiencia implementada

La revisión completa es de lectura. Un único componente contextual muestra lo pendiente y permite ampliar a datos particulares; desaparece la segunda experiencia de «Completar datos pendientes». Los campos se identifican por claves de validación, no por comparar textos de mensajes. Al completar Mi Empresa para este documento, se ofrece guardar explícitamente nombre y contacto para futuras cotizaciones. Sustituir datos existentes exige confirmación. No se guarda automáticamente en otros documentos ni se reemplaza una copia particular. La opción inversa de usar Mi Empresa en un documento sigue disponible, también con confirmación.

Crear cotizaciones conserva el mecanismo de copia automática de emisor, cliente elegido, fecha, folio y vigencia confirmada. Los históricos sin emisor continúan pendientes, sin atribuirles datos actuales. La integridad comercial y la inspección son independientes: completar contacto no elimina el aviso preliminar. Guardar actualiza el mismo id y reserva su folio local; la revisión explica ese paso sin afirmar emisión antes de persistir.

Desde «Revisión y aceptación del cliente» se abre la presentación completa del documento. Un enlace contextual conduce al área de aceptación. Solamente después el cliente abre la firma, dibuja, marca su consentimiento y confirma personalmente. La firma del emisor es independiente y nunca acepta por el cliente. No se utiliza un enlace público ni un portal remoto nuevo.

## Firma y evidencia

La superficie usa Pointer Events, captura del puntero, `touch-action:none`, resolución adaptada a DPR y trazos conservados al redimensionar. Mínimo 240px de alto, 260px en móvil. Borrar elimina tinta y consentimiento; Cancelar/Escape no registran nada. El PNG conserva resolución y elimina solo margen vacío, incluyendo trazos cortos separados. El PDF respeta proporciones, sin convertir todo el documento en una imagen.

La aceptación exige una versión completa previamente guardada que coincida con el contenido actual; se vuelve a comparar después de calcular la referencia. Solo se actualiza ese documento existente. Un fallo de almacenamiento mantiene la firma y permite reintentar, sin anunciar aceptación guardada.

Los metadatos opcionales viven dentro de la cotización existente: `clientAcceptance` conserva contenido canónico relevante, SHA-256, hora ISO del dispositivo, texto exacto de consentimiento, firma y condición preliminar; `acceptanceHistory` conserva el registro anterior al renovar. No hay tablas, claves nuevas de almacenamiento ni migraciones. Se excluyen del contenido comparado la propia evidencia, el estado administrativo, la petición de líneas vacías de firma y la marca interna de aplicación de plantilla.

Cambiar cliente, emisor, folio, fecha, alcance, conceptos, importes, condiciones o evidencia fotográfica invalida la aceptación vigente. La firma anterior no se muestra como aceptación del contenido nuevo. Listado, filtro, selector y suma de aprobados usan el estado derivado; las fórmulas financieras no cambian. Estados históricos/manuales sin el nuevo mecanismo se conservan. Las firmas antiguas sin evidencia se muestran únicamente como históricas, sin versión verificada, y no se convierten en nuevas aceptaciones.

La evidencia es local y modificable por quien controla el almacenamiento. SHA-256 identifica el contenido; no es una firma criptográfica del cliente, un certificado, un sello de tiempo confiable ni protección contra manipulación deliberada del dispositivo. No se verifica identidad. No se recopilan IP, geolocalización, biometría o documentos de identidad. La validez y suficiencia jurídica requieren evaluación específica; no se garantiza con una firma dibujada. La persistencia puede fallar por cuota, borrado del navegador o falta de respaldos. Los folios mantienen unicidad solo en el conjunto local guardado, sin coordinación entre dispositivos.

## Diseño aplicado

Sin rediseño general, cambios de tipografía global, navegación o cabecera. Frontend Design: acciones contextualizadas y jerarquía lectura/firma, con verde reservado a confirmar. Apple Design: `entering-data.md` sobre reutilizar datos conocidos y `modality.md` sobre una tarea acotada con salida clara; una sola superficie de firma tras cerrar revisión. AntiSlop DURING/UI/Layoutmobile: controles reconocibles, ausencia de promesas legales o de IA, adaptación móvil y contenido de prueba explícito. Web Design Guidelines: etiquetas, botones nativos, foco, bloqueo/restauración del foco, Escape, estados de espera/error, contraste y desplazamiento controlado. ENERGY 1 / RHYTHM 2 / MOTION 1 conservados.

## Pruebas y resultados

- `npm test`: 64 aprobadas, cero fallos. Incluye copia comercial, exactitud de contenido, consentimiento, fecha/hash malformados, preliminar, reaceptación y conservación de evidencia anterior.
- `check-quote-acceptance.mjs`: 320/390/768/1440px aprobados; DPR2 en anchos pequeños. Mouse en escritorio y tacto emulado con CDP en Chromium en los otros anchos. Cancelar/Escape, borrar/repetir, confirmación deshabilitada sin tinta/consentimiento, Tab circular, escritura y lectura persistida, trazo breve conservado en PNG, PDF con/sin firma y versión posterior modificada. Aceptación preliminar no cambia a precio definitivo. Fallo de cuota y reintento probados en escritorio. Renovación real conserva la aceptación anterior. Filtro Aprobado excluye el documento modificado.
- `check-product-workflow.mjs`: recorrido anterior aprobado en los cuatro anchos, incluidos adicionales, foto, voz local, herramientas, firma del emisor, guardado y recuperación. Conservación por igualdad del histórico sintético. Sin consumo de créditos ni peticiones de IA/pagos.
- `check-commercial-review-ux.mjs`: revisión completa/parcial y correspondencia de emisor/alcance/PDF aprobadas en 390/1440.
- `check-product-edge-cases.mjs`: errores de almacenamiento, imagen inválida/tardía, SVG y guardado diferido aprobados.
- `check-commercial-pdf.mjs`: casos A4 de 1/1/8 páginas aprobados, texto seleccionable, total y contenido conservados. Detectó una etiqueta de firma del emisor omitida, corregida y repetida satisfactoriamente.
- Build correcto. Lint sin errores y cinco avisos preexistentes. Contraste: 24 pares aprobados.

Los casos usan documentos sintéticos existentes en contextos de navegador desechables. No se simuló autenticación ni se dieron licencias. El alta de un documento con cuenta real licenciada sigue sin comprobarse; el autocompletado de creación está cubierto por la prueba unitaria existente. No se afirma una prueba física de pantalla táctil/lápiz ni la meta de 30 segundos.

Thermos se invocó mediante lectura explícita de su SKILL.md y ambas rúbricas. Dos subagentes recibieron el mismo alcance frente a cab05f0, incluidos archivos nuevos. Seguridad/corrección y calidad cerraron sus hallazgos: aprobación obsoleta tras cambios, estructura de evidencia, agrupación de aceptación/firma y conservación de trazos cortos. Los revisores hicieron inspección estática; navegador y PDF fueron comprobados por el agente principal. No se afirma carga automática del plugin ni auditoría de producción.

## Capturas reales

| Caso | Celular | Escritorio |
|---|---|---|
| Revisión completa | [Ver](test-results/acceptance-review-390.png) | [Ver](test-results/acceptance-review-1440.png) |
| Firma y consentimiento | [Ver](test-results/acceptance-signature-390.png) | [Ver](test-results/acceptance-signature-1440.png) |
| Aceptación registrada | [Ver](test-results/acceptance-confirmed-390.png) | [Ver](test-results/acceptance-confirmed-1440.png) |
| Datos pendientes/preliminar | [Ver](test-results/acceptance-pending-390.png) | [Ver](test-results/acceptance-pending-1440.png) |

También hay capturas en 320 y 768px. Se inspeccionaron visualmente las superficies de firma y la revisión, y las páginas renderizadas de PDF firmado, sin firma, modificado y preliminar. El trazo es sintético; no pertenece a una persona ni constituye una aceptación comercial real.

PDF entregables: [firmado](output/pdf/cotiq-aceptacion-cliente.pdf), [sin firma](output/pdf/cotiq-sin-firma.pdf), [preliminar aceptado](output/pdf/cotiq-preliminar-aceptado.pdf), [modificado después de aceptar](output/pdf/cotiq-aceptacion-modificada.pdf). El firmado y el preliminar tienen dos páginas para mantener consentimiento y firma juntos; el ejemplo sin firma tiene una página. Los importes y condiciones son sintéticos, no precios de referencia de Querétaro.

## Probar localmente

Si los servidores ya están activos, recarga http://127.0.0.1:5173/. Si no, ejecuta `npm run check:local` y `npm run dev` en el entorno preparado. Conserva el alias habitual para acceder a tus datos. Configuración aislada comprobada en 127.0.0.1:55432; la configuración remota heredada no se usa ni se arranca con npm start. Sin cambios en servidor, autenticación, pagos, créditos, licencias, JARVIS o configuraciones globales. Sin instalaciones nuevas ni publicaciones.

## AntiSlop: gate de esta entrega

Ejecutado por el agente principal para el diff, las capturas y los recorridos anteriores. Se mantiene la dirección aprobada; no certifica integraciones externas ni todos los documentos heredados.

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
- C-1 PASS: decisiones justificadas en COTIQ-DESIGN-SYSTEM.md.
- C-2 PASS: acciones modificadas verificadas; servicios externos conservan límites explícitos.
- C-3 PASS: sin secciones añadidas para rellenar una plantilla.
- C-4 PASS: cuatro anchos, almacenamiento fallido, imágenes inválidas y teclado probados.
- C-5 PASS: no se presentan ejemplos sintéticos ni automatización como evidencia comercial real.
- R-05 PASS: composiciones específicas, sin hero/bento/dashboard añadido.
- R-11 PASS: controles, paneles y documento conservan proporciones y radios diferenciados.
- R-15 PASS: acciones concretas como Guardar, Revisar cotización, Cambiar y Adjuntar fotografía.
- R-16 PASS: textos nuevos sin promesas de IA o seguridad no disponibles.
- R-20 PASS: cabecera, cinco secciones y herramienta de superficie conservan identidad Cotiq.
- R-21 PASS: papel claro por lectura e impresión; no se impuso tema oscuro.
- R-29 PASS: paleta semántica compartida, verde y neutros con estados funcionales.
- R-30 PASS: continuidad del producto original comprobada con capturas, sin copiar otra aplicación.
- R-31 PASS: razones de color, tipografía, composición y controles documentadas.
