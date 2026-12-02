# Cotia

Versión documental actual: **`refine/cotiq-documento-profesional`**, base `4019a7e`, recuperación `checkpoint/cotiq-integrado-4019a7e`. Conserva la dirección integrada y mejora cliente, entrega y PDF vectorial. [Pruebas y ejemplos](DOCUMENT-PROFESSIONAL-VALIDATION.md). Abre **http://127.0.0.1:5173/**; si ya usabas otro origen local, consérvalo para consultar su almacenamiento. Los ejemplos sintéticos se generan en `output/pdf/` y no se incorporan a tu catálogo.

Versión integrada local: **`design/cotiq-producto-integrado`**, punto funcional `5bfdfcc`. Abre **http://127.0.0.1:5173/**. La aplicación usa sus funciones reales de catálogo, clientes, empresa, revisión, guardado, PDF y aceptación. [Sistema de diseño](Cotia-DESIGN-SYSTEM.md) · [Pruebas, capturas y límites](INTEGRATED-PRODUCT-VALIDATION.md). Con el entorno ya preparado, `npm run dev`; si ya está activo, basta con recargar. No se publicó.

La propuesta aislada anterior se conserva como referencia histórica en `design/cotiq-propuesta-flujo-completo` (`97ce31e`), junto con sus [evidencias](design-proposal/WORKSPACE-REVIEW.md). La dirección integrada se prueba en `/`, no en `/design-proposal/`.

Corrección local del cierre: `fix/cotiq-cierre-cotizacion`, base `a43e45a`. [Capturas y validación de folio, vigencia, casillas y acceso a firma](REVIEW-FINISH-VALIDATION.md).

Revisión y aceptación local: `refine/cotiq-aceptacion-cliente`, base `cab05f0`. Consulta [pruebas, capturas, PDF y límites de la aceptación](ACCEPTANCE-VALIDATION.md).

Etapa anterior: `polish/cotiq-producto-documentos`. Sus [pruebas, capturas y PDF de ejemplo](PRODUCT-QUALITY-VALIDATION.md) se conservan como evidencia histórica.

## Inicio local seguro (autenticación)

En VS Code, abre esta carpeta. Si los servicios ya están activos, recarga el navegador; no abras otra instancia. Con el entorno local preparado, ejecuta:

```powershell
npm run check:local
npm run dev
```

Abre **http://127.0.0.1:5173/**. Solo para una primera preparación que todavía falte, existe `npm run setup:local`: usa PostgreSQL 18 ya instalado en `C:/Program Files/PostgreSQL/18/bin`; si está en otra ubicación, define `COTIQ_PG_BIN` con su carpeta `bin`. No instala programas. Prepara un cluster nuevo y autenticado en `.local-dev/postgres`, escuchando solo en `127.0.0.1:55432`, base `cotiq_dev`. El usuario SQL de la aplicación no es superusuario y no puede crear roles ni bases. El arranque inicializa el esquema únicamente en esa base aislada. No se repitió esta preparación durante la integración visual.

Para consultar documentos ya guardados, conserva el mismo alias de navegador que usabas antes (`localhost` o `127.0.0.1`): sus almacenamientos locales son distintos, aunque ambos alias estén admitidos por la API. No se trasladan documentos entre ellos.

La configuración generada está en `.local-dev/api.env`, ignorada por Git. No se copia ni se modifica `.env`; sus credenciales remotas no se usan con `dev:api`. No borres `.local-dev` si quieres conservar tus cuentas locales. Repetir `setup:local` no copia usuarios, no rota secretos existentes y no reemplaza datos. El puerto 5432 y sus bases existentes no se utilizan.

`npm run dev` inicia API y Vite; si uno falla, detiene el otro. `npm run dev:web` inicia **solo Vite**: para autenticación necesita `npm run dev:api` en otra terminal. Vite usa 5173 sin cambiar automáticamente a 5174 y reenvía `/api` a `127.0.0.1:3001`. La API local rechaza otra base antes de importar el servidor y bloquea pagos/IA externos; no concede licencias ni créditos para facilitar pruebas. El inicio directo de `server/start.js` en modo no productivo también exige la configuración aislada.

**Cuentas:** esta base empieza sin usuarios de producción. Crea una cuenta local mediante el registro normal para probar el acceso. No se ha comprobado el inicio de sesión de tu cuenta publicada ni se ha copiado su contraseña, saldo o licencia. Utilizar esa identidad requeriría un backend remoto autorizado y revisar cookies/origen; no se añadió ese proxy ni se cambió el proveedor de autenticación. Las reglas de acceso originales siguen aplicándose.

