# Sistema de diseño de Cotiq

Dirección aplicada en `polish/cotiq-producto-documentos`, desde `9378e30`. Producto: cotizaciones de impermeabilización residencial en Querétaro. La marca, cabecera verde y cinco secciones se conservan. El centro del producto es medir, revisar y entregar un documento confiable.

## Criterio visual

ENERGY 1 / RHYTHM 2 / MOTION 1. Una superficie de trabajo tranquila junto a un documento con jerarquía editorial. La personalidad procede del verde original, la medición grande y la regla del documento. Sin tipografías descargadas, ilustraciones, gradientes decorativos ni nuevas bibliotecas de diseño.

## Tokens y proporciones

Implementación compartida: `src/product-system.css`, sobre los componentes originales. Los estilos del documento están aislados en `src/commercial-document.css`; el PDF vectorial tiene medidas físicas propias en `src/commercial-pdf.js`.

| Rol | Valor | Uso |
|---|---|---|
| Marca | `#173C2B` | Cabecera, regla del documento, selección |
| Acción | `#087348` | Acción principal, foco y confirmación |
| Tinta | `#20352A` | Texto principal |
| Secundario | `#52665E` | Apoyo legible, no texto gris tenue |
| Fondo | `#F3F6F4` | Espacio de trabajo |
| Papel | `#FFFFFF` | Documento y formularios |
| Medición | `#E5EEE8` | Superficie y cantidades |
| Borde de campo | `#708879` | Reconocimiento de controles |
| Separador | `#C7D8CD` | Agrupación de contenido, no borde de input |
| Aviso | `#68420B` / `#FFF2D6` | Inspección o datos pendientes |
| Error | `#932B2B` | Error que requiere intervención |

Contraste ejecutado: tinta/papel 13.09:1, secundario/papel 6.14:1, secundario/fondo 5.64:1 y blanco/acción 5.91:1. Los iconos de navegación seleccionada heredan el verde oscuro, incluida Licencia.

Tipografía de interfaz: sistema operativo, con Segoe UI en Windows, sin una nueva identidad tipográfica. Texto de trabajo 15px; apoyo y etiquetas 13–14px; inputs 16px para legibilidad y evitar zoom automático por tamaño; medición 44px; importe 23–30px; encabezados 23–26px. Cifras monetarias tabulares.

Ritmo: 4/8/12/16/24/32px como referencias de agrupación. Controles de al menos 44px; campos de 46px. Radios de 8–10px para controles y 14px para superficies mayores. Una sombra leve distingue el papel; se retiraron sombras grandes de paneles administrativos. Los tamaños existentes del logotipo se conservan.

## Componentes e interacción

- **Principal:** verde sólido con texto blanco, etiqueta concreta y feedback de carga. No dos revisiones simultáneas sin necesidad: en escritorio se revisa desde el documento; en móvil el acceso final aparece cuando el de superficie sale de vista.
- **Secundario:** borde visible, icono relacionado y texto. Alcance, condiciones, estado, cliente y fotografía comparten esta jerarquía.
- **Campo:** etiqueta asociada, borde reconocible, foco de 3px, tipo/teclado apropiado y texto conservado cuando falla el guardado.
- **Selector:** nativo, con nombre accesible; solo servicios y adicionales configurados pueden aportar precios.
- **Cliente:** búsqueda y selección directa; nombre/teléfono compactos después de elegir. Editar no obliga a entrar en otro módulo.
- **Estado de azotea:** resumen neutral desconocido o pendiente. La edición ocurre en el lugar; no marcar daños no confirma buen estado.
- **Documento vivo:** partidas y adicionales con cantidades editables, nota y miniaturas en el documento. El modelo sigue siendo la cotización original.
- **Panel:** una tarea temporal; Escape, foco contenido y restaurado. Formularios de acceso y directorio comparten ModalSurface; herramientas usan el diálogo existente.
- **Estado vacío:** explica la siguiente acción real. Búsquedas sin resultados no dejan un área inexplicable.
- **Error:** explica qué no se guardó y conserva la entrada; no anuncia éxito antes de verificar escritura.
- **Confirmación:** explícita para eliminar datos o restablecer. No se ejecutaron eliminaciones en datos del usuario.
- **Movimiento:** feedback de color de 120ms. Sin animación en cálculos y con `prefers-reduced-motion` respetado.

