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

Production hosting is **GitHub Pages** (workflow `.github/workflows/pages.yml` builds
`dist/` with `pnpm install --frozen-lockfile` + `npm run build` and deploys on every push
to `main`). This repository is therefore public; it contains no secrets.

DNS at the registrar (United Domains/UDAG) for the custom domain — mail records
(MX `mx00/mx01.udag.de`, SPF TXT) must remain unchanged:

- Apex `trustlogiq.de`: A records `185.199.108.153`, `185.199.109.153`,
  `185.199.110.153`, `185.199.111.153` (replace the former Netlify A `75.2.60.5`).
- `www.trustlogiq.de`: CNAME `junisrizal.github.io` (replace `celiphili-llm.netlify.app`).

HTTPS completed 15 Dec 2026: the custom domain was removed and re-added in the
repo's Pages settings to restart certificate provisioning. Let's Encrypt
certificate for `trustlogiq.de` + `www.trustlogiq.de` issued (expires
2027-03-15; GitHub renews automatically while DNS points to GitHub Pages —
re-check in Feb 2027) and “Enforce HTTPS” is enabled. Production URL:
<https://trustlogiq.de>.

> **Legacy mirror — not production:** A mirror build also remains deployed on
> Netlify (project **trustlogiq-de**, <https://trustlogiq-de.netlify.app>).
> It may diverge from production and must not be linked or edited for the
> live site; `trustlogiq.de` is served solely by GitHub Pages. The custom
> domain cannot be assigned on Netlify: it rejects it with “is owned by
> another account” because an older, inaccessible Netlify project
> (`celiphili-llm`) still claims it.

## Open items before publication

These placeholders must be completed — nothing was invented:

1. Confirm the final group name (currently the provisional wordmark **TrustLogiq**).
2. Legally review the completed pages `public/legal-notice/` and `public/privacy/`
   (operator Kohlhoff Beteiligungs UG, Knobelsdorffstraße 28, 14059 Berlin and contact
   `jk@trustlogiq.de`, HRB 202248 B, VAT ID 27 / 391 / 50036 and EORI No.
   DE430340873935521 are entered). The privacy policy describes the processing as implemented:
   GitHub Pages hosting/access data and email enquiries, no cookies, tracking or external fonts.
3. ~~DNS/TLS~~ — **Done 15 Dec 2026:** DNS at United Domains verified (apex
   A → GitHub Pages IPs, `www` CNAME → `junisrizal.github.io`; MX/SPF
   unchanged), TLS certificate issued and “Enforce HTTPS” enabled
   (see Deployment above).
4. **Recommended:** Verify the domain for the personal account (Profile
   settings → Pages → Add a domain, TXT record
   `_github-pages-challenge-JunisRizal.trustlogiq.de` at UDAG, keep the TXT
   record permanently). Not required for HTTPS; protects the domain against
   takeover if the repo/Pages is ever unlinked.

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
- [x] DNS verified, TLS certificate issued and HTTPS enforced (15 Dec 2026)
- [ ] Verify domain for personal account (open item 4 above)
- [ ] Legal review of both pages (item 2 above)
- [ ] Desktop/mobile visual check after item 2, then publish externally
