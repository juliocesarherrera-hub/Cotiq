# Cotiq integrado: dirección de producto y validación local

Rama `design/cotiq-producto-integrado`, base `97ce31e`. Recuperación anterior: `checkpoint/cotiq-antes-direccion-97ce31e`. Punto funcional intermedio: `checkpoint/cotiq-integrado-funcional` (`5bfdfcc`). No se publicó nada.

## Abrir la aplicación

**http://127.0.0.1:5173/**. Es Cotiq real: no usa las funciones simuladas del prototipo ni requiere entrar a `/design-proposal/`. Si ya está ejecutándose, recarga. En VS Code, desde esta carpeta, `npm run check:local` y `npm run dev` si los servicios no están activos. Conserva tu origen y perfil de navegador habituales para consultar los mismos datos locales; no se trasladan documentos entre alias.

Configura el perfil en Mi Empresa y confirma el servicio/tarifa en Catálogo una vez. En el editor: selecciona servicio → introduce m² → revisa. Cliente, adicionales, condiciones y fotografías se agregan cuando corresponden. Guardar conserva las reglas actuales; Ver PDF abre la representación documental y Guardar PDF descarga el archivo vectorial. Abrir vista para firma del cliente guarda primero la versión necesaria y presenta el documento completo antes de permitir la firma.

La aplicación no incorpora los precios sintéticos de las capturas. Los ejemplos usan datos identificados como SINTÉTICOS en contextos de navegador separados del usuario. Las cinco plantillas originales continúan sin inventar precios, impuestos, marcas, garantías o condiciones.

## Decisión creativa aplicada

Las versiones anteriores daban el mismo peso a formularios, herramientas y documento. La propuesta aislada mejoró esa separación, pero todavía necesitaba integrarse en el trabajo real y resolver sus estados completos.

La dirección mantiene marca, verde y cinco secciones: una franja de medición y un documento comercial. El protagonismo está en servicio, m² e importe. El área complementaria prepara el trabajo; la hoja permite leer lo que recibirá el cliente. La revisión usa esa misma representación, en una superficie dedicada con acciones finales claras.

Se retiraron controles de la hoja, el segundo CTA de revisión y la duplicación de la representación documental. El primer acceso no muestra estadísticas/filtros sin registros; conserva una única acción de nueva cotización y conduce al catálogo para configurar servicios. Con documentos existentes, resúmenes y filtros siguen disponibles. “Presentar” reemplaza el rótulo confuso “Web”; no anuncia un portal ni enlace público.

Sistema común en [COTIQ-DESIGN-SYSTEM.md](COTIQ-DESIGN-SYSTEM.md): verdes de Cotiq, tipografía de sistema cuidada, controles consistentes, filas para documentos/directorio y biblioteca de servicios. Sin nuevas dependencias ni fuentes descargadas. El documento móvil reagrupa conceptos, cantidades y precios para no partir los importes. La arquitectura comercial se conserva.

## Skills utilizadas y criterio

Se consultaron los SKILL.md instalados de Frontend Design, Apple Design, AntiSlop Core/UI/Human/Layoutmobile/Copywriting/Code y Web Design Guidelines. No se instalaron herramientas.

- Frontend Design: tesis específica de medición a documento, composición asimétrica y eliminación de tarjetas/controles sin función. Se eliminaron indicadores en cero en el primer acceso, no capacidades del producto.
- Apple Design: `layout.md` › Visual hierarchy, `entering-data.md` › Best practices, `modality.md` › Best practices y `buttons.md` › Style/Content. Controles diferenciados del contenido, reutilización de información, una acción principal y una tarea clara por superficie. Son principios aplicados a web, no una copia de convenciones visuales de Apple.
- AntiSlop DURING: crítica durante el desarrollo, ausencia de métricas/servicios fingidos y comprobación de controles/estados. Code conserva su alcance de comentarios; no se presenta como un analizador de lógica ejecutable.
- Human/Layoutmobile y Web Design Guidelines: foco, Escape, etiquetas, controles de 44px, contraste calculado, desplazamiento y cifras legibles. La navegación conserva botones de sección y `aria-current` para respetar el mecanismo original, sin introducir un router por estética.
- Thermos: lectura explícita de `C:/Users/julio/.codex/plugins/cache/agent-thermos/thermos/0.1.3/skills/thermos/SKILL.md` y ambas rúbricas. Dos subagentes revisaron el mismo diff respecto de `97ce31e`: seguridad/corrección y calidad/mantenibilidad. No se afirma carga automática del plugin ni ejecución de navegador por esos revisores.

