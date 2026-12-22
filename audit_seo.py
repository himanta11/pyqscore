import os
import re
import json
import xml.etree.ElementTree as ET
from urllib.parse import urlparse

ROOT_DIR = os.path.dirname(os.path.abspath(__file__))

def audit_file(file_path):
    rel_path = os.path.relpath(file_path, ROOT_DIR)
    with open(file_path, 'r', encoding='utf-8', errors='ignore') as f:
        content = f.read()

    results = {
        'file': rel_path,
        'title': None,
        'title_len': 0,
        'description': None,
        'desc_len': 0,
        'canonical': None,
        'h1_count': 0,
        'h1_tags': [],
        'missing_alts': [],
        'schemas': [],
        'schema_errors': [],
        'copyright_2026': bool(re.search(r'©\s*2026\s*PYQScore', content, re.IGNORECASE)),
        'has_academic_research_team': 'Academic Research Team' in content,
        'has_lakshya': 'Lakshya' in content,
        'has_dummy_phone': '98640 44210' in content or '9864044210' in content,
        'has_dummy_pin': '781001' in content,
        'has_outdated_ca': bool(re.search(r'Current Affairs 2024[-–]25', content, re.IGNORECASE)),
        'internal_blogs_links': re.findall(r'href=[\'"][^\'"]*blogs/[^\'"]*[\'"]', content),
    }

    # Title
    title_m = re.search(r'<title>(.*?)</title>', content, re.DOTALL | re.IGNORECASE)
    if title_m:
        title = title_m.group(1).strip()
        results['title'] = title
        results['title_len'] = len(title)

    # Description
    desc_m = re.search(r'<meta\s+name=["\']description["\']\s+content=["\'](.*?)["\']', content, re.DOTALL | re.IGNORECASE)
    if not desc_m:
        desc_m = re.search(r'<meta\s+content=["\'](.*?)["\']\s+name=["\']description["\']', content, re.DOTALL | re.IGNORECASE)
    if desc_m:
        desc = desc_m.group(1).strip()
        results['description'] = desc
        results['desc_len'] = len(desc)

    # Canonical
    can_m = re.search(r'<link\s+rel=["\']canonical["\']\s+href=["\'](.*?)["\']', content, re.DOTALL | re.IGNORECASE)
    if not can_m:
        can_m = re.search(r'<link\s+href=["\'](.*?)["\']\s+rel=["\']canonical["\']', content, re.DOTALL | re.IGNORECASE)
    if can_m:
        results['canonical'] = can_m.group(1).strip()

    # H1
    h1s = re.findall(r'<h1[^>]*>(.*?)</h1>', content, re.DOTALL | re.IGNORECASE)
    results['h1_count'] = len(h1s)
    results['h1_tags'] = [re.sub(r'<[^>]+>', '', h).strip() for h in h1s]

    # Img alts
    imgs = re.findall(r'<img\s+([^>]+)>', content, re.IGNORECASE)
    for img in imgs:
        if 'alt=' not in img or re.search(r'alt=["\']\s*["\']', img):
            results['missing_alts'].append(img[:60])

    # Schemas
    script_blocks = re.findall(r'<script\s+type=["\']application/ld\+json["\']>(.*?)</script>', content, re.DOTALL | re.IGNORECASE)
    for b in script_blocks:
        b_clean = b.strip()
        try:
            parsed = json.loads(b_clean)
            if isinstance(parsed, dict):
                if '@graph' in parsed:
                    results['schemas'].extend([item.get('@type', 'Unknown') for item in parsed['@graph']])
                else:
                    results['schemas'].append(parsed.get('@type', 'Unknown'))
            elif isinstance(parsed, list):
                results['schemas'].extend([item.get('@type', 'Unknown') for item in parsed])
        except Exception as e:
            results['schema_errors'].append(str(e))

    return results

