# Приют / SHELTER. Art direction

*Every paw deserves a home.*

This document records the art and design decisions behind the game. Everything described below is already implemented in code and visible in the game.

## 1. Mood (a moodboard in words)

Three pillars, taken from the references and reinterpreted:

| Source | What we take | How it looks in Shelter |
|---|---|---|
| Monument Valley 3 | An isometric diorama as an object in its own right, clean planes, colour instead of outline | The shelter stands on an "island" with a cut-away of soil. Not a single outline: three tones per face hold the form |
| Alto's Odyssey | A layered horizon, gradient sky, time of day as the main artist | Four planes of hills with a town silhouette; sky and haze repaint smoothly over 4 seconds |
| Tsuki's Odyssey, Neko Atsume | The world lives without the player and is pleasant to watch | Dogs wander on their own, sleep in favourite spots, meet each other, get scared of thunder |
| Spiritfarer | Attachment and a bright farewell | A sunset scene at the gate, an album, letters in a handwritten font |

Deliberately absent: low-poly, outlines, acid colours, emoji, flat single-colour backgrounds.

## 2. Palette

The base colours from the brief, used as design tokens (`css/style.css`):

| Name | HEX | Role |
|---|---|---|
| Sage | `#A3B29A` | grass, foliage, "good" in the UI |
| Olive | `#727E65` | foliage shadow, Starik's collar |
| Cream | `#F4EBDD` | UI paper, walls, light |
| Sand | `#D8C3A6` | wood, path, soil |
| Terracotta | `#C9826B` | main accent: roof, action buttons, trust |
| Dusty rose | `#CDA5AC` | secondary accent, curtains, reputation |
| Sky | `#9DBBC9` | water, mailbox, calm hints |
| Amber | `#E7BB7E` | window light, coins, warm highlights |
| Ink | `#4A4238` | text. There is no pure black in the game |

Lighting scenarios (`TIMES` in `js/art/scene.js`): **morning** (blue sky into cream haze), **day**, **sunset** (lilac into amber, windows start to glow), **night** (indigo, stars, a crescent moon, fireflies), **rain** (grey-blue, wind, distant lightning).
Night and sunset do not repaint every object. The diorama's own silhouette is laid over it in multiply mode, while windows, the lantern and pools of light are drawn above it. This keeps the evening shelter warm.

Seasons (`SEASONS`): spring with petals, summer, autumn with an amber crown and falling leaves, winter with snow on the roofs.

## 3. Typography

| Font | Where | Why |
|---|---|---|
| Alegreya 500/700 and italic | headings, narration, dialogue | bookish, warm, with character in Cyrillic |
| Nunito 500/700/800 | UI, labels, numbers | rounded, reads well at 11 px |
| Caveat 500 | the notebook, letters, photo captions | a living person's handwriting |

Fonts are stored in `assets/fonts`; there are no external requests.

## 4. Environment

- 2:1 projection, grid unit 16 px, yard 10×10.
- Every face is lit from the left: the left wall is light, the right one is in shadow, the roof slope is the most saturated.
- Vegetation is built from soft overlapping volumes in three tones with a scatter of leaves. Tree crowns sway in three independent rhythms.
- Details that tell a story: a clothesline with socks, a boarded-up window before the clean-up, a sign on chains, a mailbox with a flag.
- A light paper grain and a vignette lie over the scene.

## 5. Characters

**Dogs.** One skeleton, nine individual silhouettes (`js/art/dog.js`). They differ in body and leg length, ear shape (drooping, long, pointed, semi-erect), tail, mask, blaze, socks and grey hair. Klever has three legs. Three poses: standing, sitting, sleeping curled up. A separate large front-facing portrait is used for cards.

| Dog | Silhouette and colour | Character in motion |
|---|---|---|
| Bublik | ginger, curled tail, drooping ears | clumsy, sleeps by the door |
| Starik | large grey, greying muzzle, long ears | walks slowly, lies under the tree |
| Ten | black and white, long legs | keeps a distance |
| Raketa | white with a ginger mask, short | runs twice as fast as everyone else |
| Klever | fawn, three legs | has a hopping gait of her own |
| Chip and Dale | a small dark one and a big light one | always together |
| Fox | ginger, pointed ears, fluffy tail | explores the corners |
| Plusha | a puppy with a big head | grows up |

