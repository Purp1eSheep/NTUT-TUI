#!/usr/bin/env python3
"""
read_web.py - Zero-dependency HTML scraper and cleaner for large web pages.
Fetches a URL or reads local HTML, extracts clean readable text/tables,
and filters noise to prevent LLM context overflow.
"""

import sys
import os
import re
import argparse
import urllib.request
import urllib.parse
import ssl
from html.parser import HTMLParser

class CleanHTMLTextExtractor(HTMLParser):
    def __init__(self, extract_tables=False):
        super().__init__()
        self.extract_tables = extract_tables
        self.output = []
        self.ignore_depth = 0
        self.ignore_tags = {'script', 'style', 'noscript', 'svg', 'canvas', 'footer', 'nav'}
        self.in_table = False
        self.current_table = []
        self.current_row = []
        self.current_cell = []

    def _flush_cell(self):
        if self.current_cell:
            cell_text = ' '.join(''.join(self.current_cell).split())
            self.current_row.append(cell_text)
            self.current_cell = []

    def _flush_row(self):
        self._flush_cell()
        if self.current_row:
            self.current_table.append(self.current_row)
            self.current_row = []

    def handle_starttag(self, tag, attrs):
        tag_lower = tag.lower()
        if tag_lower in self.ignore_tags:
            self.ignore_depth += 1
            return
        if self.ignore_depth > 0:
            return

        if tag_lower == 'table':
            if self.in_table and self.current_table:
                self._format_table(self.current_table)
            self.in_table = True
            self.current_table = []
            self.current_row = []
            self.current_cell = []
        elif tag_lower == 'tr':
            if self.in_table:
                self._flush_row()
        elif tag_lower in ('td', 'th'):
            if self.in_table:
                self._flush_cell()
        elif tag_lower in ('p', 'div', 'br', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'li'):
            self.output.append('\n')
            if tag_lower in ('h1', 'h2', 'h3'):
                self.output.append('### ')

    def handle_endtag(self, tag):
        tag_lower = tag.lower()
        if tag_lower in self.ignore_tags:
            self.ignore_depth = max(0, self.ignore_depth - 1)
            return
        if self.ignore_depth > 0:
            return

        if tag_lower in ('td', 'th'):
            if self.in_table:
                self._flush_cell()
        elif tag_lower == 'tr':
            if self.in_table:
                self._flush_row()
        elif tag_lower == 'table':
            if self.in_table:
                self._flush_row()
                if self.current_table:
                    self._format_table(self.current_table)
            self.in_table = False
            self.current_table = []
            self.current_row = []
            self.current_cell = []
        elif tag_lower in ('p', 'div', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'li'):
            self.output.append('\n')

    def handle_data(self, data):
        if self.ignore_depth > 0:
            return
        if self.in_table:
            self.current_cell.append(data)
        else:
            clean = data.replace('\r', ' ').replace('\t', ' ')
            if clean:
                self.output.append(clean)

    def _format_table(self, table):
        if not table:
            return
        self.output.append('\n\n--- [TABLE] ---\n')
        for row_idx, row in enumerate(table):
            row_str = ' | '.join(row)
            self.output.append(f"| {row_str} |\n")
            if row_idx == 0:
                self.output.append(f"| {' | '.join(['---'] * len(row))} |\n")
        self.output.append('--- [/TABLE] ---\n\n')

    def get_text(self):
        raw = ''.join(self.output)
        # Collapse multiple empty lines
        lines = [line.rstrip() for line in raw.split('\n')]
        collapsed = []
        empty_count = 0
        for line in lines:
            if not line.strip():
                empty_count += 1
                if empty_count <= 1:
                    collapsed.append('')
            else:
                empty_count = 0
                collapsed.append(line)
        return '\n'.join(collapsed).strip()


