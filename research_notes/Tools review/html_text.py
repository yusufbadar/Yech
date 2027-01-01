# Reads an HTML page on standard input and prints its visible text. Standard library only.
import sys, re
from html.parser import HTMLParser

class P(HTMLParser):
    def __init__(s):
        super().__init__(); s.out = []; s.skip = 0
    def handle_starttag(s, t, a):
        if t in ('script', 'style', 'svg', 'head'): s.skip += 1
        if t in ('p', 'br', 'li', 'h1', 'h2', 'h3', 'h4', 'tr', 'div', 'td', 'th'): s.out.append('\n')
    def handle_endtag(s, t):
        if t in ('script', 'style', 'svg', 'head'): s.skip = max(0, s.skip - 1)
    def handle_data(s, d):
        if not s.skip: s.out.append(d)

p = P(); p.feed(sys.stdin.buffer.read().decode('utf-8', 'replace'))
t = re.sub(r'[ \t\xa0]+', ' ', ''.join(p.out))
print(re.sub(r'\n\s*\n+', '\n', t).strip())