**People** (`js/art/people.js`). A bust on a gradient background, a minimal face, individuality through hair, clothes and one or two details: Mikhalych's cap and moustache, Liza's camera, Anna's stethoscope, Vera Pavlovna's shawl, the faceless Stranger's hat.

## 6. UI kit

- **Glass and paper.** Semi-transparent "glass" pills float above the scene. Anything read for longer than a second sits on cream paper.
- **Corner radii** of 18–30 px; shadows are soft and warm, with no black.
- **One terracotta action button** per screen. Other actions are secondary.
- **Navigation** at the bottom: five hand-authored icons in one floating bar, the active one highlighted.
- **Icons** (`js/art/icons.js`): one line weight, soft fill, amber accent. No emoji.
- The UI covers no more than the lower third of the yard. Sheets slide up from the bottom and the yard stays visible above.

## 7. Key screens

1. **Shelter yard.** The main and first screen. Dogs, the house, kennels, the gate, the mailbox, bowls and weeds are all tappable.
2. **Dog card.** A large living portrait, character, trust, story, health, revealed and hidden habits.
3. **Care.** A room with a window showing the same time of day. Five tools: pet, feed, brush, play, bathe.
   **Mini-games.** Walk, fetch, training and treat search share one meadow backdrop tinted by the time of day.
4. **Family matching.** Profiles with portraits, questions, a trial meeting, pros and cons tied to the dog's habits.
5. **Farewell.** Sunset, the gate, the road to town. Five lines, after which the dog leaves.
6. **Letter.** An envelope, handwriting, a photo from the new home.
7. **Stories.** The album, chapters, the previous owner's notebook.
8. **Development.** Upgrades appear in the yard immediately; the roof colour changes on the fly.

## 8. Animation principles

- Nothing stands still for longer than three seconds: breathing, blinking, ears, tail, tree crowns, smoke, clouds, laundry on the line.
- The UI appears with a light spring and disappears faster than it appears.
- Time of day always changes smoothly. There are no harsh flashes except the camera flash and distant lightning.
- The dog's reaction matters more than the UI's: the dog responds first, the numbers follow.
- Every touch gives Telegram haptic feedback and a soft sound.

## 9. Story structure

Seven chapters and an epilogue (list in `js/data.js` and `js/story.js`, `CHAPTERS`). All are playable:

1. **A New Home.** A rainy evening, Bublik at the gate, clearing the yard, Starik's return.
2. **The First Farewell.** A portrait by Liza, three families, the farewell, the letter.
3. **Those Nobody Notices.** Restless Raketa and shy Ten, who has to come in by herself.
4. **The Big Storm.** Winter, three-legged Klever, the inseparable Chip and Dale; the town helps.
5. **Traces of the Past.** Fox digs up four finds that explain why the shelter went dark.
6. **A Town of Friends.** Puppy Plusha and a summer festival where every adopted dog visits.
7. **A House of Hope.** A year later Nina Sergeevna returns, and Starik's story ends in one of three ways.

After the ending the shelter keeps living: seasons turn, postcards arrive, guests visit.
The through-line is the notebook of Nina Sergeevna, the previous owner. Its pages open as the game progresses.

## 10. Game loop

```
observe → care → learn habits → trust grows
   ↑                                  ↓
new day, letters, events  ←  farewell  ←  choosing a family by habits
```

- **Trust** grows from the right actions, not from the number of taps. A dog has an attention budget (five "paws" per part of the day), and repeating the same action gives less and less.
- **Habits** are hidden. Care, yard events and the story reveal them. When choosing a family, facts about the people are matched only against the habits the player has already revealed.
- **No punishments.** Dogs do not get sick or sad because the player is away. A poor choice of family changes the letter but does not break the story.
- **Resources:** coins, supplies, reputation. Dogs are not goods, and nobody pays for an adoption.
