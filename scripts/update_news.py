#!/usr/bin/env python3
"""Fetch Arabic news headlines (title + source + original URL ONLY) into assets/data/news.json."""
import datetime
import json
import os
import urllib.request
import xml.etree.ElementTree as ET

FEEDS = [
    ("BBC عربي", "https://feeds.bbci.co.uk/arabic/rss.xml", 8),
    ("سكاي نيوز عربية", "https://www.skynewsarabia.com/rss", 6),
    ("CNN بالعربية", "https://arabic.cnn.com/api/v1/rss/rss.xml", 6),
    ("الجزيرة نت", "https://www.aljazeera.net/aljazeerarss/a7c186be-1baa-4bd4-9d80-a84db7698777/73d0e1b4-532f-45ef-b135-bfdff8b8cab9", 6),
]

def main():
    items = []
    seen = set()
    for source, url, limit in FEEDS:
        try:
            req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
            raw = urllib.request.urlopen(req, timeout=15).read()
            root = ET.fromstring(raw)
            count = 0
            for node in root.findall(".//item"):
                title = (node.findtext("title") or "").strip()
                link = (node.findtext("link") or "").strip()
                if not title or not link or not link.startswith("https://"):
                    continue
                if title in seen:
                    continue
                seen.add(title)
                items.append({
                    "title": title,
                    "url": link,
                    "source": source,
                })
                count += 1
                if count >= limit:
                    break
        except Exception as exc:
            print(f"WARN {source}: {exc}")

    # Interleave lightly by sorting round-robin feel: keep top 20
    payload = {
        "updatedAt": datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "note": "عناوين فقط مع رابط المصدر الأصلي لحفظ حقوق الملكية الفكرية.",
        "items": items[:20],
    }
    out_path = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "assets", "data", "news.json")
    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    with open(out_path, "w", encoding="utf-8") as f:
        json.dump(payload, f, ensure_ascii=False, indent=2)
    print(f"Saved {len(payload['items'])} headlines to {out_path}")

if __name__ == "__main__":
    main()
