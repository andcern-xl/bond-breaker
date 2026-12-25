# Bond Breaker

Public calculator at bondbreaker.agentcasper.work: what is left to pay on a job or scholarship bond. Static, no build step. GitHub Pages.

- This repo is public. The only bond figures in it are Casper's (`CASPER` in `app.js`), approved for publishing on 26 Dec 2026. Never add a person's name, employer or other figures.
- Never copy code or history here from the private `bond-breaker-calculator` repo.
- The maths is in `calc.js`, tested by `npm test`. The page is `index.html`, `app.js` and `style.css`.
- Public holidays come from mom.gov.sg. Each year, add the new year to `HOLIDAYS`, change `HOLIDAYS_TO`, and update the years in the note in `index.html`.
- What people type is never sent or stored. The Content-Security-Policy in `index.html` blocks outgoing requests; keep `connect-src 'none'`.
- Run: `python3 -m http.server 8090`, then open http://localhost:8090.
- "Raise the rest" is a tracker only: no money, accounts or saved data. Each way on the list was checked on the provider's own pages on 26 Dec 2026. Check again before changing a line, and don't say a permit is or isn't needed.
- Browsers keep files for 10 minutes. When `style.css`, `app.js` or `calc.js` changes, raise the `?v=` number in `index.html` (2 places) and in the import at the top of `app.js`, all to the same number.
- Shirts ("Ways to raise it") link straight to Stripe payment links copied from agentcasper.work/shop/products.json and theoccasionalbonfire.camp/shop. When a size sells out or a price changes there, change it here too. Sales do not move the raised amount: set `CASPER.raised` in `app.js`.
