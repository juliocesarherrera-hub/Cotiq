# Sistema de diseño de Cotiq

Dirección integrada en `design/cotiq-producto-integrado`, base `97ce31e`, punto funcional `5bfdfcc`. La aplicación real se abre en **http://127.0.0.1:5173/**. Las propuestas anteriores permanecen en Git y no son una segunda aplicación que el usuario deba elegir.

## Tesis de producto

Cotiq transforma una medición en un documento comercial. Su identidad procede de la cabecera verde, una franja de servicio/superficie/importe y una hoja de cotización legible. Las herramientas sirven para preparar; el documento sirve para leer. No se colocan buscadores, partidas editables o botones dentro de la hoja.

ENERGY 2 / RHYTHM 2 / MOTION 1. La intensidad se concentra en la medición y el importe; las herramientas son compactas y la lectura tiene pausas. No se añaden ilustraciones, fuentes externas, efectos de cristal ni decoración para aparentar calidad.

## Tokens compartidos

Fuente vigente: `src/cotiq-direction.css`. `src/cotiq-legacy.css` carga el sistema anterior en una capa CSS de respaldo, evitando que su especificidad oculte controles o anule componentes nuevos. Los estilos documentales continúan en `src/commercial-document.css`; el PDF vectorial conserva su generador y medidas físicas en `src/commercial-pdf.js`.

| Rol | Valor | Función |
|---|---|---|
| Marca | #173c2b | Cabecera, referencia documental, selección |
| Acción | #087348 | Revisar, guardar y foco |
| Tinta | #20352a | Lectura principal |
| Secundario | #52665e | Ayuda y metadatos legibles |
| Fondo | #f2f5f1 | Área de trabajo |
| Papel | #ffffff | Documento y campos |
| Medición | #e0eadf | Franja principal |
| Control | #708879 | Borde reconocible de campos/botones |
| Separación | #c7d3c9 | Líneas que agrupan información |
| Advertencia | #68420b / #fff2d6 | Inspección o datos pendientes |
| Error | #932b2b / #ffeded | Fallo con siguiente acción |

Contraste calculado: tinta/papel 13.09:1, secundario/papel 6.14:1, secundario/fondo 5.59:1, blanco/acción 5.91:1 y borde/medición 3.10:1. No se estiman esos valores a partir de imágenes.

La familia de sistema conserva la identidad de Cotiq y evita descargar fuentes durante el trabajo en campo. Cuerpo 15px, campos 16px, apoyo 13–14px, títulos 23–26px, medición 46px e importe 34px en escritorio/30px en móvil. Cifras tabulares. El documento usa su escala propia legible y no se reduce a una miniatura en celular.

Ritmo de 4/8/12/16/24/32px según agrupación. Controles de al menos 44px, inputs de 46px, CTA de 48px. Radios de 8–10px en controles y 2px en el papel. Sombra leve solo para separar el documento. No hay una tarjeta elevada alrededor de cada dato.

## Composición e interacción

- Editor: servicio, m² e importe en una franja; una sola acción Revisar. Datos complementarios separados de la hoja. No existe una segunda partida editable dentro de la vista previa.
- Cliente: búsqueda en el área de trabajo; tras seleccionar, nombre/teléfono compactos, Cambiar y edición particular. Nombre canónico en `activeQuote.clientName`, sin otro nombre de revisión.
- Alcance: una edición contextual; el resumen completo se lee en el documento. Condiciones, exclusiones, pagos y garantía mantienen sus campos propios.
- Estado: sin evaluación registrada o pendiente de inspección; la ausencia de marcas no confirma buen estado. Alcance e inspección comparten un único modo de edición en su componente, sin dos paneles abiertos allí.
- Adicionales: selector nativo de trabajos confirmados; cantidad y acción de retirar junto al concepto elegido. La hoja muestra el desglose de solo lectura del mismo cálculo.
- Fotografías: adjuntar, miniatura y retirar en herramientas; evidencia incorporada al documento automáticamente. No se analiza el daño ni se simula IA.
- Texto/voz: interpretación local con tarifas confirmadas y aceptación explícita antes de aplicar. Dictado y servicios externos conservan su disponibilidad real.
- Revisión: superficie dedicada de pantalla completa; documento a un lado y preparación de emisión al otro. Los datos particulares solo se abren cuando falta información o se solicita editar. Guarda, PDF y presentación para firma mantienen sus controles comerciales.
- Cliente: documento completo antes de la aceptación, evidencia local ligada a la versión y formulario de firma existente. No se presenta un portal remoto.
- Avanzado: editor manual, recibos, margen, firmas, descuentos, anticipos y ajustes comerciales conservan sus herramientas reales.

## Secciones

