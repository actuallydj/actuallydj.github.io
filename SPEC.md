# Personal Website – SPEC

Status: plan only. Nothing is built yet.

## 1. Purpose and audience

- **Audience:** friends, family and the general public.
- **Goal:** introduce the owner (Dirk Joachim) in a personal, memorable way.
- **Language:** English only.
- **Tone:** bold, creative, confident, still friendly. Short sentences, first person.

## 2. Hard constraints

- Plain HTML, CSS and JavaScript. No framework, no build step, no package manager.
- All files live in this folder; `index.html` is the start page.
- All links and images use **relative paths** (project rule in `CLAUDE.md`).
- **Must not appear on the site:** home address, phone number. Contact only via email and social links.
- Not excluded, but not wanted by default: analytics, cookies, trackers. None are planned, so no cookie banner.
- Hosted as static files on GitHub Pages (repo `Dirk-Joachim.github.io`).

## 3. Sitemap (one page per section)

| File | Purpose |
|---|---|
| `index.html` | Home: name, tagline, short intro, links to the other pages |
| `about.html` | Bio, interests, optional photo |
| `projects.html` | Grid of projects / work |
| `notes.html` | Blog/notes list, rendered from `posts.json` |
| `contact.html` | Email and social links |

Every page shares the same header (name/logo + nav) and footer. The current page is marked in the nav (`aria-current="page"`).

## 4. Content

All text is placeholder until the owner fills it in. Placeholders are written as `[[ like this ]]` so they are easy to find with a search.

### Home
- Headline: `[[ Name or big statement ]]`
- Tagline: `[[ one line about who I am ]]`
- Intro: `[[ 2–3 sentences ]]`
- Buttons: "About me", "See my work"

### About
- Short bio: `[[ 2–3 paragraphs ]]`
- Interests / "things I like": `[[ 4–8 short items ]]`
- Photo: optional. Image file `assets/img/portrait.jpg` with alt text. If absent, the layout must still look fine.

### Projects
Each project card has: title, one-line description, tags, optional link.
- `[[ Project 1 ]]`, `[[ Project 2 ]]`, `[[ Project 3 ]]`
- Projects are defined in the HTML (a handful), not loaded dynamically.

### Notes (blog)
- Posts live in `posts.json`, newest first.
- Each entry: `title`, `date` (ISO `YYYY-MM-DD`), `summary`, `body` (plain text or a small amount of HTML, paragraphs as an array of strings).
- `notes.js` fetches `posts.json` and renders a list. Clicking a title expands the post in place (no separate page per post).
- Example entry shape:
  ```json
  { "title": "[[ Title ]]", "date": "2026-01-01", "summary": "[[ ... ]]", "body": ["[[ paragraph ]]"] }
  ```
- Fallback: a `<noscript>` message and a friendly error message if the JSON fails to load.
- Note: `fetch` does not work from `file://`; preview locally with a static server (`python3 -m http.server`).

### Contact
- Email as a `mailto:` link (placeholder address). No form, no backend.
- Social/profile links: `[[ GitHub ]]`, `[[ others ]]`. Opened with `rel="noopener"`.

## 5. Design

### Direction
Bold and creative, dark only. Big type, strong contrast, one loud accent colour, generous spacing, asymmetric but readable layouts.

### Colour tokens (CSS custom properties on `:root`)
| Token | Value | Use |
|---|---|---|
| `--bg` | `#0e0e10` | page background |
| `--surface` | `#18181c` | cards |
| `--text` | `#f4f1ec` | body text |
| `--muted` | `#a09c96` | secondary text |
| `--accent` | `#ff6b4a` | orange/coral accent: links, buttons, highlights |
| `--accent-ink` | `#140a07` | text on accent backgrounds |

Dark only: set `color-scheme: dark`. Body text and accent must meet WCAG AA contrast on `--bg`.

### Typography
- System font stacks only (no web fonts, no CDN).
- Headings: heavy weight, very large, tight line-height, sized with `clamp()`.
- Body: 1.125rem, line-height about 1.6, max line length about 65ch.

### Layout
- Mobile first. Single column on phones, wider grids from about 48rem.
- Max content width about 70rem, side gutters at least 1rem.
- Nav collapses to a simple wrapped row on small screens (no JS hamburger needed).
- Project cards in a responsive CSS grid (`auto-fit, minmax`).

### Motion and playfulness
- **Scroll animations:** elements fade/slide in when they enter the viewport (`IntersectionObserver`, class toggle).
- **Custom cursor:** a coral dot/ring that follows the pointer and grows over links and buttons. Only on devices with a fine pointer (`@media (pointer: fine)`); the native cursor stays on touch devices.
- **Reduced motion:** with `prefers-reduced-motion: reduce`, disable scroll animations and the custom cursor; content is shown immediately.
- If JavaScript fails, everything must remain visible and usable (animations are progressive enhancement: hidden state only applied by JS).

## 6. Technical approach

### File layout
```
index.html
about.html
projects.html
notes.html
contact.html
posts.json
css/style.css
js/main.js        # scroll reveal, custom cursor, current-year in footer
js/notes.js       # loads and renders posts.json (notes.html only)
assets/img/       # portrait, project images, favicon
SPEC.md
README.md         # existing
CLAUDE.md         # existing
```

### Rules
- One shared `css/style.css`; one shared `js/main.js` loaded with `defer`.
- Semantic HTML: `header`, `nav`, `main`, `section`, `article`, `footer`; one `h1` per page.
- Each page has `<title>`, meta description, `viewport` meta, `lang="en"`, favicon.
- Images have `alt` text, explicit width/height, and `loading="lazy"` below the fold.
- Accessible: visible focus styles, skip-to-content link, keyboard-usable nav and expandable posts (`<button>` with `aria-expanded`), no information conveyed by colour alone.
- No third-party requests of any kind.
- Plain, commented, readable code; no minification.

## 7. Build plan (for later, after approval)

1. Create `css/style.css` with tokens, base styles, layout, components.
2. Build `index.html`, then copy the shared header/footer into the other pages.
3. Fill pages with placeholder content.
4. Add `js/main.js` (reveal, cursor, footer year).
5. Add `posts.json` and `js/notes.js`.
6. Check in a local static server at phone and desktop widths, with keyboard only, and with reduced motion on.
7. Replace placeholders with real content (owner).
8. Commit on `main` when asked (no branches in this project).

## 8. Acceptance checklist

- [ ] All five pages open and link to each other with relative paths.
- [ ] No home address or phone number anywhere.
- [ ] Dark theme only; text contrast passes AA.
- [ ] Works at 360px width with no horizontal scroll.
- [ ] Notes load from `posts.json`; error state shown if loading fails.
- [ ] Animations and custom cursor are off with reduced motion and on touch devices.
- [ ] No external requests in the browser network tab.
- [ ] No `[[ placeholder ]]` text left when the owner publishes.

## 9. Open items for the owner

- Name as displayed, tagline, bio, interests.
- Project list with links.
- Email address and social profile links.
- Whether to include a portrait photo.
- First notes to publish.
