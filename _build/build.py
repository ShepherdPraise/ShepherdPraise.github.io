"""Builds the site: wraps each file in _build/pages with the shared header, navigation and footer."""
import hashlib, json, re
from html import escape
from pathlib import Path

BUILD = Path(__file__).resolve().parent
ROOT = BUILD.parent
PAGES = BUILD / "pages"
SITE = "https://shepherdpraise.github.io/"

NAV = [("services", "Services"), ("work", "Work"), ("story", "My story"), ("writing", "Writing"), ("now", "Now")]

# slug: (title, summary, key fact)
PROJECTS = {
    "gcp-azure-migration": ("GCP to Azure: VMs and databases", "Virtual machines and their PostgreSQL and SQL Server databases, moved from Google Cloud to Azure.", "Minimal downtime, zero data loss"),
    "mir-platform": ("Maintenance, inventory and requisition platform", "A full-stack system that gives a manufacturing plant one place for its machines, spare parts and stores.", "In progress, machines and inventory built"),
    "factory-erp": ("Factory production ERP, rebuilt from the ground up", "Order intake, CAD drawing checks, CNC cut planning, floor execution and dispatch in one new system.", "In progress, 2026"),
    "cloud-migration": ("AWS to DigitalOcean migration", "A full cloud move with a rebuilt Jenkins and Docker delivery pipeline.", "3× more frequent deploys, 75% less downtime"),
    "forensics-lab": ("SecureBank: attack simulation and forensics", "I attacked a deliberately vulnerable banking app in an isolated lab, then investigated it like a real incident.", "14 vulnerabilities, 33 evidence items"),
    "payslate": ("Payslate: fintech deployment automation", "CI/CD, security assessments and hardened Linux servers for a payment collection app.", "Assessed against PCI DSS, OWASP and NDPR"),
    "aws-multi-tier": ("AWS multi-tier architecture", "Public and private subnets, load balancing and tightly scoped access for scalable applications.", "VPC, EC2, ELB, S3 and IAM"),
    "dotmac-server-room": ("Dotmac server room", "Racks, access control, network gear, servers and data protection, set up end to end.", "Physical and logical infrastructure"),
}

ICONS = {
    "arrow": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    "theme": '<svg class="i-auto" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 3.5a8.5 8.5 0 0 1 0 17z" fill="currentColor"/></svg>'
             '<svg class="i-light" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/></svg>'
             '<svg class="i-dark" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/></svg>',
}


def version(name):
    return hashlib.sha256((ROOT / name).read_bytes()).hexdigest()[:8]


def load(path):
    meta, body = re.match(r"<!--(\{.*?\})-->\n(.*)", path.read_text(), re.S).groups()
    return json.loads(meta), body


def card(slug, wide=False):
    title, summary, fact = PROJECTS[slug]
    return (f'<a class="card glass{" wide" if wide else ""}" href="projects/{slug}.html">'
            f'<div class="card-img"><img src="assets/projects/{slug}/cover.svg?v={version(f'assets/projects/{slug}/cover.svg')}" alt="" width="1200" height="675" loading="lazy"></div>'
            f'<div class="card-body"><h3>{escape(title)}</h3><p>{escape(summary)}</p><p class="card-fact">{escape(fact)}</p></div></a>')


def posts():
    found = [(load(p)[0], p.stem) for p in (PAGES / "writing").glob("*.html")]
    return sorted(found, key=lambda x: (x[0]["date"], x[0].get("order", 0)), reverse=True)


def post_list(limit=None):
    rows = "".join(
        f'<li><a href="writing/{slug}.html"><div><h3>{escape(m["title"])}</h3><p>{escape(m["description"])}</p></div>'
        f'<span class="go">{ICONS["arrow"]}</span></a></li>' for m, slug in posts()[:limit])
    return f'<ul class="posts glass">{rows}</ul>'


