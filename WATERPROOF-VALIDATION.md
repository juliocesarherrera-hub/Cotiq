# Impermeabilización dentro del Cotia original

## Alcance y protección

Implementación local del 20 de noviembre de 2026, rama `feature/cotiq-impermeabilizacion-integrada`. Estado inicial limpio en `refine/cotiq-original-superficie`, HEAD `49a8d59`; se verificó que `770d741` es ancestro. La rama original y `50552e0` permanecen recuperables; no hubo reset, borrados, publicación ni migraciones.

No se modificaron servidor, autenticación, pagos, créditos, licencias, credenciales, PostgreSQL, JARVIS ni configuración global. El diagnóstico de desarrollo confirma API en 3001, Vite en 5173 y PostgreSQL aislado en 55432. El `.env` remoto sigue siendo potencialmente productivo: no se usó para iniciar procesos ni conectar bases. Las pruebas no utilizaron cuentas privilegiadas ni alteraron usuarios.

No se visitó producción en esta etapa. La referencia visual y funcional es el código recuperado, no una apariencia de Vercel supuesta.

## Implementación

- Cinco bases generales sin precios, garantías, anticipos o rendimientos inventados. Formulario progresivo: tarifa, inclusiones, impuesto, vigencia y confirmación; detalles comerciales y adicionales opcionales.
- Metadatos opcionales `waterproofTemplate` en registros existentes de `cotiq_catalog`; copia `waterproof` dentro del documento en `cotiq_quotes`. Sin claves nuevas ni conversión al leer. Los identificadores numéricos del catálogo siguen siendo numéricos.
- Superficie positiva hasta 100000 m², máximo dos decimales, coma admitida. Aritmética con enteros: cada partida redondeada a centavos, descuento sobre subtotal, impuesto sobre neto y anticipo sobre total, con redondeo de medio centavo hacia arriba. Las partidas manuales especializadas comparten el mismo redondeo de PDF y WhatsApp. Los documentos antiguos mantienen su cálculo.
- Adicionales configurados y elegidos por el usuario: m², ml, pieza e importe fijo. Ninguno se añade automáticamente. Se rechazan cargos principales de materiales/mano de obra cuando ya están incluidos. Los detalles manuales deben revisarse comercialmente para evitar conceptos duplicados que un nombre libre no permite identificar con fiabilidad.
- Aplicar cambios actualiza exclusivamente el grupo del servicio. Se conservan partidas manuales; cambiar superficie conserva condiciones particulares. Otra plantilla/revisión sustituye condiciones con advertencia previa. Los términos generales quedan congelados en el documento.
- Guardado de catálogo y documentos verifica escritura antes de anunciar éxito. El catálogo lee la última versión para preservar otros registros y rechaza edición obsoleta de una plantilla. No se rediseñó la concurrencia del almacenamiento general del editor.
- PDF original, vista de cliente local y WhatsApp reflejan impuesto configurado, alcance y condiciones, sin garantía inventada. Estimación preliminar visible en pantalla, PDF y mensaje. No se crea una URL pública.

## Comprobaciones ejecutadas

