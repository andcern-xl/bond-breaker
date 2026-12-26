# Bond Breaker

Public calculator at bondbreaker.agentcasper.work: what is left to pay on a job or scholarship bond. Static, no build step. GitHub Pages.

- This repo is public. The only bond figures in it are Casper's (`CASPER` in `app.js`), approved for publishing on 26 Dec 2026. Never add a person's name, employer or other figures.
- Never copy code or history here from the private `bond-breaker-calculator` repo.
- The maths is in `calc.js`, tested by `npm test`. The page is `index.html`, `app.js` and `style.css`.
- Public holidays come from mom.gov.sg. Each year, add the new year to `HOLIDAYS`, change `HOLIDAYS_TO`, and update the years in the note in `index.html`.
- What people type is never sent or stored. The page makes one request: it reads the shirt sales total from `inbox.agentcasper.work/shop/raised` (agent-engine `src/shop-raised.ts`) and sends nothing. The Content-Security-Policy in `index.html` allows only that address.
- Run: `python3 -m http.server 8090`, then open http://localhost:8090.
- "Raise the rest" is a tracker only: no money, accounts or saved data.
- Browsers keep files for 10 minutes. When `style.css`, `app.js` or `calc.js` changes, raise the `?v=` number in `index.html` (2 places) and in the import at the top of `app.js`, all to the same number.
- Shirts ("Ways to raise it") have their own Stripe payment links (metadata `from: bond-breaker`), made 26 Dec 2026: pickup in Singapore only: self collection, or at an Occasional Bonfire event (no delivery). The agentcasper.work shop (as its fallback) and theoccasionalbonfire.camp use the same links. A sold-out size or a price change has to be made on all three. The Prelude pickup option has to come off all shirt links after Fri 1 Jan 2027, and Bonfire #1 after Sat 30 Jan 2027. Shirt sales since 26 Dec 2026 move the raised bar by themselves (all shops, S$, without postage and refunds). For other money raised, set `CASPER.raised` in `app.js`.
