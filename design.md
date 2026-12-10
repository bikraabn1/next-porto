# Bikra Abna portfolio design system

This is the visual direction approved in the December 2026 portfolio redesign. It replaces the previous Swiss editorial / technical archive treatment. The CMS is a separate project and is outside this redesign.

## Direction

The portfolio presents real development work with large sans-serif typography, a restrained teal palette, rounded image frames, and motion that follows scrolling. Project imagery carries the detail; navigation and reading surfaces stay quiet.

Reference roles:

- DADA Montréal: spatial reveals and changes in scale while scrolling. Its typography and multicolor palette are not part of this design.
- Premotio: Inter Tight typography, medium-weight headings, rounded cards, and pill controls.
- Polpharma Biologics: the teal, coral, and ice palette.

## Shared foundation

Inter Tight is bundled locally in `public/fonts/InterTight`, with its OFL license. Headings use weight 500; body text uses weight 400. Display tracking is tighter than body text. Navigation, content, dialogs, chat, and recovery screens use the same family.

| Role | Light | Dark |
| --- | --- | --- |
| Primary brand | `#005453` | `#005453` |
| Page surface | `#F7FAFA` | `#082E30` |
| Alternate surface | `#E6EFEF` | `#103A3C` |
| Main text | `#163B3B` | `#E1EFED` |
| Secondary text | `#526C6C` | `#ABC7C4` |
| Accent | `#F55D5D` | `#F55D5D` |
| Text on accent | `#002B2B` | `#002B2B` |

Cards and dialogs use approximately 24–26px radii. Image frames use smaller inner radii. Main controls have a pill radius and at least 44px touch targets. Borders use low-opacity colors derived from the current text palette.

`SiteShell` owns the active theme and shared navigation. The theme follows the system preference until the visitor chooses one, then persists under `porto-theme`. The previous preview preference is read for compatibility. Native View Transitions reveal the new theme with a halftone mask; a masked veil covers other browsers. Reduced motion disables decorative animation.

## Routes and content

- `/` renders the approved landing design using CMS projects, featured flags, biography, resume URL, capabilities, experiences, and section order.
- `/projects` displays the complete CMS project collection with public/source links only where available.
- `/experience` displays full career entries and certifications from the existing CMS endpoints.
- `/jackson-bot` uses the same design system for suggestions, conversation, composer, loading, and errors. The existing AI transport and CMS feature guard remain in place.
- The review-only `/test` route is retired; the approved design lives at `/`.
- The homepage shell matches the hero background through the navbar area in both themes. A static grain tile and faint elliptical contours add texture behind the hero without affecting interaction.
- Loading, 404, route errors, and root recovery states use plain language and the shared palette.

The CMS feature flags still control Projects, Experience, and Assistant visibility. Disabled routes retain their 404 behavior. UI rollout does not enable features or modify the CMS.

The original seeded hero headline is replaced visually by the approved two-line headline. A custom CMS headline still renders. The CMS biography and configured CV URL remain active. The old marquee copy is retired with the archive-style decoration.

## Motion and navigation

The landing uses masked heading entrances, a scroll-linked project deck, sticky featured cards, and viewport reveals. `PageTransitions` handles internal navigation with a brief teal cover and a wordmark whose coral dot matches navigation. Same-page anchors scroll to their section, and mobile navigation supports Escape.

The navbar, intro, assistant, and favicon metadata use the approved teal logo under `/brand/`. Explicit favicon, PNG, and Apple touch icon URLs replace the old color-named and file-based icon routes, avoiding stale cached URLs and competing metadata.

Important content remains server-rendered. Reveals are enabled after hydration, and reduced-motion visitors receive static content. Dialogs use the native dialog element for focus trapping, Escape, and focus return.

## Nine-ball section

The interaction follows the two main projects. It is a horizontal, open composition with no table, rails, pockets, rack outline, or felt background. The cue sits on the left and the nine balls form a diamond on the right. The balls use primary teal with no visible numbers.

Scroll brings the balls together. Once ready, visitors swipe the cue ball to the right, tap it, or use the Break button. A keyboard user can take the same shot with Enter. The balls scatter and reveal nine technology icons linking to their documentation. The cue ball and cue stick disappear after the break animation. Rack again restores the composition.

