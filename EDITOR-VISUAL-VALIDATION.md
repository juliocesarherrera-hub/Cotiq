# Editor visual y documento vivo

Validación local del 20 de noviembre de 2026. Estado inicial limpio en `refine/cotiq-cotizacion-rapida`, HEAD `8a6ec05`. Antes de editar se creó y verificó `checkpoint/cotiq-rapida-8a6ec05` → `8a6ec05b2c4f38dcd492ceca35a16a9cff7414f9`. Nueva rama `design/cotiq-editor-documento-vivo`, sin reset ni publicación.

## Diseño e implementación

Se estudió el editor original recuperado y las capturas reales de la base. La composición elegida se documenta en DESIGN.md: controles de servicio, superficie y tarifa junto a un documento vivo; resumen inmediato móvil; acciones contextualizadas para cliente, adicionales, foto y nota. Se retiraron las siete barras del editor, sin sustituirlas por siete pestañas. El contenido secundario se abre solo para la tarea elegida. Los diálogos son nativos, con foco modal, Escape y restauración de foco. Las herramientas avanzadas conservan sus manejadores.

No se modifica la cabecera, logo, cinco secciones, portada ni otros módulos. Sin nuevas dependencias, fuentes descargadas o assets de marca. Se conservan sistema tipográfico y verdes de Cotia; área e importes son los focos. La vista previa usa una superficie de documento, no una tarjeta promocional. En teléfono el importe y revisión aparecen también cerca del área, sin position:fixed ni sticky sobre campos.

`WaterproofQuotePanel` conserva selección congelada, actualización del grupo y validación. `QuoteLivePreview` recibe un único resultado de `quoteTotals` compartido con el resumen móvil; las partidas usan `documentLineAmount`, igual que PDF/revisión. No se implementaron fórmulas paralelas. Las partidas históricas cobrables sin descripción se muestran como Partida sin descripción; no se ocultan cargos del desglose.

Cliente guardado autocompleta los mismos campos y vuelve al editor. Un cliente nuevo se escribe en nombre/teléfono; datos restantes siguen disponibles. Fotografías se adjuntan directamente y tienen miniaturas con retirada accesible. La nota opcional `projectNote` se guarda dentro del mismo documento JSON y se representa en vista previa, revisión, PDF, presentación local y resumen de WhatsApp. No hay nueva clave, migración, backend ni cambio de propietario. La etiqueta aclara que es una nota para el cliente.

La interpretación local por texto/voz mantiene aceptación previa. Los errores y procesamiento se comunican dentro del panel; cerrar dictado lo detiene. Cuando el flujo heredado requiere sesión, se cierra el diálogo de voz antes de abrir el formulario de autenticación existente, sin modificar sus controles. La IA externa no se anuncia como disponible ni gratuita.

## Evidencia ejecutada

