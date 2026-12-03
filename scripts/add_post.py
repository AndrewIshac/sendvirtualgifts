#!/usr/bin/env python3
"""Publish one blog post on this site.

Usage (from the repo root):
    python3 scripts/add_post.py path/to/post.json            # build + validate
    python3 scripts/add_post.py path/to/post.json --check    # validate only, write nothing

post.json fields:
  slug        url slug, lowercase-hyphenated, must not already exist under blog/
  nav         short label used in breadcrumbs and "Keep reading" links
  title       <title> tag, ideally 50-65 characters
  desc        meta description, ideally 130-160 characters
  h1          the on-page headline
  quick       2-3 sentence direct answer shown in a "Quick answer" box (for snippets / AI answers)
  lead        1-2 sentence intro under the quick answer
  disclosure  true for posts that compare or rank SendLove against other sites
  body        article HTML (h2/h3/p/ul/ol/table/blockquote only). Placeholders:
                {sendlove}  -> tracked link to https://sendlove.io/
                {weddings}  -> tracked link to https://sendlove.io/weddings
              Links to SendLove are optional: use them only where they genuinely help the reader.
  faq         list of [question, answer] pairs (4-6)
  related     list of existing blog slugs on THIS site (2-3)
  guides      optional list of existing guide page slugs on THIS site
  cta         optional: "weddings" (box linking sendlove.io/weddings), "gifts" (box linking sendlove.io),
              or omit for no box. Only add a box when the post is genuinely about gifts or invitations.
  picture     2 or 3 motifs for the post's picture, the first drawn largest (required), e.g.
              ["invitation", "calendar", "rings"]. Names: see MOTIFS in scripts/cover/motifs.cjs
              (envelope letter flowers rings invitation phone laptop plane globe calendar gift heart
              mugs moon pin cake tree photos cards clock). The script draws blog/<slug>/cover.jpg in
              this site's look; open it and look at it before pushing. It is also the fallback when
              a photo can't be used.
  photo       optional, for posts about people (couples, weddings, long distance, family, friends):
              {"url": "https://www.pexels.com/photo/<words>-<id>/", "photographer": "<name on the
              page>", "alt": "<what the photo shows, one sentence>"}. The script downloads it, crops it
              to 1200x630 as blog/<slug>/cover.jpg and adds "Photo: <name> on Pexels" under it. If the
              download fails, the drawn picture is used instead. See scripts/BLOG_GUIDE.md for the rules.
  date        optional YYYY-MM-DD (defaults to today)

Also rebuilds blog/index.html, the "From the blog" block on the home page, and sitemap.xml.
"""
import datetime, glob, html, json, os, re, subprocess, sys, tempfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)

home = open("index.html", encoding="utf-8").read()
BASE = re.search(r'<link rel="canonical" href="(https://[^/"]+)/?"', home).group(1)
KEY = BASE.split("//")[1].split(".")[0]
SITE = {
    "sendvirtualgifts": dict(name="Send Virtual Gifts", blog_title="Virtual gift blog",
        blog_desc="Honest guides and ideas for sending virtual gifts: the best sites, long-distance gifts, gifts for your boyfriend or girlfriend, wedding invitations, and what to write.",
        disc='<p class="note"><strong>Quick disclosure:</strong> this site is run by the people behind SendLove, which is one of the options in this article. We\'ve tried to be fair about where the others do a better job, and we say so when they do.</p>'),
    "senddigitalgift": dict(name="Send Digital Gift", blog_title="Digital gift blog",
        blog_desc="Practical guides to digital gifts that aren't gift cards: the best sites, long-distance gifts, digital wedding invitations, and gifts for partners, friends and family.",
        disc='<p class="note"><strong>Heads-up:</strong> this site is made by the SendLove team, and SendLove appears in this article. We\'ve tried to be straight about what each option is good at, including the ones that aren\'t ours.</p>'),
}[KEY]

BLOG_CSS_MARK = ".note{"
MOTIFS = re.findall(r"^  (\w+): \(p, lw\)", open("scripts/cover/motifs.cjs", encoding="utf-8").read(), re.M)
PICTURE_MAX_KB = 200

def make_picture(slug, motifs, out):
    """Draw the post's picture (scripts/cover/make_cover.cjs). Returns an error message or None."""
    try:
        r = subprocess.run(["node", "scripts/cover/make_cover.cjs", slug, ",".join(motifs), out],
                           capture_output=True, text=True, timeout=180)
    except Exception as e:
        return f"picture not made: {e}"
    if r.returncode != 0 or not os.path.exists(out):
        return "picture not made: " + (r.stderr or r.stdout).strip()[-600:]
    if os.path.getsize(out) > PICTURE_MAX_KB * 1024:
        return f"picture is {os.path.getsize(out) // 1024} KB (max {PICTURE_MAX_KB})"
    return None

