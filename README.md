# Squad-up

Find people near you to play sport with. A phone-first prototype covering ten sports: Hyrox, padel, running, five-a-side, climbing, cycling, tennis, hiking, golf and netball.

**This is a prototype.** The people, games and venues are made up. Sign-up, ID checks, chat replies and payments are simulated, and everything you do is saved in your own browser only, so two people cannot see each other yet.

## Run it

There is nothing to install or build.

```bash
python3 -m http.server 8000 -d public
```

Then open http://localhost:8000. The website is at `/` and the app is at `/app/`.

## Put it on Netlify

Import this repo in Netlify and deploy. `netlify.toml` already sets the publish folder to `public`, with no build command. Every push to `main` updates the site.

The site asks search engines not to list it. When you launch for real, remove `X-Robots-Tag` from `netlify.toml` and the `robots` tags from `public/index.html` and `public/app/index.html`.

## Files

| File | What it does |
| --- | --- |
| `public/index.html`, `site.css`, `site.js` | The website. It borrows its pictures and font from the app |
| `public/app/app.js` | Sports, sample people and games, and the main screens |
| `public/app/extra.js` | Hiking, golf, netball, races, fair teams, game day and scores |
| `public/app/look.js` | Screens and helpers shared by the design, such as squad crests and photo upload |
| `public/app/flood.js`, `flood.css` | The main screens, and the picture that shows who is in and where the gaps are |
| `public/app/above.css` | The look: white pages, sport pages in the colour of their court |
| `public/app/spots.js` | Where players stand in each sport's picture. `padel.webp` is the empty court, `padel-p.webp` the cut-out players, `padel-all.webp` a full game |
| `public/app/season.js`, `season.css` | Levels, points, six-week seasons, the city league, share pictures and called-off games |
| `public/app/pairs.js` | Finding one person to play with: people on the front page, asking them, and planning a session for two |
| `public/app/desk.js`, `desk.css` | The computer layout: top menu, games side by side, two-pane chats. Used from 880px wide |
| `public/app/view.js` | The small "Phone view" button shown on a computer |
| `public/app/main.js` | Starts the app |
| `public/app/*.webp` | 3D sport scenes made for this app. The `-front` files are the cut-outs that sit in front of the time |
| `public/app/kit.js`, `kit.css` | Shared engine: navigation, saving, chat, safety and alerts |
| `public/app/icons.js` | Icons |

The scripts load in the order listed in `app/index.html`, and `main.js` must stay last because it starts the app.

## Before real people use it

Accounts, a shared database, real-time chat, payments, ID checks and someone to answer safety reports.
