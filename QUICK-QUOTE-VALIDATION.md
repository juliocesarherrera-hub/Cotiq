# Cotización rápida dentro del Cotiq original

Validación local del 20 de noviembre de 2026. Base limpia `291ca74` en `feature/cotiq-impermeabilizacion-integrada`. Antes de editar se creó y verificó `checkpoint/cotiq-integrada-291ca74` apuntando al hash completo `291ca7425ae7f5632529a96d8dcb242b13bddc13`. Implementación en `refine/cotiq-cotizacion-rapida`. La versión previa permanece recuperable; no hubo reset, borrados ni publicación.

## Cambio funcional

- Configuración esencial: nombre preparado, tarifa, inclusiones y tratamiento fiscal confirmado. Vigencia, alcance, condiciones, garantía, exclusiones, anticipo y adicionales están en Más opciones. La vigencia vacía es válida y se omite en PDF; una vigencia explícita sigue validándose como entero positivo hasta 3650 días.
- Servicio → superficie → total → revisión. Las entradas manuales válidas actualizan automáticamente el grupo vinculado; no hay botón Preparar/Aplicar. Las entradas inválidas quedan visibles y bloquean guardar/enviar hasta corregirlas. El panel y el PDF utilizan las partidas reales y los cálculos existentes, incluidos descuento y partidas manuales.
- La plantilla elegida es una copia independiente del catálogo. Guardar otra tarifa y rechazar usarla no cambia la copia del documento, tampoco al modificar después los m². Cambiar de servicio/revisión pide confirmación antes de sustituir condiciones. No se modifica ningún histórico al abrirlo.
- Las partidas vinculadas ya no aparecen como otra configuración editable. La edición manual conserva las partidas especiales y las antiguas; no se eliminan del documento ni del PDF las partidas del servicio.
- Cliente opcional: seleccionar uno guardado completa nombre, teléfono, contacto, correo, RFC y dirección; para nuevos se muestran nombre/teléfono y los demás datos bajo demanda. No se vuelve obligatorio ningún dato opcional.
- Daños, filtraciones o condiciones desconocidas declaradas por el usuario activan estimación preliminar. No se marcan por defecto. Una estimación previa conserva su estado y puede revisarse explícitamente.
- Texto/voz prepara una interpretación y exige Usar interpretación o Descartar. Cambiar superficie con la misma revisión conserva los adicionales elegidos; otra plantilla/revisión avisa que los sustituye. El parser local solo usa tarifas confirmadas. Se elimina la afirmación de IA gratuita automática; se explica que las integraciones externas están sin verificar y desactivadas en el desarrollo aislado.
- La revisión muestra desglose, total y condiciones efectivos, con Guardar, Ver PDF, WhatsApp y vista local de cliente. El resultado de guardar y sus errores aparecen dentro del diálogo; se bloquea el botón mientras guarda. Una vigencia inválida puede corregirse al reabrir la revisión. Los términos de documentos antiguos coinciden con el PDF existente.
- Fotografías, firmas, calculadora, recibos, edición manual, descuentos, anticipos, catálogo y demás navegación permanecen accesibles. Se conserva cabecera, portada e identidad. No se recupera la interfaz separada del rediseño anterior.

## Pruebas y evidencia

