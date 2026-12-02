# Editor continuo: validación local

Fecha: 20 de noviembre de 2026. Rama `refine/cotiq-editor-continuo`; base limpia `a81ca2f`; punto de recuperación verificable `checkpoint/cotiq-documento-vivo-a81ca2f`. No se sobrescribieron cambios previos.

## Resultado

Cliente buscable y editable en línea; alcance visible y editable; inspección sin asumir buen estado; adicionales con cantidades directamente en el documento; fotografías con miniaturas y eliminación. Los controles secundarios tienen borde, foco y objetivos táctiles. Voz, condiciones comerciales y herramientas avanzadas conservan un único panel contextual. La revisión final sigue siendo una confirmación separada.

Se conservan cabecera, logotipo, navegación, módulos, documentos, reglas financieras, tarifas congeladas y capacidades avanzadas. No se modificaron backend, autenticación, créditos, pagos, licencias, variables de entorno ni generación del PDF. No se publicaron cambios. Los ensayos usaron contextos de navegador desechables y datos sintéticos; no se leyó el almacenamiento personal del navegador.

## Recorrido real comparado

Una acción significa click, selección, campo completado o archivo elegido; no cuenta caracteres ni desplazamientos. Mismo caso antes/después: abrir un borrador sintético existente, servicio, superficie, cliente guardado, nuevo cliente, alcance, inspección, adicional, foto y revisión. No es una medición de segundos ni una emisión nueva con licencia.

| Tarea | a81ca2f | Actual |
|---|---:|---:|
| Abrir borrador | 1 | 1 |
| Elegir servicio | 1 | 1 |
| Introducir superficie | 1 | 1 |
| Seleccionar cliente guardado | 2 | 2 |
| Nuevo cliente con nombre y teléfono | 4 | 3 |
| Editar alcance | 3 | 2 |
| Indicar filtraciones | 3 | 1 |
| Adicional lineal y cantidad | 4 | 2 |
| Adjuntar fotografía | 2 | 2 |
| Revisar | 1 | 1 |
| **Total** | **22** | **16** |

Aperturas de ventana: **6 → 1**, excluyendo duplicación técnica del efecto en React Strict Mode. Guardar opcionalmente un cliente en la biblioteca y otras pruebas complementarias no forman parte del conteo. La búsqueda de clientes añade capacidad aunque mantiene dos acciones. En móvil las tareas directas implican desplazarse por el documento; no se afirma haber eliminado ese desplazamiento.

## Pruebas ejecutadas

- `npm test`: 52/52, incluidos cuatro casos nuevos de almacenamiento de clientes. Céntimos, impuestos, adicionales, cantidades inválidas, tarifas ausentes, documentos históricos y fallos de escritura cubiertos.
- `npm run build`: correcto; persisten avisos de tamaño y de importación estática/dinámica de html2pdf.
- `npm run lint`: cero errores, cinco avisos preexistentes de pureza/efecto en App.jsx.
- Navegador Chromium real a 1440 y 390px: recorrido completo, búsqueda con Enter, selección/autocompletado, nuevo cliente, error de cuota y reintento, alcance, inspección, adicionales, fotografía/eliminación/reincorporación, revisión, guardado y recuperación.
- Teclado: Tab/Shift+Tab dentro de revisión, Escape, foco restaurado al cerrar paneles, al elegir cliente, al cancelar búsqueda y al eliminar/agregar adicionales. Ajuste financiero conservado tras cerrar y reabrir el panel. Sin paneles superpuestos.
- Adicionales m², ml, pieza y fijo: total sintético 7,388.85; al pasar de 60 a 61m², 7,502.78. Cantidad cero bloquea revisión; cinco líneas guardadas sin duplicación. Caso simple con adicional: 6,781.25 incluyendo impuesto sintético 8.5%. Estos valores son pruebas, no tarifas comerciales.
- Documento histórico sintético preservado por igualdad del objeto completo; condiciones y precios históricos independientes del catálogo. Cliente previo conservado al guardar uno nuevo.
- Texto interpretado exige revisar antes de aplicar. Sin llamadas a generación remota, pagos ni consumo de créditos. Crear una cotización sin sesión sigue solicitando autenticación. No se simuló una sesión ni se concedieron permisos.
- Capturas reales 320, 390, 768, 1024 y 1440px sin desbordamiento horizontal. Script de contraste existente: 17 combinaciones válidas; los controles nuevos reutilizan esos colores.

Reproducción, con servidores locales activos y Playwright ya instalado:

```powershell
$env:COTIQ_PLAYWRIGHT_MODULE='C:/Users/julio/Desktop/Jarvis/node_modules/playwright/index.mjs'
$env:COTIQ_EDITOR_VERSION='after'
$env:COTIQ_WORKFLOW_WIDTH='390'
node scripts/check-continuous-editor.mjs
```

Repetir con ancho 1440. Se importa Playwright sin modificar JARVIS. `before` requiere servir la referencia a81ca2f, no la interfaz nueva. El script de comparación PDF usa la referencia local en 5175 y la actual en 5173; no inicia backend.

## Capturas y PDF

- Antes: [escritorio](test-results/continuous-before-1440.png), [móvil](test-results/continuous-before-390.png).
- Después: [escritorio](test-results/continuous-final-1440.png), [móvil](test-results/continuous-final-390.png).
- Panel avanzado: [escritorio](test-results/continuous-panel-desktop.png), [móvil](test-results/continuous-panel-mobile.png).
- [PDF de comparación en escritorio](test-results/pdf-reference-continuous-1440.pdf), datos sintéticos.

