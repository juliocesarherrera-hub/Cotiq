# Cotiq Interface Design

## Sistema vigente

Etapa integral en `polish/cotiq-producto-documentos`, basada en `9378e30`. El sistema vigente y sus decisiones están en [COTIQ-DESIGN-SYSTEM.md](COTIQ-DESIGN-SYSTEM.md); evidencias, capturas y límites en [PRODUCT-QUALITY-VALIDATION.md](PRODUCT-QUALITY-VALIDATION.md). Las notas siguientes conservan la evolución anterior.

## Direction

Current refinement: `refine/cotiq-editor-equilibrado`, based on `8b5b484`, checkpoint `checkpoint/cotiq-continuo-8b5b484`. Design read: Cotiq's measurement tool beside a professional document in preparation, not a long configuration form. ENERGY 1 / RHYTHM 2 / MOTION 1 remain. Preserve evergreen `#193D2C`, action `#087348`, measurement `#E5EEE8`, paper `#FFFFFF`, workspace `#F3F6F4`, secondary `#52665E`. System sans preserves identity; 14px supporting copy and 12px document metadata replace tiny secondary text. Large area and immediate amount remain the focus. No new fonts/assets/dependencies.

Desktop columns are 0.95:1.05 with 32px gutter: the document needs more room than the service selector. The preview pins below the original header only when ResizeObserver confirms it fits the viewport; otherwise it stays in normal flow. Intermediate widths use one comfortable column. Mobile puts the quote total/review beside measurement and then follows a continuous path through compact client/scope/site summaries into document lines, extras, photo/note and final review. A selected client is a compact name/contact row with Change and an explicitly named edit icon. Search results appear during search. Scope is summarized to two lines; the full text remains in direct editing and the document. Inspection conditions open in place on demand, with a persistent unknown/pending summary. Note/photo actions share a row inside the document, avoiding the upward trip after adding work. Added work appears as a priced section only when selected; its native add selector remains directly available when configured. These are task-specific summaries/actions, not seven accordion bars or a new modal stack.

Design review references: Apple `layout.md` › Visual hierarchy (group related work and disclose detail progressively), `entering-data.md` › Best practices (reuse known information), `typography.md` › Ensuring legibility, and `buttons.md` › Best practices. Applied as web principles, not copied native visuals. The earlier paragraphs below document previous iterations.

Current delivery: `refine/cotiq-editor-continuo`, based on `a81ca2f`, protected by `checkpoint/cotiq-documento-vivo-a81ca2f`. The editor is a continuous workspace: search/select clients inline, edit the visible scope in place, record inspection reasons directly, and add priced extras inside the document. Photos and their removal remain beside the working surface. Only advanced commercial tools and voice need a contextual panel; final review remains a deliberate confirmation.

ENERGY 1 / RHYTHM 2 / MOTION 1. Preserve the existing evergreen, system type and paper motif. Bordered 44px secondary controls communicate interactivity without competing with green Review. Quiet rules separate tasks rather than repeated cards. Neutral “Sin evaluación registrada” means unknown, never a healthy roof. Desktop panels sit at the side; mobile panels rise from the bottom, with one active dialog, trapped keyboard focus and restored focus on close. No fixed action covers the keyboard. The paragraphs below record earlier iterations.

Latest editor direction, `design/cotiq-editor-documento-vivo`, based on `8a6ec05`: a working surface beside a live quotation document. Replace the seven accordion rows with direct domain actions. Desktop has service/area/rate and contextual controls at left, paper preview at right; mobile has a large area control, immediate amount/review row, contextual actions and the full document below. Nothing is fixed over the keyboard. Three tested layout states cover narrow phones, intermediate screens and wide desktop.

Keep original header/logo/navigation. Local tokens: evergreen ink `#193D2C`, original action `#087348`, sage measurement surface `#E5EEE8`, workspace `#F3F6F4`, paper `#FFFFFF`, muted `#52665E`, input/action edge `#708879`; amber remains inspection/error context. The document's green top rule is the identity motif. One restrained shadow gives the paper preview a distinct level; the editing controls stay flat. System sans, 16px service selection, 38–46px measured area and 23–30px amount emphasize quantities, not oversized titles. Main text/measurement contrast is 10.16:1, muted/measurement 5.18:1 and action edge/workspace 3.52:1, executed in the contrast script.

ENERGY 1 / RHYTHM 2 / MOTION 1: asymmetric editing/document composition, compact actions and restrained feedback. Icons identify client, added work, camera, note, dictation and settings using the existing Lucide dependency. The arrow on review indicates progressing to document review, not a generic decorative motif. Native dialogs focus a concrete temporary task; no replacement seven-tab bar, new assets, fonts or dependency. Valid values update the same quote lines automatically. The preview and mobile amount receive one shared `quoteTotals` result; PDF/review use that same canonical calculator. The older direction paragraphs below describe previous deliveries.