- `npm test`: 48/48 aprobadas, incluidas 14 del modelo especializado. Nuevas regresiones: vigencia opcional sin inventar valores, vigencia explícita inválida y alcances de solo materiales/mano de obra. Las pruebas financieras previas siguen pasando; no se cambiaron fórmulas, redondeo, impuestos ni reglas de acceso.
- `npm run lint`: sin errores, cinco advertencias preexistentes de pureza/efectos del App original. `npm run build`: aprobado; conserva advertencias de tamaño/importación de la biblioteca PDF.
- `scripts/check-quick-editor.mjs`: Chromium real con contexto desechable y documentos/clientes/tarifas sintéticos. Sin mocks de autenticación, cuentas privilegiadas, permisos concedidos ni llamadas a IA/pagos/importación externa. Usa edición de un borrador preexistente, según reglas originales, no una emisión nueva con créditos.
- Recorrido: configuración breve sin vigencia; 50 m²; modificación por teclado y +/−; cero inválido; ausencia de duplicados; cliente guardado completo; cuatro unidades de adicionales; impuesto sintético 8.5%; inspección por filtraciones y retirada de esa marca; guardar/recuperar/duplicar; revisión con vigencia inválida, cierre y corrección; fallo y reintento de almacenamiento de catálogo/documento; tarifa nueva rechazada desde Editar plantilla y desde el catálogo; precios históricos congelados; cambio de servicio a solo mano de obra y solo materiales con sus alcances correctos.
- Funciones originales: apertura de edición manual histórica y PDF sin cambiar el objeto guardado; calculadora privada y conversión ida/vuelta de recibo; partida manual con efecto en el total y posterior retirada; carga de fotografía sintética; acceso a los dos controles de firmas. No se vuelve a certificar todo el producto heredado.
- Voz: manejador existente ejercitado con un reconocedor sintético; se comprueba que antes de aceptar no cambian los m², y se prueba descartar/aceptar. No se probó micrófono físico ni transcripción externa real.
- WhatsApp: se capturó la URL generada por window.open en el navegador de prueba y se verificaron destino, importe y aviso preliminar, sin navegar ni enviar mensajes. Comparte resumen; el PDF se adjunta manualmente después de descargarlo.
- PDF original real: `test-results/quick-quote.pdf`, 418080 bytes, una página renderizada con PDF.js/canvas e inspeccionada. Desglose, empresa/cliente, alcance, garantía sintética confirmada, impuesto 8.5%, vigencia 10 días y total 7388.85 corresponden al mismo documento.
- Responsive: ausencia de overflow de página a 320, 390 y 1440 px; capturas reales inspeccionadas. El diálogo móvil se comprueba dentro del viewport y usa el foco/inert/Escape nativos. La navegación conserva su desplazamiento horizontal intencional.
- Contraste: `node scripts/check-roof-contrast.mjs` aprobado en sus 12 combinaciones. Acción/blanco 5.91:1, texto/fondo de panel 7.46:1, importe 7.85:1, aviso 7.98:1 y borde/blanco 3.83:1.

Capturas reales ignoradas por Git: `test-results/quick-editor-top-1440.png`, `quick-editor-top-390.png`, `quick-editor-top-320.png`, sus versiones de página completa, `quick-setup-mobile.png`, `quick-review-desktop.png`, `quick-review-mobile.png`, `quick-pdf-page-1.png`. Los precios de prueba no se instalaron en el navegador personal del usuario.

## Skills y revisión

AntiSlop DURING, Frontend Design y Apple Design se aplicaron a la interacción conservadora descrita en DESIGN.md. Referencias Apple locales: layout/Visual hierarchy, entering-data/Best practices, accesibilidad, tipografía, color, diseño móvil, botones, disclosure-controls y cross-platform. Se aplica captura progresiva y jerarquía a controles web, sin copiar una interfaz Apple. Web Design Guidelines se leyó desde su `references/command.md` local; se corrigieron nombres accesibles, foco, diálogo dentro del viewport y feedback de guardado.

Thermos se invocó explícitamente mediante lectura de `C:/Users/julio/.codex/plugins/cache/agent-thermos/thermos/0.1.3/skills/thermos/SKILL.md` y ambas rúbricas. Dos revisores recibieron el mismo alcance contra `291ca74`. Hallazgos corregidos: revisión de tarifa rechazada aún ligada al catálogo, términos generales omitidos en revisión legacy y vigencia inválida que bloqueaba reabrir su corrección. Ambas recomprobaciones cerraron los hallazgos sin defectos materiales adicionales. No se afirma carga automática del plugin ni auditoría completa del código heredado.

## Protección y límites

No se modificaron backend, autenticación, pagos, créditos, licencias, variables de entorno, esquemas, usuarios o datos de producción. No se instalaron dependencias ni se modificaron JARVIS/configuraciones globales. El diagnóstico local, sin conexión a base, confirma API/Vite existentes y configuración aislada válida en PostgreSQL 55432. El `.env` remoto continúa marcado como potencialmente productivo y no fue utilizado para arrancar servicios.

Se mantienen las claves de almacenamiento y los documentos históricos; no hay migración ni asignación de propietarios. Como antes, los documentos son locales por origen/perfil, sin sincronización nueva ni aislamiento nuevo por cuenta. Git protege fuentes, no los datos del navegador personal. No se accedió a ese almacenamiento para respaldarlo o modificarlo.

Pendiente medir 30 segundos con trabajadores y verificar dispositivos físicos, entrega real por WhatsApp y emisión de documento nuevo con licencia/créditos. Las integraciones externas desactivadas no se presentan como verificadas. El manual funciona sin IA.