- `npm test`: 46/46 aprobadas. Incluye regresiones de pago y entorno local, parsers, almacenamiento y modelos anteriores; 12 pruebas nuevas de plantillas, cuatro unidades, impuestos, entradas inválidas, conservación de historial/condiciones, token de voz completo y redondeo coherente.
- `npm run lint`: sin errores, cinco advertencias preexistentes de pureza/efectos en `App.jsx`.
- `npm run build`: aprobado. Persisten advertencias del bundle PDF grande y su importación estática/dinámica; no se afirma una mejora de rendimiento medida.
- `scripts/check-waterproof-editor.mjs`: Chromium real, datos sintéticos y almacenamiento desechable. Sin interceptar autenticación, sin cuenta privilegiada ni acceso ficticio. Se edita un borrador local preexistente, según las reglas originales; no demuestra emisión nueva con créditos.
- Recorrido real: cinco bases; formulario de cuatro datos esenciales; selección, +/- superficie, cero inválido, tarifa faltante, cuatro adicionales y cantidades, impuesto 8.5% sintético, preliminar, bloqueo de PDF con cambios pendientes, aplicar y guardar, recuperar desde lista, duplicar snapshot, cambiar tarifa del catálogo sin alterar originales/duplicados, actualizar explícitamente el documento, errores de cuota tanto de catálogo como de cotizaciones y reintento.
- Histórico sintético sin metadatos: comparación de objeto exacto antes/después y apertura en PDF original, sin guardar ni convertirlo.
- Dictado: se ejecuta el manejador real con un reconocedor sintético, no micrófono real. La instrucción prepara 60 m² usando exclusivamente el catálogo; cero solicitudes a IA/pagos/importación externa.
- Responsive: sin desbordamiento horizontal de página a 320, 390 y 1440 px. Capturas reales inspeccionadas, incluyendo el ajuste de superficie en 320 px. El menú conserva su desplazamiento horizontal intencional.
- PDF real descargado, 411024 bytes, una página renderizada con PDF.js/canvas e inspeccionada. Incluye cliente/empresa sintéticos, superficie, tarifa, cuatro adicionales, total 8039.85, impuesto 8.5%, alcance, vigencia, garantía sintética confirmada y aviso preliminar.
- Contraste: `node scripts/check-roof-contrast.mjs`, 12 combinaciones aprobadas. Texto/fondo del panel 7.46:1, importe 7.85:1, blanco/botón 5.91:1, aviso 7.98:1, borde/blanco 3.83:1.

Capturas locales: `test-results/waterproof-editor-top-1440.png`, `waterproof-editor-top-390.png`, `waterproof-editor-top-320.png`, sus versiones de página completa, `waterproof-editor-expanded.png`, `waterproof-setup-mobile.png`, `waterproof-pdf-page-1.png`. PDF: `test-results/waterproof-original.pdf`. Los resultados están ignorados por Git; las tarifas de prueba no se instalaron en el catálogo del usuario.

## Skills y Thermos

AntiSlop DURING, Frontend Design, Apple Design y Web Design Guidelines se aplicaron a los componentes nuevos y a su integración, sin sustituir identidad/navegación. Apple: referencias locales `layout.md`, `typography.md`, `color.md`, `accessibility.md`, `entering-data.md`, `buttons.md` y `cross-platform.md`. Se priorizaron jerarquía existente, captura progresiva y controles nativos. La revisión web empleó `references/command.md` de la skill instalada, sin descargar reglas nuevas.

Thermos se invocó explícitamente leyendo su SKILL.md y ambas rúbricas globales, mediante dos revisores de Codex con el mismo alcance. No se afirma carga automática. Los hallazgos sobre token numérico de voz, redondeo de partidas manuales y conservación de condiciones particulares se corrigieron con regresiones. Ambas recomprobaciones cerraron los hallazgos, sin defectos materiales adicionales en el delta revisado. No es una auditoría completa del producto heredado.

## Delivery Gate AntiSlop

Reporte limitado al cambio autorizado; no certifica las pantallas heredadas no modificadas. Dirección conservadora Cotia: ENERGY 1 / RHYTHM 1 / MOTION 1. No se añaden temas ni efectos. Cada PASS indica ausencia del problema o evidencia concreta.

