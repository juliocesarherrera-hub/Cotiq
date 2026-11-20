# Cotiq Interface Design

## Direction

A mobile-first quoting tool for residential roof waterproofing workers in Querétaro. The primary composition is service, measured surface, then a reviewable amount. ENERGY 2 / RHYTHM 2 / MOTION 1.

The distinctive interaction is the measured area: a generous decimal field paired with m² and an immediate total. Configuration is deliberately denser than everyday quoting. No decorative illustrations, generated assets, metric dashboard, gradients or glass effects.

## Palette and surfaces

- Paper white work surfaces and a pale green-tinted workspace ground.
- Evergreen text and the Cotiq wordmark anchor the light header without consuming phone space.
- Deep evergreen ink carries primary text; muted green-gray supports secondary information.
- Emerald identifies the primary action, selection, and positive business states.
- Amber and rose are reserved for warnings and errors.
- Tokens: mineral `#F3F6F4`, ink `#173D32`, action `#087348`, white `#FFFFFF`, secondary `#52665E`, input edge `#75867C`.

## Typography and hierarchy

- Use platform system sans-serif fonts for familiar, offline legibility; body 17px, labels 15px and tabular monetary values. The large area input is the only emphatic numeric element in data entry.
- Keep monetary values and quote identifiers visually distinct from supporting labels.
- Avoid decorative all-caps tracking for routine copy.

## Layout and components

- Primary navigation: Cotizar, Guardadas, Mis servicios and Respaldo. Keep the previous editor available through an explicit link for historical documents and secondary functions.
- Keep page content in a consistent centered workspace with responsive gutters.
- Use white work surfaces over the mineral ground, 8px fields, 10px buttons and 14–18px service containers. Borders distinguish inputs; avoid repeated shadows.
- Favor readable lists, forms, filters, and summary rows over decorative cards.
- Make empty states useful: explain the next task and provide a direct action without inventing customer data.
- Visible keyboard focus, semantic controls, 48px actions, inline errors, live status, reduced motion and responsive reflow are required. PDF generation and backup verification must have real loading and failure states.

## Responsive behavior

- Four compact navigation choices remain visible on narrow viewports. Forms stack; totals and primary actions stack before content becomes crowded.
- Summary values stack on small screens; primary actions remain visible and touch-friendly.
- Dense navigation and summary information reflow without horizontal page overflow.

## Prior interface

The prior general-purpose editor and its styles remain available at `?classic=1`. Its visual redesign is outside this version. New CSS is scoped to `roof-` components to avoid restyling old documents.
