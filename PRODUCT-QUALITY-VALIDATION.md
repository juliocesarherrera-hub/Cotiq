# Perfeccionamiento integral: evidencias y límites

Fecha: 21 de noviembre de 2026. Referencia comprobada: rama `refine/cotiq-editor-equilibrado`, commit `9378e30`, limpia al comenzar. Rama de trabajo: `polish/cotiq-producto-documentos`.

Recuperaciones: `checkpoint/cotiq-equilibrado-9378e30` antes de editar y `checkpoint/cotiq-documentos-a4` en el hito funcional `2ac3c44`. No se usó reset destructivo ni se publicaron cambios.

## Auditoría inicial y respuesta

| Hallazgo de la referencia | Mejora implementada |
|---|---|
| Estilos y tamaños diferentes entre editor y módulos | Sistema compartido de colores, controles, foco, tipografía y estados |
| Acceso a revisión repetido | Acceso contextual según viewport y visibilidad |
| Formularios sin etiquetas asociadas o foco coherente | Etiquetas de empresa/directorio, ModalSurface y cierre/restauración |
| Búsquedas vacías sin explicación | Estados vacíos y sin resultados en directorio y catálogo |
| Mensajes de guardado anteriores a verificar almacenamiento | Verificación y error que conserva datos en cliente, concepto y empresa |
| Afirmaciones no verificadas de SSL/RLS y popularidad | Texto de almacenamiento local y capacidades existentes, sin esas afirmaciones |
| PDF dependiente del viewport y encabezado móvil superpuesto | PDF vectorial A4 independiente de pantalla |
| Textos de relleno presentados como información comercial | Borrador explícito con datos pendientes; no emisión completa con placeholders |
| Folio interno largo, firmas vacías y subtotales repetidos | Folio comercial, aceptación opcional y desglose condicional compartido |
| Exportación por imagen poco adecuada para texto/paginación | Texto seleccionable, encabezados medidos y páginas controladas |

La referencia visual es el código local 9378e30 capturado antes de cambios. No se atribuyó a producción un aspecto que no se hubiera comprobado.

## Funcionalidad y conservación

Identidad, cabecera, logotipo, cinco secciones, catálogo, clientes, fotografías, texto/voz, herramientas avanzadas, margen, firmas, recibos, PDF y documentos permanecen. Los cinco servicios especializados no reciben precios comerciales por defecto.

`server/`, configuración de Vite, variables de entorno, `quote-totals.js`, `waterproofing.js` y `roof-model.js` no tienen cambios frente a la base. Se compararon de forma textual `applyAccountSnapshot`, `handleAuthSubmit`, `handleMercadoPagoPayment`, `handleCreateNewQuote` y `handleLogout`: idénticos. No se alteraron autorización, consumo de créditos ni reglas de cobro.

Las cotizaciones nuevas tienen folio comercial y copia del emisor como metadatos opcionales del documento existente. No hay nuevas tablas, migraciones, claves de almacenamiento ni reasignación de propietarios. Los archivos históricos se leen como antes; si no contienen datos comerciales suficientes, su nueva presentación se identifica como borrador. No se reconstruyen datos históricos desconocidos ni se afirma que un documento antiguo sin snapshot conserve un emisor que nunca guardó.

El folio se valida contra documentos de este navegador. Una cotización debe estar guardada con su folio antes de exportarse como completa. Se vuelve a comprobar duplicidad contra almacenamiento al exportar. No es una numeración fiscal ni una garantía global entre negocios/dispositivos.

Datos incompletos pueden permanecer en borrador. Los controles financieros originales siguen impidiendo emitir cálculos inválidos o servicios sin tarifa confirmada. La nueva validación comercial no interpreta un precio vacío como cero, ni presenta NaN/Infinity como importes confirmados. Un cero escrito explícitamente sigue siendo un valor permitido. Las cantidades/precios y redondeos históricos no se reescriben.

## Validaciones ejecutadas