- Recorrido anterior `scripts/check-quick-editor.mjs` aprobado antes de modificar. Capturas originales conservadas como `test-results/editor-before-1440.png` y `editor-before-390.png`.
- `npm test`: 48/48 aprobadas. Incluye cálculos exactos, impuestos, adicionales, snapshots, tarifas históricas, inválidos, persistencia, parsers y controles de entorno/pagos existentes. No se cambiaron los módulos financieros ni la persistencia.
- `npm run lint`: sin errores y con cinco advertencias preexistentes de pureza/efectos de App.jsx. `npm run build`: aprobado; persisten las advertencias del bundle PDF y su importación estática/dinámica.
- `scripts/check-editor-workbench.mjs`: navegador Chromium real, contexto desechable, datos sintéticos. Sin mocks de autenticación, cuenta privilegiada, concesión de créditos ni permisos. Edición de borrador local preexistente conforme a reglas originales; no demuestra emisión nueva con créditos.
- Servicio confirmado y 50/60 m²; +/-1 m²; cero inválido pausa el total y bloquea revisión; actualización sin partidas duplicadas; precio congelado tras actualizar catálogo y rechazar nueva revisión; guardado/recarga; fallo de cuota visible sin sobrescritura ni falso éxito.
- Cliente guardado con correo/RFC/dirección, selección inmediata y datos adicionales disponibles; cuatro unidades de adicionales; impuesto sintético 8.5%; garantía/condiciones editables; descuento 10% y anticipo 20% revisados y luego retirados explícitamente.
- Nota sintética y fotografía PNG sintética identificada, adjuntadas y guardadas; miniaturas reales. No es una fotografía real ni un diagnóstico de daños. Se verificó la imagen y nota en el PDF descargado.
- Herramientas: margen, conversión recibo/cotización, partida manual que modifica el total, acceso a captura de firma y cierre mediante su botón real. No se afirma captura de firma manuscrita real.
- Voz: manejador existente con reconocedor sintético; no modifica superficie antes de aceptar, permite descartar y conserva adicionales al aceptar la misma revisión. Instrucción inválida muestra feedback dentro del panel. No se probó micrófono físico ni transcripción externa.
- Histórico con dos partidas, una de ellas cobrable sin descripción: vista previa incluye ambas, total redondeado visual 164.29, PDF disponible y comparación exacta del objeto almacenado intacto. Una instrucción genérica sin sesión cierra el panel y deja accesible el formulario real de inicio de sesión; no se envió el formulario.
- WhatsApp: se capturó y comprobó la URL generada sin abrir el servicio ni enviar mensajes. Comparte texto; el PDF se descarga para adjuntarlo manualmente. No se crean enlaces públicos.
- Cero solicitudes a `/api/generate`, pagos, importación externa y consumo de créditos durante el recorrido. La autenticación inicial consulta la API local real; no se intercepta para simular éxito.
- Responsive a 320, 390, 768, 1024 y 1440 px sin overflow de página. Se comprobó además 390×600 con el campo de superficie visible. No equivale a una prueba con teclado físico o Safari/iOS real.
- Capturas finales reales inspeccionadas: `editor-after-1440.png`, `editor-after-390.png`, `editor-after-320.png`, `editor-after-768.png`, `editor-after-1024.png`, sus capturas superiores, `editor-with-details-desktop.png`, `editor-with-details-mobile.png`, `editor-review-mobile.png` en test-results.
- PDF `test-results/editor-workbench.pdf`: 468191 bytes, dos páginas renderizadas e inspeccionadas. Importe 7388.85, cinco partidas, impuesto 8.5%, cliente, condiciones, garantía sintética confirmada, nota, imagen y aviso preliminar correctos. La paginación existente deja las firmas en la segunda página de este caso; no se rediseñó el motor PDF.
- Contraste: `node scripts/check-roof-contrast.mjs`, 17 combinaciones aprobadas; tinta/superficie medida 10.16:1, texto secundario/superficie 5.18:1, borde/workspace 3.52:1 y blanco/acción 5.91:1.

Las tarifas de prueba no se instalaron en el navegador personal del usuario. Capturas y PDF están ignorados por Git. Git protege fuentes, no los datos del perfil del navegador del usuario.

## Skills y Thermos

AntiSlop DURING, UI, Layoutmobile, Human y Copywriting, Frontend Design, Apple Design y Web Design Guidelines aplicados al editor. Referencias Apple locales leídas: layout/Visual hierarchy, entering-data/Best practices, typography, color, accessibility, designing-for-ios, modality, buttons y cross-platform. Se trasladan a controles web nativos; no se copia una interfaz Apple ni se afirma certificación HIG. Reglas web desde references/command.md de la skill instalada, sin descarga de reglas nuevas.

Thermos invocado explícitamente leyendo su SKILL.md global y ambas rúbricas. Dos revisores evaluaron el mismo diff contra 8a6ec05, incluyendo archivos nuevos. Hallazgos corregidos y recomprobados: voz sin nombre accesible en anchos compactos, partidas sin descripción omitidas y autenticación detrás del diálogo de voz. También se corrigió el selector de prueba del cierre de firma. Ambas revisiones cerraron hallazgos sin defectos materiales adicionales en el delta. No se afirma carga automática ni auditoría integral del producto heredado.

## Protección y límites

Sin cambios de servidor, PostgreSQL, auth, reglas de créditos/pagos/licencias, tarifas confirmadas, claves de almacenamiento, esquema o propietarios. Solo se ajusta la presentación del acceso a sesión desde el editor. No hubo publicación, instalación de dependencias ni modificación de JARVIS o configuración global. El Playwright ya instalado se leyó para ejecutar las pruebas, sin modificar su instalación.

El diagnóstico local se ejecutó sin conexión a la base: configuración aislada válida en 127.0.0.1:55432, API/Vite ya activos. El `.env` remoto potencialmente productivo no se utilizó para iniciar procesos. No se modificaron datos personales ni bases de producción.

Pendiente comprobar micrófono y teclado en dispositivos reales, entrega por WhatsApp, IA externa desactivada y emisión nueva con licencia/créditos. No se ha medido la meta de 30 segundos con trabajadores. La paginación PDF conservada puede extenderse con fotografías/textos largos. El almacenamiento mantiene sus límites originales por origen/perfil y sin sincronización nueva por cuenta.

## Delivery Gate AntiSlop

Alcance: cambios del editor, sin certificar todas las pantallas heredadas. ENERGY 1 / RHYTHM 2 / MOTION 1. Cada PASS contiene evidencia o ausencia de la técnica en el delta.

