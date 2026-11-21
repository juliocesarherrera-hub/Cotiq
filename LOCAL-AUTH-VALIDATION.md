# Autenticación local: diagnóstico y verificación

## Causa comprobada

Al comenzar, Vite escuchaba en 5173 y no había Express en 3001. `npm run dev:web` ejecutaba solo `vite`. El proxy enviaba `/api` a `http://localhost:3001`.

Se reprodujo HTTP 502 con `GET http://127.0.0.1:5173/api/health`. La terminal de Vite registró `http proxy error: /api/health` y `ECONNREFUSED`. El 502 provenía del proxy de Vite al no alcanzar Express; no era un rechazo de contraseña de la aplicación ni un error PostgreSQL comprobado.

El `.env` existente contiene una URL remota de Neon. No se consultó ese servicio y no se puede afirmar su rol exacto; se trató como potencial producción. `initializeServer()` ejecuta `initializeDatabase()`, que corre el esquema con `CREATE TABLE`, `ALTER TABLE` e índices. Por ese motivo no se arrancó el backend con ese archivo.

Durante la preparación se detectó que `node --watch` reiniciaba Express al cargarse dependencias de codificación en una solicitud JSON. La conexión podía cortarse y reaparecer el 502. El lanzador local utiliza un proceso estable sin ese watcher. Para aplicar cambios del backend se reinicia su terminal.

Había procesos Vite en 5173 y 5174. No se detuvieron procesos desconocidos. El proyecto ahora fija 5173 con strictPort; evita cambiar silenciosamente de puerto y provocar rechazo del origen.

## Corrección local

- Se reutilizaron los binarios PostgreSQL 18 instalados; no se instaló software.
- Cluster nuevo bajo `.local-dev/postgres`, propio del proyecto, autenticación SCRAM, escucha solo IPv4 loopback y puerto 55432. El PostgreSQL existente en 5432 no fue utilizado.
- Base nueva `cotiq_dev`; rol SQL `cotiq_app` sin superusuario, creación de bases o creación de roles. La contraseña y el secreto de sesión se generaron aleatoriamente para este entorno, sin copiar `.env`.
- `setup:local` prepara únicamente ese cluster y no crea usuarios de la aplicación. El arranque de Express crea/verifica tablas solo allí.
- `dev:api` lee exclusivamente `.local-dev/api.env`, verifica host, puerto, base, rol y marcador del cluster y rechaza configuraciones ajenas antes de importar Express.
- Los secretos locales y el cluster están ignorados por Git. La huella SHA-256 del `.env` original coincidió antes y después de la preparación.
- El proxy de desarrollo apunta a `127.0.0.1:3001`. El origen local autorizado sigue siendo 5173, con el alias loopback que ya permite la aplicación.
- El wrapper exclusivamente local bloquea pagos, webhooks, IA e importación externa con 503. Los handlers originales, la autenticación, las cuotas, las licencias y las reglas de acceso no se desactivaron ni alteraron.
- El arranque directo de `server/start.js` en modo no productivo también exige la configuración aislada. El handler de Vercel y la configuración de producción no se modificaron.

## Prueba real, sin autenticación simulada

`scripts/check-local-auth.mjs` verificó primero mediante PostgreSQL la identidad real de `127.0.0.1:55432/cotiq_dev` y las restricciones del rol SQL. Después usó Chromium aislado y la API real a través de Vite, sin interceptar solicitudes ni simular respuestas.

La comprobación creó por el registro normal una cuenta de prueba no privilegiada en la base nueva. Verificó su hash bcrypt, `isAdmin=false`, `credits=0`, `has_lifetime=false`. No se utilizaron cuentas existentes ni datos de producción y no se concedieron créditos o licencias. La cuenta ordinaria de prueba permanece solo en ese entorno aislado.

| Comprobación | Resultado |
| --- | --- |
| Salud, Express directo y vía Vite | 200, consulta real SELECT 1 |
| Cuenta sin sesión | 401 |
| Registro normal en base local | 201 |
| Contraseña incorrecta | 401 |
| Login desde formulario original | 200 |
| Cookie de sesión | HttpOnly, SameSite=Lax |
| Consulta de sesión autenticada | 200, mismo usuario registrado |
| Origen distinto, puerto 5174 | 403 |
| Consumo sin créditos | 402 |
| Pagos externos en entorno aislado | 503, sin llamar al proveedor |
| Cierre de sesión | 204; acceso posterior 401 |
| Respuestas 502 durante el recorrido final | Ninguna |
| Errores de ejecución en la página | Ninguno |

No se ha comprobado que una cuenta publicada pueda iniciar sesión localmente. La base local es independiente: no contiene sus contraseñas, créditos o licencia. Para usar identidades remotas habría que autorizar y definir un backend remoto de desarrollo y revisar sesión/origen; no se añadió un proxy a producción ni se cambió el proveedor de identidad.

La suite completa terminó con 34 pruebas aprobadas. Lint no reportó errores ni advertencias nuevas; permanecen cinco advertencias del `App.jsx` original. No se modificó ningún archivo de interfaz o impermeabilización para resolver el acceso.

## Comandos y alcance

Archivos modificados: `.gitignore`, `package.json`, `vite.config.js`, `server/start.js` y `README.md`. Archivos nuevos: `server/local-environment.js`, `server/local-environment.test.js`, `server/local-start.js`, `scripts/local-postgres.mjs`, `scripts/setup-local.mjs`, `scripts/start-local-api.mjs`, `scripts/check-local-api.mjs`, `scripts/check-local-auth.mjs` y este informe. Los archivos privados generados bajo `.local-dev` no se incluyen en Git.

En la terminal de VS Code, dentro de `presufast`, detén primero terminales anteriores de Vite/Express con Ctrl+C:

```powershell
npm run setup:local
npm run dev
```

Abre `http://127.0.0.1:5173/`. `dev:web` por sí solo sigue siendo únicamente el servidor de interfaz. `npm run check:local` muestra diagnóstico sin valores de credenciales.

La API temporal de verificación se detuvo al finalizar para liberar 3001 y permitir que el usuario gestione `npm run dev` desde su terminal. No se detuvieron los procesos Vite desconocidos que ya estaban abiertos; deben cerrarse desde sus terminales antes del arranque conjunto.

No se modificaron archivos de `src`, pantallas, estilos, funciones de impermeabilización, schema SQL, datos de usuarios existentes, lógica de pagos ni configuraciones globales. No se publicó nada ni se conectó a la base remota.
