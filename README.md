# evahealth
## Publishing Eva

Run `python3 build_finder.py` from the repository root with Python 3.10+ and Node 20+. This stages the complete site in a temporary directory and checks crawl paths and metadata before copying the result back. Review the diff before publishing. Keep CNAME and .nojekyll. The finder and coordinator redirect stay outside the search index.

Run `node refresh.cjs` before a registry snapshot update. Check changed records against review.json and audit facility aliases and image credits. Public site pages refresh study listings and contacts in the browser. Newly named facilities and changes to static SEO content need a rebuild. Review retired routes for redirects when removing them from the sitemap.
