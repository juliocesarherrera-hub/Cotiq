# Product

La revisión final reutiliza datos comerciales y ofrece guardarlos explícitamente en Mi Empresa. La aceptación del cliente exige una versión guardada, tinta y consentimiento personal; conserva referencia al contenido y evidencia local de versiones anteriores. Cambiar condiciones exige renovar aceptación. No verifica identidad ni garantiza validez jurídica. [Evidencia y límites](ACCEPTANCE-VALIDATION.md).

## Etapa integral implementada

Sistema visual compartido conservando las cinco secciones y el cotizador original. Revisión, presentación y PDF comparten datos comerciales y desglose; los cálculos originales permanecen. Nuevos documentos conservan emisor y folio local, sin migrar históricos. Se permiten borradores incompletos claramente identificados; emisión completa requiere datos confirmados y folio guardado. Las fotografías informan preparación y errores y no se agregan a otro documento si cambia durante su procesamiento. Consulta [validación y pendientes](PRODUCT-QUALITY-VALIDATION.md).

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Trabajadores de impermeabilización de azoteas residenciales en Querétaro que cotizan principalmente desde su teléfono.

## Product Purpose

Current composition (`refine/cotiq-editor-equilibrado`, base `8b5b484`) keeps the continuous flow but summarizes selected clients and site conditions instead of leaving their editors open. Unknown roof condition remains explicit. Notes and photos sit inside the working document after additions, avoiding a return to the editing column. Existing calculations, document persistence, PDF and commercial controls are unchanged. Measurements and limits: `EDITOR-COMPOSITION-VALIDATION.md`.

Latest interaction (`refine/cotiq-editor-continuo`): client search and selection, scope editing, inspection conditions, photographs and configured extras work directly in the editor/document. New clients initially need only a name; phone and other details remain optional. Saving a client to the library is explicit, verifies storage, preserves the latest list and creates a new record rather than guessing an existing identity. Inspection starts as unrecorded, not confirmed good. The same quote lines and totals feed preview, review and the unchanged PDF. Advanced tools remain accessible in one contextual panel.

The current editor presents a live quotation beside service/area controls, with a mobile amount and review action in normal document flow. Client, configured extras, photography and a client-facing note are direct contextual actions. Conditions and inspection are optional focused tasks; manual editing, margin, signatures, receipts and financial adjustments remain under Tools. There are no seven accordion rows or replacement seven tabs. A note is optional `projectNote` metadata in the existing quote, rendered in preview/review/PDF/share without a new storage key or migration.

Current interaction: choose a confirmed service, enter area, review. The editor automatically updates its linked lines, quantities, scope and prices for valid manual changes; no separate Prepare/Apply action is required. Optional details reuse saved conditions. Voice/text interpretation requires acceptance before modifying the document. Initial template setup does not require validity; omitted validity stays undefined and is not printed as an empty promise.

Cotia mejora el cotizador original: abrir el editor conocido, reutilizar conceptos del catálogo, introducir metros cuadrados y revisar/enviar con las herramientas existentes. No obliga a seguir tres pantallas. La meta de menos de 30 segundos sigue pendiente de medir con trabajadores.

## Positioning

Un cotizador especializado con tarifas y condiciones confirmadas por el negocio, cálculos deterministas y copias inmutables de las condiciones utilizadas por cada documento.

## Operating Context

Los usuarios preparan cotizaciones en pesos mexicanos, con RFC e IVA, seleccionan clientes y conceptos guardados, y comparten los documentos con sus clientes, incluso por WhatsApp.

## Capabilities and Constraints

- Crear, editar, duplicar, presentar y gestionar el estado de cotizaciones.
- Administrar clientes, catálogo, datos de empresa, planes y licencias.
- Exportar cotizaciones a PDF, compartirlas por WhatsApp y guardar borradores sin conexión.
- Usar el dictado o texto para generar partidas de cotización.
- Manejar precios en MXN y RFC; impuestos confirmados por plantilla. Los documentos anteriores conservan su opción de IVA del 16 % y su aritmética original.
- Cotia es un cotizador; no debe presentarse como sistema de facturación electrónica.
- El cotizador original vuelve a ser la experiencia principal, conservando sus cinco secciones y el editor completo. `?classic=1` abre la misma aplicación.
- El trabajo especializado anterior permanece en Git y sus documentos `cotiq_roof_v1` se consultan sin escritura ni migración desde la lista original.
- Exportar PDF y compartir son operaciones locales; no crean un portal público ni garantizan la entrega por WhatsApp.
- Cinco bases sin precios comerciales: acrílica, prefabricada, mantenimiento, mano de obra y preparación/reparación superficial. El negocio confirma tarifa por m², inclusiones, impuesto y vigencia; alcance y condiciones se ajustan opcionalmente. No se inventan garantías, anticipos ni especificaciones.
- Plantillas reutilizables en el catálogo existente. El editor conserva una copia de tarifa, adicionales, condiciones y fecha de confirmación. Actualizar el catálogo no modifica documentos anteriores; usar una nueva revisión requiere una acción explícita y advierte que sustituye condiciones.
- Adicionales configurados y elegidos expresamente: m², metro lineal, pieza o importe fijo. Los materiales/mano de obra principales no pueden cobrarse otra vez como adicionales si ya están incluidos. Los detalles manuales del editor siguen disponibles y deben revisarse para evitar duplicaciones comerciales.
- Redondeo de cada partida a centavos, después descuento, impuesto y anticipo. La superficie debe ser positiva, sin exponentes ni más de dos decimales; se admite coma decimal.
- Una instrucción local como «Cotiza 60 metros cuadrados de impermeabilización acrílica» prepara el panel usando exclusivamente tarifas confirmadas. No necesita IA externa. Micrófono opcional con el reconocimiento existente del navegador.
- Los trabajos con condiciones desconocidas se identifican como estimaciones preliminares que requieren inspección.
- Se conservan los controles de sesión, licencia, créditos y pagos originales. No se agrega una ruta gratuita paralela ni se modifican las reglas del backend.
- Respaldo JSON de claves `cotiq_` y `pf_`, huella SHA-256 y comparación de valores exactos. Verificar no restaura ni sobrescribe. El respaldo contiene información privada del negocio.

## Funciones anteriores conservadas

El editor principal conserva clientes, catálogo, voz, fotografías, importación con Gemini, firmas, anticipos, PDF, autenticación, licencias y pagos. Las integraciones externas permanecen desactivadas en el entorno local aislado. Sus datos se mantienen en las mismas claves. El nuevo grupo lleva `waterproofManaged` y el documento guarda un snapshot `waterproof`; no convierte documentos al leerlos. Los documentos de la primera recuperación con `surfacePriced` y los históricos conservan su aritmética. El guardado verifica la escritura antes de anunciar éxito; no cambia el almacenamiento a servidor ni asigna propietarios.

## Brand Commitments

- El nombre Cotia se conserva.
- La aplicación está dirigida al mercado mexicano.
- El usuario eligió una interfaz clara y profesional con acentos verde esmeralda.

## Evidence on Hand

- Flujos y textos existentes en `src/App.jsx` y `src/AuthScreen.jsx`.
- La aplicación no tiene testimonios, clientes, métricas de resultados ni casos de estudio confirmados; no deben inventarse.

## Product Principles

- Hacer más rápida y clara la preparación de cotizaciones.
- Mantener visibles los datos comerciales esenciales para México.
- Conservar el control del usuario sobre partidas, precios y condiciones.
- Facilitar compartir y dar seguimiento a la cotización.
