# Suqi Short Dramas — daily hub

**Live:** https://chensuqi631-max.github.io/suqi-dramas-hub/ — repo `chensuqi631-max/suqi-dramas-hub`, GitHub Pages from `main` / root.

Mobile-first English landing page for the TikTok account **@suqi.chen**. Lists today's 2 dramas with cover, title, one-line hook, StardustTV search code (big + copy), and a button straight to the official StardustTV spread link.

## Files

- `index.html`, `styles.css`, `app.js`, `favicon.svg` — static site (no build step, no external fonts/scripts).
- `config.json` — **the daily switch**: brand, updated date, analytics, and the 2 dramas.
- `covers/<drama id>.jpg` — vertical cover (3:4, 720x960), extracted from the final video in `D:\yd126_outputs\<id>_<slug>\`.
- `screenshots/mobile.png`, `screenshots/desktop.png` — preview screenshots.
- `deploy.ps1` — one-command publish to GitHub Pages.
- `stats.ps1` — prints click counters from the free Abacus counter.

## Daily update (2 dramas)

1. Edit `config.json` → `updated` (YYYY-MM-DD) and the two objects in `dramas`:
   - `id`: drama/task id (used for stats keys)
   - `title`: English title ≤6 words (same wording as the video's top title when possible)
   - `hook`: one sentence, no misleading claims
   - `code`: 9-digit StardustTV search code (shown large on the page)
   - `link`: ONLY the official spread link from 王牌智媒, i.e. `https://abroad.yd126.com/ab_short/stardusttv/...` (the page rejects other URLs)
   - `badge`: e.g. `Featured today`, `New today`
   - `cover`: `covers/<id>.jpg`
2. Make the cover from the final video (frame at an emotional close-up; crop to 3:4, 720x960):

```powershell
ffmpeg -y -ss 12 -i "D:\yd126_outputs\607028_This_Mother-in-Law_Fights_Back\607028_tiktok_montage_subbed_v3.mp4" -frames:v 1 -vf "crop=1080:1440:0:0,scale=720:960" -q:v 3 -pix_fmt yuvj420p "C:\Users\18821\.orca\bots\bot-16\hub\covers\607028.jpg"
```

3. Commit and push (GitHub Pages rebuilds in 1–2 minutes):

```powershell
git add -A
git commit -m "daily update 2026-12-26"
git push
```

4. Run `stats.ps1` for counters; optionally note 王牌智媒 `effect_list` `link_click_num` delta for each drama as a second source of clicks.

## Click tracking

- Free counter API: Abacus (`https://abacus.jasoncameron.dev`), namespace `suqi-hub-live`.
- Keys: `view-home` (page views), `click-<id>` (main button clicks), `copy-<id>` (copy code button).
- Read: `powershell -File stats.ps1` or open `https://abacus.jasoncameron.dev/get/suqi-hub-live/click-607028` etc.
- The tracker is fire-and-forget (`fetch` + `no-cors`); it never blocks the button navigation.
- Second source: 王牌智媒 `effect_list` `link_click_num` for the drama (official spread_link clicks, includes traffic from other sources).

## Hosting

- Free static hosting on GitHub Pages (HTTPS, fast, no server cost).
- One-time setup needs the owner's GitHub CLI login on this computer: `gh auth login`.
- Then run `powershell -File deploy.ps1` (creates public repo `suqi-dramas-hub` under the logged-in account if missing, pushes, enables Pages, prints `https://<login>.github.io/suqi-dramas-hub/`).
- Subsequent updates: `git add -A; git commit -m '...'; git push` (or re-run `deploy.ps1`).
- Alternative if the owner prefers Cloudflare Pages/Netlify later: the folder is pure static; drag-and-drop or `wrangler pages deploy .` works unchanged.

## Compliance notes

- No QR codes, no misleading claims, no fake countdowns/ratings.
- Links go ONLY to official StardustTV `abroad.yd126.com` spread links, opened in a new tab with `rel="nofollow sponsored noopener"`.
- Footer carries promotional/affiliate disclosure, AI-content note, ownership note, no-purchase-necessary and 18+ notice.
- The page has no account login, no email capture, no cookies set by us.
- This project does NOT use the `网页开发` bot or the `gaoshutiao.2137.one` domain.