Current refinement: `refine/cotiq-cotizacion-rapida`, based on `291ca74`. The editor's single job is now service → area → total → review. ENERGY 1 / RHYTHM 1 / MOTION 1 remain unchanged. Preserve evergreen header `#173C2B`, workspace `#F3F6F4`, paper `#FFFFFF`, ink `#1B2B22`, action `#087348` and amber `#FFF2D6` for inspection. No new fonts, assets, animation or navigation. Existing system type and compact green components keep Cotiq recognizable.

Desktop: `[service | area − 50 + | total] → Review`, then optional client/conditions/photos and advanced tools. Phone: `[service] [area | total] [Review]`, with a full-width area row at 320px. Input and button targets are at least 44px in the new flow. Secondary disclosures now sit 10px apart to avoid unused space. The focal point is the live monetary total tied to the same document lines used by the PDF.

Interaction replaces repetition: valid manual area/extras changes synchronously update the linked group without an Apply button. Invalid text stays editable and blocks document use. The selected template is a frozen copy independent of catalog edits. Changing template revision requires confirmation. Voice/text produces an explicit interpretation preview. A short review dialog shows the document's actual lines and conditions with local save feedback; no invented public portal. Client selection populates existing fields, while only name/phone are initially exposed when adding details.

Template setup starts with prepared name, rate, inclusions and tax confirmation. Optional validity and commercial details sit under More options. Missing validity is honestly undefined, not fabricated. Inspection depends on the user's stated damage/leaks/unknown conditions, never a default. These choices apply Apple's entering-data/visual-hierarchy principles to the existing web UI; they do not copy a native interface. The previous delivery details below remain historical context where they describe explicit Apply.

Cotiq's original quote editor, refined conservatively for roof waterproofing workers in Querétaro. The deployed reference is https://cotiq-alpha.vercel.app/; its public quote list was inspected in a real browser. The repository original is checkpoint `2f5c936`. ENERGY 1 / RHYTHM 1 / MOTION 1: clarity within the existing product, not a new visual identity.

Preserve the evergreen header, COTIQ mark, five navigation sections, quote list and filters, compact editor, express voice/text tool and document controls. One surface panel selects a confirmed service, area and live service total. Extras and breakdown are disclosures; no mandatory wizard. The local reference is recovered commit `770d741` plus safe-local-auth base `49a8d59`; implementation branch `feature/cotiq-impermeabilizacion-integrada`.

## Palette and surfaces

- Paper white work surfaces and a pale green-tinted workspace ground.
- The original evergreen header `#173C2B` and COTIQ mark remain the brand anchor.
- Deep evergreen ink carries primary text; muted green-gray supports secondary information.
- Emerald identifies the primary action, selection, and positive business states.
- Amber and rose are reserved for warnings and errors.
- Existing workspace `#F3F6F4`, white panels, ink `#1B2B22`. New surface panel `#EDF6F0`, action `#087348`, secondary `#405349`, input edge `#708879`, aligned with the original express tool.

## Typography and hierarchy

- Preserve the original system sans-serif scale. New labels 12px, inputs 14px, panel title 15px and calculated amount 23px. Editor heading 1.2rem. No new font download or replacement wordmark.
- Keep monetary values and quote identifiers visually distinct from supporting labels.
- Avoid decorative all-caps tracking for routine copy.

## Layout and components

- Primary navigation is unchanged: Cotizaciones, Clientes, Catálogo, Mi Empresa and Licencia. The original application is the root route, also available through the old `?classic=1` URL. Do not route to the separate three-step application.
- Keep page content in a consistent centered workspace with responsive gutters.
- Use white work surfaces over the mineral ground, 8px fields, 10px buttons and 14–18px service containers. Borders distinguish inputs; avoid repeated shadows.
- Favor readable lists, forms, filters, and summary rows over decorative cards.
- Make empty states useful: explain the next task and provide a direct action without inventing customer data.
- New controls use semantic labels, 44px actions, visible focus, inline errors, live amount/status and reduced motion. Existing secondary functions retain their current behavior.
- Service setup initially shows only rate, inclusions, tax and validity, followed by explicit business confirmation. Scope, warranty, terms and extras are optional disclosures. The dialog traps focus, restores it on close and warns before discarding edits.
- Catalog keeps its original list and adds five small service entries. No default prices or guarantees. Amber indicates preliminary estimates or a pending replacement of document conditions.
- Surface changes preserve job-specific conditions for the same template revision. Selecting a different service or revision warns before Apply replaces those conditions. Pending panel changes block save/PDF/share until applied.

## Responsive behavior

- Preserve the original horizontally scrollable five-section navigation on phones. New service selector spans the panel; surface and amount share the next row; action stacks below.
- Summary values stack on small screens; primary actions remain visible and touch-friendly.
- Dense navigation and summary information reflow without horizontal page overflow.
- At 320px, area controls occupy their own row so quantities remain legible. At 390px and above, surface and total share a row. Optional extras remain closed by default. No additional animation is needed for arithmetic; the amount updates immediately.

## Prior interface

The separate residential application is preserved in Git at `50552e0` and its source remains available, but it is no longer a second application route. Its validated arithmetic is shared with the original editor. Saved documents from that version are available read-only in a disclosure within Cotizaciones, without migration. New visual changes are scoped to `cotiq-surface`, mobile item rows and the editor heading; other screens retain the original design.
