"""Met à jour data/veille.json à partir de flux RSS (lancé chaque jour par GitHub Actions).

Aucune dépendance : uniquement la bibliothèque standard de Python.
Si un flux ne répond pas, il est ignoré. Si une veille n'obtient pas assez
d'articles, l'ancienne liste est conservée.
"""
import email.utils
import html
import json
import re
import sys
import urllib.request
import xml.etree.ElementTree as ET
from datetime import datetime, timezone
from pathlib import Path

OUT = Path(__file__).resolve().parent.parent / "data" / "veille.json"
PER_VEILLE = 4      # articles affichés par veille
PER_SOURCE = 2      # au plus 2 articles d'une même source
MAX_AGE_DAYS = 120  # on ignore les articles trop anciens

IA = re.compile(r"\b(IA|AI|LLM|GPT|ChatGPT|Copilot|Claude|Gemini|Mistral|Cursor|agent|agents|"
                r"générative|generative|intelligence artificielle|vibe coding)\b")
SECU = re.compile(r"(?i)\b(security|vulnerabilit\w*|exploit\w*|attack\w*|CVE-\d|breach\w*|hack\w*|"
                  r"ransomware|phishing|OWASP|XSS|injection|malware|zero-day|flaw\w*)\b")

VEILLES = {
    "ia": [
        {"name": "GitHub Blog", "url": "https://github.blog/ai-and-ml/feed/", "filter": None},
        {"name": "Stack Overflow", "url": "https://stackoverflow.blog/feed/", "filter": IA},
        {"name": "JetBrains", "url": "https://blog.jetbrains.com/feed/", "filter": IA},
        {"name": "InfoQ", "url": "https://feed.infoq.com/ai-ml-data-eng/", "filter": IA},
    ],
    "secu": [
        {"name": "The Hacker News", "url": "https://feeds.feedburner.com/TheHackersNews", "filter": None},
        {"name": "BleepingComputer", "url": "https://www.bleepingcomputer.com/feed/", "filter": None},
        {"name": "PortSwigger Research", "url": "https://portswigger.net/research/rss", "filter": None},
        {"name": "OWASP", "url": "https://owasp.org/feed.xml", "filter": None},
    ],
}

ATOM = "{http://www.w3.org/2005/Atom}"


def fetch(url):
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (veille portfolio; +https://lesliedesiree.github.io)"})
    with urllib.request.urlopen(req, timeout=20) as r:
        return r.read()


def parse_date(text):
    if not text:
        return None
    text = text.strip()
    try:
        d = email.utils.parsedate_to_datetime(text)
    except (TypeError, ValueError):
        d = None
    if d is None:
        try:
            d = datetime.fromisoformat(text.replace("Z", "+00:00"))
        except ValueError:
            return None
    if d.tzinfo is None:
        d = d.replace(tzinfo=timezone.utc)
    return d.astimezone(timezone.utc)


def clean(text):
    text = html.unescape(re.sub(r"<[^>]+>", "", text or ""))
    return re.sub(r"\s+", " ", text).strip()


def parse_feed(raw):
    root = ET.fromstring(raw)
    items = []
    for it in root.iter("item"):  # RSS 2.0
        items.append((it.findtext("title"), it.findtext("link"),
                      it.findtext("pubDate") or it.findtext("{http://purl.org/dc/elements/1.1/}date")))
    for en in root.iter(ATOM + "entry"):  # Atom
        link = ""
        for l in en.findall(ATOM + "link"):
            if l.get("rel", "alternate") == "alternate":
                link = l.get("href", "")
                break
        items.append((en.findtext(ATOM + "title"), link,
                      en.findtext(ATOM + "published") or en.findtext(ATOM + "updated")))
    return items


def collect(sources, now):
    found, report = [], []
    for src in sources:
        try:
            entries = parse_feed(fetch(src["url"]))
        except Exception as e:  # flux indisponible : on continue sans lui
            report.append(f"  ✗ {src['name']}: {type(e).__name__}: {e}")
            continue
        kept = 0
        for title, link, date in entries:
            title, link, d = clean(title), (link or "").strip(), parse_date(date)
            if not title or not link.startswith("http") or d is None:
                continue
            if (now - d).days > MAX_AGE_DAYS:
                continue
            if src["filter"] and not src["filter"].search(title):
                continue
            found.append({"title": title, "url": link, "source": src["name"], "date": d.isoformat()})
            kept += 1
        report.append(f"  ✓ {src['name']}: {len(entries)} articles lus, {kept} retenus")
    found.sort(key=lambda a: a["date"], reverse=True)
    picked, per, seen = [], {}, set()
    for a in found:
        key = a["title"].lower()
        if key in seen or per.get(a["source"], 0) >= PER_SOURCE:
            continue
        seen.add(key)
        per[a["source"]] = per.get(a["source"], 0) + 1
        picked.append(a)
        if len(picked) == PER_VEILLE:
            break
    return picked, report


def main():
    now = datetime.now(timezone.utc)
    old = {}
    if OUT.exists():
        try:
            old = json.loads(OUT.read_text(encoding="utf-8")).get("veilles", {})
        except ValueError:
            old = {}
    veilles, changed = {}, False
    for key, sources in VEILLES.items():
        picked, report = collect(sources, now)
        print(f"Veille « {key} » :")
        print("\n".join(report))
        if len(picked) >= 2:
            veilles[key] = picked
            changed = True
            print(f"  → {len(picked)} articles publiés")
        else:
            veilles[key] = old.get(key, [])
            print("  → pas assez d'articles, l'ancienne liste est conservée")
    if not changed:
        print("Aucune veille mise à jour.")
        return 0 if OUT.exists() else 1
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps({"updated": now.isoformat(), "veilles": veilles},
                              ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    return 0


if __name__ == "__main__":
    sys.exit(main())
