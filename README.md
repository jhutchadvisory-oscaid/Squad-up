# Squad-up

Find people near you to play sport with. A phone-first prototype covering ten sports: Hyrox, padel, running, five-a-side, climbing, cycling, tennis, hiking, golf and netball.

**This is a prototype.** The people, games and venues are made up. Sign-up, ID checks, chat replies and payments are simulated, and everything you do is saved in your own browser only, so two people cannot see each other yet.

## Run it

There is nothing to install or build.

```bash
python3 -m http.server 8000 -d public
```

Then open http://localhost:8000.

## Put it on Netlify

Import this repo in Netlify and deploy. `netlify.toml` already sets the publish folder to `public`, with no build command. Every push to `main` updates the site.

The site asks search engines not to list it. When you launch for real, remove `X-Robots-Tag` from `netlify.toml` and the `robots` tag from `public/index.html`.

## Files

| File | What it does |
| --- | --- |
| `public/app.js` | Sports, sample people and games, and the main screens |
| `public/extra.js` | Hiking, golf, netball, races, fair teams, game day and scores |
| `public/look.js` | Screens and helpers shared by the design, such as squad crests and photo upload |
| `public/flood.js`, `flood.css` | The Floodlight design: sport scenes, the ring, and the main screens |
| `public/season.js`, `season.css` | Levels, points, six-week seasons, the city league, share pictures and called-off games |
| `public/main.js` | Starts the app |
| `public/*.webp` | 3D sport scenes made for this app. The `-front` files are the cut-outs that sit in front of the time |
| `public/kit.js`, `kit.css` | Shared engine: navigation, saving, chat, safety and alerts |
| `public/icons.js` | Icons |

The scripts load in the order listed in `index.html`, and `main.js` must stay last because it starts the app.

## Before real people use it

Accounts, a shared database, real-time chat, payments, ID checks and someone to answer safety reports.