La generación y los importes del PDF se comprobaron realmente. Existe una colisión de encabezado al exportar desde viewport móvil con nombre empresarial largo y estimación preliminar. Se reprodujo en a81ca2f y en la versión actual con idénticos datos: ambos PNG renderizados tienen SHA256 `492039AE194A592D671B68FE757FA96A956DED814FEBEC62B2FA68C43113537D`. Es un problema preexistente, pendiente; no se cambió el PDF por instrucción de alcance. Desde escritorio el encabezado del mismo documento es legible.

Las imágenes y archivos de ensayo están en `test-results`, ignorado por Git, disponibles localmente. La referencia aislada `.local-dev/baseline-a81` permite reproducir la comparación sin restauraciones destructivas.

## Revisión Thermos explícita

Leídos SKILL.md y ambas rúbricas de la instalación global 0.1.3 indicada en AGENTS.md. Dos revisores Codex separados examinaron el mismo diff y contexto: seguridad/corrección y calidad/mantenibilidad. Se corrigieron pérdidas de foco y ambigüedad al guardar copias de clientes; regresiones de teclado comprobadas. Resultado final: sin hallazgos materiales pendientes en el diff revisado. Esto es una invocación mediante lectura explícita, no carga automática ni certificación de todo el producto.

## Límites

Pendientes: micrófono físico, teclado virtual/dispositivo real, entrega de archivos por WhatsApp, emisión nueva con una cuenta y licencia reales y corrección del encabezado PDF móvil preexistente. No se afirma haber probado esas capacidades. La meta de 30 segundos requiere medición con trabajadores. No se alteraron permisos para probarla.

## AntiSlop: Delivery Gate

Alcance: componentes nuevos/modificados del editor, no todos los módulos históricos ni el defecto PDF preexistente documentado. DURING por instrucción de sesión. Dirección previa: superficie continua, controles directos y documento lateral; ENERGY 1 / RHYTHM 2 / MOTION 1.

R-02 PASS: textos nuevos sin raya larga.
R-03 PASS: capturas y comprobación de ancho a 320/390/768/1024/1440.
R-17 PASS: métricas 22/16 provienen del recorrido registrado; no promesa temporal.
R-18 PASS: sin testimonios.
R-23 PASS: marca/navegación conservadas; imágenes de prueba identificadas como sintéticas.
R-24 PASS: navegación existente conservada, sin rutas públicas nuevas.
R-25 PASS: colores comprobados por script de contraste, reutilizados en controles nuevos.
R-26 PASS: selección, edición, eliminación, guardado y revisión ejecutados en navegador.
R-27 PASS: lista vacía, cantidad inválida y almacenamiento fallido tienen respuesta visible; no nuevo proceso remoto de carga.
R-28 PASS: no FAQ nueva.
R-32 PASS: Tab, Enter, Escape y restauración de foco comprobados.
R-33 PASS: componentes y CSS escritos como código fuente; scripts son verificaciones.
R-34 PASS: no selector de tema añadido.
R-35 PASS: compilación y recorridos registrados; límites físicos explícitos arriba.
R-36 PASS: no afirmaciones de seguridad o rendimiento inventadas.
R-37 PASS: dirección y diales documentados en DESIGN.md.
R-38 PASS: datos sintéticos solo en contextos de prueba, no semillas comerciales.
R-39 PASS: controles nativos con etiquetas, foco visible, objetivos táctiles y reduced-motion; sin bloquear zoom.
R-40 PASS: sin nuevo medio de producción ni script externo; miniaturas usan contenedor existente.
R-01 PASS: sin degradados o brillos nuevos.
R-04 PASS: iconos existentes representan cliente, foto, nota y edición; no decoración de IA.
R-06 PASS: tipografía de sistema conserva identidad y lectura numérica.
R-07 PASS: sin patrones decorativos.
R-08 PASS: flecha existente de revisión comunica progresión al documento.
R-09 PASS: estado de inspección representa una condición real, no marketing.
R-10 PASS: sin vidrio añadido.
R-12 PASS: una sombra distingue papel; controles planos.
R-13 PASS: sin glow.
R-14 PASS: tareas en secciones continuas, no tarjetas uniformes.
R-19 PASS: feedback discreto acorde con MOTION 1.
R-22 PASS: sin ilustraciones genéricas.
Diales PASS: ENERGY 1 / RHYTHM 2 / MOTION 1 explícitos y coherentes con capturas.
Foco visual PASS: superficie e importe principales.
Espacio PASS: reglas separan tareas, documento conserva su jerarquía.
Acento PASS: verde reservado a acción y selección; ámbar a inspección.
Motivo PASS: regla verde del documento y cabecera original.
Design Read PASS: dirección de continuidad definida antes de implementar.
C-1 PASS: decisiones justificadas en DESIGN.md.
C-2 PASS: comportamiento verificado de controles modificados.
C-3 PASS: cada sección corresponde a una tarea de cotización.
C-4 PASS: recorridos de teclado y cinco anchuras sin ruptura del editor.
C-5 PASS: límites y procedencia de métricas explícitos.
R-05 PASS: composición de trabajo/documento, sin plantilla de landing.
R-11 PASS: radios diferenciados de inputs, acciones y papel.
R-15 PASS: acciones concretas como Editar alcance y Revisar cotización.
R-16 PASS: sin promesas de IA automática o gratuita.
R-20 PASS: cabecera, paleta y estructura reconocibles de Cotia.
R-21 PASS: modo claro existente conservado.
R-29 PASS: paleta existente verde/neutros y ámbar de advertencia.
R-30 PASS: continuidad de Cotia, no clon de otro producto.
R-31 PASS: razones de composición, color, controles y tipografía escritas en DESIGN.md.