## Composición por sección

| Sección | Composición |
|---|---|
| Cotizaciones | Lista, filtros y resúmenes existentes, con acción de crear reconocible |
| Editor | Servicio, m² e importe; detalles contextuales y documento vivo |
| Clientes | Búsqueda por nombre, contacto, teléfono o correo y directorio reutilizable |
| Catálogo | Cinco servicios preparados, tarifas confirmadas y lista filtrable de conceptos |
| Mi Empresa | Identidad y contacto primero; datos bancarios opcionales; mantenimiento separado |
| Licencia | Comparación de opciones y activación existente, sin popularidad o seguridad inventadas |
| Acceso/registro | Formulario enfocado, restricciones originales, sin cambiar autenticación |

No se añadió un ERP, navegación nueva ni una segunda aplicación.

## Responsive y entrada

La navegación conserva sus cinco destinos y desplazamiento horizontal en pantallas pequeñas. El editor usa dos columnas cuando caben y una composición vertical en anchos intermedios/pequeños. No hay un pie fijo sobre el teclado. El documento solo permanece fijo si cabe entero bajo la cabecera. Diálogos limitan altura y contienen desplazamiento. En dispositivos táctiles no se enfoca automáticamente un campo al abrir acceso, evitando abrir el teclado sin una acción de entrada.

Se probaron viewport/táctil emulados de 320/390 y escritorio/intermedio de 768/1440; también altura reducida de 430px con superficie enfocada. Teclado virtual físico y zonas seguras de hardware requieren validación en dispositivos reales.

## Documento comercial

Datos y condiciones compartidos por revisión, presentación y PDF mediante `commercialDocumentData`; filas financieras compartidas mediante `commercialSummaryRows`. Los importes proceden de `quoteTotals` y `documentLineAmount`, sin fórmulas nuevas ni alteración de redondeos históricos.

PDF A4 vectorial: márgenes de 14mm, cuerpo de 10–10.5pt, títulos de 15–17pt y folio/página de 9pt. El encabezado mide nombres largos. Los conceptos continúan con cabecera de tabla; los textos se paginan sin convertir el documento en una captura de pantalla. Una foto puede acompañar condiciones cortas, y los anexos se incorporan cuando el contenido lo requiere. No se estrechan páginas posteriores por una foto anterior.

Sin subtotales duplicados cuando no hay ajustes, sin firmas vacías salvo solicitud explícita y sin garantías por defecto. El PDF conserva alcance, inclusiones, condiciones, exclusiones, vigencia, inspección y datos disponibles. Los datos desconocidos no se convierten en afirmaciones.

## Skills aplicadas

- Frontend Design: composición de medición/documento, jerarquía por tarea y revisión visual de capturas.
- Apple Design: `layout.md` › Visual hierarchy, `entering-data.md` › Best practices, `typography.md` › Ensuring legibility y `buttons.md` › Best practices. Se tradujeron a web; no se copió una interfaz nativa.
- AntiSlop DURING, UI y Layoutmobile: menos decoración, controles reales, contraste medido, jerarquía móvil y ninguna afirmación comercial fabricada.
- Web Design Guidelines: etiquetas, foco, objetivos táctiles, cierre de paneles, errores, estados vacíos, confirmaciones y prevención de overflow.
- Thermos: dos revisiones explícitas del diff, con sus rúbricas y correcciones documentadas en el informe de validación. No implica carga automática ni certificación del producto completo.