| Comprobación | Resultado |
|---|---|
| `npm test` | 60/60 aprobadas; el intento restringido con EPERM se repitió con permiso de ejecución y pasó |
| `npm run build` | Compilación correcta; advertencia de tamaño de un chunk heredado de PDF |
| `npm run lint` | Cero errores; cinco avisos previos de pureza/efecto en App.jsx |
| Contraste | 22 combinaciones aprobadas |
| Capturas y navegación | 320, 390, 768 y 1440px, sin overflow horizontal |
| Configuración real de servicio | Tarifa, inclusiones, impuesto, vigencia y adicional configurados por UI |
| Superficie | 60m²; importe inmediato con tarifa sintética confirmada |
| Cliente | Búsqueda y selección; directorio nuevo con cuota fallida y reintento |
| Adicional | Unidad ml y cantidad; total actualizado sin duplicar partidas |
| Fotografía | Adjuntar, visualizar, persistir y generar PDF |
| Inspección | Marcar filtraciones produce estimación preliminar |
| Guardar/recuperar | Dos partidas, foto, cliente, condiciones y superficie recuperados tras recarga |
| Histórico sintético | Objeto completo conservado por igualdad antes/después |
| Herramientas | Edición manual, margen, ajustes, firmas y conversión de recibo ida/vuelta abiertas/probadas |
| Texto local | Instrucción de superficie interpretada con revisión previa; descartada sin API de IA |
| Firma | Trazo de emisor comprobado por píxel al escalar canvas en los cuatro anchos |
| Fallos de almacenamiento | Clientes, catálogo y empresa no anuncian éxito; datos de formulario conservados |
| Guardado diferido | Componente Review aislado: campos bloqueados durante espera y confirmación borrada al editar |
| SVG existente | Logo exportado tras conversión temporal, original sin cambiar |

Los tests usan contextos de Chromium desechables y datos sintéticos. No se leyeron ni modificaron los documentos personales del navegador del usuario. El ensayo aislado de Review usa un callback local diferido para probar UI; no simula una cuenta ni una autenticación exitosa.

Las pruebas empiezan con un borrador sintético ya almacenado, editado por las rutas existentes. Crear un documento sin sesión sigue abriendo autenticación; no se concedieron licencias o créditos para probar la aplicación. No se afirma haber emitido una cotización nueva con una cuenta real licenciada.

## Medición del recorrido

El script `check-product-workflow.mjs` registra 14 acciones para configurar una plantilla con vigencia y un adicional, una sola vez. Después registra 12 acciones para servicio, superficie, cliente, condición de inspección, adicional, fotografía y revisión. No incluye guardar/exportar en ese conteo ni las pruebas complementarias posteriores.

El caso equivalente de composición anterior también requería 12 acciones: no se afirma una reducción nueva de clicks. Los JSON de ejecución registran tiempo automatizado real entre selección y revisión, inferior a un segundo en estas ejecuciones, sin tiempo de escritura humana, lectura o trabajo de campo. **Esto no demuestra la meta de 30 segundos con un trabajador.** La meta requiere una prueba de usabilidad con personas y datos ya configurados.

En móvil se comprobó `inputmode=decimal` y una ventana reducida a 430px con el campo de superficie enfocado: queda por debajo de la cabecera y dentro del área visible. Eso simula espacio reducido, no un teclado virtual físico. Se probó la composición táctil emulada; quedan pendientes dispositivos reales.

## Documentos generados y revisados

| Ejemplo sintético | Páginas | Total | Archivo |
|---|---:|---:|---|
| Cotización completa con una imagen | 1 | $6,781.25 | [PDF](output/pdf/cotiq-terminada.pdf) |
| Estimación preliminar con inspección | 1 | $6,781.25 | [PDF](output/pdf/cotiq-preliminar.pdf) |
| Cotización extensa con 50 conceptos y condiciones largas | 8 | $22,794.55 | [PDF](output/pdf/cotiq-extensa.pdf) |

Tarifas, impuesto 8.5%, nombres y evidencia visual son sintéticos y están identificados como prueba. No representan precios de Querétaro ni condiciones de un negocio real. No se investigaron referencias de precios.

`check-commercial-pdf.mjs` verifica A4, texto seleccionable, contenido final, totales y límites de coordenadas en todas las páginas. Se renderizaron las páginas con PDF.js y fuentes estándar para inspección visual. Se revisaron encabezado, tabla, total, fotografía, condiciones, continuaciones y aceptación. Se probó además alcance largo con una sola foto y emisor largo para evitar el problema de columna estrecha o encabezado superpuesto. Los SVG se comprobaron en exportación de navegador.

Los PDF ya no dependen del ancho del dispositivo. No se incluyen “NOMBRE DE TU EMPRESA”, “Cliente no especificado” o “En sitio” como datos definitivos. Los espacios de firma solo aparecen si existe firma o se solicitan explícitamente. El QR de CLABE sigue como opción explícita del proveedor externo existente; no se verificó su servicio en vivo ni se realizaron pagos.

## Capturas comparables

