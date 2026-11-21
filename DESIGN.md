# Cotiq Interface Design

## Direction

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