Diagnóstico sin mostrar secretos: `npm run check:local`. Verificación real opcional: con Vite y API activos, define `COTIQ_PLAYWRIGHT_MODULE` con un Playwright instalado y ejecuta `node scripts/check-local-auth.mjs`. Esta comprobación crea una cuenta ordinaria de prueba en la base aislada por el registro normal y verifica contraseña, sesión, origen y restricciones; no simula autenticación ni usa cuentas publicadas.

No uses la configuración remota de `.env` para probar el backend: el arranque original ejecuta `CREATE TABLE` y `ALTER TABLE`. `npm start` queda reservado al arranque de servidor explícitamente configurado; no es el comando de desarrollo.

## Recuperación del cotizador original

### Editor visual actual

Último refinamiento local: `refine/cotiq-editor-equilibrado`, base `8b5b484`, recuperación `checkpoint/cotiq-continuo-8b5b484`. Cliente seleccionado y estado de azotea se resumen en filas compactas con edición directa. Fotografía y nota están dentro del documento, después de los adicionales. Las condiciones comerciales y herramientas avanzadas conservan su panel existente. [Comparación, medidas y capturas](EDITOR-COMPOSITION-VALIDATION.md).

Entrega actual: rama `refine/cotiq-editor-continuo`, referencia `a81ca2f`, recuperación `checkpoint/cotiq-documento-vivo-a81ca2f`. Abre el editor, selecciona un servicio confirmado e introduce m². Busca clientes directamente, edita el alcance visible y marca condiciones pendientes sin abrir ventanas. Agrega adicionales en el documento y fotografías junto al editor. Revisa antes de guardar o exportar. Herramientas conserva las funciones avanzadas.

Para abrirlo desde VS Code: `code .`; con el entorno local ya preparado, `npm run dev` y abre `http://127.0.0.1:5173/` (o conserva tu alias habitual para acceder a los mismos datos locales). No ejecutes un segundo servidor si ya está activo. Resultados, límites y capturas: [CONTINUOUS-EDITOR-VALIDATION.md](CONTINUOUS-EDITOR-VALIDATION.md). Las descripciones de ramas anteriores que siguen son históricas.

Rama `design/cotiq-editor-documento-vivo`, base `8a6ec05`; punto de recuperación `checkpoint/cotiq-rapida-8a6ec05`.

El editor ya no muestra siete acordeones. Elige **Servicio habitual**, escribe los m² y consulta el documento que se forma a su lado. En celular aparecen el importe y **Revisar cotización** junto al área de trabajo, sin botones fijos sobre el teclado. Las acciones **Cliente**, **Trabajo adicional**, **Fotografía** y **Nota** actúan sobre la misma cotización. Las miniaturas aparecen al adjuntar imágenes. La nota es visible para el cliente y se incluye en el PDF.

**Alcance y condiciones** y **Indicar daños o dudas** permiten ajustar solo lo necesario. **Herramientas** conserva edición manual, margen, firmas, recibos, estado, anticipo y descuento. **Texto o voz** interpreta instrucciones con tarifa confirmada y exige aceptación antes de aplicarlas. Los modales cierran con Listo, X o Escape. Los cambios permanecen en el borrador; guardar sigue siendo explícito desde la revisión y mantiene las reglas de licencia/créditos existentes.

Inicio local sin cambios: `npm run dev`, abrir `http://127.0.0.1:5173/` o conservar el origen habitual para tus documentos. Si ya está ejecutándose, recarga. No uses `.env` remoto para iniciar el servidor. Evidencia: [EDITOR-VISUAL-VALIDATION.md](EDITOR-VISUAL-VALIDATION.md). Recorrido actual: con API/Vite locales y `COTIQ_PLAYWRIGHT_MODULE` apuntando a un Playwright ya instalado, ejecutar `node scripts/check-editor-workbench.mjs`. Los scripts y secciones siguientes describen entregas anteriores.

### Flujo rápido actual

Rama `refine/cotiq-cotizacion-rapida`, basada en `291ca74`. Recuperación verificable de la versión previa: `checkpoint/cotiq-integrada-291ca74`.