def main():
    print("=" * 80)
    print("PYQSCORE.IN TECHNICAL SEO, GEO & EEAT AUDIT REPORT")
    print("=" * 80)

    html_files = []
    for root, dirs, files in os.walk(ROOT_DIR):
        for f in files:
            if f.endswith('.html'):
                html_files.append(os.path.join(root, f))

    all_results = [audit_file(f) for f in html_files]

    # Summary Stats
    total_pages = len(all_results)
    missing_title = [r for r in all_results if not r['title']]
    missing_desc = [r for r in all_results if not r['description']]
    missing_canonical = [r for r in all_results if not r['canonical']]
    invalid_h1 = [r for r in all_results if r['h1_count'] != 1]
    schema_errors = [r for r in all_results if r['schema_errors']]
    missing_2026_copy = [r for r in all_results if not r['copyright_2026']]
    generic_author = [r for r in all_results if r['has_academic_research_team']]
    dummy_lakshya = [r for r in all_results if r['has_lakshya']]
    dummy_phone = [r for r in all_results if r['has_dummy_phone']]
    dummy_pin = [r for r in all_results if r['has_dummy_pin']]
    outdated_ca = [r for r in all_results if r['has_outdated_ca']]
    blogs_links = [r for r in all_results if r['internal_blogs_links']]

    print(f"\n1. PAGES ANALYZED: {total_pages}")
    print(f" - Missing Titles: {len(missing_title)}")
    print(f" - Missing Meta Descriptions: {len(missing_desc)}")
    print(f" - Missing Canonicals: {len(missing_canonical)}")
    print(f" - Pages with != 1 H1: {len(invalid_h1)}")
    print(f" - Pages with JSON-LD Schema Errors: {len(schema_errors)}")
    print(f" - Pages missing '© 2026 PYQScore': {len(missing_2026_copy)}")
    print(f" - Pages with 'Academic Research Team': {len(generic_author)}")
    print(f" - Pages with Dummy 'Lakshya': {len(dummy_lakshya)}")
    print(f" - Pages with Dummy Phone: {len(dummy_phone)}")
    print(f" - Pages with Dummy PIN: {len(dummy_pin)}")
    print(f" - Pages with Outdated Current Affairs 2024-25: {len(outdated_ca)}")
    print(f" - Pages containing legacy '/blogs/' links: {len(blogs_links)}")

    print("\n" + "-" * 80)
    print("DETAILED PAGE BREAKDOWN:")
    print("-" * 80)
    for r in sorted(all_results, key=lambda x: x['file']):
        print(f"\nPAGE: {r['file']}")
        print(f"  Title ({r['title_len']} ch): {r['title']}")
        print(f"  Canonical: {r['canonical']}")
        print(f"  H1 count: {r['h1_count']} -> {r['h1_tags']}")
        print(f"  Meta Desc ({r['desc_len']} ch): {r['description'][:80]}..." if r['description'] else "  Meta Desc: MISSING")
        print(f"  Schemas: {r['schemas']}")
        if r['schema_errors']:
            print(f"  [ERROR] Schema Parse: {r['schema_errors']}")
        if r['missing_alts']:
            print(f"  [WARNING] Missing Alts: {len(r['missing_alts'])}")
        flags = []
        if not r['copyright_2026']: flags.append("Needs Copyright 2026")
        if r['has_academic_research_team']: flags.append("Has Academic Research Team")
        if r['has_outdated_ca']: flags.append("Has Outdated CA 2024-25")
        if r['internal_blogs_links']: flags.append(f"{len(r['internal_blogs_links'])} legacy /blogs/ links")
        if flags:
            print(f"  [FLAGS]: {', '.join(flags)}")

    # Audit robots.txt
    print("\n" + "=" * 80)
    print("2. ROBOTS.TXT AUDIT")
    print("=" * 80)
    robots_path = os.path.join(ROOT_DIR, 'robots.txt')
    if os.path.exists(robots_path):
        with open(robots_path, 'r', encoding='utf-8') as f:
            robots_content = f.read()
        print("robots.txt Content:")
        print(robots_content.strip())
    else:
        print("[ERROR] robots.txt is missing!")

    # Audit llms.txt
    print("\n" + "=" * 80)
    print("3. LLMS.TXT (GEO) AUDIT")
    print("=" * 80)
    llms_path = os.path.join(ROOT_DIR, 'llms.txt')
    if os.path.exists(llms_path):
        with open(llms_path, 'r', encoding='utf-8') as f:
            llms_content = f.read()
        print(f"llms.txt exists ({len(llms_content)} bytes). Top lines:")
        print("\n".join(llms_content.splitlines()[:15]))
    else:
        print("[ERROR] llms.txt is missing!")

    # Audit sitemap.xml
    print("\n" + "=" * 80)
    print("4. SITEMAP.XML AUDIT")
    print("=" * 80)
    sitemap_path = os.path.join(ROOT_DIR, 'sitemap.xml')
    if os.path.exists(sitemap_path):
        try:
            tree = ET.parse(sitemap_path)
            root = tree.getroot()
            urls = []
            for elem in root.findall('{http://www.sitemaps.org/schemas/sitemap/0.9}url'):
                loc = elem.find('{http://www.sitemaps.org/schemas/sitemap/0.9}loc')
                if loc is not None:
                    urls.append(loc.text.strip())
            print(f"Total Sitemap URLs: {len(urls)}")
            for u in urls:
                print(f"  - {u}")
        except Exception as e:
            print(f"[ERROR] Failed to parse sitemap.xml: {e}")
    else:
        print("[ERROR] sitemap.xml is missing!")

    # Audit vercel.json
    print("\n" + "=" * 80)
    print("5. VERCEL.JSON REDIRECTS AUDIT")
    print("=" * 80)
    vercel_path = os.path.join(ROOT_DIR, 'vercel.json')
    if os.path.exists(vercel_path):
        with open(vercel_path, 'r', encoding='utf-8') as f:
            v_data = json.load(f)
        redirects = v_data.get('redirects', [])
        print(f"Total Configured Redirects: {len(redirects)}")
        for r in redirects:
            print(f"  {r.get('source')} -> {r.get('destination')} (permanent={r.get('permanent')})")
    else:
        print("[ERROR] vercel.json is missing!")

if __name__ == '__main__':
    main()
