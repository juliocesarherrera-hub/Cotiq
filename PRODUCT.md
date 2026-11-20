# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Trabajadores de impermeabilización de azoteas residenciales en Querétaro que cotizan principalmente desde su teléfono.

## Product Purpose

Cotiq permite seleccionar un servicio configurado, introducir metros cuadrados, revisar y compartir una cotización. La meta de uso es menos de 30 segundos después de configurar tarifas; está pendiente medirla con trabajadores.

## Positioning

Un cotizador especializado con tarifas y condiciones confirmadas por el negocio, cálculos deterministas y copias inmutables de las condiciones utilizadas por cada documento.

## Operating Context

Los usuarios preparan cotizaciones en pesos mexicanos, con RFC e IVA, seleccionan clientes y conceptos guardados, y comparten los documentos con sus clientes, incluso por WhatsApp.

## Capabilities and Constraints

- Crear, editar, duplicar, presentar y gestionar el estado de cotizaciones.
- Administrar clientes, catálogo, datos de empresa, planes y licencias.
- Exportar cotizaciones a PDF, compartirlas por WhatsApp y guardar borradores sin conexión.
- Usar el dictado o texto para generar partidas de cotización.
- Manejar precios en MXN, RFC e IVA del 16 %.
- Cotiq es un cotizador; no debe presentarse como sistema de facturación electrónica.
- El flujo principal especializado convive con el editor anterior en `?classic=1`; no reemplaza ni migra sus documentos.
- En la primera versión, el flujo especializado guarda en `cotiq_roof_v1`. No modifica claves históricas ni asigna propietarios.
- Exportar PDF y compartir son operaciones locales; no crean un portal público ni garantizan la entrega por WhatsApp.
- Los servicios deben tener tarifas, impuestos, vigencia, inclusiones y condiciones confirmadas; no se incorporan precios ni garantías comerciales de ejemplo.
- Los trabajos con condiciones desconocidas se identifican como estimaciones preliminares que requieren inspección.
- Las cuentas, licencias y pagos anteriores siguen disponibles exclusivamente en el editor anterior. La primera versión especializada es un flujo local sin integración de créditos, sincronización ni nuevas cuentas.
- Respaldo JSON de claves `cotiq_` y `pf_`, huella SHA-256 y comparación de valores exactos. Verificar no restaura ni sobrescribe. El respaldo contiene información privada del negocio.

## Funciones anteriores conservadas

El editor anterior conserva clientes, catálogo generalista, voz, fotografías, importación con Gemini, firmas, anticipos, PDF, autenticación, licencias y pagos. Sus datos se mantienen en su almacenamiento original. Estas funciones no se rediseñan en esta etapa.

## Brand Commitments

- El nombre Cotiq se conserva.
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