1. Elige **Servicio habitual**. Si aún no tiene tarifa, confirma precio por m², inclusiones e impuesto. El nombre ya está preparado; vigencia y condiciones están en **Más opciones** y no se inventan cuando quedan vacías.
2. Escribe los m²: el importe y la partida vinculada se actualizan automáticamente, sin **Preparar cotización**. Los adicionales configurados se eligen bajo demanda y respetan sus unidades.
3. Agrega cliente solo si lo necesitas. Un cliente guardado completa todos sus datos. Las condiciones ya se cargan del servicio; puedes ajustarlas para el trabajo sin repetirlas.
4. Pulsa **Revisar cotización** para guardar, abrir PDF, ver la presentación de cliente o compartir un resumen por WhatsApp. Adjuntar el PDF requiere descargarlo y enviarlo por tu medio habitual. No se crea una URL pública.

Las herramientas de margen/recibos/estado, edición manual, firmas y ajustes financieros siguen accesibles como opciones avanzadas. Las partidas vinculadas al servicio solo se editan desde superficie/adicionales; las manuales quedan separadas para evitar duplicar su configuración. Marcar daños, filtraciones o condiciones desconocidas convierte el documento en preliminar; por defecto no se marca ninguna condición.

Texto y dictado son opcionales. «Cotiza 50 metros cuadrados de impermeabilización acrílica» genera una interpretación que debes aceptar. Usa exclusivamente el catálogo local confirmado. No se anuncia IA externa gratuita ni disponible; el entorno local seguro mantiene esas integraciones desactivadas. Las reglas de sesión, créditos y licencia siguen siendo las originales.

Inicio seguro: comandos al principio de este README. Validación actual: [QUICK-QUOTE-VALIDATION.md](QUICK-QUOTE-VALIDATION.md), `npm test`, `npm run lint`, `npm run build`. El recorrido vigente de navegador es `node scripts/check-quick-editor.mjs`, con `COTIQ_PLAYWRIGHT_MODULE` apuntando a un Playwright ya instalado y API/Vite locales activos. Los scripts/reportes de entregas anteriores describen sus interfaces históricas.

### Especialización integrada actual

Rama `feature/cotiq-impermeabilizacion-integrada`, nacida de `49a8d59` (incluye la recuperación `770d741` y el inicio local aislado). Se conserva la aplicación original; no se recuperó la interfaz separada de `50552e0`.

1. En **Catálogo → Servicios de impermeabilización**, configura acrílica, prefabricada, mantenimiento, mano de obra o preparación/reparación superficial. También puedes prepararlas desde el selector del editor.
2. Confirma tarifa por m², qué incluye, impuesto y vigencia. Alcance, condiciones, garantía, anticipo y trabajos adicionales están en desplegables opcionales. No hay precios comerciales precargados. Escribe impuesto 0 únicamente cuando corresponda a tu negocio.
3. En el editor original, selecciona **Servicio habitual**, introduce superficie y pulsa **Preparar cotización**. Después de cambiar superficie o adicionales, pulsa **Aplicar cambios al documento**. El total del panel corresponde al servicio; el total final del editor incluye también las partidas manuales y descuentos.
4. Revisa cliente y condiciones; guarda, abre el PDF o usa la opción original de compartir. Para daños o condiciones desconocidas, activa **Requiere inspección**: el PDF y el mensaje compartido lo identifican como estimación preliminar.
5. Actualizar una plantilla solo afecta nuevas aplicaciones. Los documentos y sus duplicados conservan su copia; **Usar la tarifa actual del catálogo** es explícito y advierte que también sustituye las condiciones. Cambiar solo superficie conserva los detalles particulares ya editados.

La instrucción «Cotiza 60 metros cuadrados de impermeabilización acrílica» funciona localmente con una tarifa confirmada; no consulta precios ni necesita IA externa. El dictado depende del reconocimiento del navegador. Fotografías e importación originales siguen presentes; los servicios externos permanecen bloqueados en el entorno local seguro.

Pruebas actuales: `npm test`, `npm run lint`, `npm run build`. Con API/Vite locales activos y Playwright instalado: define `COTIQ_PLAYWRIGHT_MODULE` con la ruta a `playwright/index.mjs` y ejecuta `node scripts/check-waterproof-editor.mjs`. Usa un contexto de navegador desechable con documentos sintéticos, sin simular autenticación ni conceder permisos. Evidencia y limitaciones: [WATERPROOF-VALIDATION.md](WATERPROOF-VALIDATION.md). Las instrucciones de recuperación que siguen describen la entrega anterior, no el panel actual.