PEXELS_PAGE = re.compile(r"^https://www\.pexels\.com/photo/(?:[a-z0-9-]+-)?(\d{3,12})/$")

def used_photo_ids():
    ids = set()
    for f in glob.glob("blog/*/index.html"):
        ids.update(re.findall(r"pexels\.com/photo/(?:[a-z0-9-]+-)?(\d{3,12})/", open(f, encoding="utf-8").read()))
    return ids

def make_photo(photo, out):
    """Download a Pexels photo and crop it to 1200x630 JPEG. Returns an error message or None."""
    pid = PEXELS_PAGE.match(photo["url"]).group(1)
    src = f"https://images.pexels.com/photos/{pid}/pexels-photo-{pid}.jpeg?auto=compress&cs=tinysrgb&w=1600"
    try:
        from PIL import Image, ImageOps
        with tempfile.TemporaryDirectory() as tmp:
            raw = os.path.join(tmp, "photo.jpg")
            r = subprocess.run(["curl", "-fsSL", "--max-time", "60", "-o", raw, src], capture_output=True, text=True, timeout=90)
            if r.returncode != 0: return f"photo download failed ({src})"
            im = ImageOps.exif_transpose(Image.open(raw)).convert("RGB")
            if im.width < 1000 or im.height < 525: return f"photo too small ({im.width}x{im.height})"
            im = ImageOps.fit(im, (1200, 630), Image.LANCZOS, centering=(0.5, 0.42))
            for q in (82, 74, 66, 58, 50):
                im.save(out, "JPEG", quality=q, optimize=True, progressive=True)
                if os.path.getsize(out) <= PICTURE_MAX_KB * 1024: return None
            return f"photo stays over {PICTURE_MAX_KB} KB"
    except Exception as e:
        return f"photo not used: {e}"

esc =lambda s: html.escape(s, quote=True)
utm = lambda path, c: f"https://sendlove.io{path}?utm_source={KEY}&amp;utm_medium=referral&amp;utm_campaign=blog-{c}"

def parts():
    style = re.search(r"<style>(.*?)</style>", home, re.S).group(1)
    head = re.search(r'(<meta name="theme-color".*?</script>)', home, re.S).group(1)
    head = re.sub(r'<script type="application/ld\+json">.*?</script>', "", head, flags=re.S)
    header = re.search(r"<body>\s*(.*?)\s*<main>", home, re.S).group(1)
    footer = re.search(r'(<footer class="site-foot">.*?</footer>)', home, re.S).group(1)
    return style, head, header, footer

def page(title, desc, url, ld, body, og="article", image=None):
    style, head, header, footer = parts()
    if image:
        head = head.replace(f'<meta property="og:image" content="{BASE}/og-image.png">', f'<meta property="og:image" content="{image}">')
    return f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{esc(title)}</title>
<meta name="description" content="{esc(desc)}">
<link rel="canonical" href="{url}">
<meta property="og:type" content="{og}">
<meta property="og:title" content="{esc(title)}">
<meta property="og:description" content="{esc(desc)}">
<meta property="og:url" content="{url}">
{head}
<script type="application/ld+json">
{json.dumps(ld, ensure_ascii=False, indent=1)}
</script>
<style>
{style}
</style>
</head>
<body>

{header}

<main>
{body}
</main>

{footer}

