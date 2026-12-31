# Emery 257 — site concept

A single-page redesign concept for **Emery 257** (naturally mineralized Karst spring water, Grayson County, KY), built on the Armature design scaffold.

- Live: https://emery-257-demo.vercel.app
- Brand assets, product copy and lab figures belong to Emery 257 (emery257water.com).
- Static site — no build step: open `index.html` or serve the folder.

## Files

| file | purpose |
|---|---|
| `index.html` | the page (hero, source, minerals, collection, hospitality, FAQ, waitlist) |
| `site.css` | page art direction on top of the Armature tokens |
| `site.js` | hero line reveal, active nav, card spotlight, FAQ, form |
| `assets/armature.css`, `assets/armature.js` | scaffold: tokens, base, components, motion |
| `img/` | brand images and logos |
| `sitemap.xml`, `robots.txt`, `llms.txt` | crawl / answer-engine surfaces |

## Deploy

```bash
vercel deploy --prod --yes --project emery-257-demo
```

Concept demo. Not an official Emery 257 site.
