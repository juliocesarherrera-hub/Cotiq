# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Trabajadores de impermeabilización de azoteas residenciales en Querétaro que cotizan principalmente desde su teléfono.

## Product Purpose

Cotiq mejora el cotizador original: abrir el editor conocido, reutilizar conceptos del catálogo, introducir metros cuadrados y revisar/enviar con las herramientas existentes. No obliga a seguir tres pantallas. La meta de menos de 30 segundos sigue pendiente de medir con trabajadores.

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
- El cotizador original vuelve a ser la experiencia principal, conservando sus cinco secciones y el editor completo. `?classic=1` abre la misma aplicación.
- El trabajo especializado anterior permanece en Git y sus documentos `cotiq_roof_v1` se consultan sin escritura ni migración desde la lista original.
- Exportar PDF y compartir son operaciones locales; no crean un portal público ni garantizan la entrega por WhatsApp.
- Las bases acrílica y prefabricada solo preparan nombre y unidad; el negocio introduce la tarifa mediante el catálogo existente. La primera recuperación no añade condiciones técnicas ni garantías por servicio. Los campos actuales del documento y las condiciones de Mi Empresa siguen disponibles.
- Los trabajos con condiciones desconocidas se identifican como estimaciones preliminares que requieren inspección.
- Se conservan los controles de sesión, licencia, créditos y pagos originales. No se agrega una ruta gratuita paralela ni se modifican las reglas del backend.
- Respaldo JSON de claves `cotiq_` y `pf_`, huella SHA-256 y comparación de valores exactos. Verificar no restaura ni sobrescribe. El respaldo contiene información privada del negocio.

## Funciones anteriores conservadas

El editor principal conserva clientes, catálogo, voz, fotografías, importación con Gemini, firmas, anticipos, PDF, autenticación, licencias y pagos. Sus datos se mantienen en las mismas claves. La aplicación de una superficie agrega una partida con valores propios y una marca opcional `surfacePriced` para mantener el redondeo comprobado; las partidas históricas conservan su aritmética. No cambia el mecanismo de persistencia ni se transforma ningún documento al leerlo.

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