| Sección | Composición |
|---|---|
| Cotizaciones | Seguimiento compacto y lista de documentos; cliente, folio e importe legibles; funciones existentes de duplicar, editar, presentar y exportar |
| Clientes | Directorio en filas, búsqueda y captura; misma jerarquía de acciones |
| Catálogo | Biblioteca de cinco servicios en lista, tarifa confirmada o acción de configurar; conceptos e importación existentes |
| Mi Empresa | Perfil comercial legible; cobro opcional y mantenimiento local separados |
| Licencia | Dos ofertas existentes sin gradiente de popularidad, con precios y reglas originales |
| Acceso/registro | Formulario enfocado con la validación, textos de consentimiento y controles de sesión existentes |

## Responsive, foco y estados

Escritorio: franja de tres partes; detalles y documento en columnas asimétricas. Entre 801–1100px el selector ocupa una fila y medición/importe la siguiente. A 800px o menos, navegación inferior de cinco destinos y composición vertical. El botón de revisión queda en la primera pantalla comprobada a 844px de alto. No se fija un CTA sobre los campos.

La navegación mantiene saldo/licencia visibles incluso a 320px. El cierre de sesión se representa con un icono de 44px en compacto conservando nombre accesible. “Cotiza” está incluido en el nombre completo “Cotizaciones”. La selección de sección es inmediata, sin un fundido que aparente dos destinos activos.

En el documento móvil cada concepto muestra descripción, cantidad, unidad, tarifa e importe sin partir cifras. Se mantienen semántica de tabla e índices de columna. El PDF sigue siendo A4 vectorial independiente del ancho de pantalla.

Foco de 3px; Escape conserva edición y devuelve foco; enlace para saltar al contenido. Un viewport reducido con campo activo retira temporalmente la navegación inferior. No se ha probado un teclado físico de celular.

Campos inválidos no emiten el último importe válido como si fuera actual: la hoja indica completar los datos y la revisión conserva sus guardas. Fallos de almacenamiento mantienen el contenido visible y no anuncian éxito. Hay estados vacíos, carga, error y guardado reales. Movimiento de color/borde de 140ms, sin animación del cálculo y respetando reduced motion.

## Documento y límites comerciales

Refinamiento documental en `refine/cotiq-documento-profesional`, base `4019a7e`: encabezado A4 compacto, modalidad de venta junto al concepto principal, total en una banda de lectura, condiciones cortas en columnas y evidencia fotográfica adaptada al espacio. Helvetica de 10.5 pt en cuerpo y 9.5 pt en importes; no se redujo la tipografía general de la aplicación. El verde identifica emisor y total; el ámbar comunica inspección pendiente. No se añaden elementos de factura o CFDI.

`commercialDocumentData.lines` deriva modalidad y exclusiones de materiales/mano de obra exclusivamente de la plantilla congelada. HTML y PDF consumen esas mismas líneas; no se reescriben conceptos, precios ni condiciones guardados. Cliente nuevo: nombre directo sobre `clientName`. La búsqueda de fichas guardadas es una acción distinta y no registra su texto como identidad. La captura inicial no toma el foco ni desplaza la medición.

En revisión, **Documento y entrega** mantiene visible la opción de espacios de firma manuscrita. PDF, resumen de WhatsApp y presentación digital local conservan acciones diferenciadas. La firma y su evidencia siguen requiriendo versión guardada y consentimiento; una estimación lista para compartir se nombra como preliminar. Detalle: [DOCUMENT-PROFESSIONAL-VALIDATION.md](DOCUMENT-PROFESSIONAL-VALIDATION.md).

`CommercialQuoteDocument` es la representación compartida por editor, revisión, presentación al cliente y vista PDF. Sus datos proceden de `commercialDocumentData`; importes de `quoteTotals`, `documentLineAmount` y `commercialSummaryRows`. El PDF reutiliza los mismos helpers; no se mantiene una calculadora visual paralela.

Las tarifas y condiciones se congelan por documento. Las actualizaciones de empresa/catálogo no cambian históricos. Borradores incompletos y estimaciones preliminares siguen identificándose. La firma requiere versión guardada, consentimiento y evidencia; cambiar contenido relevante exige renovar aceptación y conserva evidencia anterior.

Solo la presentación monetaria de listados/resúmenes se limita a dos decimales; no se cambiaron aritmética histórica, precios, impuestos ni datos guardados. No se añadieron valores comerciales ni garantías. No se modificaron autenticación, créditos, pagos, licencias, almacenamiento, servidor o producción.

Pruebas, capturas, PDF de ejemplo y límites: [INTEGRATED-PRODUCT-VALIDATION.md](INTEGRATED-PRODUCT-VALIDATION.md).