def fill(body):
    body = re.sub(r"\{\{card:([\w-]+)\}\}", lambda m: card(m[1]), body)
    body = re.sub(r"\{\{wide:([\w-]+)\}\}", lambda m: card(m[1], True), body)
    body = body.replace("{{allcards}}", "".join(card(s) for s in PROJECTS))
    body = body.replace("{{posts}}", post_list()).replace("{{posts:2}}", post_list(2))
    return body.replace("{{arrow}}", ICONS["arrow"]).replace("{{contact}}", (BUILD / "contact.html").read_text())


def page(rel, meta, body):
    up = "../" * (len(rel.parts) - 1)
    url = SITE + ("" if rel.name == "index.html" else rel.as_posix())
    title = meta["title"] if rel.name == "index.html" else f'{meta["title"]} — Shepherd Onoja'
    t, d = escape(title), escape(meta["description"])
    links = "".join(f'<a href="{up}{k}.html"{" aria-current=page" if meta.get("nav") == k else ""}>{n}</a>' for k, n in NAV)
    return f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{t}</title>
<meta name="description" content="{d}">
<link rel="canonical" href="{url}">
<meta property="og:title" content="{t}">
<meta property="og:description" content="{d}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{SITE}assets/photos/share.jpg">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" media="(prefers-color-scheme: light)" content="#f0f6f3">
<meta name="theme-color" media="(prefers-color-scheme: dark)" content="#080c0b">
<script>try{{const t=localStorage.getItem('theme');if(t==='light'||t==='dark')document.documentElement.dataset.theme=t}}catch(e){{}}</script>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500..800&family=Instrument+Sans:wght@400..700&display=swap">
<link rel="stylesheet" href="{up}styles.css?v={version('styles.css')}">
<link rel="icon" href="{up}favicon.ico" sizes="any">
<link rel="icon" type="image/png" sizes="192x192" href="{up}favicon-192.png">
<link rel="apple-touch-icon" href="{up}apple-touch-icon.png">
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="nav">
  <div class="nav-bar glass">
    <a class="logo" href="{up}index.html">Shepherd Onoja</a>
    <nav class="nav-links" id="menu" aria-label="Main">{links}</nav>
    <button class="theme-btn" type="button" data-mode="auto" aria-label="Change colour theme">{ICONS['theme']}<span>Auto</span></button>
    <a class="btn main" href="{up}index.html#contact">Start a project</a>
    <button class="menu-btn" type="button" aria-expanded="false" aria-controls="menu">Menu</button>
  </div>
</header>
<main id="main">
{fill(body).strip()}
</main>
<footer>
  <div class="wrap">
    <p>© 2026 Shepherd Onoja, Nigeria</p>
    <ul>
      <li><a href="mailto:Shepherd.Praise.Onoja@gmail.com">Email</a></li>
      <li><a href="https://www.linkedin.com/in/shepherd-onoja" target="_blank" rel="noopener">LinkedIn</a></li>
      <li><a href="https://github.com/ShepherdPraise" target="_blank" rel="noopener">GitHub</a></li>
    </ul>
  </div>
</footer>
<script src="{up}script.js?v={version('script.js')}"></script>
</body>
</html>
"""


def main():
    for src in sorted(PAGES.rglob("*.html")):
        rel = src.relative_to(PAGES)
        meta, body = load(src)
        if rel.parts[0] == "projects":
            body = body.replace('class="case-aside"', 'class="case-aside glass"').replace('class="prev"', 'class="prev glass"').replace('class="next"', 'class="next glass"')
            body = f'<div class="wrap case">\n{body}</div>'
        if rel.parts[0] == "writing" and len(rel.parts) > 1:
            body = (f'<article class="wrap"><div class="page-head"><a class="case-back" href="../writing.html" style="margin:0">← All writing</a>'
                    f'<h1 class="case-title" style="margin:0">{escape(meta["title"])}</h1><p class="lead">{escape(meta["description"])}</p>'
                    f'<p class="soft">By Shepherd Onoja, {escape(meta["shown"])}</p></div>\n<div class="prose band" style="padding-top:3rem">\n{body}</div></article>')
        out = ROOT / rel
        out.parent.mkdir(exist_ok=True)
        out.write_text(page(rel, meta, body))
        print("wrote", rel)


if __name__ == "__main__":
    main()
