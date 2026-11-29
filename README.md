# Приют / SHELTER

*Every paw deserves a home.*

A cozy story-driven game for Telegram Mini Apps about a small dog shelter. The player restores an abandoned yard, earns the trust of the dogs and finds them families. The game itself is in Russian.

## What the prototype includes

- A living isometric shelter yard: time of day, rain, seasons, lit windows, dogs with their own behaviour.
- Chapter 1, "A New Home": Bublik's story from a rainy evening to a cleared yard.
- Care scene: pet, feed, brush, play, bathe. Trust grows from paying attention to the dog's character, and hidden habits are revealed gradually.
- Chapter 2, "The First Farewell": a portrait for the adoption notice, three families, questions, trial meetings, the farewell scene and a letter from the new home.
- A memory album, the previous owner's notebook, yard upgrades, roof colour choice.
- Saves in Telegram CloudStorage and localStorage, haptic feedback, procedural sound.

Art decisions are described in [docs/ART_DIRECTION.md](docs/ART_DIRECTION.md).

## Running

No build step is needed. It is a static site built on ES modules.

```bash
python3 -m http.server 8080
# open http://localhost:8080
```

Debug parameters: `?new` starts over, `?step=trust|full|photo|family|letter` jumps to a point in the story, `?fast` speeds up the time-of-day cycle.

## Publishing and connecting to Telegram

1. In the repository settings: Settings → Pages → Source: **GitHub Actions**. The `.github/workflows/pages.yml` workflow publishes the site.
2. In [@BotFather](https://t.me/BotFather): `/newbot`, then `/newapp` (or Bot Settings → Menu Button) and enter the GitHub Pages address.

## Structure

```
index.html
css/        stage and UI styles
js/art/     hand-authored art: dogs, people, diorama, icons
js/         stage, living world, care, story scenes, UI, data
assets/     fonts and icon
docs/       art direction
```