R-02 PASS: textos nuevos sin raya larga; pendientes monetarios tienen etiqueta explícita.
R-03 PASS: cinco anchos sin overflow y viewport reducido comprobados; capturas inspeccionadas.
R-17 PASS: no se inventan métricas; 30 segundos sigue pendiente de medir.
R-18 PASS: sin testimonios.
R-23 PASS: marca y navegación conservadas; única imagen nueva es fixture sintético identificado, no asset de producto.
R-24 PASS: no se añaden rutas ficticias; revisión, PDF y cliente local existentes.
R-25 PASS: 17 comprobaciones de contraste ejecutadas.
R-26 PASS: recorrido real de servicio, superficie, cliente, extras, nota, fotografía, herramientas, revisión y PDF.
R-27 PASS: estados sin tarifa, entrada inválida, cuota, guardado, procesamiento y errores visibles.
R-28 PASS: sin FAQ.
R-32 PASS: controles nativos, foco visible, diálogos con Escape/inert y nombres en iconos compactos.
R-33 PASS: fuentes editadas con apply_patch, no inyección de características por scripts externos.
R-34 PASS: no se añade cambio de tema.
R-35 PASS: build y recorrido de navegador registrados; servicios no probados se identifican.
R-36 PASS: ninguna afirmación nueva de seguridad, velocidad o disponibilidad externa inventada.
R-37 PASS: dirección de documento vivo declarada antes de construir, con tokens y motivos en DESIGN.md.
R-38 PASS: tarifas comerciales confirmadas del catálogo; fixtures sintéticos aislados y declarados.
R-39 PASS: nombres/labels/foco y estados en controles nuevos, movimientos reducidos y documento con lang/título/zoom conservados.
R-40 PASS: miniaturas con dimensiones; sin medios remotos ni fuentes/scripts nuevos bloqueantes ni métricas no medidas.
R-01 PASS: sin gradientes nuevos.
R-04 PASS: iconos existentes con significado cliente/cámara/nota/voz/herramienta; no iconos de relleno.
R-06 PASS: pila del sistema y escala de Cotia; números destacados para superficie/importe, no titulares gigantes.
R-07 PASS: sin patrones decorativos.
R-08 PASS: una flecha en revisión indica avanzar al documento; no se repite en cada acción.
R-09 PASS: estado Borrador/Preliminar identifica el documento, sin badges promocionales.
R-10 PASS: sin glassmorphism nuevo.
R-12 PASS: sombra ligera solo en documento para separar vista previa; editor plano.
R-13 PASS: sin glow nuevo.
R-14 PASS: no hay siete tarjetas de contenido; cuatro acciones corresponden a tareas concretas solicitadas.
R-19 PASS: actualización inmediata y hover discreto; sin animación decorativa.
R-22 PASS: sin ilustraciones de producto.
Liveliness diales PASS: ENERGY 1 / RHYTHM 2 / MOTION 1 corresponden a controles/documento asimétricos.
Liveliness foco PASS: área e importe, con revisión directa.
Liveliness espacio PASS: dos columnas útiles; móvil con resumen antes de detalles y sin controles fijos.
Liveliness acento PASS: verde de Cotia; ámbar solo inspección/error.
Liveliness identidad PASS: cabecera, marca, cinco destinos y regla verde del documento.
Liveliness dirección PASS: estudio del editor/capturas base y composición definida antes de edición.
C-1 PASS: cada decisión responde a editar y ver la cotización, no una landing genérica.
C-2 PASS: acciones del delta funcionan en navegador; límites de envío externos explícitos.
C-3 PASS: sin secciones de relleno; documento y acciones proceden del trabajo real.
C-4 PASS: cinco anchos, estados inválidos/cuota, históricos y diálogo de sesión comprobados.
C-5 PASS: sin precios, garantías o impuestos comerciales inventados.
R-05 PASS: no se introduce dashboard/hero/wizard ni siete pestañas.
R-11 PASS: campos, área, acciones y documento tienen radios distintos por función.
R-15 PASS: Cliente, Trabajo adicional, Fotografía, Nota, Revisar cotización y acciones de documento concretas.
R-16 PASS: no se promete IA gratuita ni disponible.
R-20 PASS: composición de cotizador de Cotia con medidas y documento, no kit genérico de administración.
R-21 PASS: tema e identidad original conservados.
R-29 PASS: verde, blanco y salvia con señales ámbar; roles documentados.
R-30 PASS: no se copia otro producto ni una interfaz Apple.
R-31 PASS: área ampliada para captura, documento para comprensión, acciones para tareas opcionales, modales solo temporales.
