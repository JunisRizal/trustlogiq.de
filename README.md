# TrustLogiq — Independent Private Investment Group

Corporate one-page website for **trustlogiq.de**, repositioned from the former
`app.trustlogiq.store` landing page (GitHub: `JunisRizal/Celiblue`, kept unchanged as backup).

- **Positioning:** “Independent by nature. Selective by conviction.” — an independent private
  investment group investing primarily its own capital. No public capital raising, no return
  promises, no invented portfolio companies, investors or track record.
- **Preserved:** existing earth/world hero background (`public/hero-bg.png`), hero animation
  styles, overall layout/spacing and the TrustLogiq logo.
- **Content:** hero, About, Investment Focus, Investment Approach, Partnerships, Contact and
  footer as defined in the project briefing (15 Dec 2026).

## Development

```bash
npm install   # or: pnpm install (pnpm-lock.yaml is committed)
npm run dev
npm run build # production build into dist/
```

## Deployment (trustlogiq.de)

Static Vite/React build, deployed via Netlify (`netlify.toml`: build `npm run build`,
publish `dist/`). The domain `trustlogiq.de` already points to Netlify (DNS via UDAG);
connect this repository in Netlify and assign the domain before going live.

## Open items before publication

These placeholders must be completed — nothing was invented:

1. Confirm the final group name (currently the provisional wordmark **TrustLogiq**).
2. Legally review the completed pages `public/legal-notice/` and `public/privacy/`
   (operator Kohlhoff Beteiligungs UG, Knobelsdorffstraße 28, 14059 Berlin and contact
   `jk@trustlogiq.de` are entered; no register/VAT/representative details were provided,
   so none are listed). The privacy policy describes the processing as implemented:
   Netlify hosting/access data and email enquiries, no cookies, tracking or external fonts.
3. Confirm in Netlify: repository connection, custom domain `trustlogiq.de` (+ `www`),
   and HTTPS certificate (apex currently shows an SSL error).

## Quality checklist (briefing §8)

- [x] Earth/world hero background unchanged, hero animation styles kept
- [x] All former crypto / augmented-intelligence product copy removed
      (live-data components, services, API functions and API docs are not part of this site)
- [x] New texts (briefing §6) and meta data (§9) implemented
- [x] Navigation and buttons point to the new sections
- [x] Production build verified
- [x] Contact route functional (“GET IN TOUCH” links to `mailto:jk@trustlogiq.de`)
- [x] Legal notice & privacy policy drafted from the provided operator/contact data and the site as implemented
- [ ] Legal review of both pages (item 2 above)
- [ ] Desktop/mobile visual check after item 2, then publish