Conflictos resueltos: diferenciar controles/contenido con superficies sobrias en vez de copiar Liquid Glass; mantener la tipografía general adecuada al 100% en vez de reducirla; preservar datos y aritmética histórica en vez de normalizarlos por diseño. La presentación de listados usa dos decimales, sin modificar los valores guardados.

## Pruebas ejecutadas

| Prueba | Resultado y alcance |
|---|---|
| `npm test` | 64 aprobadas, 0 fallidas. Cálculos, centavos, impuestos, adicionales, condiciones, snapshots, históricos, aceptación y controles del servidor |
| `npm run build` | Correcta. Persiste el aviso previo del chunk grande de html2pdf |
| `npm run lint` | Sin errores; 5 avisos preexistentes de pureza/effects en App.jsx |
| `check-product-design.mjs` | Primer acceso, acceso/registro y cinco secciones, editor, revisión y PDF en 320/390/768/1440px; capturas reales |
| `check-integrated-direction.mjs` | 4 anchos: documento sin controles, único Revisar visible, saldo visible, Label in Name, cálculo inmediato, valores inválidos, sin partidas duplicadas, alcance, Escape/Enter, foco, salto al contenido e interpretación de texto con confirmación |
| `check-client-consistency.mjs` | 4 anchos: cliente guardado/nuevo, búsqueda explícita, edición en revisión, editor/PDF/vista cliente, guardado, reapertura y duplicación. Directorio global e histórico intactos |
| `check-product-workflow.mjs` | 4 anchos: configurar servicio, 60m², cliente, inspección, adicional, foto, revisión, guardar, reabrir, PDF, herramientas avanzadas, recibo y firma del emisor |
| `check-product-edge-cases.mjs` | Fallos reales simulados de Storage en contexto separado para clientes/catálogo/empresa; datos conservados, sin éxito falso; logo SVG y edición diferida protegidos |
| `check-review-finish.mjs` | 4 anchos: folio generado/persistido, vigencia confirmada, casillas 20×20px al 100%, guardado previo a firma, errores y documentos históricos |
| `check-quote-acceptance.mjs` | 4 anchos: cancelar/borrar/confirmar, trazo con mouse y táctil emulado, consentimiento, persistencia, PDF firmado/sin firma/cambiado, error de guardado, evidencia histórica y preliminar conservada |
| `check-commercial-pdf.mjs` | PDF vectorial A4 corto, preliminar y extenso; texto seleccionable, importes correctos, márgenes/paginación y evidencia fotográfica. Caso extenso: 8 páginas |
| `check-roof-contrast.mjs` | 33 pares aprobados. Incluye fondo/medición nuevos, navegación, controles y mensajes |
| `check-local-auth.mjs` | Express/PostgreSQL reales: registro ordinario, bcrypt/sesión, login 200, contraseña incorrecta 401, origen ajeno 403, saldo insuficiente 402, pagos externos bloqueados 503 y logout 204; cabecera autenticada en 4 anchos |

No se reprodujo una nueva pérdida del nombre que exigiera otra fuente de estado. Se conserva la corrección anterior `fd26bf9` y ahora la misma representación documental recibe el nombre canónico de la cotización en todas las vistas. No se modifica automáticamente la ficha de cliente por editar el documento.

