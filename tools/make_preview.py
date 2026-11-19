"""Build a self-contained preview of _site with relative links (for private review)."""
import os, re, shutil, sys
src, dst = '_site', sys.argv[1]
shutil.rmtree(dst, ignore_errors=True); shutil.copytree(src, dst)
BANNER = '<div class="review-flag">Private preview for Brooke\'s review. Not public yet. Highlighted items are still to come.</div>'
for root, _, files in os.walk(dst):
    for f in files:
        if not f.endswith('.html'): continue
        p = os.path.join(root, f)
        rel = os.path.relpath(dst, root)
        prefix = '' if rel == '.' else rel + '/'
        s = open(p, encoding='utf-8').read()
        def fix(m):
            attr, url = m.group(1), m.group(2)
            path, sep, frag = url.partition('#')
            path, q, query = path.partition('?')
            if path == '' : path = ''
            elif path.endswith('/'): path = path + 'index.html'
            new = prefix + path.lstrip('/')
            if new == '': new = 'index.html'
            if path == '/': new = prefix + 'index.html'
            return f'{attr}="{new}{q}{query}{sep}{frag}"'
        s = re.sub(r'(href|src|data-thanks)="(/[^"/][^"]*|/)"', fix, s)
        s = s.replace('<a class="skip-link"', BANNER + '<a class="skip-link"', 1)
        open(p, 'w', encoding='utf-8').write(s)
print('ok')
