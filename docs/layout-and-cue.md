# Portfolio layout and cue interaction

Navigation and content use `--site-content-width: 1472px` with shared gutters: 48px on desktop, 32px through the tablet range, and 20px on phones. The header's border aligns with homepage project cards and the project archive. Navigation collapses when its links stop fitting, including the tablet range.

Resume actions form one grid. More about me occupies its own row; Indonesian and English downloads share equal columns when space allows and stack at narrower widths. Margins no longer stagger wrapped buttons.

The homepage and About page read `/api/pages/skills`. Hard and soft skills appear separately. Explicit empty groups stay hidden. An older CMS without this endpoint still uses the existing capabilities fallback. Visibility controls live in CMS CV studio and affect these lists, not technologies shown in project records or the nine billiards tools.

## Pulling the cue

The visible cue stick has a 44px-high drag target. Pointer capture keeps the pull active when a mouse or finger leaves its bounds. The white ball stays still while the stick moves left. Releasing at 35% or more triggers the shot; shorter pulls return the stick without breaking. Pull distance is capped relative to scene width, and stronger shots travel slightly faster.

Clicking the cue ball or stick does not shoot. Pointer cancellation, lost capture, Escape, and blur clear the pull. After the scatter animation, the cue and white ball disappear. Rack again restores the ready state and focuses the stick.

Keyboard controls are described next to the scene: Left/Down pulls, Right/Up reduces the pull, End fully charges, Home/Escape clears, and Enter/Space releases a charged shot. Enter without a pull does nothing. Reduced motion retains the interaction but skips the shot animation.

## Verification

CMS Playwright tests cover mouse pull/release, actual stick displacement, the stationary cue ball, click prevention, short pulls, Escape, keyboard charging, reset focus, Chromium touch input, and touch cancellation. Layout checks compare header/card bounds and button nonoverlap at 320, 375, 768, 1024, 1440, and 1920px. Desktop/mobile visual screenshots were inspected. Real iOS/Safari touch remains a manual check.

The shared delivery review is in `../porto-cms/docs/ui-review.md`.
