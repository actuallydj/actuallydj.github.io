# Basketball Player Website – SPEC (v2)

Status: plan only. Replaces the DJ Bouncy pole vault site. Nothing is built yet.

## 1. Purpose and audience

- **Subject:** a fictional professional basketball player, presented as the site owner.
- **Visitors:** anyone (fans, friends, curious people). No business, press or recruiting focus.
- **Goal:** an exciting arena-night first impression with a playable shooting game, then a short story and fun facts.
- **Language:** English only.
- **Content:** realistic, believable placeholders the owner can edit later. Written as `[[ like this ]]` only where the owner must decide something; otherwise plain invented text.
- **Tone:** confident, energetic, friendly. Short sentences, first person.

## 2. Hard constraints

- Plain HTML, CSS and JavaScript. No framework, no build step, no package manager.
- All files live in this folder; `index.html` is the start page.
- All links and images use **relative paths** (`CLAUDE.md` rule).
- **Must not appear on the site:**
  - real team or league logos, names or other trademarks (invented team and league names only),
  - sound of any kind (no audio files, no Web Audio, no autoplay),
  - tracking, analytics, cookies, external libraries, CDN fonts or any third-party request.
- No home address, phone number or other private details (carried over from v1).
- Hosted on GitHub Pages at `https://actuallydj.github.io/`.

## 3. Invented profile (placeholder content)

| Field | Value |
|---|---|
| Name | Jaylen "Splash" Okafor |
| Position / number | Shooting guard, #8 |
| Team | Harbor City Tidal (fictional) |
| League | Continental Pro League (fictional) |
| Height / weight | 6 ft 5 in (196 cm) / 195 lb (88 kg) |
| Born | 1999, Rotterdam-style harbor town (no real address) |
| Tagline | "Catch. Set. Splash." |

All of this is editable text in the HTML.

## 4. Sitemap

| File | Purpose |
|---|---|
| `index.html` | Home: name, tagline, and the shooting game as the hero |
| `bio.html` | Bio / story: journey, team, career timeline |
| `facts.html` | Random facts about me |

Shared header (logo + nav) and footer on every page; the current page is marked with `aria-current="page"`.

## 5. Content

### Home (`index.html`)
- Eyebrow: "Shooting guard · #8".
- Headline: "I'm Jaylen <accent>Splash</accent> Okafor".
- Tagline: "Catch. Set. Splash."
- The **game** (section 6) directly under the headline.
- Two buttons: "My story" (to `bio.html`), "Random facts" (to `facts.html`).

### Bio (`bio.html`)
- 2–3 paragraphs: growing up shooting on a harbor court, the college years, going pro.
- Career timeline (5–6 entries), e.g. 2015 first club, 2018 college, 2021 draft, 2023 first all-star selection, 2025 league three-point champion. All fictional.
- Quick profile card with the table from section 3.

### Facts (`facts.html`)
- A grid of 8–10 short, fun fact cards, e.g. "I warm up with 100 free throws, every day", "I can't whistle", "Pre-game playlist: only instrumental jazz", "I once made 38 threes in a row", "Favorite food: pancakes", "I'm afraid of pigeons".
- Optional: a "Another fact" button that shows a random fact from the list (plain JS, no network).

## 6. The shooting game (home page)

### Rules
- A side-view court drawn on a `<canvas>`: floor, hoop with backboard, rim and net on the right; a player or ball position on the left.
- **Hold Space** to charge the throw; **release Space** to shoot. The longer the hold, the stronger the throw (higher launch speed).
- The launch angle is fixed (about 55°). Only power is controlled.
- A power meter shows the charge, filling from 0 to 100% and capping at 100%.
- Mouse/touch alternative: press and hold on the canvas (or a visible "Hold to shoot" button), release to shoot. Required for phones.
- After each shot the ball resets and the player can shoot again.
- Scoring: a made basket counts 1 point. Show **Score**, **Streak** and **Best streak**.
- After a make, the hoop distance changes slightly (3 preset positions) so the right power keeps changing.

### Physics
- Simple ball physics: gravity, launch velocity from power, fixed time step.
- Collisions with: the rim (two rim points as small circles), the backboard (a vertical wall), and the floor (bounce with damping).
- A shot counts as a make when the ball center passes downward through the rim opening between the two rim points.
- A swish (no rim contact) shows "SPLASH!" in the accent color; other makes show "Bucket!"; misses show "Miss".

### Controls and accessibility
- Instructions above the canvas: "Hold Space to charge. Release to shoot."
- The canvas has a text alternative; score and result are in an `aria-live="polite"` region.
- Space is ignored while typing in form controls and does not scroll the page while the game has focus.
- Works with keyboard only (Space) and with touch (press and hold).
- With `prefers-reduced-motion: reduce`: no screen shake or flashing effects; the game itself still works because it responds to the visitor's input.
- Best streak is stored in `localStorage` (wrapped in `try/catch`; the game works without it). Not a tracker, and never sent anywhere.
- No sound.

