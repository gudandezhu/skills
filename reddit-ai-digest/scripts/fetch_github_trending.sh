#!/bin/bash
#
# 获取 GitHub Trending 仓库数据
# 抓取 GitHub Trending 页面获取 star 增长最快的项目
#
set -e

PROXY="http://127.0.0.1:7897"
OUTPUT_DIR="/tmp/reddit_ai_digest"
mkdir -p "$OUTPUT_DIR"

echo "🔍 获取 GitHub Trending (star 增长最快)..."

# 抓取 trending 页面：weekly, 跨语言
# 也按主要 AI 语言分别抓取
LANGUAGES="python typescript rust go jupyter-notebook"
SINCE="weekly"

ALL_REPOS="[]"

# 先抓全语言总榜
PAGE=$(curl -s -x "$PROXY" \
    -H "Accept: text/html" \
    --connect-timeout 15 --max-time 30 \
    "https://github.com/trending?since=${SINCE}" \
    2>/dev/null || echo "")

if [ -n "$PAGE" ]; then
    PARSED=$(echo "$PAGE" | python3 -c "
import json, sys, re
from html.parser import HTMLParser

html = sys.stdin.read()

class TrendingParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.repos = []
        self.in_article = False
        self.in_h2 = False
        self.in_desc = False
        self.in_stars_total = False
        self.in_stars_today = False
        self.current_repo = {}
        self.current_text = ''
        self.current_href = ''

    def handle_starttag(self, tag, attrs):
        attrs_dict = dict(attrs)
        if tag == 'article':
            self.in_article = True
            self.current_repo = {}
        elif self.in_article and tag == 'h2':
            self.in_h2 = True
            self.current_text = ''
        elif self.in_article and self.in_h2 and tag == 'a':
            self.current_href = attrs_dict.get('href', '')
        elif self.in_article and tag == 'p':
            self.in_desc = True
            self.current_text = ''
        elif self.in_article and 'd-inline-block' in attrs_dict.get('class', ''):
            pass
        # stars total: <a href=\"/.../stargazers\" class=\"Link\">
        if self.in_article and tag == 'a' and '/stargazers' in attrs_dict.get('href', ''):
            self.in_stars_total = True
            self.current_text = ''
        # stars today: class contains \"float-sm-right\"
        if self.in_article and tag == 'span' and 'd-inline-block' in attrs_dict.get('class', ''):
            self.in_stars_today = True
            self.current_text = ''

    def handle_endtag(self, tag):
        if tag == 'article':
            self.in_article = False
            if self.current_repo.get('full_name'):
                self.repos.append(self.current_repo)
            self.current_repo = {}
        elif tag == 'h2':
            if self.in_h2:
                href = self.current_href.strip().strip('/')
                if href:
                    self.current_repo['full_name'] = href
                    self.current_repo['url'] = 'https://github.com/' + href
            self.in_h2 = False
        elif tag == 'p':
            if self.in_desc:
                self.current_repo['description'] = self.current_text.strip()[:150]
            self.in_desc = False
        elif tag == 'a':
            if self.in_stars_total:
                text = self.current_text.strip().replace(',', '')
                try:
                    self.current_repo['stars_total'] = int(text)
                except:
                    pass
            self.in_stars_total = False
        elif tag == 'span':
            if self.in_stars_today:
                text = self.current_text.strip()
                m = re.search(r'([\d,]+)\s*stars', text)
                if m:
                    try:
                        self.current_repo['stars_weekly'] = int(m.group(1).replace(',', ''))
                    except:
                        pass
            self.in_stars_today = False

    def handle_data(self, data):
        if self.in_desc:
            self.current_text += data
        if self.in_stars_total:
            self.current_text += data
        if self.in_stars_today:
            self.current_text += data

parser = TrendingParser()
parser.feed(html)
print(json.dumps(parser.repos[:50], ensure_ascii=False))
" 2>/dev/null || echo '[]')

    ALL_REPOS=$(echo "$ALL_REPOS $PARSED" | python3 -c "
import json,sys
inputs = sys.stdin.read().strip()
parts = inputs.split('] [', 1)
if len(parts) == 2:
    a = json.loads(parts[0] + ']')
    b = json.loads('[' + parts[1])
else:
    a = json.loads(inputs)
    b = []
print(json.dumps(a + b, ensure_ascii=False))
" 2>/dev/null || echo '[]')
fi

# 再按语言抓取补充
for lang in $LANGUAGES; do
    PAGE=$(curl -s -x "$PROXY" \
        -H "Accept: text/html" \
        --connect-timeout 15 --max-time 30 \
        "https://github.com/trending/${lang}?since=${SINCE}" \
        2>/dev/null || echo "")

    if [ -n "$PAGE" ]; then
        PARSED=$(echo "$PAGE" | python3 -c "
import json, sys, re
from html.parser import HTMLParser

html = sys.stdin.read()

class TrendingParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.repos = []
        self.in_article = False
        self.in_h2 = False
        self.in_desc = False
        self.in_stars_total = False
        self.in_stars_today = False
        self.current_repo = {}
        self.current_text = ''
        self.current_href = ''

    def handle_starttag(self, tag, attrs):
        attrs_dict = dict(attrs)
        if tag == 'article':
            self.in_article = True
            self.current_repo = {}
        elif self.in_article and tag == 'h2':
            self.in_h2 = True
            self.current_text = ''
        elif self.in_article and self.in_h2 and tag == 'a':
            self.current_href = attrs_dict.get('href', '')
        elif self.in_article and tag == 'p':
            self.in_desc = True
            self.current_text = ''
        if self.in_article and tag == 'a' and '/stargazers' in attrs_dict.get('href', ''):
            self.in_stars_total = True
            self.current_text = ''
        if self.in_article and tag == 'span' and 'd-inline-block' in attrs_dict.get('class', ''):
            self.in_stars_today = True
            self.current_text = ''

    def handle_endtag(self, tag):
        if tag == 'article':
            self.in_article = False
            if self.current_repo.get('full_name'):
                self.repos.append(self.current_repo)
            self.current_repo = {}
        elif tag == 'h2':
            if self.in_h2:
                href = self.current_href.strip().strip('/')
                if href:
                    self.current_repo['full_name'] = href
                    self.current_repo['url'] = 'https://github.com/' + href
            self.in_h2 = False
        elif tag == 'p':
            if self.in_desc:
                self.current_repo['description'] = self.current_text.strip()[:150]
            self.in_desc = False
        elif tag == 'a':
            if self.in_stars_total:
                text = self.current_text.strip().replace(',', '')
                try:
                    self.current_repo['stars_total'] = int(text)
                except:
                    pass
            self.in_stars_total = False
        elif tag == 'span':
            if self.in_stars_today:
                text = self.current_text.strip()
                m = re.search(r'([\d,]+)\s*stars', text)
                if m:
                    try:
                        self.current_repo['stars_weekly'] = int(m.group(1).replace(',', ''))
                    except:
                        pass
            self.in_stars_today = False

    def handle_data(self, data):
        if self.in_desc:
            self.current_text += data
        if self.in_stars_total:
            self.current_text += data
        if self.in_stars_today:
            self.current_text += data

parser = TrendingParser()
parser.feed(html)
for r in parser.repos[:25]:
    if 'language' not in r:
        r['language'] = '${lang}'
print(json.dumps(parser.repos[:25], ensure_ascii=False))
" 2>/dev/null || echo '[]')

        ALL_REPOS=$(echo "$ALL_REPOS $PARSED" | python3 -c "
import json,sys
inputs = sys.stdin.read().strip()
parts = inputs.split('] [', 1)
if len(parts) == 2:
    a = json.loads(parts[0] + ']')
    b = json.loads('[' + parts[1])
else:
    a = json.loads(inputs)
    b = []
print(json.dumps(a + b, ensure_ascii=False))
" 2>/dev/null || echo '[]')
    fi
done

# 去重并按 weekly stars 增长排序
echo "$ALL_REPOS" | python3 -c "
import json,sys
repos = json.load(sys.stdin)
seen = set()
unique = []
for r in repos:
    name = r.get('full_name','')
    if name and name not in seen:
        seen.add(name)
        unique.append(r)
# 按 weekly star 增量降序，没有增量的按 total stars
unique.sort(key=lambda x: x.get('stars_weekly', x.get('stars_total', 0)), reverse=True)
print(json.dumps(unique[:40], ensure_ascii=False, indent=2))
" > "$OUTPUT_DIR/github_trending.json" 2>/dev/null

COUNT=$(python3 -c "import json; print(len(json.load(open('$OUTPUT_DIR/github_trending.json'))))" 2>/dev/null || echo 0)
echo "✅ GitHub Trending: $COUNT 个项目"
echo "📁 数据: $OUTPUT_DIR/github_trending.json"