</body>
</html>
"""

def existing_posts():
    out = []
    for f in glob.glob("blog/*/index.html"):
        h = open(f, encoding="utf-8").read()
        slug = f.split("/")[1]
        d = re.search(r'"datePublished": "([0-9-]+)"', h)
        out.append(dict(slug=slug, h1=html.unescape(re.search(r"<h1>(.*?)</h1>", h, re.S).group(1)),
                        nav=html.unescape(re.search(r'<div class="crumbs">.*?› .*?› (.*?)</div>', h, re.S).group(1)),
                        desc=html.unescape(re.search(r'<meta name="description" content="(.*?)">', h).group(1)),
                        date=d.group(1) if d else "2026-01-01"))
    out.sort(key=lambda p: (p["date"], p["slug"]), reverse=True)
    return out

def words(h): return len(re.sub(r"<[^>]+>", " ", h).split())

def validate_post(p, posts):
    errs = []
    for k in ["slug", "nav", "title", "desc", "h1", "quick", "lead", "body", "faq", "related"]:
        if not p.get(k): errs.append(f"missing field: {k}")
    if errs: return errs
    if not re.fullmatch(r"[a-z0-9]+(-[a-z0-9]+)*", p["slug"]): errs.append("slug must be lowercase-hyphenated")
    if any(x["slug"] == p["slug"] for x in posts): errs.append("slug already exists")
    if not 30 <= len(p["title"]) <= 70: errs.append(f"title length {len(p['title'])} (aim 50-65)")
    if not 100 <= len(p["desc"]) <= 170: errs.append(f"desc length {len(p['desc'])} (aim 130-160)")
    n = words(p["body"])
    if n < 1500: errs.append(f"body only {n} words; write at least 1,500 (target 1,800-2,600)")
    if not 4 <= len(p["faq"]) <= 7: errs.append("faq needs 4-6 questions")
    alltext = " ".join([p["title"], p["desc"], p["h1"], p["quick"], p["lead"], re.sub(r"<[^>]+>", " ", p["body"])] + [q + " " + a for q, a in p["faq"]])
    if "$" in alltext or re.search(r"\b\d+(\.\d+)?\s?(USD|CAD|dollars?)\b", alltext, re.I): errs.append("no prices allowed anywhere")
    if re.search(r"no (sign[- ]?up|account)|without (an )?account|account (is )?(not )?(needed|required)", alltext, re.I):
        errs.append("don't make claims about accounts/sign-up")
    if re.search(r"\b(delve|tapestry|in today's|whether you're|game[- ]changer|unlock the|elevate your|seamless(ly)?)\b", alltext, re.I):
        errs.append("contains stock AI phrasing (delve/tapestry/in today's/whether you're/game-changer/unlock/elevate/seamless)")
    if alltext.count("—") > 3: errs.append("too many em dashes; use commas or periods")
    for s in p["related"]:
        if not os.path.exists(f"blog/{s}/index.html"): errs.append(f"related slug not found: {s}")
    for g in p.get("guides", []):
        if not os.path.exists(f"{g}/index.html"): errs.append(f"guide not found: {g}")
    for href in re.findall(r'href="(/[^"#]*)"', p["body"]):
        t = href.strip("/"); t = t if "." in t.rsplit("/", 1)[-1] else ((t + "/index.html") if t else "index.html")
        if not os.path.exists(t): errs.append(f"broken internal link in body: {href}")
    if "<h1" in p["body"]: errs.append("body must not contain <h1>")
    if p.get("cta") not in (None, "", "gifts", "weddings"): errs.append('cta must be "gifts", "weddings" or omitted')
    pic = p.get("picture")
    if not isinstance(pic, list) or not 2 <= len(pic) <= 3:
        errs.append('picture needs 2 or 3 motifs, e.g. ["envelope", "letter", "heart"]')
    else:
        for m in pic:
            if m not in MOTIFS: errs.append(f'unknown picture motif "{m}" (choose from: {" ".join(MOTIFS)})')
    photo = p.get("photo")
    if photo is not None:
        if not isinstance(photo, dict): errs.append('photo must be {"url": ..., "photographer": ..., "alt": ...}')
        else:
            m = PEXELS_PAGE.match(str(photo.get("url", "")))
            if not m: errs.append("photo url must be a Pexels photo page: https://www.pexels.com/photo/<words>-<id>/")
            elif m.group(1) in used_photo_ids(): errs.append(f"photo {m.group(1)} is already used by another post on this site")
            if not 2 <= len(str(photo.get("photographer", "")).strip()) <= 60: errs.append("photo photographer: the name on the Pexels page")
            if not 15 <= len(str(photo.get("alt", "")).strip()) <= 160: errs.append("photo alt: one sentence (15-160 characters) saying what the photo shows")
    return errs

def render_post(p, picture=True, photo=None):
    date = p.get("date") or datetime.date.today().isoformat()
    url = f"{BASE}/blog/{p['slug']}/"
    by = {x["slug"]: x for x in existing_posts()}
    body = p["body"].strip().replace("{sendlove}", utm("/", p["slug"])).replace("{weddings}", utm("/weddings", p["slug"]))
    related = "".join(f'<a href="/blog/{s}/">{esc(by[s]["nav"])} →</a>' for s in p["related"] if s in by)
    related += "".join(f'<a href="/{g}/">Guide: {esc(g.replace("-", " ").capitalize())} →</a>' for g in p.get("guides", []))
    faq = "".join(f"<details><summary>{esc(q)}</summary><p>{esc(a)}</p></details>" for q, a in p["faq"])
    if p.get("cta") == "weddings":
        cta = ("Make your wedding invitation", "Add your names, date, venue and photos, preview it, and send each guest their own link.", utm("/weddings", p["slug"] + "-cta"), "See wedding invitations on SendLove")
    elif p.get("cta") == "gifts":
        cta = ("Make one in a few minutes", "Pick a gift, add your words and photos, and send it as a link.", utm("/", p["slug"] + "-cta"), "View gifts on SendLove")
    else:
        cta = None
    cta_html = "" if not cta else f"""    <div class="inline-cta">
      <h2 style="margin-top:0">{cta[0]}</h2>
      <p>{cta[1]}</p>
      <a class="btn" href="{cta[2]}">{cta[3]}</a>
    </div>
