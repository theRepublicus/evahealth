"""Add crawlable navigation using the same registry locations as the trials."""
import html
import re
from collections import defaultdict


def publish_trial_links(root, studies):
    def page(route):
        return root / route.strip('/') / 'index.html'

    def insert(route, anchor, markup):
        path = page(route)
        source = path.read_text()
        if markup in source:
            return
        if source.count(anchor) != 1:
            raise ValueError(f'Check navigation anchor on {route}')
        path.write_text(source.replace(anchor, markup + anchor, 1))

    centres = defaultdict(dict)
    for trial in studies:
        for site in trial['locations']:
            dest = site.get('hospital')
            if not dest or dest in centres[site['state']]:
                continue
            title = re.search(r'<h1>(.*?)</h1>', page(dest).read_text())[1]
            centres[site['state']][dest] = (site['city'], html.unescape(title))

        if re.search(r'\b(?:metastatic|has spread|have spread)\b', trial['who'], re.I):
            insert('/studies/' + trial['id'].lower() + '/', '<h2>Related studies</h2>',
                   '<p><a href="/guides/metastatic/">Explore trials for breast cancer that has spread →</a></p>')

    for state, sites in centres.items():
        route = '/studies/' + state.lower() + '/'
        entries = sorted(sites.items(), key=lambda item: tuple(s.casefold() for s in item[1]))
        links = ''.join(
            f'<li><a href="{html.escape(dest)}">{html.escape(city)} · {html.escape(name)}</a></li>'
            for dest, (city, name) in entries
        )
        directory = (
            '<details class="recordDetail" id="centres">'
            f'<summary>Browse {len(entries)} hospitals and research centres by suburb</summary>'
            '<ul style="columns:18rem;column-gap:2rem;line-height:1.8;overflow-wrap:anywhere">'
            + links + '</ul></details>'
        )
        insert(route, '<a class="cta" href="/quiz.html">', directory)
        tool = '/tools/trial-access/'
        anchor = re.search(f'<details id="list{state}"><summary>[^<]*</summary>', page(tool).read_text())[0]
        updated = anchor + f'<a class="line" href="{route}">Browse {state} trials by hospital →</a>'
        path = page(tool)
        source = path.read_text()
        if updated not in source:
            path.write_text(source.replace(anchor, updated, 1))

    state_links = ''.join(
        f'<a href="/studies/{state.lower()}/">{state}</a>'
        for state in sorted(centres)
    )
    insert('/cities/', '</main>',
           '<section class="wrap"><h2>Browse hospitals by state</h2>'
           f'<div class="links">{state_links}</div></section>')