Rama actual: `refine/cotiq-original-superficie`. Original conservado: `2f5c936`. Versión especializada anterior completa: `50552e0`, en `redesign/cotiq-impermeabilizacion`. No se utilizó un restablecimiento destructivo.

Abre esta carpeta en VS Code y usa los comandos de inicio local seguro descritos arriba. Para revisar exclusivamente la interfaz puede usarse `npm run dev:web`, pero no inicia autenticación por sí solo.

La raíz vuelve al cotizador original: Cotizaciones, Clientes, Catálogo, Mi Empresa y Licencia. Dentro del editor, **Cotizar por superficie** permite seleccionar un servicio de impermeabilización del catálogo y agregar una partida por metros cuadrados. Si no hay servicios, despliega **Elegir un servicio habitual**, elige acrílica o prefabricada y define la tarifa real en el formulario existente. Nombre y unidad están preparados, sin especificaciones comerciales inventadas. Las condiciones siguen en los campos del documento y en Mi Empresa.

La persistencia, autenticación y pagos conservan sus mecanismos originales. Crear documentos nuevos sigue requiriendo la sesión/licencia habitual; abrir solo Vite no sustituye la API. La comprobación visual de recuperación usa datos sintéticos; la comprobación de autenticación local descrita arriba utiliza Express, PostgreSQL, bcrypt y sesiones reales, sin mocks de éxito.

`?classic=1` abre la misma aplicación, no un segundo producto. Las cotizaciones de la versión especializada se conservan en `cotiq_roof_v1` y se consultan sin escritura en un desplegable de Cotizaciones. Sus fuentes, cálculos, adicionales, impuestos, estimaciones y exportación PDF siguen preservados en Git. No se trasladan a otras claves ni se asignan propietarios. Conserva el mismo origen, puerto y perfil para consultar los datos; `localhost` y `127.0.0.1` no comparten almacenamiento.

Pruebas: `npm test`, `npm run lint`, `npm run build`. El script actual de navegador es `scripts/cotiq-recovery-check.mjs`: requiere Playwright ya instalado y Vite activo, con `COTIQ_PLAYWRIGHT_MODULE` apuntando a su `index.mjs`. Genera evidencias en `test-results/`, ignorado por Git. `scripts/roof-browser-check.mjs` documenta el recorrido de la versión anterior y debe ejecutarse en aquella rama.

La documentación siguiente describe el backend original, que no fue modificado en esta recuperación visual.

Cotia es una aplicación React/Vite con una API Express y PostgreSQL para cuentas, créditos y pagos únicos mediante Mercado Pago Checkout Pro.

## Solución recomendada

Checkout Pro es la mejor opción para los dos productos actuales de Cotia: un paquete de 50 créditos (MXN $149) y una licencia vitalicia PRO (MXN $699). El comprador paga en la página segura de Mercado Pago; el servidor crea la preferencia y solo el webhook firmado, contrastado con la API de pagos, entrega la compra. Los importes y productos se definen en el servidor, nunca en el navegador.

## Desarrollo local

Requisitos: Node.js 20.19 o posterior y PostgreSQL 13 o posterior.

Para usar el prompt inteligente, configura `OPENROUTER_API_KEY` solo en el servidor. Para habilitar acceso ilimitado de pruebas en una cuenta propia, define `ADMIN_EMAILS` con una lista de correos separados por coma. El usuario todavía debe iniciar sesión con su contraseña; este valor no debe exponerse como una variable `VITE_*`.

