# Cotiq Interface Design

## Direction

Cotiq's original quote editor, refined conservatively for roof waterproofing workers in Querétaro. The deployed reference is https://cotiq-alpha.vercel.app/; its public quote list was inspected in a real browser. The repository original is checkpoint `2f5c936`. ENERGY 1 / RHYTHM 1 / MOTION 1: clarity within the existing product, not a new visual identity.

Preserve the evergreen header, COTIQ mark, five navigation sections, quote list and filters, compact editor, express voice/text tool and document controls. Add one compact surface panel to that editor. Service and area inputs sit beside a live line amount. No oversized headings or mandatory wizard.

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

## Responsive behavior

- Preserve the original horizontally scrollable five-section navigation on phones. New service selector spans the panel; surface and amount share the next row; action stacks below.
- Summary values stack on small screens; primary actions remain visible and touch-friendly.
- Dense navigation and summary information reflow without horizontal page overflow.

## Prior interface

The separate residential application is preserved in Git at `50552e0` and its source remains available, but it is no longer a second application route. Its validated arithmetic is shared with the original editor. Saved documents from that version are available read-only in a disclosure within Cotizaciones, without migration. New visual changes are scoped to `cotiq-surface`, mobile item rows and the editor heading; other screens retain the original design.
