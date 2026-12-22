import os
import re

root_dir = r'c:\Users\pc\Desktop\waitlist'
emails = []
addresses = []
casings = []

ignore_dirs = {'.git', '.vscode', '__pycache__'}

for root, dirs, files in os.walk(root_dir):
    dirs[:] = [d for d in dirs if d not in ignore_dirs]
    for f in files:
        if f.endswith(('.html', '.txt', '.xml', '.json', '.js', '.md')):
            p = os.path.join(root, f)
            rel = os.path.relpath(p, root_dir)
            if rel.startswith(('audit_', 'scan_')):
                continue
            with open(p, 'r', encoding='utf-8', errors='ignore') as fp:
                txt = fp.read()
                found_emails = re.findall(r'[a-zA-Z0-9_.+-]+@[a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+', txt)
                for em in found_emails:
                    if not em.endswith(('.png', '.jpg', '.webp', '.svg')):
                        emails.append((rel, em))
                if '781001' in txt or 'Guwahati' in txt:
                    # check if related to address
                    for line_num, line in enumerate(txt.splitlines(), 1):
                        if '781001' in line or ('Guwahati' in line and any(w in line for w in ['PIN', 'Assam', 'Office', 'Building', 'Lachit', 'Address'])):
                            addresses.append((rel, line_num, line.strip()))
                if 'PYQscore' in txt:
                    for line_num, line in enumerate(txt.splitlines(), 1):
                        if 'PYQscore' in line:
                            casings.append((rel, line_num, line.strip()))

print('=== ALL DETECTED EMAILS ===')
for path, em in sorted(set(emails)):
    print(f'{path}: {em}')

print('\n=== ADDRESSES WITH 781001 / GUWAHATI OFFICE ===')
for path, line_num, line in addresses:
    print(f'{path}:{line_num}: {line}')

print('\n=== BRAND CASING PYQscore (lowercase score) ===')
for path, line_num, line in casings:
    print(f'{path}:{line_num}: {line[:120]}')
