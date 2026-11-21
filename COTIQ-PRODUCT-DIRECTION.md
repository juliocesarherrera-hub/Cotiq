# Cotiq: una dirección visual para aprobar

Estado: **propuesta, no rediseño aplicado**. Base comprobada `ca4137a`, rama `design/cotiq-direccion-producto`, recuperación `checkpoint/cotiq-cierre-ca4137a`. La corrección funcional de cliente se conserva aparte en `fd26bf9` y `checkpoint/cotiq-cliente-coherente`.

Abre [la propuesta local](http://127.0.0.1:5173/design-proposal/). La aplicación actual sigue en `/`. No se importó el prototipo desde App.jsx ni se reemplazaron las pantallas principales.

## Dirección recomendada: mesa de cotización

El trabajo empieza en una medida y termina en un documento. Esa relación organiza Cotiq: verde de marca para orientación y acciones, una zona de medición reconocible y papel blanco para leer el compromiso comercial. Se prioriza el trabajo reciente sobre indicadores administrativos. No se propone un ERP, un hero de marketing ni una nueva marca.

En escritorio, la medición y el documento comparten una superficie de trabajo con proporción 40/60 aproximadamente. En móvil, medida e importe preceden al documento; los datos que faltan se completan donde pertenecen. La revisión es una página legible, sin otro editor modal dentro. Las herramientas especializadas mantienen su acceso secundario. No se incluyen siete acordeones ni un formulario abierto de principio a fin.

La dirección conserva cabecera verde, marca y cinco destinos. Propone navegación inferior con cinco destinos en móvil para evitar que Licencia quede fuera del tramo visible de la navegación horizontal. Esto **no está aplicado** a Cotiq: es parte de la decisión visual a aprobar. La etiqueta móvil Cotizar corresponde al destino Cotizaciones, con nombre accesible completo.

## Auditoría del producto actual

Referencia: implementación local y capturas reales de esta rama, comparadas con las evidencias conservadas de ca4137a y versiones anteriores. No se atribuye a Vercel un aspecto que no se haya comprobado. Se recorrieron las cinco secciones y acceso/registro en navegador; el flujo del editor se ensayó con documentos sintéticos. Las compras y la creación con cuenta real licenciada no se ejecutaron.

| Área | Hallazgo | Respuesta propuesta |
|---|---|---|
| Cotizaciones | Indicadores financieros y varios accesos de creación anteceden al trabajo concreto | Una acción de crear y una lista de documentos legible, con cliente, servicio, estado e importe |
| Primer uso | Se explica un flujo ya conocido, pero no se resuelve primero la tarifa que falta | Estado inicial orientado a configurar servicio; mantener autenticación y licencia al crear documentos reales |
| Clientes | Escribir una búsqueda puede parecer asignar un nombre; no es lo mismo | Corrección mínima ya aplicada: selección o uso explícito como cliente nuevo; una sola cotización canónica |
| Catálogo | La biblioteca especializada y la lista de conceptos representan la misma tarifa en varios lugares | Servicio como unidad principal; configuración esencial junto a biblioteca y edición avanzada contextual |
| Mi Empresa | Formulario largo, con información opcional y perfil comercial mezclados | Identidad/contacto primero y vista del encabezado resultante; datos bancarios y avanzados conservados sin hacerlos obligatorios |
| Licencia | Presentación de compra domina frente a estado de acceso y condiciones reales | Estado de cuenta antes de las opciones; precios y activación seguirán procediendo del sistema existente |
| Acceso/registro | Controles correctos pero tratados como excepción visual y con contexto modal | Misma gramática de campos, errores y acciones; sin modificar autenticación, contraseña o consentimiento legal |
| Editor | Controles y explicaciones compiten con el documento; el cliente vive fuera de lo que verá el destinatario | Servicio, superficie e importe en una zona; cliente, partidas y evidencia dentro del documento |
| Alcance/condiciones | Textos repetidos y largos en el espacio de trabajo | Resumen confirmado y edición puntual; texto completo en revisión, sin mezclar exclusiones o garantía |
| Inspección | La ausencia de marcas no prueba buen estado | Estado desconocido explícito; una estimación mantiene advertencia aun con datos completos o firma |
| Voz | Puede interpretarse como requisito o promesa de IA | Acceso discreto; estado real del servicio; cotización manual independiente |
| Fotografías/adicionales | Descubrimiento depende de buscar una herramienta | Acciones junto a las partidas; miniaturas y conceptos aparecen solo al añadirlos |
| Revisión/guardado | Diálogo con desplazamiento interno y controles dispersos | Documento de lectura y cierre coherente: guardar, PDF y presentar al cliente |
| PDF | Motor A4 vectorial correcto; debe conservar coherencia de datos y no ser una segunda implementación financiera | Reutilizar el motor y sus funciones canónicas, sin rediseñarlo de nuevo por motivos cosméticos |
| Firma | Superficie amplia y evidencia de contenido ya funcionan; no deben confundirse con líneas en papel | Conservar el componente y el guardado previo, separar firma del emisor y aceptación personal del cliente |
| Errores/confirmaciones | Riesgo de saturar con avisos y de asociar verde a cualquier mensaje | Estado junto al control, error recuperable y confirmación específica, sin promesas no verificadas |
| Móvil | Menú horizontal parcialmente oculto y varios niveles de desplazamiento | Cinco destinos visibles, acciones en flujo, una sola zona de lectura; teclado físico pendiente de validar |

Evidencias actuales: `test-results/product-after-{first,quotes,clients,catalog,company,license,auth,register,editor,review,document}-{320,390,768,1440}.png`. Se inspeccionaron pantallas de escritorio y móvil; la matriz de capturas no sustituye una prueba de cada integración externa.

## Sistema visual propuesto

Los tokens están en `design-proposal/proposal.css` y gobiernan todas las vistas del prototipo.

| Token | Valor | Función |
|---|---|---|
| Marca | `#173c2b` | Cabecera, identidad y grandes números |
| Acción | `#087348` | Confirmar o continuar una tarea |
| Tinta | `#21372c` | Lectura principal |
| Texto secundario | `#566b5d` | Contexto legible, sin grises demasiado claros |
| Espacio de trabajo | `#f2f4f0` | Separar controles y documento |
| Papel | `#ffffff` | Contenido comercial |
| Borde de control | `#708879` | Entradas y botones reconocibles |
| Regla documental | `#c9d5ca` | Agrupar información sin repetir tarjetas |

Tipografía: Segoe UI / sistema, sin fuentes remotas. Cuerpo 16px, controles de entrada 16px, botones 14px, metadatos 12–13px, títulos 24–30px y medida 60–64px. Pesos y números tabulares distinguen jerarquía. No se redujo la tipografía de la aplicación actual. El pequeño aviso superior pertenece al prototipo, no al diseño productivo.

Espaciado base de 4px; pasos de 8/12/16/24/32px. Botones de 46–52px, campos de 48px y objetivos de iconos de al menos 44px. Controles con radio de 9px; documento con esquinas superiores casi rectas y remate de 12px; estados con 5px. No todos los elementos se convierten en píldoras.

Una elevación ligera distingue el papel. Filas de directorio y servicios usan ritmo y reglas, no tarjetas idénticas. Iconos Lucide existentes por continuidad semántica: documento, cliente, catálogo, empresa y licencia; no se añaden destellos o una identidad de iconos nueva. Verde para la acción; advertencias y errores conservan señal propia y texto explícito.

Motion: respuesta de 140ms en controles, sin entradas coreografiadas. `prefers-reduced-motion` elimina movimiento. Foco visible de 3px y etiquetas nativas. El contenido fluye a 320px sin zoom. La navegación móvil deja espacio inferior y solo se oculta al detectar reducción fuerte del viewport con entrada enfocada, no por enfocar con teclado de escritorio. Esto se comprobó como simulación de altura reducida, no como prueba física de teclado.

Contraste medido en 12 pares: tinta/papel 12.75:1; secundario/fondo 5.19:1; blanco/acción 5.91:1; secundario/superficie de medición 4.65:1; borde de control/papel 3.83:1. No se afirma una certificación WCAG completa.

## Interacciones y datos

- Si falta cliente, el documento ofrece directamente búsqueda y selección. Si ya existe, muestra nombre/contacto y Cambiar. No se escribe de nuevo en revisión.
- Servicio configurado y superficie preparan las partidas con `applyWaterproofTemplate`. Los importes usan `documentLineAmount`, `commercialDocumentData` y `commercialSummaryRows`, no una calculadora paralela.
- Una única tarifa de muestra está configurada. Los otros cuatro servicios no inventan precios y llevan al catálogo con estado explícito de demostración limitada.
- La tarifa del negocio y su formulario temporal no sustituyen silenciosamente la copia de una cotización anterior. Se probó cambiar tarifa/inclusiones/impuesto y volver a una muestra histórica con su tarifa anterior.
- El alcance aparece una vez y sus cambios son particulares del documento. El estado desconocido de la azotea no equivale a confirmación de buen estado.
- Adicionales se calculan solo al elegirlos; fotos muestran miniatura, borrado y carga. Una foto tardía no puede terminar en otro borrador aunque se repita su identificador de muestra.
- Revisión presenta contenido y acciones. Vigencia se modifica como borrador y requiere confirmación válida. Un valor pendiente o un cálculo inválido bloquea las acciones finales de la muestra.
- Los PDF de demostración usan el motor existente y se identifican como borradores. No se registran firmas ni aceptaciones desde la propuesta.

## Skills realmente usadas y decisiones de criterio

| Skill | Disponibilidad comprobada | Aplicación |
|---|---|---|
| Frontend Design | `.agents/skills/frontend-design/SKILL.md`, leído | Dirección medición/documento, portada de trabajo reciente, composición distinta por tarea; no cinco propuestas superficiales |
| Apple Design | `.agents/skills/apple-design/SKILL.md` y referencias HIG leídas | `entering-data.md`, `buttons.md`, `modality.md`: reutilizar datos, acciones claras y reducir navegación modal |
| AntiSlop Core/UI | `.codex/skills/antislop*/SKILL.md`, lectura local | DURING por instrucción explícita; dirección antes de construir, crítica y gate, sin métricas o promesas comerciales inventadas |
| AntiSlop Layoutmobile | Ruta local leída | Reflujo a 320/390/768/1440, campos legibles y objetivos táctiles |
| AntiSlop Code | Ruta local leída | Alcance de comentarios; no se presenta como auditor de lógica ni se usa para modificar código ejecutable bajo sus reglas |
| Web Design Guidelines | Skill y `references/command.md` leídos | Nombres accesibles, etiquetas, foco, estados y navegación real |
| Thermos | Instalación global 0.1.3 leída explícitamente | Dos subagentes con el mismo diff/contexto y sus dos rúbricas; hallazgos corregidos y cierre estático |

Se utiliza la instalación local llamada Frontend Design; sus metadatos no se usan como prueba independiente de autoría de Anthropic. No se instaló nada ni se afirmó que Thermos estuviera cargado automáticamente.

Conflictos resueltos: conservar iconos familiares prima sobre cambiar de librería para evitar un supuesto estilo genérico; principios Apple se traducen a web, sin copiar su interfaz o imponer tamaños nativos sobre el criterio del usuario; una sola superficie de firma real se conserva donde aporta foco, en vez de prohibir toda modalidad. Los controles de seguridad y el carácter preliminar priman sobre ocultar campos para aparentar rapidez.

## Qué se puede probar en la propuesta

Ruta `http://127.0.0.1:5173/design-proposal/`, con `?view=` para quotes, editor, review, clients, catalog, company, license, access, components, empty y client. Son 11 vistas; navegación del prototipo por historial y enlaces reales.

Se puede crear un borrador de muestra, escribir superficie, elegir cliente, editar alcance, marcar inspección, añadir adicional/foto y revisar/exportar el PDF. Catálogo permite cambiar la tarifa de muestra. Mi Empresa actualiza solo memoria. Acceso no envía credenciales, Licencia no activa pagos y la vista de cliente no registra una firma. Herramientas avanzadas se muestran como accesos previstos, con límite explícito, y siguen funcionando en la aplicación actual.

**No es otra aplicación como destino final.** Es un artefacto de aprobación que no importa App.jsx, no llama a `/api`, no escribe almacenamiento, no migra documentos y no se incluye en la compilación principal. La adopción posterior debe usar componentes compartidos y conservar las capacidades actuales; no copiar este prototipo como un segundo producto.

La propuesta inicial de este informe no fue aprobada. La revisión posterior del espacio de trabajo, con documento de solo lectura y recorrido de firma en memoria, está en [WORKSPACE-REVIEW.md](design-proposal/WORKSPACE-REVIEW.md). Las capturas siguientes se conservan como evidencia anterior.

## Capturas para decidir

| Pantalla | Escritorio | Celular |
|---|---|---|
| Cotizaciones | [Ver](test-results/proposal-quotes-1440.png) | [Ver](test-results/proposal-quotes-390.png) |
| Editor | [Ver](test-results/proposal-editor-1440.png) | [Ver](test-results/proposal-editor-390.png) |
| Revisión | [Ver](test-results/proposal-review-1440.png) | [Ver](test-results/proposal-review-390.png) |
| Acciones de revisión móvil | Vista completa anterior | [Ver](test-results/proposal-review-actions-390.png) |
| Clientes | [Ver](test-results/proposal-clients-1440.png) | [Ver](test-results/proposal-clients-390.png) |
| Catálogo | [Ver](test-results/proposal-catalog-1440.png) | [Ver](test-results/proposal-catalog-390.png) |
| Mi Empresa | [Ver](test-results/proposal-company-1440.png) | [Ver](test-results/proposal-company-390.png) |
| Licencia | [Ver](test-results/proposal-license-1440.png) | [Ver](test-results/proposal-license-390.png) |
| Acceso | [Ver](test-results/proposal-access-1440.png) | [Ver](test-results/proposal-access-390.png) |
| Registro visual, sin envío | [Ver](test-results/proposal-register-1440.png) | [Ver](test-results/proposal-register-390.png) |
| Componentes | [Ver](test-results/proposal-components-1440.png) | [Ver](test-results/proposal-components-390.png) |

Capturas reales en 320/390/768/1440, escala de página 1. En móvil se entrega el viewport real; el documento continúa al desplazar, sin una captura larga que coloque artificialmente la barra fija en mitad de la imagen. [PDF de demostración](output/pdf/cotiq-direccion-muestra.pdf). Todos los nombres, tarifas y condiciones son sintéticos y están identificados como muestra.

## Validación y límites

`check-client-consistency.mjs`: 4 anchos, selección, captura, cambio particular, PDF, vista cliente, guardado, duplicación, recuperación y directorio/histórico intactos. La pérdida al seleccionar explícitamente no se reprodujo en la base; el alcance exacto de la corrección está en [CLIENT-CONSISTENCY-VALIDATION.md](CLIENT-CONSISTENCY-VALIDATION.md).

`check-design-proposal.mjs`: 11 vistas × 4 anchos sin overflow; cero solicitudes API y centinela de almacenamiento intacto. Caso automatizado de servicio, 60m², cliente y adicional hasta revisión: **8 operaciones**, aproximadamente 0.2 segundos de automatización en estas ejecuciones. Excluye abrir el editor, escritura/lectura humanas, configurar negocio, foto, inspección, vigencia y PDF. No es comparable directamente con el ensayo anterior de 12 acciones que incluía otras tareas; no demuestra la meta humana de 30 segundos.

Además: vigencia inválida y confirmación 12; foto correcta/eliminación y foto tardía de otro borrador; tarifa 125 de prueba, solo mano de obra e impuesto 16% de prueba calculan $8,700 para 60m²; volver a muestra anterior conserva tarifa 100 e impuesto 8.5%. Espacio reducido a 430px con superficie enfocada, sin navegación sobre el campo. No es prueba física de teclado.

`npm test`: 64 aprobadas. Regresión de editor, almacenamiento y aceptación en cuatro anchos aprobada; conserva borradores, cancelación, firmas y preliminares. Compilación principal y compilación aislada correctas. Lint sin errores y cinco avisos preexistentes. La compilación aislada advierte sobre directivas `use client` de Lucide, sin fallo; la principal mantiene su aviso del chunk PDF heredado. Contraste: 12 pares de propuesta aprobados.

Thermos encontró en el prototipo vigencia sin confirmación, textos de inclusiones/impuesto fijos y una foto tardía sin destino estable; se corrigieron y se probaron. Ambos revisores cerraron los hallazgos. Las revisiones fueron estáticas; navegador y capturas corresponden al agente principal. No se presenta un diagnóstico previo como revisión Thermos de un diff nuevo.

Pendientes: prueba de campo con trabajadores y objetivo 30s, teclado/cámara/micrófono físicos, cuenta real licenciada, pagos/WhatsApp y revisión jurídica de suficiencia de evidencia. Ninguno se simuló como exitoso. PostgreSQL local aislado comprobado; no se utilizó configuración remota heredada, no se modificó JARVIS ni se publicó.

## Punto único de aprobación

La decisión es sobre esta dirección: composición medición/documento, sistema de componentes, jerarquía, navegación propuesta y tratamiento de revisión. No se solicita elegir cada color. Tras aprobación: extraer componentes compartidos, adoptar la estructura por etapas con checkpoints y reejecutar regresión de datos/cálculos/PDF/aceptación. No cambiar arquitectura comercial ni autenticación por motivos visuales.

**La implementación general queda detenida hasta recibir aprobación del usuario.**

## Gate AntiSlop de entrega

Ejecutado por el agente principal sobre la corrección de cliente y la propuesta aislada. Evidencia específica: 44 combinaciones vista/ancho más registro, recorrido interactivo, PDF, teclado/viewport reducido, contraste y centinela de almacenamiento. Los límites funcionales del prototipo están visibles y no se presentan como capacidades ya implementadas en la aplicación.

Alcance: interfaces modificadas, recorridos registrados y documentos sintéticos; no certifica servicios externos ni todas las combinaciones de datos heredados.

- R-02 PASS: textos nuevos sin raya larga; títulos y mensajes revisados.
- R-03 PASS: capturas y recorrido sin overflow en 320/390/768/1440.
- R-17 PASS: no se añaden estadísticas de clientes o rendimiento; tiempos identificados como automatizados.
- R-18 PASS: no se añadieron testimonios.
- R-23 PASS: marca y navegación existentes; imágenes de ejemplo identificadas como sintéticas.
- R-24 PASS: los cinco destinos existentes abren su sección en navegador.
- R-25 PASS: 12 pares de contraste de la propuesta comprobados; 24 pares previos del sistema conservado.
- R-26 PASS: controles modificados conectados a acciones reales; recorrido y herramientas registrados.
- R-27 PASS: vacíos, cuota fallida, preparación de fotos y errores de lectura comprobados.
- R-28 PASS: no se añadió FAQ de relleno.
- R-32 PASS: foco visible y controles nativos de la propuesta; Escape, Tab y restauración de diálogos comprobados en la regresión de la aplicación conservada.
- R-33 PASS: cambios escritos en fuentes mediante parches; scripts de pruebas no reescriben la aplicación.
- R-34 PASS: no existe nuevo selector de temas ni modo oscuro añadido.
- R-35 PASS: aplicación ejecutada, build y recorridos de controles modificados registrados; integraciones externas pendientes declaradas.
- R-36 PASS: la propuesta no añade afirmaciones de seguridad, popularidad, identidad o rendimiento sin pruebas; no promete la meta humana de 30s.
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
- Liveliness/espacio PASS: medición/documento en dos columnas cuando caben; flujo móvil con espacio reservado para navegación, sin CTA fijo sobre los campos.
- Liveliness/acento PASS: verde para acción principal y selección, neutros para lectura.
- Liveliness/motivo PASS: cabecera verde y tratamiento tipográfico de medición/documento repetidos.
- Liveliness/Design Read PASS: dirección y decisiones registradas en el sistema de diseño antes del cierre visual.
- C-1 PASS: decisiones justificadas en el sistema propuesto de este documento; el sistema actual no se sobrescribió sin aprobación.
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
