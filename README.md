# evahealth

[Product roadmap and release checks](ROADMAP.md)

## Publishing Eva

Run `npm ci --ignore-scripts` to install the pinned forum minifier, then `python3 build_finder.py` from the repository root with Python 3.10+ and Node 20+. This stages the complete site in a temporary directory and checks crawl paths and metadata before copying the result back. Review the diff before publishing. Keep CNAME and .nojekyll. The finder and coordinator redirect stay outside the search index.

Run `node refresh.cjs` before a registry snapshot update. Check changed records against review.json and audit facility aliases and image credits. The same command then runs hospital-sources.cjs, which reads every trial page on the Icon and GenesisCare websites and compares it with Eva. It reports new, removed and changed listings, hospitals named on one side only, and breast cancer trials Eva does not show. Run `node hospital-sources.cjs` to do this check alone. If a website cannot be read, the last good copy stays and the command ends with an error. A listing on a hospital website adds a link. It never adds a green tick, which needs confirmation from the site.

study-guides.json holds the plain-language overview, steps and criteria for each study. Each entry has the registry date it was written from. The refresh lists guides that need rechecking. Until then the study page says the record has changed. Run tests/study_guides.py before publishing. Public site pages refresh study listings and contacts in the browser. Newly named facilities and changes to static SEO content need a rebuild. Review retired routes for redirects when removing them from the sitemap.

## Performance

The publication build runs performance.py on the staged site before copying it. It checks compressed sizes, thumbnail coverage, the deferred finder bundle and portrait budgets. Rebuild thumbnails in fast/ when adding new JPG photos.

For a local cold-load comparison, install Python Playwright and Chromium and run `python benchmark.py . 3` from each checkout. Set CHROME to use a local Chromium binary. The loopback server uses gzip and a ten-minute cache. Each sample uses a fresh browser context. Mobile uses 390 × 844 at 3 Mbps, 100 ms latency and 3× CPU throttling. Desktop uses 1440 × 900 at 20 Mbps and 35 ms latency. External HTTPS traffic is blocked for a consistent snapshot. Compare the median LCP and FCP in milliseconds per route. The byte count covers encoded responses completed during the sample, excluding response headers.