def detect_encoding(raw_bytes, content_type=""):
    # 1. Content-Type header
    if 'charset=' in content_type.lower():
        enc = content_type.lower().split('charset=')[-1].split(';')[0].strip()
        if enc:
            return enc

    # 2. Meta tag inspection in first 2048 bytes
    snippet = raw_bytes[:2048].decode('ascii', errors='ignore').lower()
    match = re.search(r'charset=[\'"]?([a-zA-Z0-9_\-]+)', snippet)
    if match:
        return match.group(1)

    # 3. Common encodings fallback
    for enc in ('utf-8', 'big5', 'cp950', 'gb18030', 'latin1'):
        try:
            raw_bytes.decode(enc)
            return enc
        except UnicodeDecodeError:
            continue
    return 'utf-8'


import http.cookiejar

def fetch_url(url, ua=None, post_data=None, referer=None):
    if not ua and "ntut.edu.tw" in url:
        ua = "Direk ios App"
    elif not ua:
        ua = "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"

    headers = {'User-Agent': ua}
    if referer:
        headers['Referer'] = referer
    if post_data:
        headers['Content-Type'] = 'application/x-www-form-urlencoded'

    ctx = ssl.create_default_context()
    ctx.check_hostname = False
    ctx.verify_mode = ssl.CERT_NONE

    cj = http.cookiejar.CookieJar()
    opener = urllib.request.build_opener(
        urllib.request.HTTPCookieProcessor(cj),
        urllib.request.HTTPSHandler(context=ctx)
    )

    data = post_data.encode('utf-8') if post_data else None
    req = urllib.request.Request(url, data=data, headers=headers)
    with opener.open(req, timeout=15) as resp:
        content_type = resp.headers.get('Content-Type', '')
        raw_bytes = resp.read()
        encoding = detect_encoding(raw_bytes, content_type)
        return raw_bytes.decode(encoding, errors='replace')


def main():
    parser = argparse.ArgumentParser(description="Clean and extract readable text/tables from long HTML pages.")
    parser.add_argument("target", help="URL or local file path to parse")
    parser.add_argument("--post", help="POST form data (e.g. 'key1=val1&key2=val2')")
    parser.add_argument("--referer", help="Custom Referer header")
    parser.add_argument("--ua", help="Custom User-Agent string (defaults to 'Direk ios App' for ntut.edu.tw)")
    parser.add_argument("--grep", "-g", help="Only show lines containing this keyword (case-insensitive)")
    parser.add_argument("--tables-only", action="store_true", help="Only extract tables formatted as Markdown")
    parser.add_argument("--max-lines", "-n", type=int, default=300, help="Max lines to display (default: 300)")
    parser.add_argument("--output", "-o", help="Save extracted text to a file instead of stdout")

    args = parser.parse_args()

    if args.target.startswith("http://") or args.target.startswith("https://"):
        html_content = fetch_url(args.target, ua=args.ua, post_data=args.post, referer=args.referer)
    elif os.path.isfile(args.target):
        with open(args.target, 'rb') as f:
            raw = f.read()
        enc = detect_encoding(raw)
        html_content = raw.decode(enc, errors='replace')
    else:
        print(f"Error: Target '{args.target}' is neither a valid URL nor a local file.", file=sys.stderr)
        sys.exit(1)

    extractor = CleanHTMLTextExtractor(extract_tables=True)
    extractor.feed(html_content)
    text = extractor.get_text()

    lines = text.split('\n')

    if args.tables_only:
        in_table = False
        table_lines = []
        for line in lines:
            if '--- [TABLE] ---' in line:
                in_table = True
                continue
            elif '--- [/TABLE] ---' in line:
                in_table = False
                table_lines.append('')
                continue
            if in_table:
                table_lines.append(line)
        lines = table_lines

    if args.grep:
        pat = args.grep.lower()
        lines = [line for line in lines if pat in line.lower()]

    total_lines = len(lines)
    truncated = False
    if args.max_lines and len(lines) > args.max_lines:
        lines = lines[:args.max_lines]
        truncated = True

    result_text = '\n'.join(lines)

    if args.output:
        with open(args.output, 'w', encoding='utf-8') as f:
            f.write(result_text)
        print(f"Extracted {total_lines} lines -> saved to {args.output}")
    else:
        print(result_text)
        if truncated:
            print(f"\n[Note: Output truncated at {args.max_lines} lines of {total_lines} total. Use -n or --output to see all.]", file=sys.stderr)

if __name__ == "__main__":
    main()