The break is a choreographed interaction rather than a physics simulation. On mobile, the visible balls are smaller while interactive targets remain at least 44px. Reduced motion skips the animated shot and scatter.

## Project images

The presentation uses a Safari-style desktop frame, with a phone overlapping the right side when a real mobile capture is available. It is assembled in HTML/CSS, not flattened into one image.

Existing responsive captures cover the portfolio and LPMUKP. Desktop and mobile screenshots were taken at their own viewport sizes. Other projects use their supplied screenshot in a browser frame; no mobile layout is fabricated. Original screenshots remain separate assets so they can be replaced independently.

The portfolio captures currently show the previous published design. Updating that project’s screenshots or refining device composition can be done independently of the UI rollout.

## Review and rollback checkpoints

Changes are split into local commits. Nothing is pushed or deployed by this rollout.

| Commit | Stage |
| --- | --- |
| `67bf711` | Approved preview checkpoint, before promoting the design |
| `01b7a41` | Shared theme, font, navigation, and CMS-backed homepage |
| `06d0867` | Project archive, experience, and Safari + phone mockups |
| `1ce9568` | Assistant UI, loading, 404, and error recovery |
| `927b681` | Horizontal monochrome billiards and cue cleanup |
| `34ead36` | Removal of unused legacy editorial motion components |
| `f954a5d` | Shared recovery font and navigation polish |

The checkpoint records the earlier preview as well as the original homepage. Existing unrelated API changes and local dependency/asset files were preserved outside these UI commits.

## Validation

- Repository-wide ESLint and TypeScript checks pass.
- Production build succeeds against the existing CMS integration.
- Browser checks cover Home, Projects, Experience, and 404 in both themes at 1440, 768, 390, and 375px.
- Interaction checks cover scroll assembly, the horizontal rightward shot, keyboard activation, reset, cue cleanup, native dialogs, and reduced motion.
- Safari/phone image presentations and internal page transitions are checked in the browser.
- Assistant rendering, streamed text, conversation persistence, and friendly errors are checked with mocked responses through a temporary UI harness. The harness is removed before the final build. No live model request is needed for these UI checks.
- The actual Assistant route continues to return 404 while its CMS feature flag is disabled.

## Dedicated About page and contact

`/about` expands the homepage profile into biography, working approach, CMS capabilities, CV access, and a contact form. It shares the existing Inter Tight typography, teal/coral palette, rounded surfaces, navigation transitions, and both themes. The homepage retains its About and contact anchors and links to the full page.

The form uses Gmail SMTP and server-verified Cloudflare Turnstile. Missing credentials leave the form disabled with direct email contact visible. Configuration and delivery semantics are documented in `docs/contact.md`.

## Theme and entrance motion

Theme changes reveal the new page through a fine halftone front moving diagonally across the viewport for 950 ms. The mask uses a small generated SVG with repeating dot patterns; animation moves the mask without redrawing a canvas or adding a WebGL dependency. Browsers without View Transitions use the same halftone on a short veil. Reduced motion switches immediately, and repeated clicks cannot start competing transitions. If fonts have not settled after a bounded wait, the theme applies immediately to avoid misaligned snapshots.

The first visit in a tab opens with the existing logo and wordmark in one horizontal composition. They move and shrink into the actual navbar positions over 950 ms, while the background clears and the page content follows. The destination mark stays hidden until the handoff completes. The intro offers keyboard-accessible Skip and Escape, returns access to the page on completion, and is skipped for repeat visits, reduced motion, blocked storage, or disabled JavaScript. Resizing during the handoff releases the page immediately. A four-second bootstrap watchdog prevents failed hydration from leaving the page covered. No percentage or simulated progress is shown.

Halftone connects the theme transition to the page texture; the intro connects the opening identity directly to navigation. Direction references: [Codrops Dither](https://interlude.crnacura.workers.dev/transitions/dither/) and [Joffrey Spitzer’s shared-element transitions](https://tympanus.net/codrops/2026/02/18/joffrey-spitzer-portfolio-a-minimalist-astro-gsap-build-with-reveals-flip-transitions-and-subtle-motion/). Inter Tight, the teal/coral palette, and the current layout remain the visual direction. Motion review and validation are recorded in `docs/motion-review.md`.
