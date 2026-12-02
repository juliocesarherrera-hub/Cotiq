# Cotia residencial: primera versión local

Este informe es histórico y corresponde a `redesign/cotiq-impermeabilizacion` hasta `50552e0`. La recuperación del cotizador original está documentada en `RECOVERY-VALIDATION.md`; este archivo no certifica los cambios posteriores.

## Alcance y recuperación

- Rama: `redesign/cotiq-impermeabilizacion`.
- Checkpoint previo: `2f5c93679b34636b685cbb65f27d009863a600d3`. Consultable con `git show --stat 2f5c936` sin alterar archivos.
- No se publicaron cambios, no se ejecutó la API con credenciales reales y no se modificó JARVIS ni configuración global.
- El nuevo flujo solo escribe `cotiq_roof_v1`. El editor anterior conserva sus documentos y ahora mantiene también las claves antiguas `pf_` durante su lectura.
- Las pruebas de datos usan almacenamiento sintético; no demuestran el contenido del navegador personal del usuario. Para comprobarlo: exportar un respaldo desde el mismo origen/perfil, verificar el archivo y consultar el editor anterior.

## Evidencia ejecutada

- `npm test`: 27 pruebas aprobadas, incluidas las anteriores de pagos y el adaptador Vercel con PostgreSQL sustituido por mocks. Ninguna conexión a producción.
- `npm run build`: aprobado. Advertencia por el módulo PDF de aproximadamente 935 kB minificado, cargado bajo demanda. El inicio nuevo se separa del editor anterior.
- `npm run lint`: sin errores; cinco advertencias ya existentes en `App.jsx`, ninguna nueva.
- `scripts/roof-browser-check.mjs`: Chromium real en contexto desechable, datos comerciales marcados como prueba, sin iniciar la API. Probó configuración, coma decimal, área inválida, adicionales, estimación preliminar, guardado y recarga, bloqueo durante PDF, recuperación de error PDF simulado, descarga alternativa al compartir, respaldo SHA-256, documentos anteriores, cuota agotada y almacenamiento corrupto.
- Responsive: revisión sin desbordamiento a 320, 390, 768 y 1440 px; formulario y captura también comprobados a 320 px. Capturas inspeccionadas del inicio, superficie, revisión y documento.
- PDF: archivo real generado y abierto con PDF.js; página renderizada e inspeccionada. Cotización estándar de prueba en una página A4 legible, con desglose y condiciones. No es una comprobación exhaustiva de cualquier documento multipágina.
- Contraste: `scripts/check-roof-contrast.mjs`, fórmula WCAG. Acción blanco/verde 5.91:1, texto secundario/fondo 5.64:1, texto principal/blanco 12.00:1, bordes 3.54:1 o superior; advertencias y errores por encima de 7:1. El ejecutable Python de la skill no está disponible; se aplicó la fórmula equivalente con Node.
- Thermos: invocación mediante lectura explícita de su skill y ambas rúbricas; dos revisores de Codex independientes. Corrigieron redondeo de medios centavos, coma decimal, reinicio de datos de cliente, protección del formulario, validación de almacenamiento y carrera al generar PDF. Segunda revisión estática: sin hallazgos materiales pendientes. Sus conclusiones no se presentan como pruebas de ejecución.

## Delivery Gate de AntiSlop: alcance nuevo

Cada PASS describe este flujo y sus documentos; no certifica el editor anterior completo.

### Hard Gate

- R-02 PASS: los nuevos textos de producto no usan raya larga.
- R-03 PASS: pruebas de overflow y capturas a cuatro anchuras.
- R-17 PASS: 30 segundos se documenta como objetivo pendiente de medir, sin métricas fabricadas.
- R-18 PASS: no se agregaron testimonios ni clientes ficticios al producto; los datos sintéticos viven solo en pruebas aisladas.
- R-23 PASS: no se crearon imágenes, logotipos ni afirmaciones comerciales; dirección y flujo aprobados por el usuario.
- R-24 PASS: navegación local funcional y ningún enlace público de cotizaciones ficticio; el enlace anterior de WhatsApp también se corrigió.
- R-25 PASS: siete combinaciones calculadas mediante fórmula WCAG, registradas arriba.
- R-26 PASS: configuración, navegación, guardar, descargar y respaldo ejecutados; compartir dispone de alternativa real. WhatsApp abre un borrador, no se efectuaron envíos.
- R-27 PASS: inicio sin servicios, historial vacío, progreso de PDF/respaldo y errores de lectura/escritura presentes.
- R-28 PASS: no se agregó FAQ.
- R-32 PASS: controles nativos, prueba de Tab y foco visible; no se bloquea zoom.
- R-33 PASS: cambios de interfaz escritos en archivos fuente mediante parches.
- R-34 PASS: tema claro único justificado por uso móvil en campo, sin selector de tema parcial.
- R-35 PASS: compilación y recorrido automatizado real; PDF y pantallas inspeccionados. No se probó entrega externa de WhatsApp ni selección nativa de aplicación en teléfono físico.
- R-36 PASS: no hay afirmaciones nuevas de seguridad, clientes o resultados comerciales sin evidencia.
- R-37 PASS: dirección aprobada, tokens y diales explícitos en DESIGN.md.
- R-38 PASS: todas las tarifas y condiciones de servicios deben ser ingresadas y confirmadas; no se precargan datos comerciales inventados.
- R-39 PASS: controles semánticos, etiquetas, estados, targets, foco y reducción de movimiento; interfaz nueva sin imágenes ni ARIA que contradiga roles.
- R-40 PASS: sin medios nuevos, fuentes remotas ni terceros bloqueantes; PDF y editor anterior cargados bajo demanda. No se declaran métricas de velocidad no medidas.