"""
    nice = datetime.date.fromisoformat(date).strftime("%B %-d, %Y")
    cover = f"{BASE}/blog/{p['slug']}/cover.jpg" if picture else f"{BASE}/og-image.png"
    alt = esc(photo["alt"].strip()) if photo else ""
    cover_img = (f'    <img src="/blog/{p["slug"]}/cover.jpg" alt="{alt}" width="1200" height="630" decoding="async" fetchpriority="high"'
                 ' style="display:block;width:100%;height:auto;border-radius:16px;margin:6px 0 22px">\n') if picture else ""
    if picture and photo:
        cover_img += (f'    <p class="meta" style="margin:-14px 0 22px;font-size:.8rem">Photo: <a href="{esc(photo["url"])}" target="_blank"'
                      f' rel="nofollow noopener noreferrer">{esc(photo["photographer"].strip())}</a> on Pexels</p>\n')
    ld = {"@context": "https://schema.org", "@graph": [
        {"@type": "BlogPosting", "headline": p["title"], "description": p["desc"], "url": url, "mainEntityOfPage": url,
         "datePublished": date, "dateModified": date, "inLanguage": "en", "image": cover,
         "author": {"@type": "Organization", "name": "SendLove team", "url": "https://sendlove.io/"},
         "publisher": {"@type": "Organization", "name": SITE["name"], "logo": {"@type": "ImageObject", "url": f"{BASE}/icon-512.png"}}},
        {"@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "Home", "item": BASE + "/"},
            {"@type": "ListItem", "position": 2, "name": "Blog", "item": BASE + "/blog/"},
            {"@type": "ListItem", "position": 3, "name": p["nav"], "item": url}]},
        {"@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in p["faq"]]}]}
    art = f"""  <article class="article">
    <div class="crumbs"><a href="/">Home</a> › <a href="/blog/">Blog</a> › {esc(p['nav'])}</div>
    <h1>{esc(p['h1'])}</h1>
    <p class="meta">By the SendLove team · <time datetime="{date}">{nice}</time></p>
{cover_img}    <div class="quick"><strong>Quick answer</strong><p>{esc(p['quick'])}</p></div>
    <p class="lead">{esc(p['lead'])}</p>
    {SITE['disc'] if p.get('disclosure') else ''}
{body}
{cta_html}    <section class="faq" style="padding:0">
      <h2>Frequently asked questions</h2>
      {faq}
    </section>
    <h2>Keep reading</h2>
    <div class="related">{related}</div>
  </article>"""
    return page(p["title"], p["desc"], url, ld, art, image=cover if picture else None)

def rebuild_shared():
    global home
    posts = existing_posts()
    cards = "".join(f'<a href="/blog/{p["slug"]}/"><b>{esc(p["h1"][0].upper() + p["h1"][1:])}</b><span>{esc(p["desc"])}</span></a>' for p in posts)
    url = f"{BASE}/blog/"
    ld = {"@context": "https://schema.org", "@type": "Blog", "name": SITE["blog_title"], "url": url, "description": SITE["blog_desc"],
          "blogPost": [{"@type": "BlogPosting", "headline": p["h1"], "url": f"{BASE}/blog/{p['slug']}/", "datePublished": p["date"]} for p in posts]}
    body = f"""  <section class="article" style="max-width:1080px">
    <div class="crumbs"><a href="/">Home</a> › Blog</div>
    <h1>{esc(SITE['blog_title'])}</h1>
    <p class="lead">{esc(SITE['blog_desc'])}</p>
    <div class="posts">{cards}</div>
  </section>"""
    open("blog/index.html", "w", encoding="utf-8").write(page(SITE["blog_title"] + " – " + SITE["name"], SITE["blog_desc"], url, ld, body, "website"))
    feat = "".join(f'<a href="/blog/{p["slug"]}/"><b>{esc(p["nav"])}</b><span>{esc(p["desc"][:110].rsplit(" ", 1)[0])}…</span></a>' for p in posts[:6])
    block = (f'\n<!--blog-start-->\n  <section>\n    <div class="wrap">\n      <h2>From the blog</h2>\n      <div class="posts">{feat}</div>\n'
             f'      <p style="margin-top:18px"><a href="/blog/">All articles →</a></p>\n    </div>\n  </section>\n<!--blog-end-->\n')
    home = re.sub(r"\n<!--blog-start-->.*?<!--blog-end-->\n", block, home, flags=re.S)
    open("index.html", "w", encoding="utf-8").write(home)
    sm = open("sitemap.xml", encoding="utf-8").read()
    sm = re.sub(r"\s*<url><loc>[^<]*/blog/[^<]*</loc>.*?</url>", "", sm)
    add = f"  <url><loc>{url}</loc><lastmod>{posts[0]['date']}</lastmod></url>\n"
    add += "".join(f"  <url><loc>{BASE}/blog/{p['slug']}/</loc><lastmod>{p['date']}</lastmod></url>\n" for p in posts)
    sm = sm.replace("</urlset>", add + "</urlset>")
    open("sitemap.xml", "w", encoding="utf-8").write(sm)

def check_site():
    errs = []
    for f in glob.glob("**/index.html", recursive=True):
        h = open(f, encoding="utf-8").read()
        for ld in re.findall(r'<script type="application/ld\+json">(.*?)</script>', h, re.S):
            try: json.loads(ld)
            except Exception as e: errs.append(f"{f}: bad JSON-LD {e}")
        for href in re.findall(r'href="(/[^"#]*)"', h):
            t = href.strip("/"); t = t if "." in t.rsplit("/", 1)[-1] else ((t + "/index.html") if t else "index.html")
            if not os.path.exists(t): errs.append(f"{f}: broken link {href}")
        if h.count("<h1") != 1: errs.append(f"{f}: needs exactly one h1")
        if "{sendlove}" in h or "{weddings}" in h: errs.append(f"{f}: unresolved placeholder")
    return errs

if __name__ == "__main__":
    p = json.load(open(sys.argv[1], encoding="utf-8"))
    errs = validate_post(p, existing_posts())
    if errs:
        print("NOT PUBLISHED. Fix these:\n- " + "\n- ".join(errs)); sys.exit(1)
    if "--check" in sys.argv:
        notes = []
        with tempfile.TemporaryDirectory() as tmp:
            if p.get("photo"):
                perr = make_photo(p["photo"], os.path.join(tmp, "photo.jpg"))
                notes.append(f"WARNING, the photo can't be used ({perr}), the drawn picture would be used" if perr else "photo OK")
            err = make_picture(p["slug"], p["picture"], os.path.join(tmp, "cover.jpg"))
        notes.append(f"WARNING, the drawn picture can't be made: {err}" if err else "drawn picture OK")
        print(f"OK: {words(p['body'])} words, {', '.join(notes)}, ready to publish"); sys.exit(0)
    os.makedirs(f"blog/{p['slug']}", exist_ok=True)
    cover_file = f"blog/{p['slug']}/cover.jpg"
    # A photo that can't be used falls back to the drawn picture, and a machine that cannot draw (no
    # node or browser) still publishes the post without a picture, and says so: a picture problem must
    # never stop the blog.
    photo = p.get("photo")
    if photo:
        perr = make_photo(photo, cover_file)
        if perr:
            photo = None
            if os.path.exists(cover_file): os.remove(cover_file)
            print(f"WARNING: the photo can't be used ({perr}); using the drawn picture. Say so in the report.")
    if not photo:
        err = make_picture(p["slug"], p["picture"], cover_file)
        if err:
            if os.path.exists(cover_file): os.remove(cover_file)
            print(f"WARNING: publishing without its picture ({err}). Say so in the report.")
    out = render_post(p, picture=os.path.exists(cover_file), photo=photo)
    open(f"blog/{p['slug']}/index.html", "w", encoding="utf-8").write(out)
    rebuild_shared()
    errs = check_site()
    if errs:
        print("SITE CHECK FAILED:\n- " + "\n- ".join(errs)); sys.exit(1)
    print(f"Published {BASE}/blog/{p['slug']}/ ({words(p['body'])} words). Blog index, home page block and sitemap updated.")
