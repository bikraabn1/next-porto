# Project previews

Each refreshed project uses independent desktop and mobile screenshots inside the existing Safari and phone frames. The mobile image is captured at a mobile viewport, not cropped from the desktop image.

| Project | Capture source | Preview |
| --- | --- | --- |
| Portfolio | Current local app, `http://localhost:3000` | Landing page |
| Sepasang | `https://dev-sepasang.bikraabna.tech` | Landing page |
| SMK Tamtama Kroya | `https://smktamtamakroya.sch.id` | Landing page |
| Affiliator PerpusKita | `https://affiliate.mtisdigital.my.id` | Landing page |
| Kelola PerpusKita | `https://kelola.mtisdigital.my.id` | Public login page, as requested |
| LPMUKP | `https://lpmukp.kkp.go.id/` | Landing page with promotion banner dismissed |
| Lentera | `https://insight-pln.id/login` | Public login page, as requested |

Capture viewports are 1440 × 1000 CSS pixels and 390 × 844 CSS pixels at device scale 2. Output dimensions are 2880 × 2000 and 780 × 1688 pixels. Screenshots use light mode, reduced motion, WebP quality 90, and no resizing. Filenames contain content hashes to invalidate browser and Next image caches. Raster images remain finite-resolution; enlarging beyond their native dimensions can soften them.

Chromium rounds some mobile visual viewports by one physical pixel. Lentera's unmodified mobile capture is 780 × 1687 pixels; the capture check allows this one-pixel height difference.

The client manifest contains asset paths and capture metadata, not staging URLs. Existing CMS public links stay unchanged. Sepasang, Affiliator, and Kelola receive screenshots without adding public visit links. No authentication or database writes are needed. Projects without a supplied URL keep their existing images.

`app/public/datas/project-previews.json` maps CMS slugs to captures. The resolver also supports the original Portfolio and LPMUKP URLs. A different custom image set in CMS overrides the bundled capture.

## Refresh

Run from `next-porto` with the CMS and portfolio development servers available:

```sh
node scripts/capture-project-previews.mjs
node scripts/capture-project-previews.mjs sepasang
```

The script uses Playwright already installed in sibling `porto-cms` and Sharp installed with Next. It defaults to Brave on macOS. Override the browser with `PLAYWRIGHT_CHROMIUM_EXECUTABLE`, or the local portfolio URL with `PORTO_CAPTURE_URL`. Unknown slugs and failed HTTP responses stop the run. Each completed project pair updates the manifest; earlier completed pairs remain available if a later site fails. Pixel dimensions are asserted before saving each capture.

Inspect captures before committing, especially sites with dynamic banners. Delete obsolete capture files only after checking references and the current manifest. The portfolio capture can contain a previous capture inside its own project mockup; one follow-up capture updates that nested preview without an endless refresh loop.

## Validation

The December 10, 2026 refresh passed ESLint, TypeScript, and the production build. Browser checks at 320, 390, 768, and 1440 pixels confirmed all six desktop/mobile pairs load, phone images keep their native proportions, and the project page has no horizontal overflow. Sepasang, Affiliator, and Kelola expose no public visit link. The Kelola caption identifies the login screen. The homepage Sepasang archive dialog loads both captures and closes with Escape. No browser page errors occurred during these checks.