R-02 PASS: textos nuevos sin raya larga.
R-03 PASS: navegador sin overflow a 320/390/1440; capturas inspeccionadas.
R-17 PASS: sin métricas inventadas; 30 segundos permanece meta sin medir.
R-18 PASS: sin testimonios.
R-23 PASS: no se crean logos, avatares ni navegación; se conserva Cotia.
R-24 PASS: no se añaden enlaces a páginas inexistentes.
R-25 PASS: script de contraste aprobado para nuevos colores.
R-26 PASS: selector, botones de superficie, configuración, adicionales, aplicar, guardado y PDF con comportamiento real comprobado.
R-27 PASS: tarifas faltantes, cálculo inválido, cambios pendientes, cuota agotada y generación PDF con estados explícitos.
R-28 PASS: no se añade FAQ.
R-32 PASS: controles nativos/foco visible; Tab circular y Escape del diálogo probados en navegador.
R-33 PASS: fuentes escritas con apply_patch; sin inyección de características mediante scripts externos.
R-34 PASS: no se añade selector de tema.
R-35 PASS: build y recorrido de controles nuevos registrados en script reproducible; funciones externas no se presentan como comprobadas.
R-36 PASS: ninguna afirmación nueva de seguridad o velocidad sin evidencia.
R-37 PASS: dirección explícita preservar identidad original, diales 1/1/1.
R-38 PASS: datos comerciales vacíos hasta confirmación; fixtures identificados como sintéticos y aislados.
R-39 PASS: nuevos controles nativos con nombre/foco, labels, estados y reduced-motion; documento mantiene lang/título/landmarks/zoom.
R-40 PASS: sin medios nuevos, fuentes remotas ni cifras de rendimiento inventadas.
R-01 PASS: sin gradientes nuevos.
R-04 PASS: sin iconografía nueva decorativa; se conserva la existente por instrucción.
R-06 PASS: pila del sistema y escala original; sin titulares nuevos enormes.
R-07 PASS: sin patrones de fondo.
R-08 PASS: sin flechas decorativas repetidas.
R-09 PASS: sin nuevas insignias promocionales.
R-10 PASS: sin glassmorphism nuevo.
R-12 PASS: bordes para separar campos; sin sombras nuevas repetidas.
R-13 PASS: sin glow nuevo.
R-14 PASS: entradas del catálogo corresponden a los cinco servicios solicitados; sin tarjetas de relleno.
R-19 PASS: importe inmediato y desplegables nativos; sin animación decorativa.
R-22 PASS: sin ilustraciones nuevas.
Liveliness dials PASS: ENERGY 1 / RHYTHM 1 / MOTION 1 declarados y respetados.
Liveliness foco PASS: servicio, superficie y total son la acción principal del panel.
Liveliness espacio PASS: rejilla compacta, detalles bajo demanda, fila propia de superficie a 320 px.
Liveliness acento PASS: verde del Cotia original; ámbar solo aviso comercial.
Liveliness identidad PASS: cabecera verde, tipografía y formas originales conservadas.
Liveliness dirección PASS: instrucción del usuario y DESIGN.md gobiernan componentes nuevos.
C-1 PASS: se mejora Cotia existente, sin producto visual paralelo.
C-2 PASS: recorrido real de configuración, edición, cancelación/cierre, cálculo y documento.
C-3 PASS: cada sección nueva responde a servicio, superficie, precio o condiciones.
C-4 PASS: tres anchos, teclado del diálogo, errores de almacenamiento y validación probados.
C-5 PASS: sin testimonios, garantías o precios de negocio fabricados.
R-05 PASS: sin hero, landing ni wizard nuevo.
R-11 PASS: se conservan radios de campos/panel; no todo se convierte en píldoras.
R-15 PASS: acciones concretas: Guardar plantilla, Preparar cotización, Aplicar cambios al documento.
R-16 PASS: sin nuevos reclamos de marketing de IA.
R-20 PASS: componentes integrados en cabecera/editor y catálogo de Cotia, sin plantilla visual alternativa.
R-21 PASS: se conserva el tema solicitado.
R-29 PASS: paleta verde existente con neutros; ámbar/error semánticos.
R-30 PASS: no se copia otra interfaz ni componentes de Apple.
R-31 PASS: selector y superficie para velocidad; desplegables para reducir carga; controles táctiles para celular.

## Límites

No se ha medido el objetivo de 30 segundos con trabajadores. No se probó micrófono físico, reconocimiento externo, entrega real por WhatsApp, pagos, emisión de un documento nuevo con licencia/créditos ni integraciones de IA/importación desactivadas. La compatibilidad fotográfica y demás funciones originales se conserva en código; esta etapa no repitió todas sus pruebas anteriores.

El almacenamiento sigue siendo local por origen/perfil, sin aislamiento nuevo por cuenta ni sincronización. Las revisiones de catálogo se protegen de edición obsoleta; la edición concurrente de documentos mantiene sus límites originales. No se asocia historial a usuarios.

Para verificar datos propios, conserva origen/perfil/puerto, compara documentos anteriores sin reaplicarlos y usa el mecanismo existente `createBackup/backupDigest/compareBackup` de `src/roof-storage.js` si necesitas una exportación exacta. No se ejecutó un respaldo del navegador personal del usuario ni se afirma que Git incluya sus datos. La prueba de respaldo JSON y SHA-256 existente pasa en `npm test`.
