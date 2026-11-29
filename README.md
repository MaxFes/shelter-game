# Приют / SHELTER

*Every paw deserves a home.*

A cozy story-driven game for Telegram Mini Apps about a small dog shelter. The player restores an abandoned yard, earns the trust of the dogs and finds them families. The game itself is in Russian.

## What the game includes

- A living isometric shelter yard: time of day, rain, four seasons, lit windows, dogs with their own behaviour.
- A complete story in seven chapters and an open-ended epilogue. Nine dogs, each with a history, hidden habits and three candidate families.
- Care scene: pet, feed, brush, play, bathe. Trust grows from paying attention to the dog's character.
- Four mini-games: walk, fetch, training and treat search. Each can reveal a habit.
- Family matching: questions, trial meetings, a farewell scene and a letter from the new home that depends on the choice.
- Yard development: kennels, bench, garden, vet corner, training ground, warm room, festival flags, roof lights, roof colours.
- Random events, vet hints, postcards from adopted dogs, three endings.
- A memory album, the previous owner's notebook, chapters list.
- Telegram features: haptics, CloudStorage saves (chunked) with a localStorage fallback, invite links with a gift, sharing to stories, add to home screen.

Art decisions are described in [docs/ART_DIRECTION.md](docs/ART_DIRECTION.md).

## Running

No build step is needed. It is a static site built on ES modules.

```bash
python3 -m http.server 8080
# open http://localhost:8080
```

Debug parameters: `?new` starts over, `?step=trust|full|photo|family|letter` jumps to a point in chapters 1–2, `?step=ch3` … `?step=ch8` jumps to a later chapter (add `&ready` to make the chapter's dogs ready for a portrait), `?fast` speeds up the time-of-day cycle.

## Publishing and connecting to Telegram

1. In the repository settings: Settings → Pages → Source: **GitHub Actions**. The `.github/workflows/pages.yml` workflow publishes the site.
2. In [@BotFather](https://t.me/BotFather): `/newbot`, then `/newapp` (or Bot Settings → Menu Button) and enter the GitHub Pages address.
3. Set `APP_LINK` in `js/platform.js` to the Mini App link (`https://t.me/<bot>/<app>`) so invite links open the game inside Telegram.

## Structure

```
index.html
css/        stage and UI styles
js/art/     hand-authored art: dogs, people, diorama, icons
js/         stage, living world, care, story scenes, mini-games, chapter engine, UI, data
assets/     fonts and icon
docs/       art direction
```
