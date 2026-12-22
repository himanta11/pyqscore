import os
import re

ROOT_DIR = r'c:\Users\pc\Desktop\waitlist'

def get_prefix(file_rel_path):
    parts = file_rel_path.replace('\\', '/').split('/')
    depth = len(parts) - 1
    if depth == 0:
        return './'
    elif depth == 1:
        return '../'
    elif depth == 2:
        return '../../'
    else:
        return '../' * depth

def get_footer_html(prefix):
    return f'''  <!-- UNIFIED STANDARDIZED FOOTER COMPONENT -->
  <footer class="bg-stone-950 text-stone-300 py-12 border-t border-stone-800 text-xs">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
      
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">
        
        <!-- Col 1: Brand Info & Attribution (Span 2 on LG) -->
        <div class="lg:col-span-2 space-y-3">
          <div class="flex items-center gap-2.5">
            <img src="{prefix}asset/favicon.png" alt="PYQScore Logo" class="w-8 h-8 rounded-lg shadow-sm">
            <span class="text-base font-extrabold text-white tracking-tight">PYQ<span class="text-brand-red">Score</span></span>
          </div>
          <p class="text-stone-400 text-xs leading-relaxed max-w-sm">
            Assam’s leading bilingual test preparation platform for SLRC ADRE 3.0 (Grade 3 &amp; Grade 4), APSC CCE Prelims, and Assam Police examinations. Active recall practice with real-exam negative marking.
          </p>
          <div class="text-stone-400 text-xs space-y-1 pt-1">
            <p><span class="font-bold text-white">Academic Partner:</span> <a href="https://salcoaching.in" target="_blank" rel="noopener noreferrer" class="text-brand-red hover:underline font-semibold">Scholar Academy of Learning</a></p>
            <p class="text-[11px] text-stone-500">Classroom coaching centers in Dibrugarh &amp; Tezpur, Assam.</p>
          </div>
          <div class="pt-1">
            <a href="https://play.google.com/store/apps/details?id=com.pyqscore.app" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-stone-900 border border-stone-800 text-white hover:border-brand-red transition-colors group">
              <span class="w-2 h-2 rounded-full bg-brand-red group-hover:animate-ping"></span>
              <span class="text-[11px] font-mono">Download Android App ↗</span>
            </a>
          </div>
        </div>

        <!-- Col 2: Exam Hubs -->
        <div class="space-y-2">
          <h4 class="text-white font-bold uppercase tracking-wider text-[11px]">Exam Practice Hubs</h4>
          <ul class="space-y-1.5 text-stone-400">
            <li><a href="{prefix}adre-mock-test/" class="hover:text-brand-red transition-colors">ADRE 3.0 Mock Test Hub</a></li>
            <li><a href="{prefix}adre-grade-3-previous-year-question-paper-pdf/" class="hover:text-brand-red transition-colors">ADRE Grade 3 Solved PYQs</a></li>
            <li><a href="{prefix}apsc-mock-test/" class="hover:text-brand-red transition-colors">APSC CCE Prelims Hub</a></li>
            <li><a href="{prefix}assam-police-mock-test/" class="hover:text-brand-red transition-colors">Assam Police (SI &amp; Constable)</a></li>
            <li><a href="{prefix}job-notifications/" class="hover:text-brand-red transition-colors">Assam Job Alerts</a></li>
          </ul>
        </div>

        <!-- Col 3: Preparation Guides -->
        <div class="space-y-2">
          <h4 class="text-white font-bold uppercase tracking-wider text-[11px]">Preparation Guides</h4>
          <ul class="space-y-1.5 text-stone-400">
            <li><a href="{prefix}blog/" class="hover:text-brand-red transition-colors text-white font-semibold">All Blog Posts &amp; Guides</a></li>
            <li><a href="{prefix}blog/adre-3-mock-test-online-2026/" class="hover:text-brand-red transition-colors">ADRE 3.0 Mock Test Guide</a></li>
            <li><a href="{prefix}blog/adre-3-preparation-pyq-free-mock-test-app-assamese/" class="hover:text-brand-red transition-colors">ADRE 3.0 Assamese Guide</a></li>
            <li><a href="{prefix}blog/why-solving-pyqs-is-key-to-cracking-assam-competitive-exams/" class="hover:text-brand-red transition-colors">Why Solving PYQs Is Key</a></li>
            <li><a href="{prefix}blog/top-100-repeated-assam-gk-questions/" class="hover:text-brand-red transition-colors">Top 100 Repeated Assam GK</a></li>
            <li><a href="{prefix}blog/assam-police-constable-exam/" class="hover:text-brand-red transition-colors">Assam Police Constable Roadmap</a></li>
          </ul>
        </div>

        <!-- Col 4: Contact & Legal -->
        <div class="space-y-2">
          <h4 class="text-white font-bold uppercase tracking-wider text-[11px]">Contact &amp; Legal</h4>
          <ul class="space-y-1.5 text-stone-400">
            <li><span class="font-semibold text-white">Email:</span> <a href="mailto:support@pyqscore.in" class="hover:text-brand-red transition-colors font-medium text-stone-300">support@pyqscore.in</a></li>
            <li><span class="font-semibold text-white">Helpline:</span> <a href="tel:+918638757905" class="hover:text-brand-red transition-colors">+91 86387 57905</a> / <a href="tel:+919508602878" class="hover:text-brand-red transition-colors">+91 95086 02878</a></li>
            <li><span class="font-semibold text-white">Headquarters:</span> <span class="text-stone-400 block pt-0.5 leading-snug">Inland Water Transport Office Building, near St. Jude School, Lachit Nagar, Chowkidingee, Dibrugarh, Assam – 786001, India.</span></li>
            <li class="pt-1 flex flex-wrap gap-x-3 gap-y-1 text-stone-400 border-t border-stone-800">
              <a href="{prefix}about/" class="hover:text-brand-red transition-colors">About Us</a>
              <a href="{prefix}affiliate/" class="hover:text-brand-red transition-colors">Partner Program</a>
              <a href="{prefix}privacy-policy/" class="hover:text-brand-red transition-colors">Privacy Policy</a>
              <a href="{prefix}terms/" class="hover:text-brand-red transition-colors">Terms</a>
              <a href="{prefix}sitemap.xml" class="hover:text-brand-red transition-colors">Sitemap</a>
            </li>
          </ul>
        </div>

      </div>

      <!-- Bottom Bar -->
      <div class="pt-8 border-t border-stone-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left text-stone-500 text-[11px]">
        <div>
          <p>© 2026 PYQScore. All rights reserved.</p>
          <p class="mt-0.5">Disclaimer: PYQScore is an independent educational platform affiliated with Scholar Academy of Learning (salcoaching.in), Dibrugarh and is not officially connected to SLRC, SLPRB, APSC, or the Government of Assam.</p>
        </div>
        <div class="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-stone-900 border border-stone-800 text-stone-400 font-medium shrink-0">
          <span>Made with</span>
          <span class="text-brand-red">❤️</span>
          <span>in Assam for state aspirants</span>
        </div>
      </div>

    </div>
  </footer>'''

