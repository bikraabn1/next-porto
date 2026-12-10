# Bikra Abna Portfolio

Next.js 16 portfolio with React 19, TypeScript, and Tailwind CSS. The public app reads projects, experience, certifications, biography, capabilities, and feature settings from the separate CMS.

## Public pages

- `/`: selected projects, responsive browser/phone previews, interactive billiards, About teaser, and career overview.
- `/about`: biography, working approach, capabilities, CV, and the contact form.
- `/projects`: CMS project archive.
- `/experience`: career entries and certifications.
- `/jackson-bot`: portfolio assistant, when enabled in CMS settings.

The retired `/test` preview has no route. Automated checks remain in `tests/`.

## Design and branding

The current UI uses Inter Tight, teal and coral, light/dark themes, a halftone theme transition, and an intro that moves the logo into the navbar. Project previews use real desktop and mobile captures where available.

The active icon assets live in `public/brand/`. Navbar, intro, assistant, and favicon metadata use the same approved teal mark. The page-transition wordmark uses the same coral dot as navigation.

See [design.md](design.md) and [motion review](docs/motion-review.md) for behavior and verification details.

## Local setup

```bash
npm install
npm run dev
```

Open [localhost:3000](http://localhost:3000). Configure `CMS_URL` and `NEXT_PUBLIC_CMS_URL` for your CMS; both default to `http://localhost:5173`. Keep real credentials in an ignored environment file.

[Contact setup](docs/contact.md) covers Gmail SMTP, Turnstile, and the environment variables listed in `.env.example`. Assistant requests use `GOOGLE_GENERATIVE_AI_API_KEY`.

## Checks and production build

Use Node.js 22.18+ for the native TypeScript test commands.

```bash
npm run lint
npm run test:contact
npm run test:motion
npx tsc --noEmit --incremental false
npm run build
npm run start
```

Contact tests mock SMTP and Turnstile and do not send email. Motion tests check the halftone mask at phone, tablet, desktop, and wide-screen sizes.
