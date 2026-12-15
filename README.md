# TrustLogiq — Independent Private Investment Group

Corporate one-page website for **trustlogiq.de**, repositioned from the former
`app.trustlogiq.store` landing page (GitHub: `JunisRizal/Celiblue`, kept unchanged as backup).

- **Positioning:** “Independent by nature. Selective by conviction.” — an independent private
  investment group investing primarily its own capital. No public capital raising, no return
  promises, no invented portfolio companies, investors or track record.
- **Preserved:** existing earth/world hero background (`public/hero-bg.png`), hero animation
  styles, overall layout/spacing and the TrustLogiq logo.
- **Media credit:** the visual band video (`public/videos/seal-loop.mp4`) shows seals diving
  underwater in South Africa by Zlatin Georgiev via Pexels (Free License), transcoded to a
  1080p ping-pong loop; poster frame from the same clip.
- **Content:** hero, About, Investment Focus, Investment Approach, Partnerships, Contact and
  footer as defined in the project briefing (15 Dec 2026).

## Development

```bash
npm install   # or: pnpm install (pnpm-lock.yaml is committed)
npm run dev
npm run build # production build into dist/
```

## Deployment (trustlogiq.de)

Production hosting is **GitHub Pages** (workflow `.github/workflows/pages.yml` builds
`dist/` with `pnpm install --frozen-lockfile` + `npm run build` and deploys on every push
to `main`). This repository is therefore public; it contains no secrets.

DNS at the registrar (United Domains/UDAG) for the custom domain — mail records
(MX `mx00/mx01.udag.de`, SPF TXT) must remain unchanged:

- Apex `trustlogiq.de`: A records `185.199.108.153`, `185.199.109.153`,
  `185.199.110.153`, `185.199.111.153` (replace the former Netlify A `75.2.60.5`).
- `www.trustlogiq.de`: CNAME `junisrizal.github.io` (replace `celiphili-llm.netlify.app`).

A mirror build also remains deployed on Netlify (project **trustlogiq-de**,
<https://trustlogiq-de.netlify.app>), but the custom domain cannot be assigned there:
Netlify rejects it with “is owned by another account” because an older, inaccessible
Netlify project (`celiphili-llm`) still claims it.

## Open items before publication

These placeholders must be completed — nothing was invented:

1. Confirm the final group name (currently the provisional wordmark **TrustLogiq**).
2. Legally review the completed pages `public/legal-notice/` and `public/privacy/`
   (operator Kohlhoff Beteiligungs UG, Knobelsdorffstraße 28, 14059 Berlin and contact
   `jk@trustlogiq.de`, HRB 202248 B, VAT ID 27 / 391 / 50036 and EORI No.
   DE430340873935521 are entered). The privacy policy describes the processing as implemented:
   GitHub Pages hosting/access data and email enquiries, no cookies, tracking or external fonts.
3. DNS at United Domains updated and verified (apex A → GitHub Pages IPs,
   `www` CNAME → `junisrizal.github.io`; MX/SPF unchanged). Remaining: GitHub's TLS
   certificate provision (automatic after DNS propagation) and enabling
   “Enforce HTTPS” in the repo's Pages settings once the certificate is issued.

## Quality checklist (briefing §8)

- [x] Earth/world hero background unchanged, hero animation styles kept
- [x] All former crypto / augmented-intelligence product copy removed
      (live-data components, services, API functions and API docs are not part of this site)
- [x] New texts (briefing §6) and meta data (§9) implemented
- [x] Navigation and buttons point to the new sections
- [x] Production build verified
- [x] Contact route functional (“GET IN TOUCH”/“START A CONVERSATION” link to
      `mailto:jk@trustlogiq.de`; contact form in the Contact section delivers via
      FormSubmit to the same address — first submission triggers a one-time
      activation email FormSubmit sends to that mailbox, which must be confirmed)
- [x] Legal notice & privacy policy drafted from the provided operator/contact data and the site as implemented
- [ ] Legal review of both pages (item 2 above)
- [ ] Desktop/mobile visual check after item 2, then publish
