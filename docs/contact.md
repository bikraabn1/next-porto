# About page and contact form

`/about` uses the existing CMS biography, capabilities, and resume URL. Navigation opens the new page; “Let’s talk” opens `/about#contact`. Homepage anchors remain available.

The form sends a plain-text email through Gmail SMTP. Messages go from `GMAIL_USER` to the fixed `CONTACT_TO_EMAIL`. The visitor’s address is used only as `Reply-To`. The app does not save messages in a database or send automatic replies. A successful response means Gmail accepted the message; it does not guarantee inbox placement.

## Configuration

1. Copy the relevant entries from `.env.example` into `.env.local`. Keep existing CMS and assistant settings.
2. Enable Google 2-Step Verification on `bikraabn@gmail.com`, then create an App Password. Put that password in `GMAIL_APP_PASSWORD`, without the display spaces. Do not use the normal Google account password.
3. Create a Cloudflare Turnstile widget in Managed mode. Allow your actual website hostnames and `localhost` for local development. Use separate development and production widgets where possible. The site does not need to use Cloudflare DNS.
4. Set `NEXT_PUBLIC_TURNSTILE_SITE_KEY` to the public widget key and `TURNSTILE_SECRET_KEY` to its private key. The app supplies action `contact` and verifies both the action and hostname on the server.
5. Set `GMAIL_USER` and `CONTACT_TO_EMAIL` to `bikraabn@gmail.com`.
6. Restart the development server. For hosting, configure the same environment values before building and deploying. The Node.js runtime needs outbound HTTPS and SMTP access to `smtp.gmail.com:465` with TLS.

Only the Turnstile site key is public. Gmail credentials and the Turnstile secret stay on the server. Never commit `.env.local` or paste credentials into chat.

If any configuration value is missing, the form stays visible but disabled, with a direct email link. Direct email remains available if the verification script is blocked. When form submission fails, the visitor’s fields stay filled and a fresh verification is required before retrying.

## API

`POST /api/contact`, same-origin only, with `Content-Type: application/json`:

```json
{
  "name": "Visitor",
  "email": "visitor@example.com",
  "message": "Can we discuss a project?",
  "turnstileToken": "token returned by the widget"
}
```

Limits: name 100 characters, email 254, message 5,000, token 2,048, and total request body 16 KiB. Names cannot include line breaks. All visible fields are required after trimming.

Success: HTTP 200 with `{ "ok": true }`. Errors use `{ "error": "Visitor-facing message" }`: 400 invalid input, 403 origin or verification rejected, 413 oversized body, 415 unsupported content type, 503 missing configuration, 502 verification service or SMTP failure. Responses are not cached. Logs contain only generic failure categories.

Turnstile tokens expire and are reset after submission; expired, invalid, and wrong-host/action responses never trigger SMTP. The submit button and an immediate client guard block repeated submissions while a request is pending. There is no automatic delivery retry because an interrupted SMTP response may leave delivery uncertain.

## Verification

Use Node.js 22.18+ and run:

```bash
npm run test:contact
npm run lint
npx tsc --noEmit --incremental false
npm run build
```

The contact tests mock both Turnstile verification and SMTP, so they never send real email. Browser checks should cover both themes, phone and desktop layouts, keyboard navigation, reduced motion, unavailable configuration, successful submission, verification expiry, service failure, retained input, and repeat-click prevention.

After real credentials are configured, submit one identifiable test message, confirm it arrives at `bikraabn@gmail.com`, and confirm Reply addresses the visitor. This live test is separate from the automated mock checks.

References: [Google App Passwords](https://support.google.com/mail/answer/185833), [Gmail SMTP](https://developers.google.com/workspace/gmail/imap/imap-smtp), [Turnstile server validation](https://developers.cloudflare.com/turnstile/get-started/server-side-validation/).

## Implementation checks

- The 11 automated API tests pass, with both external services mocked.
- Lint, TypeScript, and the production build pass.
- Chromium browser checks cover 1440, 768, and 390 px in light and dark themes; responsive widget sizing; keyboard order; expired verification; failed and successful submission; preserved input; repeated-submit prevention; direct and cross-page contact anchors; and reduced-motion navigation.
- A blocked verification script can be retried without reloading or losing input.
- Live Gmail authentication passed, and Gmail accepted one SMTP integration email with response `250 2.0.0 OK`. Inbox placement was not inspected.
- The live endpoint rejected an invalid Turnstile token with HTTP 403. The production widget remained in verification in the automated browser, so a successful live form submission still needs a manual browser check. Native Safari has not been checked.