### Purpose-Gate

- R-01 PASS: sin degradados, brillos ni textura decorativa.
- R-04 PASS: etiquetas textuales; no se añadió una colección de iconos decorativos.
- R-06 PASS: fuentes del sistema por legibilidad sin descarga; área grande porque es la entrada principal.
- R-07 PASS: sin cuadrícula ni puntos decorativos.
- R-08 PASS: sin flechas añadidas a cada botón.
- R-09 PASS: sin badges promocionales ni puntos de estado falsos.
- R-10 PASS: sin vidrio ni desenfoque.
- R-12 PASS: sin sombras repetidas.
- R-13 PASS: sin glows.
- R-14 PASS: listas para servicios e historial; una superficie de configuración inicial responde al estado vacío.
- R-19 PASS: solo transiciones breves de interacción, anuladas por prefers-reduced-motion.
- R-22 PASS: sin ilustraciones de relleno.

### Liveliness

- Diales PASS: ENERGY 2 / RHYTHM 2 / MOTION 1, definidos en DESIGN.md.
- Coherencia PASS: inicio abierto, captura centrada en m² y revisión documental; sin animaciones de entrada repetidas.
- Foco PASS: servicio en selección, superficie en captura y documento/total en revisión.
- Espacio PASS: configuración densa en dos columnas desktop; captura sencilla; formularios en una columna móvil.
- Acento PASS: verde para selección y acción; ámbar/rojo solo para estados reales.
- Identidad PASS: composición servicio → m² → importe, conservada en cotización y PDF.
- Design Read PASS: aplicación móvil de impermeabilización residencial para trabajadores de Querétaro, dirección aprobada antes de editar.

### Craftsmanship y Quality Locks

- C-1 PASS: decisiones de tipografía, jerarquía, paleta y controles justificadas en DESIGN.md.
- C-2 PASS: flujo real ejecutado, errores y alternativa de compartir probados.
- C-3 PASS: solo cotizar, documentos, servicios y respaldo; funciones secundarias permanecen en editor anterior.
- C-4 PASS: validación, quota, corrupción, navegación durante PDF y responsive comprobados; no se afirma soporte universal.
- C-5 PASS: sin testimonios, estadísticas ni precios comerciales inventados.
- R-05 PASS: composición de tarea, sin dashboard de métricas o secciones comerciales de plantilla.
- R-11 PASS: radios diferenciados para campos, botones y contenedores; sin píldoras uniformes.
- R-15 PASS: acciones concretas como Guardar servicio, Revisar cotización y Exportar respaldo.
- R-16 PASS: textos sin reclamos promocionales de IA.
- R-20 PASS: superficie, servicio y desglose específicos de cotizar azoteas.
- R-21 PASS: tema claro coherente con la identidad previamente aprobada y uso en campo.
- R-29 PASS: neutros y verde de acción; colores de estado reservados.
- R-30 PASS: principios de jerarquía y claridad de Apple traducidos a formularios web; sin reproducir su interfaz.
- R-31 PASS: decisiones visuales documentadas con propósito en DESIGN.md.

## Límites pendientes

Medir los 30 segundos con trabajadores; probar compartir en dispositivos físicos; validar documentos extremos de varias páginas y operación PWA completamente offline. Sin sincronización, restauración automática, reasignación de propietarios, portal público ni integración nueva de créditos. La verificación del respaldo no restaura datos. La revisión visual no fue una auditoría exhaustiva con lector de pantalla.