def process_file(file_path):
    rel_path = os.path.relpath(file_path, ROOT_DIR)
    with open(file_path, 'r', encoding='utf-8') as f:
        content = f.read()

    original = content

    # 1. Email replacements
    content = content.replace('himanta820@gmail.com', 'support@pyqscore.in')
    content = content.replace('pyqscoreapp@gmail.com', 'support@pyqscore.in')

    # 2. Address & Location replacements
    content = content.replace('Exam Strategy & Syllabus Calibration Cell • Guwahati, Assam', 'Exam Strategy & Syllabus Calibration Cell • Dibrugarh, Assam')
    content = content.replace('competent courts located in <strong>Guwahati, Assam, India</strong>', 'competent courts located in <strong>Dibrugarh, Assam, India</strong>')
    content = content.replace('competent courts located in Guwahati, Assam, India', 'competent courts located in Dibrugarh, Assam, India')
    content = content.replace('Guwahati, Assam &ndash; 781001', 'Dibrugarh, Assam &ndash; 786001')
    content = content.replace('Guwahati, Assam – 781001', 'Dibrugarh, Assam – 786001')
    content = content.replace('Guwahati, Assam - 781001', 'Dibrugarh, Assam – 786001')

    # 3. Brand casing: PYQscore -> PYQScore (word boundary or direct substring)
    # Be careful not to replace in lowercase URLs like pyqscore.in, but 'PYQscore' has uppercase 'PYQ' and lowercase 'score'
    content = content.replace('PYQscore', 'PYQScore')

    # 4. Outdated current affairs
    content = re.sub(r'Assam Current Affairs 2024[-–]25', 'Assam Current Affairs 2025–2026', content, flags=re.IGNORECASE)
    content = re.sub(r'Assam Current Affairs 2024[-–]26', 'Assam Current Affairs 2025–2026', content, flags=re.IGNORECASE)

    # 5. Author replacements
    content = content.replace('PYQScore Academic Research Team', 'Scholar Academy of Learning & PYQScore Editorial Team')

    # 6. Replace legacy /blogs/ links with /blog/
    content = content.replace('/blogs/', '/blog/')
    content = content.replace('../blogs/', '../blog/')
    content = content.replace('./blogs/', './blog/')

    # 7. Replace <footer>...</footer> with the unified footer
    prefix = get_prefix(rel_path)
    new_footer = get_footer_html(prefix)
    
    footer_pattern = re.compile(r'<footer\b[^>]*>.*?</footer>', re.DOTALL | re.IGNORECASE)
    if footer_pattern.search(content):
        content = footer_pattern.sub(new_footer, content, count=1)
    else:
        print(f"Warning: No <footer> found in {rel_path}")

    if content != original:
        with open(file_path, 'w', encoding='utf-8') as f:
            f.write(content)
        print(f"Updated: {rel_path}")
    else:
        print(f"No changes needed: {rel_path}")

def update_llms_txt():
    p = os.path.join(ROOT_DIR, 'llms.txt')
    if os.path.exists(p):
        with open(p, 'r', encoding='utf-8') as f:
            c = f.read()
        c = c.replace('himanta820@gmail.com', 'support@pyqscore.in')
        c = c.replace('pyqscoreapp@gmail.com', 'support@pyqscore.in')
        c = c.replace('PYQscore', 'PYQScore')
        c = c.replace('/blogs/', '/blog/')
        with open(p, 'w', encoding='utf-8') as f:
            f.write(c)
        print("Updated llms.txt")

def main():
    print("Starting Standardization across pyqscore.in ...")
    for root, dirs, files in os.walk(ROOT_DIR):
        if '.git' in root or '.vscode' in root:
            continue
        for f in files:
            if f.endswith('.html') and not f.startswith(('audit_', 'scan_')):
                p = os.path.join(root, f)
                process_file(p)

    update_llms_txt()
    print("Standardization complete.")

if __name__ == '__main__':
    main()
