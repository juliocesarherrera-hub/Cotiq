# Alcance único y revisión comercial

Base limpia comprobada: `polish/cotiq-producto-documentos`, `bcdb689`. Rama: `fix/cotiq-alcance-revision`. Recuperación: `checkpoint/cotiq-comercial-bcdb689`. Trabajo local, sin publicación ni cambios en servidor, cálculos, pagos, sesión, créditos, licencias o PDF vectorial.

## Qué cambió y por qué

Los dos controles de alcance escribían exactamente `quote.scope`; no existían dos fuentes diferentes. Se retiró el textarea duplicado de Condiciones comerciales. El único editor permanece junto a «Alcance del servicio» y aclara que modifica esta cotización. `exclusions`, `paymentMilestones`, `warrantyInfo` y `executionDays` permanecen independientes. La aplicación de plantilla confirmada sigue llenando alcance/condiciones/vigencia; actualizar superficie conserva los ajustes de la misma revisión de plantilla.

`prepareNewCommercialData` completa únicamente documentos nuevos, copia Mi Empresa, asigna folio si no existe y conserva fecha, cliente, vigencia y datos particulares. Acepta el resultado del actualizador funcional original del editor. La creación autorizada existente ya copia el emisor; este helper cubre también el borrador inicial al aplicarle un servicio y antes de revisar. No sobrescribe snapshots existentes. La vigencia procede de la plantilla o de confirmación explícita, nunca de un valor comercial inventado.

La revisión muestra emisor, cliente, fecha, folio, vigencia, partidas, importes, alcance y condiciones en lectura. No abre campos cuando están completos. Si faltan datos comerciales, muestra solo los campos correspondientes, con acceso contextual para volver a completarlos. «Editar datos particulares» permite modificar el documento; reemplazar su emisor desde Mi Empresa requiere confirmación. Hay un solo control de vigencia. Guardar borrador sigue permitido cuando faltan datos comerciales; el control existente conserva el bloqueo de importes inválidos.

Los históricos sin snapshot ya no toman silenciosamente el emisor actual de Mi Empresa. Se mantienen intactos en almacenamiento y se presentan como borrador con emisor pendiente hasta que el usuario lo confirme para ese documento. No es posible reconstruir el emisor original nunca almacenado. Los históricos con snapshot conservan todos sus datos. No se migra ni se reasigna ningún documento.

## Diseño y skills

Sin cambios de CSS, tamaños generales de texto, cabecera, logotipo o navegación. Capturas de Chromium con escala normal, sin zoom reducido. Frontend Design: continuidad de componentes y jerarquía lectura/edición; Apple Design: reutilizar datos conocidos y separar revisión de entrada; AntiSlop DURING: eliminar el control duplicado sin añadir una capa nueva; Web Design Guidelines: etiquetas nativas, foco, Escape, estados de guardado y campos bloqueados mientras se guarda. Se conserva ENERGY 1 / RHYTHM 2 / MOTION 1 y la composición medición/documento.

## Pruebas ejecutadas

- `npm test`: 61 aprobadas, incluida copia de emisor, no sobrescritura y protección de omisiones históricas.
- `check-commercial-review-ux.mjs`: aprobado en 390 y 1440px. Revisión completa sin inputs visibles; empresa sin contacto solicita solo contacto; sin cliente permite guardar borrador; emisor actual distinto no sustituye snapshot; alcance editado conserva plantilla, exclusiones y condiciones; histórico intacto; PDF exportado conserva emisor, alcance y total $6,781.25 sintéticos. Foco/cierre por Escape y ausencia de errores de página comprobados.
- `check-product-workflow.mjs`: aprobado en 320/390/768/1440; configuración, selección, superficie, cliente, adicionales, foto, revisión, guardado, recuperación, PDF y herramientas originales. Sin peticiones de consumo de créditos, pagos o IA.
- `check-product-edge-cases.mjs`: almacenamiento fallido, SVG, foto corrupta/tardía y guardado diferido aprobados.
- Build correcto; advertencia heredada del chunk de PDF. Lint sin errores y con los cinco avisos previos. Contraste: 22 pares aprobados, sin cambios de tokens.
- Un primer recorrido detectó incompatibilidad con el actualizador funcional; corregida y repetido satisfactoriamente. Un selector de prueba anterior se actualizó al nuevo acceso de edición.

Los datos son sintéticos y los contextos de navegador desechables. No se simuló autenticación ni se concedieron permisos. La creación de un documento nuevo con cuenta licenciada real no se probó; el helper de autocompletado se prueba unitariamente y el editor/guardado mediante borradores sintéticos existentes. No se afirma la meta de 30 segundos.

## Capturas y documentos

| Caso | Celular | Escritorio |
|---|---|---|
| Completa, sin formulario | [Ver](test-results/commercial-review-complete-390.png) | [Ver](test-results/commercial-review-complete-1440.png) |
| Contacto pendiente | [Ver](test-results/commercial-review-partial-390.png) | [Ver](test-results/commercial-review-partial-1440.png) |
| Borrador sin cliente | [Ver](test-results/commercial-review-draft-390.png) | [Ver](test-results/commercial-review-draft-1440.png) |

PDF reales del ensayo: [celular](test-results/commercial-review-390.pdf), [escritorio](test-results/commercial-review-1440.pdf). Se extrajo texto para comprobar alcance, emisor y total contra revisión; no se cambió la implementación del PDF. Capturas inspeccionadas visualmente. Los archivos generados están ignorados por Git.

## Prueba local y límites

`npm run check:local` confirmó API de desarrollo aislada y configuración heredada remota no utilizada. Si ya está corriendo, recarga http://127.0.0.1:5173/. Si no, ejecuta `npm run dev` en el entorno previamente preparado. Conserva el alias habitual de navegador para consultar el mismo almacenamiento.

La unicidad de folios mantiene su ámbito local y la comprobación al guardar/exportar; no se promete numeración global entre dispositivos. No hay cambios en precios, impuestos o redondeos. No se probaron teclado físico móvil, compras, envíos o integraciones externas. No se invocó una nueva auditoría Thermos, no solicitada en esta corrección.

## AntiSlop: gate de esta corrección

Reejecutado por el agente principal para este diff y los recorridos citados; las referencias generales siguientes corresponden al sistema conservado y las pruebas de regresión repetidas.


Alcance: interfaces modificadas, recorridos registrados y documentos sintéticos; no certifica servicios externos ni todas las combinaciones de datos heredados.

- R-02 PASS: textos nuevos sin raya larga; títulos y mensajes revisados.
- R-03 PASS: capturas y recorrido sin overflow en 320/390/768/1440.
- R-17 PASS: no se añaden estadísticas de clientes o rendimiento; tiempos identificados como automatizados.
- R-18 PASS: no se añadieron testimonios.
- R-23 PASS: marca y navegación existentes; imágenes de ejemplo identificadas como sintéticas.
- R-24 PASS: los cinco destinos existentes abren su sección en navegador.
- R-25 PASS: 22 pares de contraste comprobados, incluidos tokens nuevos.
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