## Delivery Gate AntiSlop

Evaluación del cambio autorizado, no certificación de pantallas heredadas. Diales ENERGY 1 / RHYTHM 1 / MOTION 1. Cada PASS indica evidencia o ausencia de la técnica en el delta.

R-02 PASS: textos nuevos sin raya larga.
R-03 PASS: navegador y capturas 320/390/1440 sin overflow; diálogo móvil dentro del viewport.
R-17 PASS: ninguna estadística inventada; rapidez de 30 segundos no se anuncia como medida.
R-18 PASS: sin testimonios.
R-23 PASS: sin nuevos assets ni navegación; identidad conservada por instrucción.
R-24 PASS: sin nuevas rutas o enlaces públicos inexistentes.
R-25 PASS: contraste ejecutado y ratios documentados.
R-26 PASS: recorrido reproducible de selector, configuración, área, adicionales, revisión, cliente, guardado y PDF.
R-27 PASS: vacío sin tarifa, error de superficie, error de cuota, guardando y resultado local explícitos.
R-28 PASS: sin FAQ.
R-32 PASS: controles nativos, foco visible y Escape de diálogo; foco restaurado al cerrar.
R-33 PASS: código escrito mediante apply_patch, no scripts que inyectan funcionalidades.
R-34 PASS: sin nuevo cambio de tema.
R-35 PASS: build y recorrido real registrados; los límites de servicios externos se distinguen.
R-36 PASS: sin reclamos nuevos de rendimiento, seguridad o disponibilidad externa inventados.
R-37 PASS: dirección conservadora declarada antes de construir y documentada en DESIGN.md.
R-38 PASS: datos comerciales del negocio sin valores ficticios; fixtures sintéticos aislados e identificados.
R-39 PASS: controles nuevos semánticos con nombres/foco, labels y estados; sin animación nueva; lang/título/zoom conservados.
R-40 PASS: sin nuevos medios remotos, fuentes, scripts bloqueantes ni métricas no medidas.
R-01 PASS: sin gradientes nuevos; se conserva el tratamiento original del editor.
R-04 PASS: micrófono existente identifica dictado; sin iconos decorativos nuevos.
R-06 PASS: tipografía del sistema original, encabezados pequeños por jerarquía.
R-07 PASS: sin patrones de fondo nuevos.
R-08 PASS: sin flechas de adorno nuevas; disclosures nativos comunican expansión.
R-09 PASS: sin insignias promocionales nuevas.
R-10 PASS: sin glassmorphism nuevo.
R-12 PASS: bordes estructurales y fondo original; sin sombras repetidas nuevas.
R-13 PASS: sin glow nuevo.
R-14 PASS: ninguna tarjeta promocional; filas de opciones corresponden a capacidades existentes.
R-19 PASS: sin animación decorativa; resultado responde a entradas válidas.
R-22 PASS: sin ilustraciones.
Liveliness diales PASS: 1/1/1 declarados y respetados.
Liveliness foco PASS: servicio, superficie y total al frente; revisión como acción principal.
Liveliness espacio PASS: rejilla compacta y separación secundaria de 10px.
Liveliness acento PASS: verde original; ámbar reservado a estimación.
Liveliness identidad PASS: cabecera, marca, cinco secciones, editor y formas reconocibles.
Liveliness dirección PASS: petición explícita y tokens originales; sin estilo alternativo.
C-1 PASS: misma aplicación con menos repetición, no nueva landing o producto.
C-2 PASS: acciones nuevas con comportamiento real comprobado; share se verifica sin entrega externa.
C-3 PASS: configuración y revisión contienen solo información del servicio/documento.
C-4 PASS: tres anchos, estados inválidos, cuota, recuperación y diálogo modal comprobados.
C-5 PASS: no se inventan precios de negocio, garantías o impuestos.
R-05 PASS: no se introduce hero, wizard ni dashboard.
R-11 PASS: radios existentes distinguen campos, panel y diálogo.
R-15 PASS: acciones concretas Revisar cotización, Guardar, Ver PDF y Usar interpretación.
R-16 PASS: retirada la afirmación de IA gratuita automática.
R-20 PASS: componentes pertenecen al cotizador original de Cotiq.
R-21 PASS: se conserva el tema original.
R-29 PASS: verde, neutros y señales semánticas existentes.
R-30 PASS: no se copia otra interfaz.
R-31 PASS: cada cambio reduce repetición o aclara datos efectivos del documento.
