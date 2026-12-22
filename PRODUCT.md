# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
Everyone in South London who wants wet cupping (hijama): people seeking relief, recovery or regular self-care, of every faith and background. Muslim clients who seek hijama on the sunnah days are welcome and served, but the site speaks first to the wider local public. Most visitors arrive on a phone from Google or Maps, compare a few clinics, and want to book in a minute.

## Product Purpose
Sincerity Cupping Clinic offers wet cupping at 330 Streatham High Road, London SW16 6HH. Women see women and men see men, in private. The website's job is to make a first-time visitor feel calm and confident, then book on Fresha or ask on WhatsApp. Success is more booked appointments from new local clients.

## Positioning
- Experienced, same-sex practitioners: Sister Aisha Mejri (20 years) sees women, Brother Abu Layla (10 years) sees men; Leah (15 years) and Fatuma (5 years) are cupping practitioners.
- Strict hygiene: single-use cups and blades, one client then disposed of.
- Easy to say yes: wet cupping from £45, open 7 days, late (Mon–Fri 10:00–19:00, Sat–Sun 10:00–20:30).

## Operating Context
- Booking happens on Fresha, where the clinic is listed as Sincerity Ruqyah Centre; WhatsApp 07552 540000.
- About 95% of clients today are referred by the Sincerity Ruqyah Centre's practitioners; the site must win new clients from search.
- Clinic advice: no food for 6 hours before; no hard exercise for 2 to 3 days after.

## Capabilities and Constraints
- Static HTML site (GitHub kingkader/sinceritycupping-site, Cloudflare Pages), written by `npm run render` from `site/` and `data/`. `npm test`, `npm run build` and `npm run check:dist` must pass; tests pin facts and banned claims. Never weaken a test to get content through.
- Services and prices: wet cupping £45 (women 45 min, men 40 min, up to 10 cups); full body cupping £80 (women 90 min, men 80 min).
- 16 pages: home, women, men, prices, full body, first visit, sunnah days, find us, getting here, team, safety, what is hijama, how to prepare, aftercare, guides list, privacy. Every old address is redirected to its true match.
- No forms, no cookies, no trackers. Health details are for the private talk, never for email, WhatsApp or Fresha.
- Must keep: page speed on a slow phone, schema, llms.txt, all SEO set-up.

## Brand Commitments
- Name: Sincerity Cupping Clinic. Logo mark: assets/img/mark.svg (the owner's logo, symbol only).
- Voice: plain, calm, honest, "we". No invented claims, no medical promises.
- Must not feel too religious for non-Muslims. Must not look cheap or template-made.
- Visitors should feel "calm, premium self-care" in the first five seconds.
- Many readers find long text hard: short lines, plain words, the answer first.

## Evidence on Hand
- Review numbers, each linked and dated: data/reviews.json. Never add them together or round them up.
- Two client quotes the owner approved, by NudratB and Sumaya Ahmed Sayid. No others.
- Pictures are our own renders of one clear cup and the moon (DESIGN.md, Imagery). They are never presented as the clinic, its rooms or its people. There are no photos of the real clinic or practitioners yet; do not fabricate them.

## Product Principles
1. Calm first: the visitor should feel looked after before they are sold to.
2. Booking is never more than one tap away.
3. Proof over adjectives: practitioners' years, hygiene facts, real reviews.
4. Welcoming to everyone; faith is respected, not foregrounded.