1. Crea una base de datos PostgreSQL para Cotia y configura `DATABASE_URL` para apuntar a ella.
2. Copia `.env.example` a `.env` y configura `DATABASE_URL`, un `SESSION_SECRET` aleatorio de al menos 32 bytes y tus credenciales de prueba de Mercado Pago. En desarrollo se aceptan credenciales de prueba `TEST-` y `APP_USR-` (Checkout Pro puede usar este último prefijo también en la pestaña **Prueba**); el checkout local siempre usa la URL sandbox. En producción exige `NODE_ENV=production`, `APP_ORIGIN` HTTPS y un token de producción `APP_USR-`.
3. En Mercado Pago Developers crea una aplicación de tipo pagos online, activa Checkout Pro y copia el **Access token de prueba** y el **secreto de firma de webhooks** a `.env`. Son credenciales distintas: `MERCADOPAGO_WEBHOOK_SECRET` no debe contener el Access Token. No pongas ninguna credencial `ACCESS_TOKEN` en `src/` ni en variables `VITE_*`.
4. Configura las notificaciones de pago para el evento **Payments**. En desarrollo, expón el puerto 3001 mediante un túnel HTTPS temporal y asigna la URL pública completa `/api/payments/webhook` a `WEBHOOK_URL`; registra esa misma URL en el panel. El navegador y la API de Cotia se comunican localmente a través del proxy de Vite.
5. En dos terminales ejecuta:

   ```sh
   npm run dev:api
   npm run dev
   ```

   La API crea las tablas al iniciar. Vite envía `/api` al servidor Express en el puerto 3001 y el frontend consume la API bajo el mismo origen; no hace falta habilitar CORS. Para pagar, inicia sesión o crea una cuenta desde el modal de checkout. El servidor determina el producto y el precio; no confíes en importes enviados por el navegador.

La URL de retorno solo muestra el resultado que consulta la API. No concede licencias. El retorno automático al aprobarse se configura solo cuando `APP_ORIGIN` usa HTTPS; en desarrollo local con HTTP, Mercado Pago muestra el checkout sin activar `auto_return`. Los pagos pendientes se verifican de nuevo durante unos segundos; si la transferencia SPEI/OXXO tarda más, vuelve a Licencia para consultar el estado.

Las claves de licencia escritas en el navegador no conceden acceso. La licencia y el saldo se cargan desde la cuenta autenticada; cada cotización nueva descuenta un crédito en la API y las notificaciones de reembolso/contracargo recalculan los beneficios a partir de las compras confirmadas.

## Uso sin conexión

Abre Cotia al menos una vez con conexión para que el navegador guarde la aplicación y sus recursos, y luego instálala desde el menú del navegador o agrégala a la pantalla de inicio. Después podrás abrir la app sin internet y seguir usando cotizaciones, clientes, catálogo y perfil de empresa; esos datos se guardan localmente en ese dispositivo y no se sincronizan entre dispositivos. Las cotizaciones nuevas guardadas sin conexión quedan como borradores locales: al recuperar la conexión se valida el crédito de la cuenta y el documento permanece en el dispositivo. El inicio de sesión, la compra de créditos, la verificación de pagos y las funciones que abren servicios externos sí requieren conexión. El modo sin conexión no sustituye una copia de seguridad; exporta o imprime los documentos importantes cuando puedas.

Si Mercado Pago rechaza el checkout con HTTP 401, comprueba que `MERCADOPAGO_ACCESS_TOKEN` sea vigente y pertenezca a la aplicación/cuenta vendedora correcta. Con HTTP 403, verifica que Checkout Pro esté habilitado para esa aplicación y que la cuenta vendedora pueda recibir pagos. Usa credenciales de prueba con cuentas de prueba y credenciales de producción para cobros reales. El backend registra y devuelve al modal el estado, el mensaje, los códigos y las descripciones de política devueltos por Mercado Pago, sin registrar el Access Token. No pongas credenciales en el frontend ni las compartas en mensajes.

## Crear y configurar la aplicación de Mercado Pago