| Vista | Antes | Después |
|---|---|---|
| Primer acceso, escritorio | [Ver](test-results/product-before-first-1440.png) | [Ver](test-results/product-after-first-1440.png) |
| Editor, escritorio | [Ver](test-results/product-before-editor-1440.png) | [Ver](test-results/product-after-editor-1440.png) |
| Editor, móvil | [Ver](test-results/product-before-editor-390.png) | [Ver](test-results/product-after-editor-390.png) |
| Clientes | [Ver](test-results/product-before-clients-1440.png) | [Ver](test-results/product-after-clients-1440.png) |
| Catálogo | [Ver](test-results/product-before-catalog-390.png) | [Ver](test-results/product-after-catalog-390.png) |
| Mi Empresa | [Ver](test-results/product-before-company-390.png) | [Ver](test-results/product-after-company-390.png) |
| Licencia | [Ver](test-results/product-before-license-390.png) | [Ver](test-results/product-after-license-390.png) |
| Acceso | [Ver](test-results/product-before-auth-390.png) | [Ver](test-results/product-after-auth-390.png) |
| Revisión | [Ver](test-results/product-before-review-390.png) | [Ver](test-results/product-after-review-390.png) |
| Documento móvil | [Ver](test-results/product-before-document-390.png) | [Ver](test-results/product-after-document-390.png) |

Registro: [captura nueva](test-results/product-after-register-390.png). Hay capturas adicionales de todas estas vistas en 320/390/768/1440. Los archivos generados viven en `test-results` y `output/pdf`, ignorados por Git y disponibles localmente.

## Skills y Thermos

Las decisiones de Frontend Design, Apple Design, AntiSlop UI/Layoutmobile y Web Design Guidelines están descritas en [el sistema de diseño](COTIQ-DESIGN-SYSTEM.md), con criterios concretos y referencias. AntiSlop DURING se aplicó durante el trabajo, no solo al final.

Thermos se invocó mediante lectura explícita de la instalación 0.1.3 y de ambas rúbricas. Dos revisores de Codex recibieron el mismo diff y contexto frente a 9378e30. Se corrigieron: precio vacío como cero, reserva de folio, acoplamiento de validación al texto, altura de encabezado, SVG existente, confirmación de guardado obsoleta y columna estrecha al continuar condiciones largas. Calidad cerró sus hallazgos; seguridad/corrección cerró sus cuatro P2 mediante revisión estática. Los revisores no ejecutaron las pruebas finales de navegador: esas comprobaciones las ejecutó el agente principal. No se afirma carga automática del plugin ni certificación de toda la aplicación.

La regresión de Cotizar en Clientes se corrigió: abre directamente el editor; únicamente eliminar pide confirmación. La cancelación conserva los datos. También se comprobaron imágenes corruptas y una lectura diferida al cambiar de cotización: se comunica el error y no se adjunta la imagen al documento distinto. La preparación muestra estado de carga, sin éxito anticipado.

## Protección y pendientes

## AntiSlop: gate de entrega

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

## Protección y pendientes de entorno

`npm run check:local` confirmó configuración aislada en 127.0.0.1:55432. Se detectó configuración remota potencialmente productiva en el archivo heredado y no se utilizó para arrancar backend. No se importó servidor, ejecutó migración, conectó a producción ni modificó JARVIS/configuración global. Playwright se importó en lectura desde su instalación existente. jsPDF 4.2.1 ya estaba instalado con html2pdf; se declaró directamente sin actualizarlo ni descargar otra versión.

Pendientes de validación externa: trabajo de campo y meta de 30s, teclado/micrófono/cámara físicos, entrega real de archivo por WhatsApp, cuenta real licenciada y proveedor QR. No se probaron compras ni cuentas de producción. La numeración sigue siendo local, sin coordinación multiusuario entre dispositivos. Los archivos especializados de la versión antigua conservan su consulta/exportación compatible, sin migración silenciosa al nuevo modelo.

El documento no es CFDI ni una certificación legal. Impuestos, garantías, vigencia y compromisos deben confirmarse por el negocio y revisarse con sus asesores cuando corresponda; no se inventaron requisitos fiscales o jurídicos.

## Prueba local

En VS Code, abre esta carpeta y usa `npm run check:local`. Con el entorno ya preparado, `npm run dev` inicia Vite y API aislada; abre `http://127.0.0.1:5173/`. Conserva el alias habitual (`localhost` o `127.0.0.1`) para consultar el mismo almacenamiento. Si los servidores ya están activos, recarga; no arranques una segunda instancia ni uses `npm start` con la configuración remota.

```powershell
$env:COTIQ_PLAYWRIGHT_MODULE='C:/Users/julio/Desktop/Jarvis/node_modules/playwright/index.mjs'
$env:COTIQ_PRODUCT_VERSION='after'
node scripts/check-product-design.mjs
node scripts/check-product-workflow.mjs
node scripts/check-product-edge-cases.mjs
node scripts/check-commercial-pdf.mjs
npm test
npm run build
npm run lint
```