Los recorridos funcionales usan documentos sintéticos ya existentes en un contexto separado para comprobar edición/guardado sin consumir créditos. No equivalen a demostrar que una cuenta sin licencia puede crear documentos nuevos. La cuenta ordinaria real registrada en la base local conserva **0 créditos, sin licencia vitalicia y sin privilegios**; se verificó que la creación/consumo sin acceso sigue bloqueada. No se alteraron permisos para facilitar la prueba.

## Mediciones y límites

`check-product-workflow.mjs` contó 14 operaciones de configuración (incluye adicional y vigencia) y 12 en el recorrido que añade cliente, inspección y fotografía hasta revisión. En la última ejecución, cálculo estándar observado en 62–84ms y recorrido automatizado en 492–576ms, excluyendo configuración y exportación. No son tiempos humanos.

El caso específico de cambio de superficie a 61m² actualizó el DOM en 21–30ms entre ejecuciones de Chromium. Verifica el importe $6,889.75 y exactamente dos partidas. Al introducir 0, desaparece la representación del último cálculo válido y se solicita corregir los datos. Estos tiempos incluyen la instrumentación del navegador y no son Web Vitals, percentiles ni mediciones de un teléfono físico.

La meta de un trabajador en menos de 30 segundos queda pendiente de ensayo humano. No se declara mejora temporal respecto de otra versión sin un experimento comparable. Sí se verifican invariantes concretas: una sola acción Revisar, cero controles dentro del documento y ausencia de formularios comerciales visibles en una revisión completa.

El navegador se probó a escala 1 y 320/390/768/1440px. La altura reducida a 430px comprueba foco visible y retiro de navegación cuando hay un campo activo; no demuestra funcionamiento de un teclado físico. Las firmas táctiles son emulación Chromium, no una pantalla táctil probada por una persona.

## Revisión visual y correcciones

El agente principal abrió y revisó las capturas de escritorio/celular de todas las secciones principales, primer acceso, registro, editor, revisión y documento, y las páginas del PDF firmado. Se comparó el editor anterior con la composición integrada. Las capturas de ventanas y móvil se entregan como viewport real, evitando que un full-page de una ventana fija muestre el editor detrás como si formara parte de la revisión.

Se corrigieron durante el trabajo: CTA oculto por una regla heredada, cifras partidas en tabla móvil, competencia de especificidad CSS, navegación con fundido que aparentaba dos selecciones, duplicación de Crear en estado vacío, etiqueta “Web”, repetición del concepto en etiqueta de cantidad y dos selectores de pruebas que suponían un único footer/título anterior.

Thermos detectó saldo oculto a 320px y nombres accesibles que no contenían sus etiquetas visibles. Se corrigieron y se probaron en navegador, incluyendo cuenta autenticada ordinaria. Ambos revisores cerraron sin hallazgos materiales pendientes. Su revisión fue estática; los recorridos/capturas corresponden al agente principal.

El primer intento de build restringido devolvió EPERM al crear subprocesos; se repitió con permiso local y pasó. Una prueba de footer necesitó identificar `.cotiq-review-finish` porque ahora también existe el pie del documento compartido. El test de cabecera se ajustó al título simplificado. No se cuentan esos fallos iniciales como pruebas aprobadas.

## Evidencias

