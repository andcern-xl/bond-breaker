# Bond Breaker

Public calculator at bondbreaker.agentcasper.work: what is left to pay on a job or scholarship bond. Static, no build step. GitHub Pages.

- Never put anyone's real bond amount, dates or name in this repo. It is public.
- The older private app (`bond-breaker-calculator`) has personal figures in its code and history. Never copy its history here.
- The maths is in `calc.js`, tested by `npm test`. The page is `index.html`, `app.js` and `style.css`.
- Public holidays come from mom.gov.sg. Each year, add the new year to `HOLIDAYS`, change `HOLIDAYS_TO`, and update the years in the note in `index.html`.
- What people type is never sent or stored. The Content-Security-Policy in `index.html` blocks outgoing requests; keep `connect-src 'none'`.
- Run: `python3 -m http.server 8090`, then open http://localhost:8090.
- "Raise the rest" is a tracker only: no money, accounts or saved data. Each way on the list was checked on the provider's own pages on 26 Dec 2026. Check again before changing a line, and don't say a permit is or isn't needed.