1. Inicia sesión en [Mercado Pago Developers](https://www.mercadopago.com.mx/developers/panel) y entra a **Tus integraciones**.
2. Crea una aplicación para pagos online y selecciona **Checkout Pro**.
3. En credenciales de prueba, copia el Access token al backend (`MERCADOPAGO_ACCESS_TOKEN`).
4. En webhooks/notificaciones, registra `https://TU-DOMINIO/api/payments/webhook`, activa el evento **Payments** y guarda el secreto de firma en `MERCADOPAGO_WEBHOOK_SECRET`.
5. Prueba con credenciales y usuarios de prueba de Mercado Pago. Cuando termines las pruebas, completa la activación requerida por Mercado Pago, cambia a credenciales de producción y vuelve a comprobar el webhook.

La creación de la aplicación dentro de tu cuenta de Mercado Pago y la emisión de credenciales requieren que tú inicies sesión en el panel. No compartas aquí tus tokens ni secretos.

Documentación oficial: [Checkout Pro](https://www.mercadopago.com.mx/developers/es/docs/checkout-pro/overview), [crear preferencias](https://www.mercadopago.com.mx/developers/es/docs/checkout-pro/create-payment-preference), [webhooks](https://www.mercadopago.com.mx/developers/es/docs/your-integrations/notifications/webhooks).

## Despliegue

- El repositorio está configurado para Vercel. Importa `juliocesarherrera-hub/Cotiq`, deja **Root Directory** como `./`, el preset **Vite**, el comando `npm run build` y el directorio de salida `dist`. `vercel.json` configura las rutas de la SPA y `api/[...path].js` ejecuta la API Express.
- Neon está enlazado al proyecto y la rama `production`. `neon.ts` declara Managed Auth y la función `cotiqhealth`, que comprueba PostgreSQL con `SELECT 1`; en producción su endpoint es el valor de `NEON_FUNCTION_COTIQHEALTH_BASE_URL` seguido de `/`. Consulta la URL emitida por `neon deploy` o la variable en `.env`.
- El inicio de sesión de la aplicación conserva sus cuentas y sesiones de Express en PostgreSQL. Aunque Neon Managed Auth está habilitado en el proyecto, no se usa como proveedor de identidad para evitar migrar o duplicar las cuentas existentes.
- En Vercel configura `DATABASE_URL` con la conexión pooled de Neon, `DATABASE_SSL=true`, `SESSION_SECRET` (al menos 32 bytes aleatorios), `MERCADOPAGO_ACCESS_TOKEN` y `MERCADOPAGO_WEBHOOK_SECRET`. Añade también `NODEJS_HELPERS=0` para que Express procese las solicitudes JSON con sus límites de tamaño habituales. No uses `DATABASE_URL_UNPOOLED` para las solicitudes de la app; se reserva para migraciones y tareas administrativas.
- El esquema de Cotia, incluida la tabla de sesiones, se inicializa idempotentemente en una transacción serializada con un advisory lock; la URL pooled funciona para el tráfico y el arranque de la aplicación.
- Después del primer despliegue, configura `APP_ORIGIN` con el origen HTTPS asignado a Vercel, por ejemplo `https://cotiq.vercel.app` (sin rutas ni barra final), y vuelve a desplegar. Puedes dejar `WEBHOOK_URL` vacía para que Cotia derive la URL de notificaciones, o configurarla como `https://TU-DOMINIO/api/payments/webhook`.
- En Mercado Pago registra `https://TU-DOMINIO/api/payments/webhook` y activa el evento **Payments**. Usa el Access token y el secreto de firma de webhook de producción; son valores diferentes. No pegues secretos en el frontend, no los prefijes con `VITE_` y no subas `.env`.
- El webhook debe poder volver a consultar la API de Mercado Pago. Solo pagos aprobados otorgan acceso; los reembolsos y contracargos revocan la compra correspondiente. Las notificaciones repetidas recalculan beneficios de forma idempotente.

## Estado y límites actuales

- Cuentas, sesiones, pagos, licencia vitalicia, saldo de créditos y consumos viven en PostgreSQL. Las sesiones usan cookie `HttpOnly`, contraseña con hash bcrypt y límites de intentos en autenticación y checkout. El cliente no puede otorgarse licencias cambiando claves o almacenamiento local.
- Las cotizaciones, clientes, catálogo y perfil de empresa se guardan en el almacenamiento local del navegador; no se sincronizan ni se aíslan por cuenta dentro del mismo perfil del navegador. Quien tenga acceso a ese perfil podría verlos.
- El registro no incluye verificación de correo ni recuperación de contraseña. Antes de abrir cuentas al público, configura esos flujos y revisa con asesoría profesional la información legal, fiscal y de consumo aplicable.
- La interfaz del cliente sigue siendo una SPA. Los datos de cuenta y los consumos de créditos se validan en el servidor; no uses estado local como prueba de pago.

## Información legal publicada

La ruta `/legal` incluye términos, aviso de privacidad, cookies y almacenamiento local, y condiciones de compras digitales, entrega y solicitudes de reembolso. El registro y el checkout guardan en PostgreSQL la versión de términos aceptada y la confirmación de mayoría de edad. Si cambian los términos, actualiza `LEGAL_TERMS_VERSION` en `legal-config.js` para solicitar aceptación de la versión nueva.

El proveedor de alojamiento y base de datos de producción aún no está confirmado. Actualiza el aviso de privacidad cuando elijas esos proveedores y antes de procesar datos reales.

## Validaciones

```sh
npm test
npm run lint
npm run build
```