| Pantalla | Escritorio | Celular |
|---|---|---|
| Primer acceso | [Ver](test-results/product-after-first-1440.png) | [Ver](test-results/integrated-first-390.png) |
| Cotizaciones | [Ver](test-results/product-after-quotes-1440.png) | [Ver](test-results/product-after-quotes-390.png) |
| Editor anterior | [Ver](test-results/product-before-editor-1440.png) | [Ver](test-results/product-before-editor-390.png) |
| Editor integrado | [Ver](test-results/integrated-editor-1440.png) | [Ver](test-results/integrated-editor-390.png) |
| Documento móvil | Incluido en editor | [Ver](test-results/integrated-document-390.png) |
| Revisión | [Ver](test-results/integrated-review-1440.png) | [Ver](test-results/integrated-review-390.png) |
| Acciones de revisión | Incluidas en escritorio | [Ver](test-results/integrated-review-actions-390.png) |
| Clientes | [Ver](test-results/product-after-clients-1440.png) | [Ver](test-results/product-after-clients-390.png) |
| Catálogo | [Ver](test-results/product-after-catalog-1440.png) | [Ver](test-results/product-after-catalog-390.png) |
| Mi Empresa | [Ver](test-results/product-after-company-1440.png) | [Ver](test-results/product-after-company-390.png) |
| Licencia | [Ver](test-results/product-after-license-1440.png) | [Ver](test-results/product-after-license-390.png) |
| Acceso | [Ver](test-results/product-after-auth-1440.png) | [Ver](test-results/product-after-auth-390.png) |
| Registro | [Ver](test-results/product-after-register-1440.png) | [Ver](test-results/product-after-register-390.png) |
| Componente real de firma con datos sintéticos | [Ver](test-results/acceptance-signature-1440.png) | [Ver](test-results/acceptance-signature-390.png) |
| Aceptación conservada | [Ver](test-results/acceptance-confirmed-1440.png) | [Ver](test-results/acceptance-confirmed-390.png) |

[Cotización PDF de ejemplo con firma sintética](output/pdf/cotiq-integrado-firma-ejemplo.pdf). [Página 1 revisada](test-results/integrated-signed-pdf-page-1.png), [página 2](test-results/integrated-signed-pdf-page-2.png). [Ejemplo con fotografía](output/pdf/cotiq-terminada.pdf). Los datos sintéticos no constituyen una oferta del negocio ni una firma real de su cliente.

## Seguridad y pendientes

Antes de autenticación se verificaron el lanzador local y PostgreSQL `cotiq_dev` en `127.0.0.1:55432`, con rol sin privilegios administrativos. No se inició el servidor mediante `.env` remoto, no se ejecutaron migraciones y no se conectó producción. No hay cambios en servidor, fórmulas, permisos, pagos, créditos, licencias, claves de almacenamiento o propiedad de documentos. Las cuentas creadas son ordinarias de prueba en la base aislada por el registro normal documentado.

Pendientes: ensayo humano en campo, hardware real de teclado/cámara/micrófono, recorrido de creación con una cuenta legítimamente licenciada y envío real por WhatsApp. Las integraciones externas desactivadas no se presentaron como disponibles. No se probó la cuenta publicada del usuario. La aceptación conserva evidencia local; no valida jurídicamente identidad ni se certificó su suficiencia legal. No se modificó JARVIS ni configuración global.

## Delivery Gate AntiSlop

Alcance: diff integrado y recorridos descritos. PASS expresa la verificación realizada, no aprobación estética del usuario ni certificación de accesibilidad.

