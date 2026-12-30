"""Run python3 tests/hospital_redirects.py after deploying edge rules."""
from pathlib import Path
from urllib.parse import urljoin
from urllib.request import build_opener, HTTPRedirectHandler
from urllib.error import HTTPError, URLError

BASE = 'https://evahealth.com.au'
RULES = Path(__file__).resolve().parents[1] / '_redirects'


class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, *args):
        return None


client = build_opener(NoRedirect)


def get(url):
    try:
        with client.open(url, timeout=20) as response:
            return response.status, response.read().decode()
    except HTTPError as error:
        return error.code, error.headers.get('Location', '')


def main():
    routes = [line.split() for line in RULES.read_text().splitlines()
              if line.startswith('/hospitals/')]
    if len({src for src, _, _ in routes}) < 9:
        raise SystemExit('Missing hospital rules')
    failed = False
    checked = set()
    for src, dst, code in routes:
        target = BASE + dst
        try:
            status, location = get(BASE + src)
            valid = (code in ('301', '308') and status in (301, 308)
                     and urljoin(BASE + src, location) == target)
            print('PASS' if valid else 'FAIL', src, status, 'expected', target)
            failed |= not valid
            if target not in checked:
                status, body = get(target)
                valid = (status == 200 and f'rel="canonical" href="{target}"' in body
                         and 'http-equiv="refresh"' not in body.lower())
                print('PASS' if valid else 'FAIL', target, status)
                failed |= not valid
                checked.add(target)
        except (URLError, TimeoutError) as error:
            print('FAIL', src, error)
            failed = True
    return int(failed)


if __name__ == '__main__':
    raise SystemExit(main())
