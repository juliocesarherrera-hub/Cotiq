<!-- antislop:start -->
## antislop
For UI, copy, people, mobile layout, or code comments work, read these installed skill files directly (use these paths even if a same-named global skill exists):
- Core filter, always on: `antislop`: `.codex/skills/antislop/SKILL.md`
- UI / visual: `antislop-ui`: `.codex/skills/antislop-ui/SKILL.md`
- Copy & text: `antislop-copywriting`: `.codex/skills/antislop-copywriting/SKILL.md`
- People: `antislop-human`: `.codex/skills/antislop-human/SKILL.md`
- Mobile / responsive: `antislop-layoutmobile`: `.codex/skills/antislop-layoutmobile/SKILL.md`
- Code comments: `antislop-code`: `.codex/skills/antislop-code/SKILL.md`
Before starting, follow the core's "Two Usage Modes" section in strict order: explicit session instruction first, then global preference, then ask. A session instruction always wins. For a resolved mode, say `antislop active: <mode> (session override).` or `antislop active: <mode> (global preference).` once before presenting findings or making edits, using the actual mode and source. Acknowledging the user's request without naming the source does not replace this notice.
Only an explicit choice of antislop during or after selects a session mode. A request to review, audit, or avoid file edits does not select a mode; read the global preference in that case. Another skill's mode does not select antislop's mode.
If the mode is unresolved, ask during/after and end the response; wait for the answer before any UI review, planning, or concept. For read-only tasks, put the active-mode notice only at the start of the final answer, never in progress messages. For editing tasks, announce before the first edit and omit it from the final answer.
To update antislop later: `npx antislop-ai --update`, or run `npx antislop-ai` and pick Overwrite them.
<!-- antislop:end -->

## Cotiq: preparación y revisiones

- Dirección creativa e integración local autorizadas en `design/cotiq-producto-integrado`, base `97ce31e`, recuperación `checkpoint/cotiq-antes-direccion-97ce31e`; punto funcional `checkpoint/cotiq-integrado-funcional` (`5bfdfcc`). Esta autorización posterior permite implementar la dirección en la rama aislada sin otra ronda de aprobación de detalles. Sistema en `COTIQ-DESIGN-SYSTEM.md`, pruebas en `INTEGRATED-PRODUCT-VALIDATION.md`. Mantener documento de solo lectura y fuente canónica compartida; no publicar, conceder créditos, modificar autenticación ni datos de producción.

- Etapa integral autorizada: `polish/cotiq-producto-documentos`, base `9378e30`. Recuperaciones locales: `checkpoint/cotiq-equilibrado-9378e30` y `checkpoint/cotiq-documentos-a4` (`2ac3c44`). Sistema vigente en `COTIQ-DESIGN-SYSTEM.md`; evidencias y límites en `PRODUCT-QUALITY-VALIDATION.md`. No publicar ni investigar precios externos en esta etapa.

- Composición actual autorizada: `refine/cotiq-editor-equilibrado`, base `8b5b484`, recuperación `checkpoint/cotiq-continuo-8b5b484`. Resúmenes compactos con edición contextual; fotos/notas dentro del documento tras adicionales. No cambiar PDF ni cálculos como parte de esta mejora. Informe `EDITOR-COMPOSITION-VALIDATION.md`.

- Editor continuo autorizado en `refine/cotiq-editor-continuo`, base `a81ca2f`, recuperación `checkpoint/cotiq-documento-vivo-a81ca2f`. Clientes, alcance, inspección y adicionales se editan contextualmente sin ventanas comunes. Mantener fuente única de cálculos, PDF y controles comerciales existentes. Informe: `CONTINUOUS-EDITOR-VALIDATION.md`.

- AntiSlop: el usuario eligió DURING para el desarrollo y diseño de Cotiq. Esta instrucción de proyecto conserva esa elección para futuras sesiones; aplicar el núcleo y las skills pertinentes antes de trabajar.
- Antes de implementar el rediseño, presentar el diagnóstico y el plan para revisión del usuario. No modificar pantallas hasta recibir autorización.
- Recuperación conservada en `refine/cotiq-original-superficie`, referencia `770d741`; base local segura `49a8d59`. Implementación autorizada en `feature/cotiq-impermeabilizacion-integrada`. La versión especializada previa se conserva en `redesign/cotiq-impermeabilizacion`, commit `50552e0`. No publicar, ejecutar migraciones ni modificar datos de producción.

### Dirección de recuperación aprobada

- Conservar identidad, cabecera, navegación de cinco secciones y editor original. Las skills deben perfeccionar esos componentes, sin sustituir el producto.
- Especialización autorizada dentro del editor original: cinco plantillas, tarifas confirmadas, superficie, adicionales, impuestos configurados, estimaciones preliminares y PDF existente. Configuración progresiva y refinamiento conservador. Sin cambios de autenticación/pagos, nuevas claves de almacenamiento ni migraciones. Las plantillas viven como metadatos opcionales del catálogo; cada documento conserva su copia.
- No mantener dos aplicaciones como destino final. Reutilizar la lógica comprobada y conservar documentos especializados de forma no destructiva.
- Rediseño interior del editor autorizado sobre `8a6ec05`: rama `design/cotiq-editor-documento-vivo`, recuperación `checkpoint/cotiq-rapida-8a6ec05`. Composición servicio/superficie junto a documento vivo; acciones contextuales en lugar de siete acordeones/pestañas. Conservar cabecera/logo/navegación, calculadoras canónicas, tarifas, historial, controles de acceso y todas las capacidades avanzadas. Nota opcional en el documento existente, sin nuevas claves ni migraciones.
- Refinamiento rápido autorizado sobre `291ca74`: rama `refine/cotiq-cotizacion-rapida`; recuperación `checkpoint/cotiq-integrada-291ca74`. Servicio/superficie actualizan sus partidas automáticamente; el guardado permanece explícito. Selección de plantilla congelada, cambio de revisión confirmado y voz con aceptación previa. Configuración breve, cliente progresivo y herramientas avanzadas conservadas. Sin alterar reglas financieras, autenticación ni persistencia.

### Thermos mediante lectura explícita

Thermos está instalado globalmente. Esta referencia local permite consultar su procedimiento; no registra el plugin ni garantiza su carga automática en el catálogo de Codex.

- Antes de una revisión Thermos solicitada, comprobar y leer `C:/Users/julio/.codex/plugins/cache/agent-thermos/thermos/0.1.3/skills/thermos/SKILL.md`.
- Leer sus rúbricas `references/thermo-nuclear-review.md` y `references/thermo-nuclear-code-quality-review.md`, relativas a esa skill.
- Seguir su workflow: delimitar el alcance, reunir el mismo diff y contexto para ambos revisores, ejecutar las revisiones de seguridad/corrección y calidad/mantenibilidad mediante subagentes de Codex cuando estén disponibles y sintetizar hallazgos con evidencia. Si no hay subagentes, la skill permite dos pasadas secuenciales claramente separadas.
- Las rúbricas se centran en cambios del diff. No presentar un diagnóstico del código existente como una auditoría Thermos de cambios nuevos.
- Si desaparece la ruta, descubrir la instalación disponible e informar la limitación. No reinstalar, modificar JARVIS ni simular una revisión.
