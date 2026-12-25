# CLAUDE.md

Static portfolio for Mahmud Nabi (Senior Data Engineer). Vanilla HTML/CSS/JS, no build tools. Serve with `python3 -m http.server 8000`.

## Design: "Bold results-first" (deep navy + warm coral)

Light body (white / #F6F4F1), navy hero, case-study section accents and contact band, one coral accent (#FF6B4A) for CTAs and key numbers. Fonts: Manrope (headings), Inter (body), JetBrains Mono (small labels) from Google Fonts.

## Structure

- `index.html` - sticky nav with "Hire me" CTA; hero (name, role, value line, stack, email + resume CTAs, relocate-to-Germany badge, 4 proof numbers); Work (case-study cards: Problem / What I did / Result, with a metric badge); Projects (UniDrive featured, 4 GitHub cards, article link); Skills; Background (about, education, languages, certifications); Contact band; footer with low-prominence details (date of birth, citizenship, hobbies).
- `css/main.css` - tokens (`:root`), base, nav, section layout, footer. Contrast notes are in the token comments.
- `css/components.css` - buttons, hero, proof numbers, `.case` cards, `.proj` cards, skills, background, contact band, responsive breakpoints (960px, 768px, 420px).
- `css/animations.css` - short entrance animation on hero only; disabled under `prefers-reduced-motion`. Content is visible without JS (no scroll-reveal).
- `js/main.js` - mobile menu (aria-expanded, Escape closes) and smooth in-page scrolling.
- `assets/` - profile photo, Shohoz logo, resume PDF (`assets/resume/mahmud_resume_2026.pdf`).

## Conventions

- Add a work item by copying an `<article class="case">`; keep numbers to facts already stated on the site.
- External links use `target="_blank" rel="noopener noreferrer"`. No inline event handlers, no third-party scripts.
- The old slide-out drawer (`projects.js`) and hero update chips (`updates.js`) were removed; case details are always visible inline.
