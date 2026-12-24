# Ajo Events, Lagos

A fictional Lagos event planning studio, built as a complete design proposal.
Plain HTML, CSS and vanilla JavaScript. No framework, no build step, no npm install.

## Open it

Double-click `index.html`, or serve the folder locally:

```powershell
cd C:\Users\HomePC\Desktop\ajo-events
python -m http.server 4173 --bind 127.0.0.1
# then visit http://127.0.0.1:4173/
```

## What is in here

| File | What it does |
| --- | --- |
| `index.html` | Every section, the mobile menu dialog and the booking dialog |
| `styles.css` | Design system: "Aso-oke Modern" (ivory print cloth, indigo + gold thread, self-hosted Bricolage Grotesque + Instrument Sans) |
| `script.js` | Header state, dialogs, scroll reveals, service preview, drag rail, work filter, Planner Check estimator, booking validation + WhatsApp handoff |
| `assets/fonts/` | Self-hosted WOFF2 files (latin + latin-ext, variable weights). No Google Fonts request at runtime |
| `assets/img/` | Event photography, resized to WebP with 640w companions |
| `assets/favicon.svg` | "ajo" mark |
| `_raw/` | Working files used while building: image build script, QA scripts and screenshots. Safe to delete before launch |

## Placeholders to replace before launch

Everything in this site is sample content written for the proposal. In particular:

- **Phone / WhatsApp:** `+234 801 234 5678` and `https://wa.me/2348012345678`
  appear in `index.html` links and as `WHATSAPP_NUMBER` at the top of `script.js`.
- **Email:** `hello@ajoevents.ng` · **Instagram:** `@ajo.events`
- **Studio address:** 9 Bourdillon Court, Ikoyi, Lagos (invented)
- **People and businesses:** Temilade "Temi" Ogunlesi, all clients, couples and the six vendors in the black book are fictional.
- **Prices and estimates:** packages (₦450,000 / ₦1,800,000 / ₦3,500,000), 7.5% VAT, 50% deposit, and every number in the Planner Check (`EVENT_CONFIG`, `PACKAGES`, `LOCATIONS`, `STYLES`, `SEASON_LOADING` in `script.js`) are realistic 2026 Lagos placeholders. Have the client confirm their actual pricing before this goes live.
- **Numbers band and social proof:** 140+ events, 38 vendors, 96%, 4.9/5 and all testimonials are fictional.
- **Open Graph image:** `og:image` is a relative path. Change it to an absolute URL once the site has a domain.

## Notes on behaviour

- **No backend.** The booking form and Planner Check run entirely in the browser. On submit, the booking form shows a summary and builds a ready-to-send WhatsApp message (`wa.me` link). Nothing is stored or transmitted.
- **WhatsApp first.** Every primary CTA opens the booking dialog; the success view hands the brief to WhatsApp. Phone and email links are `tel:` and `mailto:`.
- **Estimate maths.** Planner Check adds catering, venue + décor, photo/film/music, the planning fee, a peak-season loading for October to December, and 7.5% VAT. It is an indicative all-in range (±10%), not a quote.
- **Accessibility.** Native `<dialog>` with `closedby="any"` for both the menu and the booking sheet, skip link, visible focus rings, live regions for the work counter, form errors and the estimate, reduced-motion support, and text contrast checked against WCAG AA.
- **Browsers.** Modern evergreen browsers. In browsers without `closedby`, a small pointer fallback handles backdrop clicks.

## Photography

Photos are from [Pexels](https://www.pexels.com) (free Pexels License, no attribution required) and are stand-ins for the client's real event photos. Replace the files in `assets/img/` with the studio's own work, keeping the same file names, or update the `<img>` tags in `index.html`.

Source photo IDs (Pexels): 30297186, 33552021, 35042459, 6657782, 29811325, 39634272, 34747296, 9838562, 35042249, 37939838, 15068740, 30803489.