## 7. Design

### Direction
"Arena night": dark court-side atmosphere, spotlights, glowing neon edges. Bold and energetic.

### Colour tokens (CSS custom properties on `:root`)
| Token | Value | Use |
|---|---|---|
| `--bg` | `#07080f` | page background (near-black navy) |
| `--surface` | `#10121e` | cards, game panel |
| `--text` | `#f2f5ff` | body text |
| `--muted` | `#9aa3c0` | secondary text |
| `--cyan` | `#19e3ff` | primary accent: links, power meter, glows |
| `--pink` | `#ff3ea5` | secondary accent: highlights, buttons, ball trail |
| `--ink` | `#04060c` | text on bright backgrounds |

Dark only (`color-scheme: dark`). Cyan and pink used together as a gradient on the headline accent and buttons; glows via `box-shadow` and `text-shadow`. Body text and accents must meet WCAG AA contrast on `--bg`.

### Typography
- System font stacks only. Headings heavy, uppercase or tight, sized with `clamp()`. Numbers (score, stats) in a monospace system stack.

### Layout
- Mobile first; single column on phones, two columns from about 48rem where useful.
- Game canvas scales to the container width (max about 60rem) keeping a fixed aspect ratio (16:9); drawing is scaled for crisp rendering on high-DPI screens.
- Facts as a responsive `auto-fit` grid of cards that glow cyan or pink on hover.

### Motion
- **Scroll animations:** sections and cards fade/slide in on scroll (`IntersectionObserver`). Off with reduced motion; content is visible without JavaScript.
- Subtle spotlight glow behind the hero (CSS gradients, static).

### Removed from v1
Custom cursor, stick man GIF, notes/blog (`posts.json`), projects and contact pages.

## 8. Technical approach

### File layout
```
index.html
bio.html
facts.html
css/style.css
js/main.js        # scroll reveal, footer year, random fact button
js/game.js        # the shooting game (index.html only)
assets/img/favicon.svg
SPEC.md
README.md         # existing
CLAUDE.md         # existing
```
Files to delete when building: `about.html`, `projects.html`, `notes.html`, `contact.html`, `posts.json`, `js/notes.js`, `assets/img/stickman.gif`, `assets/img/stickman-still.png`.

### Rules
- Semantic HTML (`header`, `nav`, `main`, `section`, `article`, `footer`), one `h1` per page, `lang="en"`, page titles like "Jaylen Okafor – Bio", meta descriptions, favicon.
- Scripts loaded with `defer`. No third-party requests.
- Game code structure: a small state object, `update(dt)` and `draw()` driven by `requestAnimationFrame`, input handlers for keydown/keyup (Space) and pointer events; the loop pauses when the tab is hidden.
- Visible focus styles, skip-to-content link, keyboard-usable controls.
- Plain, commented, unminified code.

## 9. Build plan (after approval)

1. Delete the old v1 files listed above.
2. Rewrite `css/style.css` with the new tokens, layout, cards, glows.
3. Build `index.html` (hero text + game container), `bio.html`, `facts.html` with the shared header/footer.
4. Write `js/main.js`.
5. Write `js/game.js`: physics, input, power meter, scoring, drawing.
6. Test in a local static server (`python3 -m http.server`): game with Space, with touch/pointer, at 360px and desktop widths, keyboard only, reduced motion on; confirm no network requests to other origins.
7. Commit and push to `main` only when asked.

## 10. Acceptance checklist

- [ ] Three pages open and link to each other with relative paths.
- [ ] Holding Space charges the meter; releasing shoots; stronger hold gives a stronger throw.
- [ ] Press-and-hold with mouse/touch works the same way; no page scroll while charging.
- [ ] Balls can score (swish and rim-in), hit the rim/backboard, and bounce on the floor.
- [ ] Score, streak and best streak update correctly; page still works if `localStorage` is blocked.
- [ ] No sound, no tracking, no external requests.
- [ ] No real team or league names or logos.
- [ ] Dark theme with cyan/pink accents; AA contrast on text.
- [ ] No horizontal scroll at 360px width.
- [ ] Scroll animations off with reduced motion; content visible without JavaScript (the game needs JavaScript and shows a `<noscript>` message).

## 11. Open items for the owner

- Confirm or replace the invented name, number, team and timeline.
- Provide real photos if wanted (none are planned; the page works without).
- Any extra facts to add.
- Game tuning preferences after trying it (difficulty, hoop distances).
