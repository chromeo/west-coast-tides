"""Builds west-coast-tides.html from page.html, tide.js, data/stations.json and the colors below."""
import json, re

# name: (label, light tokens, dark tokens). Tokens: bg panel ink muted line water sand
# Pacific Deep. Tokens: bg panel ink muted line water sand
PALETTES = {
  "deep":   ("Pacific Deep", ["#edf1fb","#ffffff","#0d1a3d","#56628a","#d5dcf0","#1f4fd1","#c88a00"],
                       ["#080e22","#0f1730","#e3e9fb","#8d99c4","#24305a","#6d9bff","#f2c14e"]),
}

def rgba(hexc, a):
    h = hexc.lstrip("#"); r, g, b = (int(h[i:i+2], 16) for i in (0, 2, 4))
    return f"rgba({r}, {g}, {b}, {a})"

def tokens(t, dark):
    bg, panel, ink, muted, line, water, sand = t
    out = dict(bg=bg, panel=panel, ink=ink, muted=muted, line=line, water=water,
               **{"water-soft": rgba(water, 0.18 if dark else 0.16)}, sand=sand,
               **{"sand-soft": rgba(sand, 0.18 if dark else 0.16)},
               night=("rgba(0, 0, 0, 0.25)" if dark else rgba(ink, 0.06)), focus=water)
    s = " ".join(f"--{k}: {v};" for k, v in out.items())
    return s + (" color-scheme: dark;" if dark else "")

css = []
first = True
for key, (label, light, dark) in PALETTES.items():
    sel = ":root" if first else f':root[data-palette="{key}"]'
    css.append(f"{sel} {{ {tokens(light, False)} }}")
    dsel = ':root:not([data-theme="light"])' if first else f':root[data-palette="{key}"]:not([data-theme="light"])'
    css.append(f"@media (prefers-color-scheme: dark) {{ {dsel} {{ {tokens(dark, True)} }} }}")
    tsel = ':root[data-theme="dark"]' if first else f':root[data-theme="dark"][data-palette="{key}"]'
    css.append(f"{tsel} {{ {tokens(dark, True)} }}")
    first = False

page = open("page.html").read()
tide = re.sub(r"\nif \(typeof module.*\n", "\n", open("tide.js").read())
st = json.load(open("data/stations.json"))
data = [dict(id=s["id"], name=s["name"], state=s["state"], lat=round(s["lat"], 4), lng=round(s["lng"], 4),
             msl=s["msl"], mllw=s["mllw"], h=[[c[0], c[1], c[2]] for c in s["h"]]) for s in st]
out = (page.replace("/*PALETTES*/", "\n".join(css))
           .replace("/*DATA*/", json.dumps(data, separators=(",", ":")))
           .replace("/*TIDE*/", tide)
           .replace("/*QR*/", open("vendor/qrcode.min.js").read()))
# The claude.ai copy can't reach NOAA, so it doesn't offer adding stations.
open("west-coast-tides.html", "w").write(out.replace("/*CAN_ADD*/", "false"))
print("wrote west-coast-tides.html", len(out), "bytes")

# GitHub Pages copy: a full document with the install (PWA) pieces.
import hashlib
catalog = open("data/catalog.json").read()
open("docs/catalog.json", "w").write(catalog)
out = out.replace("/*CAN_ADD*/", "true")
build = hashlib.sha1((out + catalog).encode()).hexdigest()[:10]
head = """<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="description" content="Tide predictions for NOAA stations on every US coast. Works offline.">
<meta name="theme-color" content="#edf1fb" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#080e22" media="(prefers-color-scheme: dark)">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="Tides">
<meta name="apple-mobile-web-app-status-bar-style" content="default">
<link rel="manifest" href="manifest.webmanifest">
<link rel="icon" type="image/png" sizes="32x32" href="icons/favicon-32.png">
<link rel="apple-touch-icon" href="icons/apple-touch-icon.png">
<style>
:root { padding-top: env(safe-area-inset-top, 0px); padding-bottom: env(safe-area-inset-bottom, 0px); }
body { margin: 0; }
img { max-width: 100%; }
[hidden] { display: none !important; }
</style>
"""
body = out.replace('<meta charset="utf-8">\n', "", 1)
title_end = body.index("</title>") + len("</title>")
doc = head + body[:title_end] + "\n" + body[title_end:]
# Head-only tags stay in <head>; the page content starts at the first <div class="wrap">.
i = doc.index('<div class="wrap">')
doc = doc[:i] + "</head>\n<body>\n" + doc[i:]
doc += """
<script>
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
</script>
</body>
</html>
"""
open("docs/index.html", "w").write(doc)
open("docs/sw.js", "w").write(open("sw.template.js").read().replace("BUILD", build))
print("wrote docs/index.html and docs/sw.js, build", build)
