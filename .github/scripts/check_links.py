#!/usr/bin/env python3
"""Check that local links, images, fonts and #fragments on the site exist.

Run from the repository root: python3 .github/scripts/check_links.py
Uses only the Python standard library and never touches the network, so links to
other websites are not checked. URLs on the site's own public origin (read from
the canonical link in index.html) are checked against the local files.
"""
import re
import sys
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urldefrag, urljoin, urlsplit

ROOT = Path.cwd()
CSS_URL = re.compile(r"""url\(\s*["']?([^"')]+)|@import\s+["']([^"']+)""")


class Page(HTMLParser):
    def __init__(self, text):
        super().__init__()
        self.ids = set()
        self.links = []  # (line, url)
        self.canonical = None
        self.feed(text)
        self.close()

    def handle_starttag(self, tag, attrs):
        attrs = {name: value or "" for name, value in attrs}
        line = self.getpos()[0]
        self.ids.update(attrs[a] for a in ("id", "name") if attrs.get(a))
        if tag == "link" and attrs.get("rel") == "canonical":
            self.canonical = attrs.get("href")
        if tag == "meta" and attrs.get("http-equiv", "").lower() == "refresh":
            match = re.search(r"url=(.+)", attrs.get("content", ""), re.I)
            if match:
                self.links.append((line, match[1].strip(" '\"")))
        for name in ("href", "xlink:href", "src", "poster", "action", "data"):
            if name in attrs:
                self.links.append((line, attrs[name]))
        for name in ("srcset", "imagesrcset"):
            for candidate in attrs.get(name, "").split(","):
                if candidate.strip():
                    self.links.append((line, candidate.split()[0]))


def text_links(text, pattern):
    for match in pattern.finditer(text):
        url = next(group for group in match.groups() if group)
        yield text.count("\n", 0, match.start()) + 1, url.strip()


def main():
    texts = {
        path.relative_to(ROOT).as_posix(): path.read_text(encoding="utf-8")
        for pattern in ("*.html", "*.css", "sitemap.xml", "robots.txt")
        for path in ROOT.rglob(pattern)
    }
    pages = {name: Page(text) for name, text in texts.items() if name.endswith(".html")}
    base = pages["index.html"].canonical if "index.html" in pages else None
    if not base:
        sys.exit("index.html with a canonical link is required")
    host = urlsplit(base).netloc
    own_url = re.compile("(" + re.escape(base) + r"""[^\s"'<>#]*)""")

    errors, checked = set(), 0
    for name, text in texts.items():
        links = list(text_links(text, own_url))  # metadata, JSON-LD, sitemap
        if name in pages:
            links += pages[name].links
        if name.endswith((".html", ".css")):
            links += text_links(text, CSS_URL)
        for line, link in links:
            url, fragment = urldefrag(urljoin(base + name, link))
            if urlsplit(url).netloc != host:
                continue  # another website, tel:, mailto:, data:
            checked += 1
            if not url.startswith(base):
                errors.add((name, line, f"{link} points outside {base}"))
                continue
            target = unquote(urlsplit(url).path[len(urlsplit(base).path):])
            if not target or target.endswith("/"):
                target += "index.html"
            if not (ROOT / target).is_file():
                errors.add((name, line, f"{link} not found ({target})"))
            elif fragment and target in pages and unquote(fragment) not in pages[target].ids:
                errors.add((name, line, f"{link} has no matching id in {target}"))

    for name, line, message in sorted(errors):
        print(f"::error file={name},line={line}::{message}")
    print(f"{checked} local links checked in {len(texts)} files, {len(errors)} broken")
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main())