- R-02 PASS: textos nuevos de tareas sin em dash; no se reescribió el histórico comercial.
- R-03 PASS: cuatro anchos sin overflow; CTA principal visible y campos accesibles en altura reducida.
- R-17 PASS: métricas medidas y separadas de la meta humana de 30s.
- R-18 PASS: sin testimonios o clientes ficticios presentados como reales.
- R-23 PASS: marca/iconos existentes; sin nuevos retratos, logotipos o activos inventados.
- R-24 PASS: cinco secciones reales y acceso inicial al catálogo comprobados.
- R-25 PASS: 33 pares de contraste calculados, incluidos nuevos fondos/controles.
- R-26 PASS: funciones reales de servicio, superficie, cliente, adicional, alcance, inspección, fotos, revisión, guardado, PDF y firmas ejercitadas; servicios externos conservan su estado real.
- R-27 PASS: pruebas de inválidos, errores de Storage, carga de imagen y guardado, borradores incompletos.
- R-28 PASS: no se añadió FAQ.
- R-32 PASS: Tab/Enter/Escape, restauración de foco, salto a main y controles nativos probados; dibujo manuscrito requiere puntero como tarea esencial y opcional.
- R-33 PASS: cambios directos en fuentes mediante parches; sin script externo que reescriba CSS para implementar funciones.
- R-34 PASS: tema claro de Cotiq conservado; no se añadió un selector de tema incompleto.
- R-35 PASS: compilación, recorridos de navegador, capturas y PDF renderizado/revisado.
- R-36 PASS: no se atribuyen identidad verificada, validez jurídica, tiempo humano o pagos externos exitosos.
- R-37 PASS: tesis y separación controles/documento definidas antes de implementar; ENERGY 2 / RHYTHM 2 / MOTION 1.
- R-38 PASS: fixtures etiquetados y separados de la aplicación comercial; sin precios sintéticos precargados al usuario.
- R-39 PASS: etiquetas y nombres coincidentes, imágenes dimensionadas/con alt, foco y estados accesibles; zoom no bloqueado.
- R-40 PASS: sin fuentes/scripts de terceros nuevos; imágenes con dimensiones; sin puntuación Lighthouse o Web Vitals inventada.
- R-01 PASS: verde de marca y medición con función jerárquica; sin gradientes decorativos nuevos.
- R-04 PASS: iconos existentes de personas, edición, foto, voz y herramientas; relevancia funcional.
- R-06 PASS: tipografía de sistema por identidad/rendimiento en campo; cifras tabulares y lectura documental propia.
- R-07 PASS: sin fondos de rejilla o patrones técnicos.
- R-08 PASS: no se agregaron flechas decorativas a cada acción.
- R-09 PASS: estados y saldo representan datos reales; sin badges promocionales inventados.
- R-10 PASS: no se añadió glassmorphism; los modales conservan su contexto existente.
- R-12 PASS: papel separado con sombra leve; ofertas/directorios sin elevación repetitiva.
- R-13 PASS: sin glow.
- R-14 PASS: biblioteca, directorio, perfil y documento tienen composiciones adecuadas a sus contenidos.
- R-19 PASS: feedback de color/borde, sin animar importes; reduced motion conservado.
- R-22 PASS: sin ilustraciones ornamentales.
- Liveliness/diales PASS: intensidad concentrada en medición; ritmo de herramientas y lectura distinto; movimiento discreto.
- Liveliness/foco PASS: servicio/m²/importe en editor, documento y cierre en revisión.
- Liveliness/espacio PASS: cero formularios dentro del papel; herramientas secundarias compactas.
- Liveliness/acento PASS: verde aplicado a la medición y a las acciones principales.
- Liveliness/motivo PASS: franja de medición y documento comercial como identidad repetida.
- Liveliness/Design Read PASS: diagnóstico y dirección declarados antes de editar; decisiones en el sistema compartido.
- C-1 PASS: composición y controles justificados por preparar o leer una cotización.
- C-2 PASS: la integración usa handlers reales, sin sustituir guardado, PDF o firma por simulaciones.
- C-3 PASS: primer acceso sin ceros/filtros innecesarios; herramientas solo según datos y tarea.
- C-4 PASS: estados, anchos y teclado probados; límites físicos explícitos.
- C-5 PASS: resultados verificables y muestras claramente identificadas.
- R-05 PASS: sin nuevo dashboard, bento ni secciones de landing; los tres pasos existentes describen el proceso real.
- R-11 PASS: radios según función: controles y papel diferenciados.
- R-15 PASS: Nueva, Configurar, Revisar, Guardar, Presentar y PDF nombran acciones reales.
- R-16 PASS: sin promesas genéricas de IA o popularidad añadidas.
- R-20 PASS: medición y documento residencial proporcionan el carácter propio; la valoración estética final sigue siendo subjetiva.
- R-21 PASS: se conserva el tema claro de campo/documento; sin modo oscuro impuesto.
- R-29 PASS: paleta verde/neutra compartida más señales de estado.
- R-30 PASS: no se copió la apariencia de Apple u otro producto.
- R-31 PASS: razones de tipografía, color, superficies y composición documentadas; sin comentarios ornamentales nuevos.
