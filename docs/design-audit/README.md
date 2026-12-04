# CitiSense UI/UX audit and redesign plan

Audit date: 2 Dec 2026 · Branch: `claude/vibrant-mayer-2qw3x7` · Scope: every route under `app/`, every component under `src/components/` and `src/views/`, all 17,776 lines of CSS.

This document has two halves:

1. **The roast** (sections 1–7): what is wrong, with evidence. It is blunt on purpose.
2. **The plan** (sections 8–12): one coherent design system and a phased roadmap that fixes it.

---

## 0. How this was audited

| Method | Detail |
|---|---|
| Static code audit | Read the tokens, base styles, shell, header, every `ui/` primitive, FeedCard, Toast, NavigationLoader, auth context, feed hook, LGU styles. Used scripted counts across all `*.css` (font sizes, weights, radii, colours, shadows, breakpoints, z-index, `!important`). |
| Rendered audit | Ran the app (`next dev`) and captured 78 full-page screenshots with Playwright: 26 routes × 3 widths. **Mobile 390×844** (iPhone 14/15 class), **tablet 834×1194** (iPad Air/Pro 11" portrait), **desktop 1440×900**. Each page was measured for horizontal overflow, text sizes and touch targets under 44 px. |
| Interaction audit | Scripted keyboard and pointer tests: navigation latency, same-route click, Escape on modals, focus trapping, visible focus, popovers, menus, mobile auth reachability. |
| Contrast audit | Computed WCAG 2.x ratios for every token pair that carries text or a control boundary. |
| Research | AI-slop literature, the "anti-AI" overcorrection literature, Apple HIG (accessibility, typography, layout, color, materials, modality, tab bars, buttons), NN/g heuristics and Laws of UX, current responsive-layout guidance, civic design systems (USWDS, GOV.UK). Sources in §14. |

**Caveats, stated honestly**

- No Supabase credentials were available. Signed-in pages were rendered with a temporary, **uncommitted** patch that injected the existing `createDemoSession()` user and the existing `DEFAULT_DEMO_POSTS`. The patch was reverted. Data-dependent screens (Talk of the town, mood, charts) therefore show empty or loading states. Where a finding depends on that, it says so.
- Latency numbers come from dev mode, which compiles routes on first hit. Only the **artificial** delays (hard-coded timers) are quoted as facts.
- The black "N" circle bottom-left in screenshots is the Next.js dev badge. Ignore it.

Screenshots referenced below live in [`img/`](img/).

---

## 1. Verdict

CitiSense has a decent idea and a reasonable desktop feed. Underneath, it is a pile of local decisions with no system. On a phone, the device most Filipino users reach it on (StatCounter puts PH mobile web share at roughly 45–60% across mid-2026), **it is broken**: there is no navigation at all, search has no input, and the LGU dashboard overflows the screen.

The visual language is a stack of 2024–2025 generated-UI defaults: a blueprint grid background, glass panels, icons in tinted squares, gradient avatars, uppercase tracked eyebrows, a stock photo with a blue gradient, and an emoji for every empty state. On top of that, the code fights itself. A shadcn token block silently overwrites the project's own `--ring`, `--accent` and `--border`. That one collision is why keyboard focus is invisible across the whole app.

### Scorecard (0–10, 10 = ship-quality)

| Dimension | Score | One-line reason |
|---|---:|---|
| Typography hierarchy | **3** | 33 font sizes, 13 font weights (including 850/950/980), 9–11 px text, weight used as the only hierarchy lever. |
| Layout structure | **3** | Three different page shells, percentage gutters (180 px per side at 1440), right aside vanishes below 1100 px with no replacement. |
| Colour system | **3** | Token collisions, 69 raw hex values plus 195 distinct rgba values, the same hue meaning four different things, type colours failing AA. |
| Spacing | **4** | No scale; values are ad hoc; inner and outer gutters double up on mobile and tablet. |
| Corner radius hierarchy | **3** | 27 distinct radius values; containers (24–26 px) wrap cards (12 px) wrap buttons (8 px) with no concentric logic. |
| Elevation & materials | **3** | 68 distinct shadows, blur radii up to 84 px, glass and backdrop-blur used in the content layer. |
| Iconography | **3** | 95 different icons, 17 sizes, 4 styles mixed; one concept drawn with up to 6 different icons; one icon meaning several things; decorative colours; a 139 KB favicon. |
| Components | **3** | Radix Dialog installed but unused; ~10 hand-rolled modals; custom select with no ARIA; broken Button variants; Tabs never show the active state. |
| Shape & colour psychology | **4** | Blue reads trustworthy and civic, which is good. Then red/blue/green are reused for both feedback type and status, so meaning collapses. |
| Scale & density | **4** | Desktop is OK. Tablet crushes the header, mobile wastes about 30% of width on double padding. |
| Interaction responsiveness | **2** | Full-screen splash on every navigation with a forced 800 ms timer; clicking the current tab bricks the app; full page reloads after delete. |
| Accessibility | **2** | Invisible focus, no focus trap, Escape ignored, inputs at 14 px (iOS zoom), control borders at 1.3:1, ~48 sub-44 px targets per feed screen. |
| Device responsiveness | **M 1 · T 3 · D 6** | Mobile has no navigation. Tablet has collisions. Desktop is the only usable class. |
| AI-slop index | **High** | 11 of the commonly cited tells are present (§6). |

---

## 2. P0: functional showstoppers (fix before anything visual)

These are bugs, not taste. Each was reproduced.

| # | Problem | Evidence | Impact |
|---|---|---|---|
| P0-1 | **No navigation on mobile.** `TopHeader` is `display: none` at ≤760 px (`TopHeader.module.css:356`). The shell reserves 52/92 px for a `MobileHeader` and `MobileNav` that **do not exist** (they are only mentioned in comments in `App.module.css` and `CitizenLayoutShell.jsx`). | [04](img/04-feed-mobile-no-nav.webp), [03](img/03-guest-mobile-stranded-no-nav.webp) | A phone user cannot reach Feedbox, Track, Write, Notifications, Profile or Search. A guest who closes the auth modal cannot sign in again. |
| P0-2 | **Search is impossible on mobile.** The page says "Type a keyword above". There is nothing above. The only search input lives in the hidden header. | [13](img/13-search-mobile-no-input.webp) | Search is dead on phones. |
| P0-3 | **Clicking the current nav item bricks the app.** The click fires `citicontrol:trigger-loader`; the loader only clears on a pathname change (`NavigationLoader.jsx:50-56`). Same route, so no change, so a permanent full-screen splash. Verified: still showing after 4 s, needs a reload. | [15](img/15-stuck-splash-loader.webp) | Dead end on the most common click there is. |
| P0-4 | **Artificial latency on every navigation.** Full-screen branded splash, plus `setTimeout(800)` after arrival, plus `setTimeout(900)` on boot, plus it locks page scroll. | `NavigationLoader.jsx:31-56` | Every route change costs at least 800 ms of fake waiting, double the 400 ms Doherty threshold. It reads as a slow app. |
| P0-5 | **Keyboard focus is invisible everywhere.** `tokens.css:92` sets `--ring` to a box-shadow; the shadcn block at `tokens.css:121` redefines `--ring` as a colour. `base.css` uses `box-shadow: var(--ring)` and `outline: none`, so the box-shadow is invalid and no ring shows. Verified on the Write button: `outline: none`, `box-shadow: none`. | `tokens.css:92,121`, `base.css` focus block | Fails WCAG 2.4.7. Keyboard users are blind. |
| P0-6 | **Modals are not modal.** Report modal: focus does not move in, Escape does not close it, and Tab walks out into the page behind. Only 2 of about 10 custom modals handle Escape; none trap focus. `@radix-ui/react-dialog` is a dependency with **zero imports**. | Interaction test | Fails WCAG 2.1.2/2.4.3; dangerous with destructive dialogs (Delete). |
| P0-7 | **LGU Performance breaks on mobile and tablet.** `.kpiGrid` is `repeat(4, …)` at every width (`LGUPage.module.css:487`). Mobile overflows by 39 px with clipped labels ("Filte", "AVERAG RESPONS"). On tablet the H1 is overlapped by the filter inputs. | [07](img/07-lgu-mobile-overflow.webp), [08](img/08-lgu-tablet-collision.webp) | The accountability page, the product's reason to exist, is unreadable on two of three device classes. |
| P0-8 | **Write page collisions on tablet.** The "Compliment" chip runs into the evidence column and overlaps its helper text; selects truncate to "Select s" / "Select i". | [11](img/11-write-tablet-chip-collision.webp) | The core creation flow looks broken. |
| P0-9 | **Guest landing is hijacked by an auth modal.** `RouteAccessGuard` opens the login modal on the first guest visit to any non-auth route, and unknown URLs redirect guests to the landing page with the same prompt instead of a 404. On mobile the primary "Login" button sits below the fold inside the modal's own scroll area. | [01](img/01-guest-mobile-modal-hijack.webp), [02](img/02-guest-desktop-modal-on-load.webp) | Interruption before value. It fails NN/g "user control and freedom" and kills first-visit trust. |
| P0-10 | **Infinite skeleton when data fails.** `useFeed` returns early when there is no client (`if (!supabase) return;`) with `loading` still true. There is no timeout and no error state. | `src/core/hooks/useFeed.js:197` | Any data-layer outage shows a fake "loading" forever instead of an honest error. |
| P0-11 | **Dead links.** Footer "Citizen's Charter" points to `/citizens-charter.pdf`; the file is `public/citizen-charter.pdf`, so the link is a 404. "Privacy Policy" and "User Agreement" are `<button>`s with no handler. | `RightAside.jsx:60-73` | Legal and civic documents are unreachable. |
| P0-12 (security, out of scope but critical) | `DEMO_ENABLED` is computed but **never checked**. Demo credentials always work (`u` / `1`), and *any* email with password `1` returns a client-side admin session through `handleAdminSignIn`. `.env.example` also ships `NEXT_PUBLIC_ADMIN_PASSWORD`, and a `NEXT_PUBLIC_` variable is inlined into the client bundle. | `AuthContext.jsx:20,78-84,339` | Gate demo auth behind the flag and remove the public admin password before any public deploy. |

---

## 3. The roast, by dimension

### 3.1 Typography hierarchy: 3/10

**Measured across all CSS:**

- **33 distinct font sizes**, including 9, 10, 10.5, 12.5, 13.5, 14.5, 19, 21, 23, 31 px. The real distribution is 13 px (153 uses) > 14 px (135) > 12 px (85) > 11 px (56). **The app's body copy is effectively 13–14 px.**
- **13 distinct font weights**: 300, 500, 600, 650, 700, 750, 760, 800, 850, 900, 950, 980, plus `!important` variants. There are **133 declarations at 900 or above**. Inter's variable axis stops at 900, so 950 and 980 render as 900. Nobody checked.
- **21 distinct line-heights** and **20 distinct letter-spacings**, mixing `em` and `px` (`-0.65px`, `-0.45px`, `0.35em`).

**What that looks like on screen**

- Hierarchy comes almost entirely from **weight**, not size or colour. An 11 px uppercase label at weight 800 with 0.08em tracking (the KPI eyebrows, the "NO MOOD DATA YET" pill, profile stat labels) shouts as loud as a 24 px title. Everything is bold, so nothing is.
- **Empty states outrank data.** On LGU desktop, "😶 No mood data yet" renders at 28 px in a heavy weight (`.kpiValueMood`) and wraps to two lines, bigger and heavier than the real KPIs beside it ([09](img/09-lgu-desktop-color-collisions.webp)). On mobile it wraps to five lines.
- **Page titles are inconsistent:** the shared `PageSectionHeader` H1 is 28 px, Feedbox's H1 is 24 px, LGU KPI values are 34 px and the LGU mood empty state is 28 px, so a placeholder sentence is as big as a page title. The Feed has no H1. The NavigationLoader renders its own `<h1>` on top of the page.
- **Negative tracking on small text.** The Write page subtitle ("Submit a clear civic report city admins can verify and route.") is about 14 px with negative letter-spacing and reads cramped. Negative tracking belongs only on display sizes.
- **Body text is too small for the audience.** Post captions are 15 px; meta is 12–13 px; stat labels are 9–10 px. Apple's iOS default body is 17 pt with an 11 pt floor. The web equivalent floor for readable UI text is 12 px, and **16 px for any input** (see 3.10).
- **The wordmark is just text.** "citisense" is Inter 26/800 at -0.05em in a `<button>`. Branding is lowercase "citisense" while metadata and copy say "CitiSense".
- **Inter.** On its own Inter is not a sin. As the single unconsidered default alongside the other tells in §6, it is the most-cited marker of unstyled generated UI.

### 3.2 Layout structure: 3/10

- **Three unrelated page shells.** (a) *Stream + right aside* (Feed, Search, Post); (b) *left panel + vertical divider + content* (Feedbox, Track, Profile, Settings); (c) *full-bleed header band + two columns* (Write, LGU). Each has its own header pattern, gutter and right edge. On Track and Profile the card column ends about 37 px short of the header's right edge ([21](img/21-track-desktop-edge-misalignment.webp)).
- **Percentage gutters.** `--shell-gutter: 12.5%` puts 180 px of padding per side at 1440 and grows without bound on wider screens. The content does not get a max width; the margins just widen. Use a max-width container instead.
- **The aside disappears below 1100 px** with no replacement. Tablet users never see City Mood or Talk of the Town ([05](img/05-feed-tablet-header-crush.webp)). On Search, the filters drop *below* the results on tablet and mobile, so you scroll past results to find the filters that shape them.
- **Double padding on small screens.** The mobile shell pads 10 px, then the page frame pads again, then the card pads again. On Write (mobile) the form column starts about 56 px from the screen edge on a 390 px screen, so about 30% of the width is wasted ([22](img/22-write-mobile-double-padding.webp)).
- **Dead chrome.** `CitizenSubheader` is `display: none` at every width, so it never renders. `.mainFrame::before` paints a 26 px-radius glass slab behind a 24 px-radius glass column. That is two translucent panels stacked behind the cards.
- **Feedbox grid** is 12 identical cards in three columns. Inside each card a *centred* emoji eyebrow sits over a *left-aligned* title, separated by about 60 px of dead space ([10](img/10-feedbox-desktop-identical-grid.webp)). On mobile it is a 3,540 px wall of the same card ([19](img/19-feedbox-mobile-card-wall.webp)).

### 3.3 Colour system: 3/10

- **Token collisions** (`tokens.css`): `--accent` is defined as cyan `#0891b2` (line 11), then overwritten with brand blue (line 113). `--ring` is defined as a shadow (line 92), then overwritten with a colour (line 121), which breaks focus. `--border` is defined twice. Six variables are **used but never defined**: `--amber`, `--shadow-xl`, `--ui-border-hover`, `--ui-border-soft`, `--ui-border-subtle`, `--ui-destructive`.
- **Two parallel token sets** (`--brand/--text/--surface/--border` and `--ui-*`) plus a shadcn alias layer. Components pick at random: 124 uses of `--brand`, 163 of `--ui-accent`, both meaning the same blue.
- **Raw values everywhere:** 433 hex literals (69 distinct) and 402 rgba literals (**195 distinct**) in component CSS. There is no system to change.
- **One hue, four meanings.** On LGU: red is *Complaint* **and** *Dismissed*; blue is *Suggestion*, *Verified* and *In progress* (and also every link and the primary button); green is *Compliment* **and** *Resolved*; amber is *Suggestion*-ish **and** *On hold* ([09](img/09-lgu-desktop-color-collisions.webp)). The Apple HIG is explicit: *"Avoid using the same color to mean different things."*
- **Type colours fail AA** on white at 13 px: Complaint `#ef4444` **3.76:1**, Suggestion `#3b82f6` **3.68:1**, Compliment `#10b981` **2.54:1**. Amber `#d97706` 3.19:1, green `#16a34a` 3.30:1, cyan `#0891b2` 3.68:1.
- **Control boundaries are near-invisible:** input/card border `#d8e3f0` is **1.30:1** against white; the "strong" border is 1.57:1. WCAG 1.4.11 wants 3:1 for the boundary of an input.
- **The error toast is amber**, identical to the warning toast (`Toast.module.css`). An error should not look like a caution.
- **Decorative blue everywhere:** the blue grid lines, the 16 px blue gradient scrollbar thumb, the blue selection colour, blue icon tiles, blue gradient avatars. When everything is brand-blue, the primary button stops standing out.

### 3.4 Spacing: 4/10

- No spacing scale. Gaps in the same component family are 2/3/4/5/6/8/9/10/12/14/16/18/20/24/28 px. Examples: notification item padding 9 px, head padding `10px 10px 8px`, tab gap 16 px, nav gap 20 → 14 → 14 across breakpoints.
- Vertical rhythm is random. On Write mobile, "Mark location" sits almost flush against the "Attach evidence" heading, while the dropzone below is about 270 px tall.
- The details popover spreads six short facts across a wide two-column grid, so the eye zig-zags between distant label and value pairs.
- Section dividers (`border-top` rules) appear between almost every block on Profile, Track and Settings, so the layout reads as a stack of horizontal lines rather than groups. That violates the HIG layout principle "group related items" and the Gestalt proximity principle.

### 3.5 Corner radius hierarchy: 3/10

- **27 distinct radius values**: 0, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 26, 50%, 999px, plus tokens and `!important` overrides.
- The token scale itself is too dense to see: `8 / 10 / 12 / 16 / 20`. Steps of 2 px are not perceptible as hierarchy.
- **No concentric logic.** Rule: *inner radius = outer radius − padding* (Apple's `ConcentricRectangle` works this way). Here a 24–26 px glass column holds 12 px cards with 0 px padding; menus are 8 px with 6 px items inside 6 px padding; the select dropdown is 12 px while the Menu and Popover are 8 px; Card is 8 px but FeedCard is 12 px; Button is a hard-coded 8 px; the report modal close button is a bordered 8 px square inside a 16 px dialog.
- **Pills everywhere** (99 × `999px`): the raise/flag switch, action buttons, notification button, avatars, chips, tags. When everything is a pill, pills lose their meaning (status, count, toggle).

### 3.6 Elevation & materials: 3/10

- **68 distinct box-shadows**; tokens go up to `0 28px 84px` blur, which is cinematic and has no place on a feed card.
- **27 `backdrop-filter` uses.** Translucent "glass" surfaces sit in the content layer (main column, frames, aside). The HIG is direct: *"Don't use Liquid Glass in the content layer"*; materials belong on navigation and controls.
- Report and delete overlays use a heavy blur plus a grey scrim at the same time. Pick one (a scrim) and keep the content behind recognisable.
- There is no defined layering: z-index uses 24 different values, from −2 to **99999**, including `1000`, `2000`, `2200`, `9000`, `10000`, `20000`.

### 3.7 Shape & colour psychology: 4/10

- **What works:** saturated blue (`#1d4ed8`) is a good civic and trust colour with strong contrast (6.7:1). The mascot avatars are a genuinely ownable, friendly asset.
- **What fails:**
  - **Raise and Report are fused** into one pill-shaped "switch" (`raiseFlagSwitch`). The positive civic action (amplify) and the negative moderation action (flag) share one shape and a 1 px divider. That invites mis-taps (Fitts) and muddles valence.
  - The **Raise icon is a tray-with-up-arrow** (`TrayArrowUp`), which universally reads as "upload/export". Notifications use `ArrowFatUp` for the same concept, so even the icon is inconsistent.
  - **Logout is red** in the profile navigation list. Red should signal destruction, not a routine exit, and it sits beside navigation items.
  - **The avatar set is one mascot with different accessories.** In a feed, identity collapses into near-identical robot faces.
  - **Emoji as UI icons**: 🔍 (404), ⚠ (error), 🐝 (no LGU response), 😶 (no mood) ×12 on Feedbox. Emoji render differently per OS, carry no brand, and the bee means nothing.
  - **The stock photo** ("Suggestion Box" with a blue gradient and "Speak up. Shape your city.") is the archetypal hero-with-gradient-overlay-and-slogan.

### 3.8 Scale & density: 4/10

- **Desktop** density is fine. Tablet at 834 px crushes the header: "LGU Performance" wraps to two lines, the search placeholder truncates ("Search feedback an"), and Write and Track buttons compete with the bell and avatar ([05](img/05-feed-tablet-header-crush.webp)).
- **Mobile** feed cards: the meta row wraps to three lines with orphan "·" separators at line ends, and "more" sits alone on its own line ([04](img/04-feed-mobile-no-nav.webp)). The prompt input wraps its placeholder over three lines.
- **Counts of zero everywhere:** "0" reactions, "0" discussions on every card; "0 feedbacks, 0 raises" ×12; KPI "0%", "—/5". Zero is noise. Show the label instead ("Discuss") until there is a number.
- **Feedbox mobile is 3,540 px** of identical empty cards. LGU charts are 320 px-tall boxes containing three 2 px coloured lines.

### 3.9 Motion & interaction responsiveness: 2/10

- **Fake latency:** see P0-3 and P0-4. Measured nav click to usable page was 2.6 s in dev, of which at least 800 ms is a hard-coded timer.
- **`window.location.reload()` after deleting a post** (`FeedCard.jsx` `confirmDelete`). That is a full page reload to remove one card. Optimistic local removal is the norm.
- **Toasts ignore their duration argument.** `normalizeToastOptions` always returns `TOAST_DURATION_MS = 2000` (`Toast.jsx:31`). Two seconds is too short to read an error. There is no dismiss button, no pause on hover, and an overshoot "bounce" easing (`cubic-bezier(0.175, 0.885, 0.32, 1.275)`). The container is `role="alert"` **and** `aria-live="polite"`, which contradict each other.
- **Hover-driven React state.** Fourteen `onMouseEnter` handlers swap icon weights through `setHoveredAction`, so every hover re-renders the card. Touch devices never get these states, and there is no `@media (hover: hover)` guard anywhere.
- **No pressed states.** Only 4 `:active` rules in 17,776 lines of CSS. The HIG says *every custom button needs a press state*.
- **No loading state in buttons** (Post, Login, Submit report). There is no spinner and no label change.
- **Reduced motion is a blunt kill switch** (`a11y.css`: all durations to 0.01 ms). That freezes skeleton shimmers and spinners into static boxes that look broken. The HIG says replace motion with fades; do not delete feedback.

### 3.10 Accessibility: 2/10

| Check | Result |
|---|---|
| Visible focus (WCAG 2.4.7) | **Fail**: ring token is broken (P0-5); 34 `outline: none`/`0` in modules; only 9 `:focus-visible` rules in component CSS. |
| Dialogs (2.1.2, 2.4.3) | **Fail**: no focus trap, focus not moved in or returned, Escape ignored on most. |
| Custom select (`SearchFilterSelect`) | **Fail**: no `role="combobox"`/`listbox`/`option`, no arrow keys, no Escape, closes on `mousedown` only (no touch). It also calls `onChange` with raw typed text, so the filter value becomes whatever was typed. |
| Tabs | The active style never applies: `Tabs.module.css` styles `.active`, but Radix sets `data-state="active"` and the class is never added. |
| Text contrast | Type colours fail (3.1.3); `--text-3 #64748b` on `--surface-3` is 4.38:1 (fail). |
| Non-text contrast (1.4.11) | Input borders 1.30:1: **fail**. |
| Touch targets (HIG 44×44 pt; WCAG 2.5.8 24×24 minimum) | 45–52 targets under 44 px per feed or profile screen on tablet and desktop. Card actions are 34 px tall; the save button is 34×34; the notification badge is 17 px. |
| iOS input zoom | Inputs are 14 px (`Input.module.css:9`, search, select, discussion composer). iOS Safari zooms the page on focus of any input under 16 px. |
| `role` misuse | `role="article"` on `<article>`; `aria-checked` on plain buttons inside `role="radiogroup"` (needs `role="radio"`); `role="img"` avatars with background-image; 4 clickable `<div>`/`<span>` elements (media overlay, image wrapper, date-picker clear). |
| Colour-only meaning | Complaint/Suggestion/Compliment are distinguished mainly by colour (icons are 14 px duotone and similar in weight). |
| Viewport units | 29 × `100vh`, 0 × `dvh/svh`. On mobile Safari `100vh` exceeds the visible area under the toolbar. There is no `env(safe-area-inset-*)` anywhere, so any future bottom bar will sit under the home indicator. |
| Images | 9 raw `<img>`, 0 `next/image`, so there are no intrinsic sizes and layout shifts as media loads. |

### 3.11 Iconography: 3/10

The library choice is fine: Phosphor is a good, broad, consistent family. The way it is used is not.

**Measured across 47 files that import icons:**

- **95 different icons.** For a product with about a dozen core concepts, that is a vocabulary nobody can learn.
- **17 different sizes**: 10, 12, 13, 14, 15, 16, 17, 18, 20, 22, 26, 28, 30, 32, 42, 44, 48 px. The top three (14, 18, 16) are each used about 37 times, so there is no default.
- **Four styles mixed on the same screen**: `fill` ×70, `bold` ×56, `regular` ×53, `duotone` ×27, plus 15 places where the style changes on hover through React state. A bold caret sits beside a regular bookmark, a duotone type icon and a filled bell, all in one header.
- **Icons painted their own colours** through the `color` prop (37 in total): brand blue ×16, grey ×12, green ×3, and `var(--amber)` ×6. **`--amber` is never defined**, so those six icons fall back to the inherited colour by accident. The prompt card's photo icon is green and its pin icon is red; neither colour means anything.

**One concept, many icons** (users must re-learn the same idea on every screen):

| Concept | Icons used for it |
|---|---|
| Raise | `TrayArrowUp` (feed card, discussion) and `ArrowFatUp` (header, notifications). |
| Location | `MapPin`, `MapPinArea`, `Target`, `Crosshair`, `GpsFix`, `MapTrifold`. Six icons. |
| Write / edit | `NotePencil`, `PencilSimple`, `PencilSimpleLine`, `PenNib`. |
| Discuss | `ChatsCircle` (card), `ChatCircle` (notifications, header), `ChatCenteredText` (empty states). |
| Settings | `GearSix` and `Gear`, both imported in `TopHeader`. |
| Filter | `Funnel` and `FunnelSimple`, both inside `SearchFilterSelect`. |
| Warning / error | `Warning` and `WarningCircle`, used interchangeably. |

**One icon, many meanings** (the same glyph says different things):

| Icon | Meanings today |
|---|---|
| `Star` | *Compliment* (feedback type) **and** *satisfaction rating* (LGU). |
| `Warning` (triangle) | *Complaint* (feedback type) **and** system warnings in toasts and forms. A citizen's complaint is styled as an error. |
| `HandHeart` | *Service category* (Feedbox, Search) – a hand holding a heart for "category". |
| `SealCheck` | *Complaint status* (Feedbox) **and** *Verification status* (Search). |
| `ShieldCheck` | *Resolution status* (Search) **and** security settings. |
| `Megaphone` | *System notification*, *feedback type filter* (`MegaphoneSimple`) and the post prompt. |
| `Crosshair` / `Target` / `GpsFix` | The **Track** destination **and** the **Mark location** action look almost identical. |

**Other defects:**

- **Icon-only actions on touch.** Save, Flag, Share and the prompt card's photo and pin buttons have no visible label. Their only explanation is a tooltip, which never appears on a phone.
- **Icon tiles beside page titles** (see §6.1), which make icons decoration instead of information.
- **Emoji used as UI icons**: 🔍 ⚠ 🐝 😶 (see 3.7).
- **The favicon `app/icon.svg` is 139 KB**: a raster image wrapped in SVG filters and masks, typical of a design-tool export. A favicon should be a clean vector under 2 KB. There is no `apple-icon`, no 192/512 px icons and no maskable icon, so "Add to Home Screen" on Android and iOS gets a blurry or generic icon.
- **The auth hero `public/box.png` is 2.7 MB**, loaded on the first guest visit.
- **Five social icons in `public/socials/`** are never referenced, and they mix square, round and circle styles.
- **Map pins in `MarkLocationModal`** are hand-written SVG strings with their own shape, unrelated to the `MapPin` glyph used everywhere else.

---

## 4. Component-by-component

Ratings are /10. "✗" marks a defect that is a bug, not a matter of style.

| Component | Rating | Findings |
|---|---:|---|
| **TopHeader** | 5 | Good desktop baseline. ✗ hidden on mobile with nothing in its place. Track is styled as a button but it is a destination, so it belongs in nav. The Feed sub-views (For you / Following / Your barangay) are buried in a dropdown, which hides navigation (NN/g: recognition over recall). The unread badge is uncapped (shows "127"). "Search feedback and citizen" is ungrammatical. A "Loading..." text placeholder appears during auth. Wordmark is a `<button>`, not a link. |
| **Notification popover** | 5 | Clean. ✗ The "All" tab's empty copy says "No unread notifications." The tab underline is positioned with `bottom: -9px` magic numbers. |
| **Profile menu (Menu)** | 6 | Radix, fine. 17 px icons (odd size), 38 px items, 8 px radius container with 6 px items and 6 px padding, which is not concentric. "Settings and support" is two destinations in one. |
| **CitizenSubheader** | 0 | Never visible at any width. Delete it or use it as the mobile tab strip. |
| **RightAside** (1,469 CSS lines) | 4 | City Mood shows "No mood data yet" as large grey bold text. Talk of the town shows a skeleton that never resolves when data is missing. The footer copyright row is 11 px and spaced with `&nbsp;&nbsp;&nbsp;`. ✗ Charter link 404. ✗ Policy buttons do nothing. |
| **PostPromptCard** | 5 | A fake input that opens Write. Fine pattern, but on mobile the placeholder wraps to three lines, and the image and pin buttons are 34 px targets in brand-unrelated green and red. |
| **FeedCard** (1,118 JSX + 1,392 CSS lines) | 4 | Overloaded meta row: time · type · status · mood · "more". Category and incident location, the most important civic facts, are **hidden in a popover** behind lowercase "more" ([14](img/14-card-details-hidden.webp)). A second "Show more" expands the caption, so two "more"s mean different things. A blue "Follow" link sits beside every username. Raise and Report are fused (3.7). Zero counts everywhere. Status reads "Under Review - 1d left" (hyphen instead of an en dash or a clear "Reply due in 1 day"). Hand-rolled delete and report modals (P0-6). `window.location.reload()` after delete. Inline styles for reaction margin and discuss colour. |
| **Report modal** | 5 | Clear two-column checklist ([18](img/18-report-modal.webp)). ✗ Not a real dialog. Blur plus scrim together. "AI generated evidence" is a good, specific flag. The disabled Submit is grey on grey with no hint of why it is disabled. |
| **Delete confirm** | 4 | Copy is fine. ✗ No focus management. The destructive button lacks the HIG pattern (Cancel as default, Delete styled destructive and not as the primary). |
| **FeedbackTimelineModal** | 5 | One of only two modals that handle Escape. Portal plus custom overlay. |
| **DiscussionModal / Post detail** | 5 | On mobile it is a full-screen sheet, which is right ([23](img/23-discuss-mobile-fullscreen.webp)). The **official LGU response is a tab** beside the "Popular" and "Recent" sort tabs ([16](img/16-post-tablet-lgu-response-tab.webp)). That mixes content type with sort order and hides the most important civic content. The 🐝 empty state means nothing. The composer input is 14 px (iOS zoom) and has no visible Send button. |
| **MediaCarousel / Lightbox** | 5 | Clickable `<div>`s; the lightbox handles Escape. No `next/image`. |
| **MarkLocationModal** | n/a | Portal-based custom modal. Same dialog defects as above (code review only). |
| **AuthModal** (608 JSX + 794 CSS lines) | 4 | Opens itself on landing (P0-9). Stock photo with a blue gradient. On mobile the CTA is below the fold inside a scrolling card. "Login" (a noun) is used as a verb. It diverges from the `/auth` page, which has a segmented control, "Email" (not "Email or username"), no field icons, a Google button without the G mark, and no guest option ([17](img/17-auth-page-divergent.webp)). There are two auth UIs for one job. |
| **NavigationLoader** | 1 | See P0-3 and P0-4. It is a splash screen pretending to be a progress indicator. |
| **Toast** | 3 | Duration ignored (2 s), amber errors, no dismiss, bounce easing, top-centre position (covers the header and the page title), 13 px/800 text, conflicting ARIA. |
| **Button** | 4 | ✗ `link` and `destructive` variants are declared in `cva` but have no CSS. No `:active`, no loading state, no disabled styling beyond the cursor, `:hover { transform: none }` noise. Sizes are 34/38/42 px, all under 44 on touch. Radius is hard-coded to 8 px instead of a token. `duotone` and `outline` are nearly indistinguishable. |
| **Tabs** | 3 | ✗ The active state never renders (see 3.10). Label underline is positioned with `bottom: -13px`. |
| **SearchFilterSelect** | 2 | Custom combobox without ARIA or keyboard support, mousedown-only dismissal, hidden scrollbar on the list (`scrollbar-width: none`), so the length of the list is undiscoverable. The `flat` variant looks like an accordion header (chevron rows on Search, Notifications, LGU). The unused `ui/Combobox.jsx` is sitting right next to it. |
| **DateRangePicker** | 4 | Custom. The clear control is a clickable `<span>`. Only code-reviewed in depth. |
| **Tooltip** | 5 | Radix with a 200 ms delay; fine on desktop. It is the only label for several icon buttons on touch devices, where tooltips never show (Save, Flag, Share rely on `aria-label`, which is fine for screen readers but not for sighted touch users). One `TooltipProvider` is created per tooltip instance. |
| **Popover** | 6 | Radix. A `hoverable` mode for reactions with a 300 ms close delay. The 8 px radius does not match the 12 px select dropdown. |
| **Avatar** | 5 | A blue-to-cyan gradient fallback (a generated-UI tell). `role="img"` on a `<span>` with a background image. |
| **Card (`ui/Card`)** | 3 | Used once. 8 px radius versus FeedCard's 12 px; a different shadow again. |
| **EmptyState** | 3 | There are **two** components (`components/EmptyState` is unused; `RightAside/shared.jsx` exports another) plus ad-hoc empty blocks in pages. The icons are emoji, duotone icons and a dashed box, all different. |
| **Skeletons** | 5 | Shapes roughly match. ✗ They never time out (P0-10). The shimmer freezes under reduced motion. |
| **Dead code** | — | `LeftSidebar`, `NavBtn`, `Footer`, `ContentLoader`, `CitizenPageFrame` (420 CSS lines), `ui/Combobox`, `components/EmptyState` have zero importers. A stray root file `ersJnorlynneDownloadscitisense_v2` is committed. |

---

## 5. Page-by-page ratings (mobile · tablet · desktop)

| Page | M | T | D | Worst problems |
|---|---:|---:|---:|---|
| Landing `/` (guest) | 2 | 4 | 5 | Auth modal on load; mobile CTA below the fold; stranded after close; infinite skeleton when data is missing. |
| `/auth` | 6 | 6 | 6 | Simple and works, but diverges from the modal (copy, controls, Google mark). |
| Feed (signed in) | 3 | 5 | 6 | Mobile: no navigation, meta row wraps to three lines. Tablet: header crush, no aside. Desktop: decent ([06](img/06-feed-desktop.webp)). |
| Post / Discuss | 5 | 5 | 6 | LGU response as a tab; 🐝; zero counts; 14 px composer. |
| Feedbox | 3 | 4 | 4 | Identical-card wall; centred eyebrow over left title; 12 × "No mood data yet"; vertical filter list instead of a segmented control. |
| LGU Performance | **1** | **2** | 4 | Mobile overflow and clipping; tablet title collision; colour collisions; empty state louder than data; charts are three lines in a 320 px box. |
| Search | **1** | 4 | 5 | No input on mobile; filters below results; no result count; no term highlighting; filter rows look like accordions. |
| Track | 4 | 4 | 5 | Status tree ("Verified" as parent of In progress/On hold/Resolved) is an odd mental model; the filter list sits above content on mobile; the active pill is narrower than its divider. |
| Notifications | 4 | 5 | 5 | Two flat selects that look like accordions; dashed empty box. |
| Write | 3 | **2** | 5 | Post button is outline (equal to Save Draft) while "Discard changes" is the filled one ([12](img/12-write-desktop-button-hierarchy.webp)); tablet collisions; drag-and-drop zone shown on touch; "What exactly did happen?" is ungrammatical. |
| Profile | 4 | 4 | 5 | Profile doubles as navigation hub; 9–10 px uppercase stat labels; red Logout in the list. |
| Settings & support | 4 | 4 | 5 | The profile header is repeated above settings ([20](img/20-settings-mobile.webp)); "No email available" with a full-width button; ten FAQ items as heavy bordered cards; "View" buttons for documents. |
| Edit profile / Saved / Drafts / Activity log | 4 | 4 | 5 | Inherit the profile shell; no distinct page titles. |
| 404 / error | 3 | 3 | 3 | Emoji icons. Guests never see a 404: unknown URLs redirect to the landing page and open the login modal. |

---

## 6. AI-slop audit

### 6.1 Tells present in CitiSense (11)

| Tell (as catalogued by the sources in §14) | Where |
|---|---|
| Blueprint/graph-paper grid background with a radial glow | `base.css` `body::before` (44 px grid) **and** `App.module.css` `.shell::after` (38 px grid). Two misaligned grids overlap. |
| Glassmorphism in the content layer | `.mainFrame::before`, `.mainCol`, aside panels, 27 × `backdrop-filter`. |
| Icon in a tinted rounded square beside every page title | Feedbox, Track, Notifications, Write, LGU, Settings, Support. |
| Four KPI cards, each with an icon chip top-right | LGU Performance. |
| Identical rounded cards in a grid | Feedbox (12 identical cards). |
| Uppercase, letter-spaced micro-eyebrows | KPI labels, "NO MOOD DATA YET", "CITIZEN FEEDBACK PLATFORM", profile stats. |
| Gradient avatar fallback (blue to cyan) | `Avatar.module.css`. |
| Hero photo with a brand-colour gradient overlay and a two-line slogan | AuthModal ("Speak up. Shape your city."). |
| Emoji standing in for illustrations and icons | 🔍 ⚠ 🐝 😶. |
| Inter as the unconsidered default with only weight used for hierarchy | Whole app. |
| Custom gradient scrollbar and decorative brand colour on chrome | `base.css` 16 px blue gradient thumb. |

What **is not** slop and should stay: the blue as a civic and trust colour, the mascot (it is ownable), the "Raise" concept, the SLA countdown ("1d left"), the reaction-to-mood idea, and the specific report flags.

### 6.2 Overcorrection traps (do **not** do these)

The research is equally clear that the "anti-AI" look has become its own template. Avoid:

- **Beige or cream backgrounds with large italic serifs and rust accents.** This is now named as the *new* generic AI style.
- **Grain or noise overlays and "tactile brutalism".** They take three lines of CSS and are already a cliché.
- **Raw brutalism or deliberately "ugly" layouts.** Imitated without intent it reads as parody, and for a government-adjacent service it destroys trust.
- **Swapping fonts or icon sets just to look different.** Changing Lucide for Phosphor (already done here) does not make the result less generic. Decisions about hierarchy, layout and content do.
- **Monochrome minimalism that drops status colour.** A civic tracker *needs* semantic colour; the fix is discipline, not removal.

The principle: **distinctiveness comes from the product's own content and structure** (the civic record, the status journey, local places, the mascot, real numbers), not from a surface style.

---

## 7. Research synthesis: the rules this plan follows

**Apple HIG (read from developer.apple.com):**

- Hit targets of **44×44 pt** by default (28 pt is the floor). Body text **17 pt** by default, **11 pt** minimum. Contrast **4.5:1** for text up to 17 pt, **3:1** for 18 pt and up or bold. Support text enlarged to at least 200%.
- Hierarchy through built-in text styles, weight, size and colour. Avoid light weights at small sizes. Avoid tight leading on three or more lines.
- Layout: important content top and leading; group related items; progressive disclosure; respect safe areas; **lay out by size class, keep functionality the same across size classes**.
- Colour: don't use one colour for different meanings; convey information with more than colour; apply brand colour sparingly; colour the primary button's background, not its label.
- Materials: no glass in the content layer; use effects sparingly; materials are for navigation and controls.
- Modality: only when there is a clear benefit; always an obvious dismiss; confirm before discarding user content; a modal gets a title naming its task; one at a time.
- Tab bars: for navigation, not actions; keep them visible at top level; label every tab; fewer is easier (five or fewer); avoid "More" overflow.
- Buttons: one or two prominent buttons per view; distinguish by style, not size; destructive is never the primary style; every custom button needs a press state; show progress inside the button while it works.
- Motion: honour Reduce Motion by replacing movement with fades rather than deleting feedback; minimise time-boxed UI (relevant to 2 s toasts).

**HCI laws and heuristics:**

- Nielsen: visibility of system status (honest loading and errors), match with the real world (civic vocabulary), user control and freedom (no forced modals, Undo), consistency and standards (one auth UI, one select), error prevention (separate Raise from Report), recognition over recall (show category and location), flexibility (keyboard), minimalist design (drop zeros), error recovery (actionable error toasts), help (the FAQ is already good).
- **Doherty threshold:** respond within 400 ms or show progress. **Fitts:** big, close targets for frequent actions, distance between opposites. **Hick:** fewer visible choices per decision (five tabs, not twelve rows of filters). **Jakob:** use platform conventions (bottom tab bar on phones, top or side nav on desktop). **Gestalt proximity:** group by spacing, not by divider lines.

**Responsive practice (Chrome guidance, 2026):** mobile-first media queries for macro layout, **container queries** for components, `dvh/svh` instead of `100vh`, test portrait and landscape. There are no "standard" breakpoints; choose them where the layout breaks.

**Civic design systems (USWDS, GOV.UK):** token-driven type and colour, colour grades chosen for accessibility, meaning never by colour alone, automated accessibility checks (axe) as a guard against regressions.

**iOS Safari:** inputs under 16 px trigger auto-zoom on focus. Do not fix this with `maximum-scale=1` (that breaks accessibility); use 16 px inputs.

---

## 8. The plan: design principles

Five principles, ordered by priority. When two conflict, the higher one wins.

1. **Works everywhere, always.** Every function is reachable on a 360 px phone with one thumb, a keyboard and a screen reader. Nothing is hover-only, nothing is tooltip-only, nothing waits on a timer.
2. **The record is the hero.** A piece of feedback is a public civic record moving through a process. Its status, place and service category are first-class and visible, never hidden behind "more".
3. **Honest by default.** Real loading, real errors, real zeros (shown as "no data yet" in quiet type, never louder than data). No fake splash screens.
4. **One meaning per signal.** One colour per status, one shape per role, one word per concept.
5. **Warm, local, owned.** Personality comes from the mascot, local places and real photos of Urdaneta, and good copy. It does not come from gradients, glass or emoji.

### 8.1 Design direction: "Public Record"

- **Metaphor:** every post is a *filed record* with a **status track**, like a parcel tracker for civic issues. The status track (Under review → Verified → In progress → Resolved, with branches for On hold and Dismissed) becomes the app's **signature motif**. It appears as a compact progress line on cards, a full timeline on the post page, and the grouping logic on Track and LGU Performance.
- **Surfaces:** flat white records on a plain light canvas, hairline borders at 3:1 where they bound a control and softer elsewhere, and elevation only for things that float (menus, dialogs, sheets).
- **Colour:** one brand ink (blue) for action and selection, a six-hue **status set** that owns all semantic colour, neutral ink for everything else, red only for destruction and errors.
- **Type:** one civic sans, a seven-step scale, three weights, sentence case.
- **Delight:** the mascot in empty states and onboarding, a satisfying Raise micro-interaction (count ticks up with a 120 ms scale on the icon), status changes animate along the track, and celebratory but brief feedback when an issue reaches *Resolved*.

---

## 9. Foundations: the token spec

All tokens live in one file (`src/styles/tokens.css`). The duplicate `--ui-*` and shadcn alias blocks are deleted and every component migrates to the names below. Components may **only** use tokens (enforced by lint, §13.2).

### 9.1 Colour (light theme; dark theme tokens added in Phase 6)

All ratios below were computed (§0) against white `#ffffff` and canvas `#f6f7f9`.

| Token | Value | Use | Contrast |
|---|---|---|---|
| `--canvas` | `#f6f7f9` | App background (replaces both grids). | — |
| `--surface` | `#ffffff` | Cards, sheets, inputs. | — |
| `--surface-sunken` | `#f1f5f9` | Wells, selected rows, code. | — |
| `--ink-1` | `#0f172a` | Primary text, titles. | 17.9:1 |
| `--ink-2` | `#334155` | Body secondary. | 10.4:1 |
| `--ink-3` | `#475569` | Meta, labels, icons. | 7.6:1 |
| `--ink-4` | `#64748b` | Placeholder and timestamps **on white only**. | 4.8:1 (white), 4.4 on canvas, so not allowed there |
| `--line` | `#e2e8f0` | Dividers, card borders (decorative). | — |
| `--line-control` | `#7d8a9e` | Input, select and checkbox boundaries. | 3.5:1 (WCAG 1.4.11 ✓) |
| `--brand` | `#1d4ed8` | Primary buttons, links, selected state, focus ring. | 6.7:1 |
| `--brand-strong` | `#1e40af` | Hover and pressed. | 8.7:1 |
| `--brand-tint` | `#eff6ff` | Selected backgrounds. | brand on tint 6.2:1 |
| `--danger` | `#b91c1c` / tint `#fef2f2` | Destructive actions, errors **only**. | 6.5:1 / 5.9:1 |

**Status set: the only semantic hues in the product.** Each status always pairs colour with an **icon and a label** (never colour alone).

| Status | Text/icon | Tint | Icon (Phosphor) | Contrast on tint |
|---|---|---|---|---:|
| Under review | `#475569` | `#f1f5f9` | `HourglassMedium` | 6.9:1 |
| Verified | `#0f766e` | `#f0fdfa` | `SealCheck` | 5.3:1 |
| In progress | `#0369a1` | `#f0f9ff` | `ArrowsClockwise` | 5.6:1 |
| On hold | `#b45309` | `#fffbeb` | `PauseCircle` | 4.8:1 |
| Resolved | `#15803d` | `#f0fdf4` | `CheckCircle` | 4.8:1 |
| Dismissed | `#57534e` | `#f5f5f4` | `XCircle` | 7.0:1 |

**Feedback type is not coloured.** Complaint, Suggestion and Compliment are neutral chips (`--ink-2` on `--surface-sunken`) with distinct icons (`MegaphoneSimple`, `Lightbulb`, `HandHeart`; see §9.9). That removes every collision listed in 3.3. **Mood** colours exist only inside mood visualisations, as a separate diverging scale defined with the data-viz palette, never on chips or buttons.

### 9.2 Typography

- **Family:** **Public Sans** (OFL, on Google Fonts via `next/font/google`). It was built for the U.S. government design system: neutral, highly legible, with tabular numerals, and civic by provenance rather than by decoration. Fallback: `system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`. Use `font-variant-numeric: tabular-nums` on counts, KPIs and timestamps.
- **Weights:** 400 (body), 500 (labels, buttons), 600 (titles), 700 (KPI numerals only). Nothing else. Delete 650–980.
- **Scale** (rem at 16 px root; mobile and desktop share the scale except Display):

| Token | Size/leading | Weight | Use |
|---|---|---|---|
| `--text-display` | 28/34 mobile · 32/40 ≥768 | 600 | One per hub page (City performance). |
| `--text-title-1` | 24/32 | 600 | Page H1. |
| `--text-title-2` | 20/28 | 600 | Section headings, dialog titles. |
| `--text-title-3` | 17/24 | 600 | Card titles, list group headers. |
| `--text-body` | 16/24 | 400 | Post text, paragraphs, **all inputs**. |
| `--text-label` | 14/20 | 500 | Buttons, tabs, form labels, nav. |
| `--text-meta` | 13/18 | 400 | Timestamps, counts, helper text. |
| `--text-caption` | 12/16 | 500 | Badges, legends. **Floor; nothing smaller.** |

- **Tracking:** 0 at ≤20 px, −0.01em at 24 px, −0.02em at 28 px and up. No uppercase tracked eyebrows; use sentence-case `--text-caption` in `--ink-3`.
- **Measure:** 60–75 characters for post bodies (the feed column max width below delivers this).
- **Hierarchy recipe:** size first, then colour (ink-1 → ink-3), then weight. Never weight alone.
- **Wordmark:** replace the text button with an SVG logo in a `<Link>` (and fix the casing: pick "CitiSense" everywhere).

### 9.3 Spacing

A 4 px base: `--space-1` 4 · `-2` 8 · `-3` 12 · `-4` 16 · `-5` 20 · `-6` 24 · `-8` 32 · `-10` 40 · `-12` 48 · `-16` 64.

| Context | Mobile | Tablet | Desktop |
|---|---|---|---|
| Page gutter | 16 | 24 | 32 (inside a max-width container) |
| Card padding | 16 | 16 | 20 |
| Gap between cards | 12 | 12 | 16 |
| Section gap | 24 | 32 | 32 |
| Stack inside a group | 8–12 | 8–12 | 8–12 |
| Control inner padding | 12×16 | 12×16 | 10×14 |

Rule: group with space; use a divider only between groups of the *same* level, never between every block.

### 9.4 Radius (concentric)

| Token | Value | Use |
|---|---|---|
| `--radius-sm` | 6 | Menu items, checkboxes, tooltips, inner chips. |
| `--radius-md` | 10 | Buttons, inputs, selects, segmented controls. |
| `--radius-lg` | 14 | Cards, menus, popovers (padding 4, so items at 10 are concentric). |
| `--radius-xl` | 20 | Dialogs, the top corners of bottom sheets. |
| `--radius-full` | 9999 | Avatars, status badges, count badges, toggles **only**. |

Rule: *inner = outer − padding*. Pills are reserved for status, counts and toggles. Buttons are **not** pills.

### 9.5 Elevation

| Level | Recipe | Use |
|---|---|---|
| 0 | `1px solid var(--line)` | Cards, sections. |
| 1 | Bar material: `background: color-mix(in srgb, var(--surface) 85%, transparent)` + `backdrop-filter: blur(12px) saturate(1.4)` + bottom border | **Sticky header and bottom tab bar only** (HIG materials). |
| 2 | `0 8px 24px -8px rgb(15 23 42 / .18)` + `1px solid var(--line)` | Menus, popovers, select lists, toasts. |
| 3 | `0 24px 64px -16px rgb(15 23 42 / .28)`; scrim `rgb(15 23 42 / .48)`, no blur | Dialogs and sheets. |

**z-index scale:** `--z-sticky 100`, `--z-dropdown 200`, `--z-overlay 300`, `--z-modal 400`, `--z-toast 500`. No other values.

### 9.6 Motion

| Token | Value | Use |
|---|---|---|
| `--dur-press` | 100 ms | `:active` scale(.98) or colour darken. |
| `--dur-fast` | 160 ms | Hover, fades, toggles. |
| `--dur-enter` | 220 ms | Popovers, menus, toasts in. |
| `--dur-sheet` | 280 ms | Dialogs and sheets in (exits run at 0.75×). |
| `--ease-out` | `cubic-bezier(.2,.8,.2,1)` | Enter. |
| `--ease-in-out` | `cubic-bezier(.4,0,.2,1)` | Move or resize. |

No overshoot or bounce. Under `prefers-reduced-motion`, transforms become opacity fades and skeletons switch to a static tint with a slow opacity pulse. Spinners keep spinning (they communicate state).

### 9.7 Breakpoints and containers

Mobile-first `min-width` queries. **Three tokens only**, replacing the current 17:

| Class | Range | Typical devices |
|---|---|---|
| **Compact** | 0–767 | Phones portrait and landscape. |
| **Medium** | 768–1199 | iPad portrait and landscape (to 1194), small laptops. |
| **Expanded** | ≥1200 | Laptops and desktops, iPad Pro 13" landscape. |

- Page container: `max-width: 1200px; margin-inline: auto` (replaces the 12.5% gutter).
- **Container queries** (`container-type: inline-size`) drive components: the FeedCard action bar, the KPI grid (1 → 2 → 4 columns at 0/420/760 px container width), the Write form (1 → 2 columns at 720 px), the Feedbox list.
- Use `100dvh` instead of `100vh`, and `env(safe-area-inset-*)` on every fixed bar.
- Touch sizing: `@media (pointer: coarse)` raises every interactive element to a minimum of 44×44 (visual size can stay smaller if the hit area is extended with padding or `::after`).
- `@media (hover: hover)` guards every hover-only style.

### 9.8 Focus

One global rule, after deleting `outline: none` everywhere:

```css
:focus-visible { outline: 2px solid var(--brand); outline-offset: 2px; border-radius: inherit; }
```

### 9.9 Iconography

**Principle:** an icon is a word. Each concept gets **one** icon, each icon means **one** concept, and the vocabulary is small enough to learn. This is principle 4 ("one meaning per signal") applied to glyphs.

#### Library and style

- **Phosphor only** (already installed). No second icon set, no emoji in the interface, no hand-drawn SVG glyphs. The only exceptions are brand marks (the Google "G", the CitiSense logo) and the mascot illustrations.
- **Two styles only:**
  - **Regular** is the default for every icon.
  - **Fill** marks an *on* or *selected* state only: active tab or rail item, Raise on, Saved, unread dot.
  - **Bold and Duotone are retired**, and so are the hover swaps. Hover feedback comes from the button background, not from changing the glyph.
- **Stroke stays consistent** because Phosphor Regular scales its stroke with size (about 1 px at 16, 1.25 px at 20, 1.5 px at 24). Do not mix sizes inside one control.

#### Sizes (three, replacing seventeen)

| Token | Size | Pairs with | Use |
|---|---|---|---|
| `--icon-sm` | 16 | `--text-meta`, `--text-caption`, `--text-label` | Inline with text: chips, badges, meta rows, menu items, input adornments. |
| `--icon-md` | 20 | `--text-body`, buttons | Buttons, icon buttons, card actions, toasts, list rows. |
| `--icon-lg` | 24 | Navigation | Bottom tab bar, navigation rail, top app bar. |

- Empty states and onboarding use **mascot illustrations** (96–160 px), never a scaled-up icon.
- Spacing between icon and label: 6 px at 16, 8 px at 20 and 24. Align to the text's vertical centre.
- **The hit area is independent of glyph size:** a 20 px glyph sits in a 44×44 target on touch and a 36–40 px target with a pointer (§9.7).

#### Colour

- Icons are **always `currentColor`**. They take the text colour of their context: `--ink-3` in meta rows, `--ink-1` in body actions, `--brand` for selected or primary, white on filled buttons.
- **Only status icons carry a hue**, and only inside a StatusBadge or StatusTrack, where the colour comes from the status token (§9.1). Feedback-type icons are neutral.
- **No decorative colours** (no green photo icon, no red pin). The `color` prop on icon components is banned (§13.2).
- Destructive icons (Trash) are `--danger` only inside a destructive button or confirmation, never in a resting list.

#### The canonical icon map

Components import **concepts, not glyphs**, from one registry file (`src/components/ui/icons.js`). Swapping a glyph is then a one-line change, and lint stops direct imports (§13.2).

| Group | Concept → Phosphor icon |
|---|---|
| **Navigation** | Feed → `House` · Explore → `Compass` · Track → `ListChecks` · Alerts → `Bell` · You → `UserCircle` · City performance → `ChartBar` · Settings → `GearSix` · Help → `Question` |
| **Core actions** | Write a post → `NotePencil` · Edit existing → `PencilSimple` · Raise → `ArrowFatUp` · Discuss → `ChatCircle` · React → `Smiley` · Share → `ShareFat` · Save → `BookmarkSimple` · Flag → `Flag` · Delete → `Trash` · Send → `PaperPlaneTilt` · More → `DotsThree` |
| **System** | Close → `X` · Back → `CaretLeft` · Disclosure → `CaretRight` · Dropdown → `CaretDown` · Search → `MagnifyingGlass` · Filter → `FunnelSimple` · Sort → `SortAscending` · External link → `ArrowSquareOut` · Copy link → `LinkSimple` · Log out → `SignOut` · Loading → `SpinnerGap` |
| **Place and time** | Location (everywhere) → `MapPin` · Use my location → `NavigationArrow` · Map view → `MapTrifold` · Date → `CalendarBlank` · Reply due (SLA) → `Clock` |
| **Media** | Take photo → `Camera` · Add from gallery → `ImageSquare` · Attach file → `Paperclip` |
| **Feedback type** (neutral) | Complaint → `MegaphoneSimple` · Suggestion → `Lightbulb` · Compliment → `HandHeart` · Service category → `Tag` |
| **Status** (coloured, §9.1) | Under review → `HourglassMedium` · Verified → `SealCheck` · In progress → `ArrowsClockwise` · On hold → `PauseCircle` · Resolved → `CheckCircle` · Dismissed → `XCircle` |
| **Feedback messages** | Success → `Check` · Info → `Info` · Warning → `Warning` · Error → `WarningOctagon` |
| **Trust and ratings** | Official LGU response or verified account → `ShieldCheck` · Rating → `Star` (ratings only) |

How the map resolves today's clashes:

- `Star` now means only *rating*. Compliment moves to `HandHeart`, and category gives `HandHeart` up for `Tag`.
- `Warning` now means only *system warning*. Complaint moves to `MegaphoneSimple` (a citizen speaking up), which `Megaphone` gives up as the system-notification icon (those use `Info`).
- `Clock` now means only *time or deadline*. Under review uses `HourglassMedium`.
- `CheckCircle` (Resolved) and `XCircle` (Dismissed) belong to statuses. Toasts use `Check` and `WarningOctagon`, so a success toast never looks like a status badge.
- `SealCheck` now means only *Verified*, and `ShieldCheck` only *official or verified source*. Filter groups use the group's own concept icon (`Tag` for category, `MapPin` for location) or none.
- **Track** (`ListChecks`) and **use my location** (`NavigationArrow`) no longer look alike.
- Location is always `MapPin`. The six variants collapse to `MapPin`, `NavigationArrow` and `MapTrifold`, each with one meaning.

#### Labels and accessibility

- **Icon-only is allowed only for universally known glyphs:** Close, Back, Search, More, Notifications, and the dropdown or disclosure carets. Everything else gets a **visible text label** on touch: Raise, Discuss, Share, Save, Flag, photo, pin. With a pointer it may be icon-only plus a Tooltip.
- **Navigation icons always have labels** (tab bar, rail, header), per the HIG.
- Decorative icons get `aria-hidden="true"`. Icon-only buttons get an `aria-label` that names the action ("Save post", not "Bookmark").
- Status is never icon-only or colour-only: badge = icon + label + colour.
- **Selected state:** Regular → Fill, colour → `--brand`, label weight 500 → 600. These are three cues, so they never rely on colour alone.

#### Motion

- Icons stay still. There are two exceptions: Raise (scale 1 → 1.15 → 1 over 120 ms when switched on) and the loading spinner (`SpinnerGap`). Under reduced motion, Raise only changes Regular → Fill, and the spinner keeps turning.

#### Brand marks and app icons

- **Logo:** a single vector mark plus wordmark, drawn properly (not a text button), in `--brand` on light and white on brand.
- **Favicon and app icons:** replace the 139 KB `app/icon.svg` with a clean vector under 2 KB. Add `app/apple-icon.png` (180 px) and 192/512 px PNG icons, including a **maskable** variant with the mark inside the safe zone, so home-screen icons are sharp on iOS and Android.
- **Google sign-in** uses Google's official "G" mark per their branding guidelines.
- **Social links**, if added later, use Phosphor's monochrome logos (`FacebookLogo`, `InstagramLogo`, `XLogo`, `TiktokLogo`, `RedditLogo`) at `--icon-md` in `--ink-3`. Delete the unused `public/socials/*` files.
- **Map pins** reuse the `MapPin` silhouette. Fill is the status colour on the Feedmap and `--brand` for "your pin" in Mark location.
- **Imagery:** replace the 2.7 MB `box.png` with a real, credited local photo served through `next/image` (AVIF/WebP, under 200 KB).

---

## 10. Navigation and layout per device

The IA is the same on every device (HIG: keep functionality the same across size classes). Only the chrome adapts.

**Information architecture (5 destinations + 1 action):**
`Feed` · `Explore` (Search + Feedbox + City performance) · `Track` · `Alerts` (Notifications) · `You` (Profile, Saved, Drafts, Settings) — plus the **Write** action.

### 10.1 Compact (phones, <768)

```
┌──────────────────────────────┐
│ ◉ CitiSense        ⌕   ✎    │  top app bar 56 + safe-area-top; material (elevation 1)
├──────────────────────────────┤
│ [For you] [Following] [Brgy] │  segmented tabs, sticky under bar (Feed only)
│                              │
│  feed cards, gutter 16       │
│                              │
├──────────────────────────────┤
│  ⌂     ◎      ⊙     🔔    ☺  │  bottom tab bar 56 + safe-area-bottom
│ Feed Explore Track Alerts You│  labels always visible; badge on Alerts
└──────────────────────────────┘
```

- **Write** is the ✎ compose button in the top bar (an action, so not a tab, per the HIG), plus the PostPromptCard at the top of Feed.
- ⌕ opens Explore with the search field focused.
- Asides become content: City Mood and Talk of the Town become the first section of **Explore**; Search filters become a **bottom sheet** opened from a "Filters (2)" button above the results.
- Dialogs: report, share, filters and menus become **bottom sheets**; discussion and Write become **full-screen** pages; delete confirmation stays a centred alert dialog.
- Toasts appear bottom-centre, 8 px above the tab bar.

### 10.2 Medium (tablets, 768–1199)

```
┌────┬───────────────────────────────────────────┐
│ ◉  │  Page title                     ⌕  🔔  ☺  │  header 64 (no nav items here)
│ ✎  ├───────────────────────────────────────────┤
│Feed│                                           │
│Expl│      content column, max 680, centred     │
│Trak│                                           │
│Alrt│                                           │
│You │                                           │
└────┴───────────────────────────────────────────┘
 rail 80
```

- A **navigation rail** (80 px, icon + label, Write as the top filled button) replaces the crushed header nav, which fixes 3.8.
- Feed and Track stay single column (max 680). Explore and City performance use the full width with container-query grids.
- Search filters appear in a **popover panel** anchored to "Filters", not below the results.

### 10.3 Expanded (desktop, ≥1200)

```
┌──────────────────────────────────────────────────────────────┐
│ CitiSense  Feed  Explore  Track     [ Search…        ]  ✎Write  🔔  ☺ │  header 64
├──────────────────────────────────────────────────────────────┤
│        ┌───────── feed 640 ─────────┐  ┌── aside 340 ──┐     │
│        │                            │  │ City pulse    │     │  container max 1200, gap 32
│        │                            │  │ Talk of town  │     │  aside sticky
│        └────────────────────────────┘  └───────────────┘     │
└──────────────────────────────────────────────────────────────┘
```

- Track becomes a nav item, not a button. **Write** is the only filled button in the header.
- Feed sub-views are a segmented control at the top of the feed, not a hidden dropdown.

### 10.4 Page templates (3, replacing the current 3 ad-hoc shells)

| Template | Pages | Structure |
|---|---|---|
| **Stream** | Feed, Search results, Track, Saved, Drafts, Activity, Notifications, Profile timeline, Public profile | Page header + optional segmented control + single column (max 640–680) + aside at Expanded. |
| **Hub** | Explore (Feedbox), City performance | Page header (title, one-line description, filter bar) + full-container responsive grid. |
| **Focus** | Write, Settings, Edit profile, Auth, Setup, Create password, Agreement | Single column max 600, no aside; sticky bottom action bar on Compact. |

**Page header pattern** (everywhere): H1 (`--text-title-1`) · optional one-line description (`--text-body`, `--ink-3`) · actions on the right (Expanded) or below (Compact). **No icon tiles.**

---

## 11. Component and page specs

### 11.1 Primitives (all on Radix where interactive)

| Component | Spec |
|---|---|
| **Button** | Variants: `primary` (brand fill, white label), `secondary` (surface, `--line-control` border), `tertiary` (text only, brand), `destructive` (danger fill, used only inside confirmation dialogs), `ghost-icon`. Sizes: `sm` 32 (Expanded, dense toolbars only), `md` 40, `lg` 48 (Compact primary actions); coarse pointer gives at least 44. Radius `--radius-md`. `:active` darken plus `scale(.98)` for 100 ms. `loading` prop: spinner replaces the leading icon, label changes ("Posting…"), `aria-busy`. Disabled: 40% opacity plus `aria-disabled` plus a visible reason (helper text). **At most one primary per view region.** |
| **Field** (Input, Textarea) | 16 px text, 44 px min height, label above (14/500), helper or error below (13), border `--line-control`, focus ring per §9.8, error border `--danger` plus icon plus text. |
| **Select** | **Native `<select>`** styled for short fixed lists (date presets, status, "Anyone/Following", sort). It gives the best mobile UX for free. |
| **Combobox** | For long searchable lists (service category, barangay or location): a Radix Popover with an input using `role="combobox"`, `aria-expanded`, `aria-controls`, `aria-activedescendant`, a listbox of options with arrow keys, Enter, Escape, Home/End, and selection that commits only on choose (never on raw typing). Replaces `SearchFilterSelect`; delete the orphan `ui/Combobox`. |
| **SegmentedControl** | For mutually exclusive views (Feed: For you/Following/Barangay; Explore grouping; Post: Discussion sort). Radix Tabs with `data-state` styling. |
| **Dialog / AlertDialog / Sheet** | One Radix-based component with three presentations: centred dialog (Expanded/Medium), bottom sheet (Compact), full-screen (Compact long tasks). It always has a title, a close control, Escape, a focus trap, focus return, scroll lock and the elevation-3 scrim. AlertDialog for destructive confirmation: Cancel is the default focus, the destructive button uses the `destructive` variant. If a form is dirty, confirm before dismiss (HIG). |
| **Menu / Popover** | Radix, `--radius-lg`, padding 4, items `--radius-sm` 40 px (44 on coarse pointers), elevation 2. On Compact, menus with more than 3 items open as sheets. |
| **Tooltip** | Desktop hover/focus only, never the sole carrier of information. Visible labels for icon actions on touch (e.g. "Share" text in the overflow sheet). |
| **Toast** | Bottom-centre (above the tab bar on Compact). Success/info: 4 s, pause on hover and focus. Error: stays until dismissed, with an action ("Retry"). Close button. `role="status"` (polite) for info/success, `role="alert"` for errors. Colours from the semantic set; error uses `--danger`. Easing per §9.6, no bounce. |
| **StatusBadge** | Pill, icon + label, status colours from §9.1. Sizes `sm` (caption) and `md` (label). |
| **StatusTrack** (signature) | A horizontal 4-step line (Under review → Verified → In progress → Resolved) with the current step filled, an On hold or Dismissed branch marker, and an SLA label ("Reply due in 1 day"). Compact variant on cards, full variant with timestamps on the post page and in the timeline modal. |
| **EmptyState** | One component: mascot illustration (SVG, 96 px), title (`--text-title-3`), one line of body, at most one action. Replaces every emoji and dashed box. |
| **Skeleton** | Mirrors the real layout. After **8 s** it becomes an error state with Retry. Static under reduced motion. |
| **Avatar** | Image or initials on a neutral `--surface-sunken` with `--ink-2` text (no gradient). Give users a choice of mascot variants with distinct colour *and* silhouette so the feed is not a wall of identical faces. |
| **Loading progress** | Delete `NavigationLoader`. Use Next `loading.js` per route with skeletons, plus a 2 px top progress bar that appears only if navigation exceeds 400 ms. |

### 11.2 FeedCard (the most important component)

```
┌─────────────────────────────────────────────────┐
│ (av) Juan Dela Cruz · Brgy. Poblacion · 2d    ⋯ │  name 15/600, meta 13 ink-3; ⋯ = Save, Copy link, Flag, (Edit, Delete)
│ ● Under review ─○─○─○  Reply due in 1 day       │  StatusTrack compact
│ 📢 Complaint · Street lighting · ⌖ Main St.     │  type chip (MegaphoneSimple, neutral) + category + MapPin location, all visible
│                                                 │
│ The street lights along Main Street have been   │  body 16/24, 5-line clamp, "Read more"
│ out for a week now…                    Read more│
│ [media]                                         │
│ ─────────────────────────────────────────────── │
│ [⇧ Raise 12]   [💬 Discuss]   [☺ React]   [↗]   │  44 px targets; zero counts hidden → label instead
└─────────────────────────────────────────────────┘
```

- **Raise** becomes a labelled toggle button: outline when off, brand-filled when on, with an optimistic count tick. **Flag** moves into the ⋯ menu, which ends the fused switch and the mis-tap risk.
- **Follow** leaves the card. It lives on profiles and in the avatar's popover.
- The "more" details popover is deleted; its facts are now on the card. The post number moves to the post page.
- The card is a container (`container-type: inline-size`). Below 360 px the action labels collapse to icons plus counts.
- Delete removes the card optimistically after an AlertDialog, with an error toast and rollback on failure. No reload.

### 11.3 Page specs

| Page | Spec |
|---|---|
| **Landing (guest)** | No modal. The read-only feed, with a slim top banner on the first visit: "See what Urdaneta is raising. *Sign up to raise and track your own.*" [Sign up] [Log in]. Auth prompts appear **contextually** through `requireAuth` when a guest tries to Raise, Write or Discuss. |
| **Auth** | One component used in two presentations: a full page on Compact and on `/auth`, a 440 px dialog on Medium and Expanded when triggered contextually. Copy: "Log in" / "Sign up" (verbs), "Email or username". The Google button uses the official mark. Drop the stock photo, or replace it with a **real, credited photo of Urdaneta**. The guest option is a tertiary link. |
| **Feed** | Stream template; segmented For you / Following / Your barangay; PostPromptCard ("What do you want to raise?") at the top; infinite list; honest error state. |
| **Post** | Full card, then the **official LGU response pinned as its own section** under the card (or "No official response yet. Reply due in 1 day." with the mascot), then Discussion with a sort segmented control (Popular / Recent). The composer is 16 px with a Send button and a sticky bottom position on Compact. |
| **Explore** (Feedbox + Search + City performance) | Search field at the top. Then a "City pulse" summary row (mood plus top raised issues). Then a **grouping segmented control** (Category · Location · Type · Status) over a **list** (not a card grid): row = name, post count, raises, mini mood bar and trend, sorted by activity. Categories with zero posts collapse into one line: "12 categories have no posts yet". Search results use the Stream template, with a result count, highlighted terms, and filters in a sheet or popover. |
| **City performance** (LGU) | Hub template. Filter bar (category combobox, location combobox, period select) wraps under the title on Compact. KPI grid by container query (1/2/4 columns): value in `--text-display` tabular, label in `--text-label` sentence case, comparison delta, and "Not enough data yet" in `--text-meta` `--ink-3` when empty (never louder than data). Charts: 100% stacked horizontal bars by status (status colours only), legends with icons, follow the data-viz palette rules. |
| **Track** | Stream template with a status **segmented control** (All · Under review · Verified · In progress · On hold · Resolved · Dismissed), horizontally scrollable on Compact. Cards show the full StatusTrack. |
| **Write** | Focus template, single column, in this order: Type (multi-select chips, neutral), What happened (textarea, 16 px, guidance placeholder: "Describe what you saw, when, and how it affects people"), Where (location combobox with an inline "Pin on map" tertiary button), Service category (combobox), Evidence ("Add photos or video" button; the drag-and-drop zone appears only under `pointer: fine`). Sticky footer: **Post** (primary) and **Save draft** (secondary); Discard is a tertiary text action that confirms if the form is dirty. Inline validation, not toasts. |
| **You** (Profile) | Header (avatar, name, barangay, stats in `--text-meta` sentence case) then a segmented control (Posts · Saved · Drafts · Activity). Settings is a separate Focus page reached from a gear button. **Logout lives in Settings**, neutral styling, with a confirmation. |
| **Notifications** | Stream with a segmented All / Unread and a type filter select. Rows: icon by type, actor plus message, time, unread dot. Empty state with the mascot. |
| **404 / error** | EmptyState with the mascot, a plain explanation, and primary "Go to feed". Unknown URLs render it for guests too, instead of redirecting to the landing page. |

### 11.4 Content and copy rules

- **Sentence case** for every label and button ("Save draft", "Log in", "Submit report").
- **Verbs on buttons:** "Log in" (verb) not "Login" (noun); "Sign up"; "Post"; "Raise".
- **Glossary:** *post* = one submission; *feedback* = the umbrella product noun (uncountable, so never "feedbacks"); *raise* = amplify; *flag* = report abuse (frees "report" from the collision with "civic report"); *barangay* stays local.
- Dates: relative up to 7 days ("2d"), then "12 Nov"; the full timestamp on focus or hover and on the post page.
- Fix the grammar in "What exactly did happen?" → "What happened?"; "Search feedback and citizen" → "Search posts and people"; "Join CitiSense now !" → "Join CitiSense".

---

## 12. Cross-cutting systems (coverage addendum)

A second pass checked the plan against a complete design-system and product-UX checklist. This section plans every area that had no plan, or only a passing mention. Code facts below were verified in the repo.

### 12.0 Coverage matrix

| Area | Status | Where |
|---|---|---|
| Colour (light), typography, spacing, radius, elevation, motion tokens, breakpoints, focus | Planned | §9.1–9.8 |
| Iconography | Planned | §9.9 |
| Navigation and layout per device, page templates | Planned | §10 |
| Primitives, FeedCard, page specs, copy basics | Planned | §11 |
| **Dark mode and high contrast** | Only "Phase 6" mentioned → **planned here** | §12.1 |
| **Illustration (mascot) and reaction emoji** | Only mentioned → **planned here** | §12.2 |
| **Photography and user-uploaded media** | Missing → **planned here** | §12.3 |
| **Data visualisation** | One sentence → **planned here** | §12.4 |
| **Maps and location** | Missing (not audited) → **audited and planned here** | §12.5 |
| **Forms, validation and drafts** | Write page only → **planned here** | §12.6 |
| **Content design: voice, tone, plain language** | Copy basics only → **planned here** | §12.7 |
| **Localisation and formats** | Missing → **planned here** | §12.8 |
| **Page titles, metadata, sharing previews** | Missing → **planned here** | §12.9 |
| **PWA and installability** | App icons only → **planned here** | §12.10 |
| **Performance budget and connectivity** | Partial → **planned here** | §12.11 |
| **Onboarding** | Missing → **planned here** | §12.12 |
| **Notification system** | Page spec only → **planned here** | §12.13 |
| **Engagement and retention (ethical)** | Delight only → **planned here** | §12.14 |
| **Trust, safety and privacy** | Flag only → **planned here** | §12.15 |
| **Gestures and touch behaviour** | Missing → **planned here** | §12.16 |
| **Lists, scrolling and feed behaviour** | Missing → **planned here** | §12.17 |
| **Search experience** | Partial → **planned here** | §12.18 |
| **Account and auth flows** | UI only → **planned here** | §12.19 |
| **Official (LGU) presence in the citizen app** | Missing → **planned here** | §12.20 |
| **Device and browser support matrix, edge viewports** | Partial → **planned here** | §12.21 |
| **Accessibility beyond the WCAG basics** | Partial → **planned here** | §12.22 |
| **Design governance and documentation** | Partial → **planned here** | §12.23 |
| Haptics and sound | **Not planned, on purpose.** The Vibration API does nothing on iOS Safari, and sound has no role in a civic app. | — |
| The LGU admin console itself | **Out of scope.** No admin UI exists in this repo (`/admin` only redirects). It needs its own audit once built. | — |

### 12.1 Dark mode and high contrast

**Today:** no `prefers-color-scheme` anywhere.

**Plan:**

- Dark values are a second set of the *same* tokens under `@media (prefers-color-scheme: dark)` and `[data-theme="dark"]`, with a manual Light / Dark / System choice in Settings. Components never branch on theme.
- All ratios below were computed:

| Token | Dark value | Contrast on surface `#111827` |
|---|---|---:|
| `--canvas` / `--surface` / `--surface-sunken` | `#0b1120` / `#111827` / `#1e293b` | — |
| `--ink-1` / `-2` / `-3` / `-4` | `#f1f5f9` / `#cbd5e1` / `#94a3b8` / `#7c8aa0` | 16.2 / 12.0 / 6.9 / 5.1 |
| `--line-control` | `#6b7a90` | 4.1 (≥3 ✓) |
| `--brand` as text / as button fill | `#93c5fd` / `#2563eb` with white text | 9.8 / 5.2 |
| `--danger` as text / as fill | `#fca5a5` / `#dc2626` with white text | 9.4 / 4.8 |
| Status text on dark tints: review, verified, in progress, on hold, resolved, dismissed | `#cbd5e1/#1e293b`, `#5eead4/#0f2f2c`, `#7dd3fc/#0c2a3d`, `#fcd34d/#33270a`, `#86efac/#0f2e1b`, `#d6d3d1/#292524` | 9.9, 9.7, 8.9, 10.2, 10.5, 10.2 |

- Elevation in dark mode comes from lighter surfaces (`--surface` → `--surface-sunken` → `#273449` for popovers), not from shadows, which barely show on dark.
- Photos and the mascot are not inverted. Map tiles switch to a dark style.
- **Forced colours (Windows High Contrast):** under `@media (forced-colors: active)`, borders use `CanvasText`, focus uses `Highlight`, and status badges keep their icon and label (which is why colour is never the only cue).
- **Increased contrast:** under `@media (prefers-contrast: more)`, `--ink-3` and `--ink-4` map to `--ink-2`, and `--line` maps to `--line-control`.

### 12.2 Illustration system (mascot) and reaction emoji

**Today:** the mascot appears only as avatars. Empty states use emoji (🔍 ⚠ 🐝 😶). Reaction emoji are drawn by each operating system, so 🥰 looks different on Samsung, iPhone and Windows.

**Plan:**

- **One mascot, one style:** flat vector, 2 px outlines matching the icon stroke, brand blue body plus neutral greys, **at most one accent colour per scene**, and that accent comes from the status set when the scene is about a status (green for Resolved).
- **Pose set (8):** welcome, no results, all caught up, no official response yet, error, offline, resolved celebration, first post. Delivered as SVG sprites under 6 KB each.
- **Sizes:** 96 px in inline empty states, 160 px on full-page states, 48 px in toasts or banners. Never stretched, never cropped.
- **Avatars:** at least 12 variants that differ in **silhouette and colour**, not only accessories (see 3.7). Users can also upload a photo, which is cropped to a circle and resized to 256 px.
- **Alt text:** decorative mascots are `alt=""`; a mascot that carries meaning, such as the Resolved celebration, gets a short alt text ("Issue resolved").
- **Reaction emoji:** render the four reactions from **one bundled SVG emoji set** (Twemoji or Noto Color Emoji, checking the licence for the chosen set) so mood reads the same on every device. Emoji stay *user expression* only. They never become interface icons.
- **Never:** 3D-rendered blobs, gradients on illustrations, stock illustration packs, or a mascot on every screen (empty, error, onboarding and celebration states only).

### 12.3 Photography and user-uploaded media

**Today:** uploads accept `image/*,video/*` up to 10 items, with **no client-side resize, no size limit and no metadata stripping**. A phone photo is 3–12 MB, so a 10-photo post can push more than 50 MB over prepaid mobile data. The auth hero is a 2.7 MB PNG.

**Plan:**

- **Before upload:** resize images to a 2048 px long edge and encode WebP (JPEG fallback) at quality 0.8, using a canvas or `createImageBitmap`. Target under 500 KB per photo. Show per-item progress, and allow cancel and retry per item.
- **Strip EXIF and especially GPS metadata** before upload (re-encoding through canvas drops it), and verify server-side. A photo of a pothole taken from home must not publish the reporter's home coordinates. Location is chosen explicitly in the form (§12.5).
- **Limits shown up front:** "Up to 10 photos or videos · videos up to 60 s and 50 MB". Reject with a specific message, never silently.
- **Video:** poster frame generated on upload, never autoplay, muted inline play only on tap, captions or a text description encouraged.
- **Display:** a single image uses its natural ratio clamped between 4:5 and 16:9 with `object-fit: cover`; 2–4 items use a fixed grid; 5 or more show "+N". All through `next/image` with `sizes`, lazy loading and a blurred placeholder.
- **Alt text prompt:** after attaching, an optional "Describe this photo" field. Default alt text is "Photo attached to {category} post at {location}".
- **Sensitive content:** posts may show faces or plate numbers. A hint under the uploader ("Avoid showing faces or plate numbers") plus moderation review (§12.15). A later phase can add automatic face or plate blurring.
- **Brand imagery:** real, credited photos of Urdaneta's streets, markets and city hall, used sparingly in auth and onboarding, served under 200 KB.

### 12.4 Data visualisation (City performance, Feedbox, mood)

**Today:** three tiny bars inside 320 px empty boxes; status colours collide with type colours; no axes, no legends with icons, no low-data handling.

**Plan:**

| Question the chart answers | Chart | Notes |
|---|---|---|
| Where are posts in the process? | 100% stacked horizontal bar by status | Status colours and icons in the legend; label each segment with its value when the segment is wide enough. |
| How fast does the LGU respond? | KPI (median hours) plus a 12-week sparkline | Median, not mean (outliers). Show the target SLA as a reference line. |
| What are people raising? | Horizontal bar of top categories, sorted | Neutral bars with `--brand` for the selected one; never rainbow. |
| How do people feel? | Diverging bar (Grateful/Satisfied vs Sad/Angry) | The mood scale is the only place mood colours exist. |
| Trend over time | Line chart, at most 3 series | Direct labels at the line ends instead of a legend. |

- **Low data:** below 5 data points a chart shows "Not enough data yet" in `--text-meta` and does not draw. A percentage needs a denominator: "60% resolved (3 of 5)".
- **Numbers:** tabular numerals, thousands separators in `en-PH`, units always ("hrs", "days"), one decimal place at most.
- **Accessibility:** every chart has a heading, a one-sentence summary ("Most posts are under review; 12% are resolved") and a "View as table" toggle. Tooltips are never the only way to read a value.
- **Freshness:** "Updated 5 min ago" on every dashboard, since this is an accountability page.
- Follow the project's data-viz skill (palette validator, mark specs) when building the charts.

### 12.5 Maps and location

**Today (now audited):**

- Leaflet in `LeafletFeedbackMap` (the LGU feedmap) and `MarkLocationModal` (Write).
- Tiles load straight from `tile.openstreetmap.org`. Those volunteer-run servers have a usage policy that rules out heavy production use.
- There is **no "use my location"**, so users must pan to their spot by hand.
- Pins are hand-written SVG strings.
- There is no list alternative to the map.

**Plan:**

- **Tiles:** move to a tile provider or self-hosted tiles before launch. Use a **muted, low-saturation basemap** (light and dark variants) so status-coloured pins stand out. Keep attribution visible.
- **Gestures:** on touch, one finger scrolls the page and **two fingers pan the map** (cooperative gestures), with a "Use two fingers to move the map" hint. On desktop, the existing `leafletWheelZoom.js` calls `preventDefault()` on **every** wheel event over the map, so the page cannot scroll while the cursor is over a map. Change it so a plain wheel scrolls the page, and zoom needs Ctrl/⌘ (trackpad pinch already reports `ctrlKey`), with the same hint. This removes the scroll trap.
- **Mark location (Write):** opens as a full-screen sheet on Compact. It contains:
  - a fixed centre pin that the map moves under (more precise than dragging a pin);
  - a **"Use my current location"** button (`NavigationArrow`) behind a permission *primer* ("We use your location only to place this pin. It is not shared without your OK."), with a graceful fallback if permission is denied;
  - barangay auto-filled from reverse geocoding (the `api/reverse-location` route already exists) and editable;
  - a "Search a place" field.
- **Feedmap (City performance):**
  - status-coloured pins using the `MapPin` silhouette;
  - **clustering** with counts above zoom 14;
  - barangay boundaries as thin `--line` outlines;
  - tapping a pin opens a bottom sheet with the post card;
  - a **"List" toggle** shows the same results as an accessible list.
- **Privacy:** pins show the incident location, never the reporter's location. Snap pins that fall on private residences to the street level (§12.15).

### 12.6 Forms, validation and drafts

**Plan:**

- **Anatomy:** label above, optional hint, field, then error or helper. Mark the **optional** fields (most are required), never with an asterisk alone.
- **Validation timing:** validate on blur and on submit, never on every keystroke. Clear an error as soon as the input becomes valid. On submit with errors, move focus to the first invalid field and show an error summary at the top of long forms.
- **Error messages:** say what happened and how to fix it ("Add where this happened, so the right office gets it"), never "Invalid input".
- **Input types:** `type="email"`, `inputmode="numeric"` for OTP, `autocomplete="email"`, `"current-password"`, `"new-password"`, `"one-time-code"`, `"username"`; show password rules before typing, and a show-password toggle.
- **OTP:** one field with `autocomplete="one-time-code"` (enables SMS and email autofill) styled as boxes, instead of six separate inputs.
- **Character guidance:** live counter only near the limit (last 20%).
- **Drafts:** autosave the Write form locally every few seconds and on blur, with a quiet "Draft saved" status. Restore offer on return ("Continue your draft from 2:14 pm?"). The `draftMediaStore` service already stores media locally; extend it to the full form.
- **Submit:** disable the primary button only *while* submitting (with a spinner, §11.1) to prevent double posts. Never disable it to signal missing fields (that hides the reason); validate on press instead.

### 12.7 Content design: voice, tone and plain language

- **Voice:** a helpful neighbour who knows how city hall works. Plain, respectful, specific, never bureaucratic and never cute when the topic is serious.
- **Tone shifts by moment:** neutral for status updates, warm for empty states and onboarding, direct and calm for errors, celebratory only for Resolved.
- **Reading level:** aim for grade 6–8 (short sentences, common words). This matters for a public service used across education levels and in a second language.
- **Status explanations:** each status has a one-line meaning shown in the StatusTrack and the timeline. Example: "Verified – the LGU confirmed this is a real issue and assigned it to an office."
- **Error formula:** what happened + why (if known) + what to do. "Couldn't post. You're offline. We saved your draft and will try again when you're back."
- **Notification templates:** actor + action + object + place ("The Engineering Office marked your streetlight report on Main St. as In progress").
- **Numbers and dates:** follow §12.8.
- Extend §11.4 into a `docs/content-guide.md` with these rules and a word list.

### 12.8 Localisation and formats

**Today:** English only. Dates are formatted with three different locales in the code (`en-GB`, `en-PH`, `en-US`), so the same date can appear as "02 Dec" and "Dec 2" in different places.

**Plan:**

- **Languages:** English and **Filipino** first. Pangasinan and Ilocano are widely spoken in Urdaneta (Pangasinan), so plan for them as a later phase, guided by user research.
- **Implementation:** a message catalogue (for example `next-intl`), with no hard-coded strings in components. The language switcher sits in Settings and on the auth screens. Set `<html lang>` per language.
- **Layout:** allow about 30% text growth (Filipino strings are often longer). No text inside images. Buttons wrap rather than truncate.
- **One formatting helper** using `Intl` with `en-PH` (or `fil-PH`):
  - dates as "2 Dec 2026";
  - relative time up to 7 days;
  - times in 12-hour format with "am/pm";
  - timezone fixed to Asia/Manila for display, with the full timestamp on the post page.
- **User content is not translated automatically.** A "See translation" action can come later.

### 12.9 Page titles, metadata and sharing previews

**Today:** only `app/layout.jsx` sets metadata, so **every page and browser tab is titled "CitiSense"**. That fails WCAG 2.4.2 (page titled) and makes history and tabs useless. There are no Open Graph or Twitter tags, so a shared post shows a bare link on Facebook and Messenger, which is how civic posts actually spread.

**Plan:**

- **Titles:** `metadata` or `generateMetadata` per route, in the pattern "{Page or post summary} · CitiSense", for example "Streetlights out on Main St. · Under review · CitiSense".
- **Open Graph images:** a generated card per post (Next `opengraph-image` route) showing the post summary, the barangay, the **StatusTrack** and the CitiSense mark. This makes the signature motif travel. Static OG images for hub pages.
- **Canonical URLs and deep links:** shared links open the post page, with a "Back to feed" path for first-time visitors (who are guests, see §11.3).
- **Share action:** the Web Share API is already used, with a clipboard fallback. Add a confirmation toast "Link copied" and the pre-filled text "{summary} – raise it on CitiSense".

### 12.10 PWA and installability

**Today:** no web app manifest, no `theme-color`.

**Plan:**

- `app/manifest.ts` with name, short name, `display: standalone`, `start_url: /feed`, theme and background colours, and the icons from §9.9 (including maskable).
- `theme-color` meta tags for light and dark, so the mobile browser bar matches the app chrome.
- **Install prompt:** never on first visit. Offer it after a meaningful action, such as the first post or the first Raise, as a dismissible banner.
- **Offline shell** (with §12.11): cache the app shell and the last-viewed feed page so reopening offline shows content, not a browser error.

### 12.11 Performance budget and connectivity

Many users are on prepaid mobile data and mid-range Android phones. The budget is a product requirement, not a nice-to-have.

| Metric (mid-range Android, 4G, p75) | Budget |
|---|---|
| LCP | under 2.5 s |
| INP | under 200 ms |
| CLS | under 0.1 |
| JS on first load per route | under 200 KB gzipped |
| Images on first view | under 500 KB total |
| Fonts | 1 family, at most 3 weights, subset to Latin, `font-display: swap` |

- **Measure:** Lighthouse CI on every PR and real-user Web Vitals from production.
- **Save-Data:** when `navigator.connection.saveData` is on, load media on tap ("Tap to load photo · 240 KB") and skip video posters.
- **Offline and flaky networks:**
  - an offline banner ("You're offline. Showing saved posts.");
  - Raise, React and Save queue locally and sync later with a pending mark;
  - posts are saved as drafts and submitted on reconnect, with a toast when sent;
  - every failed fetch shows a retry, never an endless skeleton (P0-10).
- **Lazy-load** Leaflet, charts and the lightbox on the routes that need them.

### 12.12 Onboarding

**Today:** sign up leads to `/setup` (account details). Nothing explains what CitiSense does or how statuses work.

**Plan (at most 3 screens after account setup, all skippable):**

1. **Your barangay.** It sets the "Your barangay" feed and default locations.
2. **How it works.** Three short steps with the mascot: *Post what you see → Others raise it → The LGU responds, and you track it to Resolved*. Shows the StatusTrack.
3. **Stay updated.** A permission primer for notifications in plain words, *then* the browser prompt. Never the browser prompt cold.

- **First-post coaching:** the PostPromptCard says "What do you want to raise?" with example chips ("Broken streetlight", "Uncollected garbage", "Flooding").
- **Empty home for new users:** show popular posts in their barangay instead of an empty Following tab.
- **Guests:** no onboarding. Contextual sign-up prompts only (§11.3).

### 12.13 Notification system

**Plan:**

- **Channels:** in-app (always), web push (opt-in, after the primer in §12.12), email (opt-in, for status changes on your own posts).
- **Types and default channels:**

| Type | In-app | Push | Email |
|---|:-:|:-:|:-:|
| Status change on your post | ✓ | ✓ | ✓ |
| Official LGU response on your post | ✓ | ✓ | ✓ |
| Reply to your discussion | ✓ | ✓ | — |
| Raises on your post (batched: "12 people raised…") | ✓ | daily digest | — |
| Status change on a post you raised | ✓ | ✓ | — |
| System announcements | ✓ | — | — |

- **Preferences:** a per-type toggle in Settings, plus quiet hours (default 10 pm–7 am, Asia/Manila).
- **Batching:** group repeated events within 15 minutes into one notification.
- **Badges:** show a count on Alerts, capped at "99+", and clear it when the list is opened. No badge for system announcements (HIG: reserve badges for important information).
- **Every notification deep-links to the exact item**, scrolled to the relevant section (the response, the reply).

### 12.14 Engagement and retention (ethical)

The goal is "compelling and engaging" without dark patterns. Engagement here should come from **seeing civic impact**.

- **Core loop:** post or raise → see the count and status move → get notified → see it resolved → rate the response. Each step gives immediate, visible feedback (optimistic UI, StatusTrack animation).
- **Impact summaries:** a monthly "Your impact" card ("You raised 8 issues; 3 were resolved; average fix time 6 days"). It can be shared, which feeds §12.9.
- **Local relevance:** a "Near you" section (same barangay) and "Similar to what you raised".
- **Closing the loop:** when a post is resolved, ask the poster and the raisers "Is it fixed?" (yes/no), which feeds the satisfaction KPI with real data.
- **Recognition without competition:** a quiet "Helpful" mark on posts that led to a resolution. **No leaderboards, no streaks, no points.** They reward volume over quality and invite spam.
- **Never:** fake urgency, guilt-trip copy, notification spam, or infinite feeds without a natural end ("You're all caught up").

### 12.15 Trust, safety and privacy

Civic complaints can expose people to retaliation, and the app handles personal data under the Philippine **Data Privacy Act of 2012 (RA 10173)**.

- **Name visibility:** a per-post option "Hide my name publicly". The post shows "A resident of {barangay}", while the LGU still sees the identity for follow-up. Explain this clearly at the moment of choice.
- **Personal information hints:** warn, without blocking, when the text contains a phone number, email or plate pattern ("Posts are public. Remove personal details?").
- **Location precision:** see §12.5; never expose the reporter's position; EXIF stripped (§12.3).
- **Moderation states**, each with plain copy and next steps:
  - "Under moderation review" (visible to the author only);
  - "Removed: contains personal information", with the guideline and an **appeal** link;
  - **blocking:** the profile already has a Block/Unblock action. After blocking, confirm what it does ("You won't see their posts or replies"), and list blocked people in Settings so they can be unblocked;
  - **a suspended account** gets its own explained state with a contact route (no such state exists today).
- **Flag flow:** after flagging, confirm "Thanks. Moderators will review this", hide the post for the flagger only (with an Undo), and never reveal who flagged.
- **Consent:** short, layered privacy notices at the points where data is collected (location, photos, notifications), linking to the full policy. Data export and **account deletion** are in Settings.
- **Official accounts:** see §12.20.

### 12.16 Gestures and touch behaviour

HIG rule: every gesture has a visible alternative.

| Gesture | Where | Visible alternative |
|---|---|---|
| Pull to refresh | Feed, Track, Alerts | "New posts" pill and a refresh in the overflow menu |
| Swipe down to dismiss | Bottom sheets | Close button |
| Swipe between photos | Media carousel, lightbox | Arrows and dots (dots ≥24 px targets) |
| Long-press | Raise and React (quick reaction) | Tap opens the reaction picker |
| Two-finger pan | Maps (§12.5) | Zoom buttons and the list view |
| Horizontal scroll | Segmented controls, filter chips | Fade edges hint at more; keyboard arrows work |

- **No swipe-only actions** on list rows (no hidden swipe-to-delete).
- **Touch feedback:** `:active` press states (§9.6) and `-webkit-tap-highlight-color: transparent` so the browser's grey flash doesn't double up.

### 12.17 Lists, scrolling and feed behaviour

- **Scroll restoration:** going back from a post returns to the same position in the feed (cache the list; do not refetch and jump to the top).
- **New content:** never insert new posts above the reader. Show a "3 new posts" pill that scrolls to the top on tap.
- **Infinite scroll with an end:** load more near the end (the current trigger is 10 items before the end, which is fine), show a "Load more" button fallback if auto-loading fails, and finish with "You're all caught up" plus a link to Explore.
- **Footer reachability:** legal links currently live in the aside, which is unreachable on Compact. Move them to Settings and to the end of the feed.
- **Sticky elements:** at most two at a time on Compact (top bar plus one segmented control), so content keeps at least 70% of the screen height.
- **Search results** paginate with a count, so results can be shared and returned to.

### 12.18 Search experience

- **Before typing:** recent searches (stored locally, clearable) and suggested categories.
- **While typing:** suggestions for categories, barangays and people, grouped, keyboard-navigable (combobox pattern, §11.1), with debounced queries (250 ms).
- **Results:** a count ("24 posts for 'street light'"), matched terms highlighted, sort (Relevant / Newest / Most raised), scope tabs (Posts / People), and filters as chips above the results that can be removed one by one.
- **No results:** the mascot, the query echoed, spelling-tolerant suggestions, and "Post about it" as the action. If nobody has raised it, the user can be the first.
- **Search is reachable everywhere:** the top bar on Compact, the header on Expanded (§10).

### 12.19 Account and auth flows

Every step in each flow needs its own state, copy and error handling:

- **Sign up:** email or Google → verify the email (OTP, §12.6) → setup (§12.12). Resend with a 60 s cooldown and visible countdown.
- **Log in:** email or username plus password, or Google. A wrong password says so without revealing whether the account exists.
- **Forgot password:** request → "Check your email" (with the address shown and a "Wrong email?" link) → new password with visible rules → signed in.
- **Google callback:** a full-page loading state with a timeout, and specific errors ("Google sign-in was cancelled") with retry.
- **Session expiry:** if the session expires during an action, keep the user's input, show a sign-in dialog, then finish the action.
- **Log out:** from Settings, confirmed only if there are unsent drafts.
- **Delete account:** in Settings, explaining what is deleted and what stays (anonymised posts), with a typed confirmation.

### 12.20 Official (LGU) presence in the citizen app

Even though the admin console is out of scope, citizens see LGU activity, and it must look unmistakably official.

- **Official accounts** carry a `ShieldCheck` badge and the office name ("City Engineering Office"), with a tooltip and an accessible label "Verified LGU office". Citizens can never earn this badge.
- **Official response block** on the post page:
  - pinned under the post (§11.3) on a `--brand-tint` surface;
  - shows the office, the responder's role, the date, the new status and the next step;
  - may include attachments (work orders, photos of the fix).
- **SLA transparency:** "Reply due in 1 day" becomes "Reply overdue by 2 days" in `--danger` when late. Accountability is the product's purpose.
- **Status changes by the LGU** appear in the post's timeline with who changed it and when.

### 12.21 Device and browser support matrix

| Tier | Browsers and devices | Commitment |
|---|---|---|
| **A** (fully tested every release) | Chrome Android (mid-range, 360×800), Safari iOS 16+ (390×844), **Facebook and Messenger in-app browsers** (shared links open there), desktop Chrome, Edge, Safari, Firefox (latest 2) | All features, visual parity |
| **B** (smoke-tested) | Samsung Internet, iPad Safari, Firefox Android | All features, minor visual differences allowed |
| **C** (best effort) | Older Android WebViews, browsers more than 2 years old | Core reading and posting work; enhancements may be missing |

**Edge viewports the test suite must cover:**

- **320 px** width (WCAG 1.4.10 reflow, which is also what 400% zoom on a 1280 px screen produces);
- **360 px** (the most common Android width);
- **phone landscape** (short height: sheets become full height, the sticky elements rule in §12.17 applies);
- **1024 px** (iPad landscape and small laptops);
- **1920 px and up** (container stays capped at 1200);
- **200% text zoom** (no clipped or overlapping text).

### 12.22 Accessibility beyond the WCAG basics

- **Structure:** landmarks (`header`, `nav`, `main`, `aside`, `footer`) on every page; one `<h1>` per page (the NavigationLoader's `<h1>` goes away); a "Skip to content" link.
- **Live regions:** toasts (§11.1); "3 new posts" announced politely; form error summaries announced.
- **Screen reader testing:** VoiceOver on iOS and TalkBack on Android every release (Tier A in §12.21), plus NVDA on desktop for City performance.
- **Media:** alt text (§12.3), captions or transcripts for video, no autoplay.
- **Cognitive:** plain language (§12.7), no time limits on reading (toasts, §11.1), consistent placement of navigation and actions, undo for destructive actions where possible.
- **Motion and contrast preferences:** §9.6 and §12.1.
- **Keyboard shortcuts** (Expanded only, optional, discoverable via `?`): `/` search, `n` write, `j`/`k` next and previous post, `r` raise.

### 12.23 Design governance and documentation

- **Single source of truth:** `tokens.css` plus `docs/design-system.md` (§13.2), and a living component page (Storybook, or a dev-only `/dev/components` route) that shows every primitive in every state, size and theme.
- **Design review checklist** on every UI PR: tokens only, three widths checked, keyboard and screen reader path, empty, loading and error states present, copy follows the content guide.
- **Token changes** go through a short changelog entry in `docs/design-system.md` and a screenshot-diff review.
- **Ownership:** one named owner for the design system who approves new components, so one-off variants do not return.

### 12.24 Where these land in the roadmap (§13.1)

| Phase | Added work |
|---|---|
| 0 | Per-route page titles (§12.9); upload resize, size limits and EXIF stripping (§12.3); failed-fetch retry everywhere (§12.11). |
| 1 | Dark and high-contrast tokens defined alongside light (§12.1); one date and number formatter (§12.8); manifest and `theme-color` (§12.10); budgets in Lighthouse CI (§12.11). |
| 2 | Scroll restoration, "new posts" pill, end-of-feed, footer moved (§12.17); landmarks and skip link (§12.22). |
| 3 | Form anatomy, validation and OTP (§12.6); gesture alternatives in Sheet and carousel (§12.16). |
| 4 | Official response block and badge (§12.20); media display rules (§12.3); name visibility and personal information hints (§12.15). |
| 5 | Maps (§12.5); charts (§12.4); search (§12.18); auth flows (§12.19); onboarding (§12.12); notification preferences (§12.13). |
| 6 | Mascot set and bundled reaction emoji (§12.2); impact summaries and loop closure (§12.14); OG images (§12.9); offline shell and queued actions (§12.10, §12.11); dark theme switched on; Filipino translation (§12.8). |
| 7 | Device matrix runs (§12.21); screen reader passes (§12.22); content guide review (§12.7); governance in place (§12.23). |

---

## 13. Roadmap

Each phase ends with its acceptance criteria green. Effort is for one developer familiar with the codebase.

### 13.1 Phases

#### Phase 0: stop the bleeding (2–3 days)

**Status: done, with stated limits.** Verified in Chromium (dev server, no backend; signed-in pages used a temporary demo session that was removed afterwards) by two automated suites, 129 checks, all passing, plus a production build and a clean lint run.

- *Phase 0 table:* everything in the table below.
- *Added after an honest review:* all 13 dialogs moved to Radix Dialog (Escape closes, focus moves in, stays trapped and returns to the trigger, nested dialogs close one at a time); error state with Try again on Feedbox, Notifications, Search, Saved, discussions, post page, profile activity and status timeline, plus 10 s timeouts and missing `.catch` handlers that could leave screens loading forever; guests see the 404 page for unknown URLs (and can no longer open `/profile/settings` as if it were a username); the post page shows loading, error and "not found" instead of a blank page, and passes the post to its sidebar so "Report citizen" appears.
- *Tested directly:* focus ring on every header and tab-bar control (desktop 9, phone 10); demo login refused with the flag off; Button `destructive`, `link` and disabled styles; photo processing with real files (4032×3024 JPEG with EXIF → 2048×1536 JPEG with no EXIF; transparent PNG → white-backed JPEG; small JPEG not upscaled; GIF untouched; an undecodable HEIC-like file falls back to the original); a 51 MB video rejected with a message.
- *Not verified:* real Supabase data and uploads, iOS Safari (16 px inputs, safe-area insets), real devices, screen readers.
- *Known gaps:* the phone tab bar is a stopgap (Feed · Feedbox · LGU · Track · You) until Explore exists; the full-screen splash still shows on first load while the session is restored; photos upload as JPEG, not WebP, until the bucket's allowed types are confirmed; HEIC photos that the browser cannot decode upload unchanged, so metadata must also be stripped server-side; the post page and status timeline look the post up in the first page of the feed only, so links to older posts show "Post not found" (needs a fetch by id); `PublicProfilePage`, `ConfirmEmailModal` and the other components listed in §4 are dead code.

| Fix | Files | Acceptance |
|---|---|---|
| Delete the shadcn alias block that overwrites `--ring`/`--accent`/`--border`; restore a visible `:focus-visible` | `tokens.css`, `base.css`, `a11y.css` | Tab through the header: every control shows a 2 px brand outline. |
| Mobile navigation: bottom tab bar plus top app bar (§10.1), safe-area aware | new `shell/MobileTabBar.jsx`, `shell/MobileTopBar.jsx`, `App.module.css` | At 390 px every destination is reachable in ≤2 taps; search is reachable. |
| Remove the forced timers and the same-route trap from `NavigationLoader` (or delete it and add `loading.js`) | `NavigationLoader.jsx`, `CitizenLayoutShell.jsx` | Same-route click does nothing; no splash on navigation. |
| Gate demo auth behind `DEMO_ENABLED`; remove `NEXT_PUBLIC_ADMIN_PASSWORD` | `AuthContext.jsx`, `.env.example` | Demo credentials fail when the flag is off. |
| LGU KPI grid with auto-fit or container query; filter bar wraps | `LGUPage.module.css` | No overflow at 360/390/834; no text collision. |
| Write type chips wrap; selects full-width at Medium | `WriteFeedbackPage.module.css` | No overlap at 834. |
| Stop auto-opening AuthModal on landing | `AuthContext`/route guard | A guest lands on the feed; the modal opens only from an action. |
| Feed error and timeout state | `useFeed.js`, `FeedPage.jsx` | Without a data client: an error state with Retry within 8 s. |
| Toast: honour `duration`, red error, dismiss button | `Toast.jsx`, `Toast.module.css` | Error toast persists until closed. |
| Button `destructive`/`link` CSS; Tabs `data-state` active style | `Button.module.css`, `Tabs.module.css` | Variants render; active tab visible. |
| Inputs at 16 px on Compact | `Input.module.css`, search, select, composer | No zoom on focus in iOS Safari. |
| Fix the Charter link; wire Privacy and Agreement | `RightAside.jsx` | Links resolve. |

#### Phase 1: foundations (3–4 days)

**Status: done, with deviations.** In place:
- `tokens.css` holds the §9 tokens, and the old names now point at them, so every component picks up the new neutrals, borders (inputs at 3.5:1), flat cards and elevation without being edited.
- Radius usages were renamed to the new scale; each changed by at most 2 px.
- The font is Public Sans, loaded at 400–700 only, so the 130+ heavier declarations render at 700 until they're migrated.
- Both grid backgrounds, the glass frames, blur in content and dialogs (kept only on the mobile tab bar), and the custom scrollbar are gone. All `100vh` is now `100dvh`.
- `ui/icons.js` registry exists.
- New icons: a 2 KB favicon, Apple touch icon, 192/512 and maskable icons, plus the web manifest and `theme-color`. The auth photo is 127 KB instead of 2.7 MB, and the unused social icons are deleted.
- Stylelint: `npm run lint:css` passes on the migrated set; `npm run lint:css:all` reports the remaining debt (about 1,200 items).
- Feedback-type labels are neutral, which also fixes their contrast.
- Verified with the e2e suite (44 tests, including axe) and a production build.

Deviations:
- The favicon is the existing mascot artwork re-exported as optimised PNGs, not a new vector mark; a vector logo needs a designer.
- Larger touch targets on coarse pointers moved to Phase 3: a global rule would break inline controls.
- The icon-import lint rule waits until Phase 3 migrates the 47 files that import icons.

- New `tokens.css` per §9 (colour, type, spacing, radius, elevation, motion, z-index, breakpoints).
- Switch the font to Public Sans via `next/font/google`.
- `base.css`: plain `--canvas` background; **delete both grid layers**, the glass frames and the custom scrollbar; set `100dvh`; add `pointer: coarse` target sizing.
- Icon registry `src/components/ui/icons.js` per §9.9, with the canonical map and the three size tokens.
- New favicon, `apple-icon` and 192/512 maskable icons; delete `public/socials/*`; replace `box.png`.
- Install guardrails (§13.2) *before* migrating components, so regressions fail CI.
- **Acceptance:** stylelint passes on `tokens.css` and `base.css`; the screenshot suite renders without the grid; `app/icon.svg` is under 2 KB; Lighthouse shows valid maskable and Apple touch icons.

#### Phase 2: shell and navigation (3–4 days)

**Status: done, with deviations.**
- *Container:* the gutter token now centres content in a 1,200 px column on desktop, with 24 px gutters on tablets and 16 px on phones. That replaces the 12.5% padding on every page at once.
- *Tablet rail:* at 768–1,199 px, an 80 px rail holds Write plus Feed, Feedbox, LGU, Track and You. The header drops its nav, Write and Track there, and the feed sub-tabs show instead of the header's Feed menu.
- *Dead code removed (about 2,300 lines):* `LeftSidebar`, `NavBtn`, `Footer`, `ContentLoader`, `CitizenPageFrame`, `components/EmptyState`, `ui/Combobox`, `ConfirmEmailModal`, `PublicProfilePage`, and the stray root file.
- *Tests:* 49 e2e tests pass. New ones cover the rail at 834 and 1,024 px, keyboard use of the rail, and the centred column at 1,920 px.

Deviations:
- *Page templates:* the three templates (Stream, Hub, Focus) are not formalised as components yet. Pages still use the shell's existing flags, and Write and Settings are not narrowed to 600 px. That work moves to Phase 5 with each page.
- *Shell component:* there is no separate `AppShell` component; the rail and tab bar live in `shell/PrimaryNav.jsx` inside the existing shell.
- *`CitizenSubheader`* is kept, because it now carries the feed sub-tabs on phones and tablets.
- *Aside below 1,200 px:* City Mood and Talk of the Town still render below the feed, so an endless feed makes them unreachable. Explore (Phase 5) fixes this.

- Build `AppShell` with Compact / Medium / Expanded chrome (§10), page container, and the three templates (§10.4).
- Delete `CitizenSubheader`, `LeftSidebar`, `NavBtn`, `Footer`, `ContentLoader`, `CitizenPageFrame`, `components/EmptyState`, `ui/Combobox`, the stray root file.
- **Acceptance:** every route renders in the right template at 390/834/1440 with zero horizontal overflow; nav is keyboard-operable; aside content is reachable on Compact and Medium.

#### Phase 3: primitives (5–6 days)

**Status: done, with deviations.**

What changed:
- *Combobox:* `SearchFilterSelect` (11 uses) now follows the WAI-ARIA combobox pattern, in a typeable and a select-only form. Arrow keys, Home/End, Enter and Escape work, it closes on touch outside, and a value is committed only when an option is chosen. The two Write fields used to save raw typed text that then failed validation.
- *Primitives on tokens:* Button (32/40/48 px, loading state with `aria-busy`, press state), Input, Menu, Popover, Tooltip, Avatar (no gradient) and PageSectionHeader. Menus and popovers use nested corners: a 14 px panel, 4 px padding and 10 px items.
- *Layers:* every z-index is on the layer scale. All dialogs share `--z-modal`, and popovers, menus and tooltips sit above dialogs.
- *Touch:* buttons, inputs, menu items, combobox rows and feed-card actions are at least 44 px on touch screens.
- *Icons:* all 44 files now import concepts from `ui/icons.js`, and ESLint blocks direct `@phosphor-icons/react` imports. The glyph clashes from §3.11 are resolved. Icons are now 16/20/24 px (32 px for empty-state art), Regular style with Fill only for on states, and no colour props. Hover-driven glyph swaps are gone.
- *Font:* Public Sans is now self-hosted (`@fontsource/public-sans` via `next/font/local`). The Google Fonts download at build time failed intermittently and broke builds.
- *Tests:* `npm run lint:css` covers all of `ui/`. 53 e2e tests pass, including the combobox keyboard pattern and 44 px touch targets.

Deviations:
- *Components built with their first use:* StatusBadge, StatusTrack, EmptyState, SegmentedControl and the bottom-sheet form of Dialog will be built in Phases 4–5, when the feed card and pages use them, so they don't sit unused.
- *Icon size:* 32 px remains as a stopgap size for empty-state illustrations until the mascot set exists (Phase 6).
- *Leftovers for Phase 4:* some decorative icon colours set in component CSS (for example the prompt card's green photo and red pin icons) and the feed card's hover-state code.
- *Leftovers for Phase 5:* the icon tiles beside page titles.

- Button, Field, Select, Combobox, SegmentedControl, Dialog/AlertDialog/Sheet, Menu, Popover, Tooltip, Toast, StatusBadge, StatusTrack, EmptyState, Skeleton, Avatar (§11.1).
- Migrate the ~10 hand-rolled modals to the Dialog component.
- Migrate every icon import to the registry; remove `weight="bold"`, `weight="duotone"`, `color=` props and hover glyph swaps.
- **Acceptance:** no file outside `ui/icons.js` imports `@phosphor-icons/react`; only 16/20/24 px icon sizes remain; axe has zero serious or critical violations on a component story page; every dialog passes Escape, trap and return-focus tests; the combobox passes the WAI-ARIA combobox keyboard checklist.

#### Phase 4: FeedCard, PostPromptCard, discussion (4–5 days)

- Per §11.2; optimistic Raise, React, Save and Delete; Flag in the overflow menu; StatusTrack compact; category and location visible.
- **Acceptance:** at 390 px the card has no wrapped meta row and all actions are at least 44 px; Raise responds in under 100 ms (optimistic); no `window.location.reload()` remains in `src/`.

**Status: done, with deviations.** All three acceptance checks are automated in `tests/e2e/feedcard.spec.js` (at 360 and 390 px), and ESLint now fails any `location.reload()` in `src/`. 60 e2e tests pass.

What changed:
- *StatusBadge and StatusTrack* (`ui/StatusTrack.jsx`): a status pill with icon and label in the status colour, plus four steps (Under review → Verified → In progress → Resolved) with On hold and Dismissed shown as a ring on the step they branched from. The SLA reads "Reply due in 1 day", or "Reply overdue by 2 days" in `--danger` (§12.20). The whole track is one button that opens the status timeline. Its name is built from the visible text, so it passes axe's label-in-name check.
- *FeedCard per §11.2:*
  - The header is a single profile button: avatar, name, and barangay · time on one line that never wraps.
  - The ⋯ menu holds Save, Copy link, Report, and for your own posts under review, Edit and Delete. The fused raise/flag switch is gone.
  - Type, category and location are always visible, each with its own icon.
  - The body is 16/24 with a 5-line clamp and "Read more".
  - Raise is a labelled toggle: outlined when off, brand-filled when on. Discuss and React are labelled, and zero counts are hidden.
  - Raise, React, Save and Report update at once and roll back with an error toast if the server refuses.
  - Delete uses an AlertDialog, removes the card on the spot, and restores it with a toast on failure. No reload. On the post page it goes back to the feed.
  - Removed: the details popover, Follow, the hover-state code, and the dead CSS (1,406 lines down to about 600, all on tokens and in the strict `lint:css` scope). The post number and mood now show on the post page.
- *Media (§12.3):* a single photo keeps its own shape, clamped between 4:5 and 16:9. Video no longer autoplays and loads metadata only. Opening a photo and the carousel controls are now real, labelled buttons. Default alt text is "Photo attached to {category} post at {location}".
- *PostPromptCard:* "What do you want to raise?", neutral icons with labels, one entry point instead of three. The location shortcut hides on narrow cards so the prompt fits.
- *Discussion composer:* 16 px text, a labelled field, a visible "Send" button (Ctrl/⌘+Enter also sends), 44 px attach button, and the focus ring on the whole box.
- *Personal information hint (§12.15):* the Write form warns, without blocking, when the text contains a phone number, email address or plate number.

Deviations:
- *Two-line byline:* §11.2 draws name · barangay · time on one line. That cannot fit at 360–390 px without cutting off the name, so the name sits above "barangay · time". It is still one tap target, and the meta line never wraps.
- *Narrow-card labels:* §11.2 collapses all labels below 360 px card width. The labelled bar needs about 336 px of content width, and a 390 px phone gives 321 px, so the rule is now: Discuss and React become icon + count below 336 px, and Raise keeps its label (it is the primary action) down to 260 px. Hidden labels stay as screen-reader text.
- *Carousel, not a grid:* 2–4 items still use the existing carousel instead of the fixed grid in §12.3. `next/image` stays in Phase 6.
- *Not built, needs backend work:*
  - the official LGU response block and badge (§12.20): there is no response, office or role data in the schema yet;
  - "Hide my name publicly" (§12.15): this needs a column and a policy so the LGU still sees the author;
  - hiding a flagged post for the flagger, with Undo: this needs an unflag endpoint. The confirmation copy is in place.
- *Plate pattern:* the plate check (three capitals, then 3–4 digits) can also match all-caps text such as "THE 100". That is acceptable for a hint that never blocks.

#### Phase 5: pages (6–8 days)

- In priority order: Feed, Post, Write, Track, Explore (Feedbox + Search), City performance, You/Settings, Notifications, Auth/Setup/Agreement, 404/error (§11.3).
- **Acceptance:** each page meets its spec at all three widths; copy follows §11.4.

**Status: done, with deviations.** Each page was checked at 390, 834 and 1,440 px with no horizontal overflow. `tests/e2e/pages.spec.js` adds 22 page checks; 79 e2e tests pass on a production build. The rewritten page stylesheets joined the strict `lint:css` list.

What changed:
- *New primitives:* SegmentedControl (Radix Tabs, scrolls sideways when it overflows) and EmptyState.
- *Navigation (§10):* Feed · Explore · Track · Alerts · You on the tab bar and rail, with an unread badge on Alerts; the desktop header is Feed · Explore · Track. `/feedbox` redirects to `/explore`. The header's hidden Feed menu and `CitizenSubheader` are gone. The notification fetch moved into the shell, so the bell and the badge share one request. The bell's name now includes the unread count (axe label-in-name).
- *Feed:* For you / Following / Your barangay as a sticky segmented control at every width; a dismissible guest banner; "You're all caught up" at the end; a Load more button after a failed page. A failed page no longer advances the page counter, so retrying no longer skips 20 posts.
- *Post:* the official LGU reply (pinned or admin discussion) has its own section under the card, or "No official response yet. Reply due in 1 day."; Popular / Recent sort; the composer stays above the tab bar on phones; discussion dates use the shared formatter.
- *Write:* Focus template, fields in the §11.3 order with labels above. Errors show under each field, clear as soon as the field is fixed, and the first invalid field gets focus. There is no post confirmation dialog. The sticky footer holds Discard, Save draft and Post. The drop zone appears only under `pointer: fine`. A failed draft save no longer crashes (it referenced an undefined `nextDraft`).
- *Track:* All plus the six statuses with counts. "Verified" no longer counts as Resolved. The load-more trigger now uses the filtered list.
- *Explore:* search, City pulse (City Mood and Talk of the town, moved from the aside), a City performance link, and a list grouped by Category / Location / Type / Status. Groups with no posts fold into one line.
- *Search:* a result count, highlighted terms, Posts / People tabs, filters in a popover (reachable on phones) with removable chips, and a "Post about it" empty state. The People results lost their Follow and Block buttons, which had no handlers.
- *City performance:* KPIs with a quiet "Not enough data yet" by container query (1/2/4 columns); 100% stacked status bars with icon legends, counts and shares; posts by type in one hue. Average reply time now uses recorded updates only; before, it assumed three days for any post without one.
- *You and Settings:* a header with the stats line, and a Posts · Saved · Drafts · Activity control. Settings and Edit profile are Focus pages behind a gear button. Log out moved from the header menu and profile into Settings, with a confirmation.
- *Notifications:* All / Unread plus a native type select; neutral icons; the unread dot has screen-reader text.
- *Auth:* one component (`AuthModal`) in two presentations: a 440 px dialog (full screen on phones) and the `/auth` page. The separate `/auth` form, which skipped the email code, is deleted. The policy text lives in `LegalText.jsx`, shared with `/agreement`, which now shows the full documents.
- *404 and error:* rebuilt on tokens with "Go to feed".
- *Demo data:* demo discussions (one with an official reply), real service categories, two verified posts and offline demo notifications, so the suite covers these pages.

Deviations:
- *Not built:* mood bars and trends on Explore rows (mood shows as text); comparison deltas on City performance KPIs; the full StatusTrack with timestamps on Track cards; Draft autosave (§12.6); recent searches and typeahead (§12.18); onboarding screens (§12.12) and notification preferences (§12.13).
- *Maps (§12.5):* unchanged. Pin on map uses the existing MarkLocationModal.
- *Setup and Create password:* not reworked. They redirect an account that is already set up, so demo mode cannot show them.
- *Block on profiles* still only toggles local state; it needs a backend endpoint.
- *Filters on phones* use a popover rather than a bottom sheet; the bottom-sheet Dialog is still not built.

#### Phase 6: polish and delight (3–5 days)

- Mascot empty-state set (6–8 poses: no results, no response yet, all caught up, error, offline, resolved celebration).
- Raise micro-interaction; status-change animation along the track; Resolved celebration (brief, skippable, honours reduced motion).
- A real, credited local photo set for auth and onboarding.
- Dark-theme tokens (`prefers-color-scheme` plus a manual toggle) with contrast re-verified.
- `next/image` for media and avatars.

**Status: partly done.** The work that needs no designer, photographer, translator or backend is in place. 88 e2e tests pass on a production build, including axe in both themes.

What changed:
- *Dark theme (§12.1):* the §12.1 values as a second set of the same tokens under `[data-theme='dark']`. A blocking script in the root layout applies the saved choice, or the device setting, before first paint, so there is no light flash. Settings has Appearance: Same as device, Light or Dark. `theme-color` follows the theme. `prefers-contrast: more` and `forced-colors` are handled as in §12.1.
- *Fill tokens:* `--brand-fill`, `--brand-fill-strong` and `--danger-fill` are separate from the text colours (dark mode needs a light blue for text but a deep blue under white labels). `--surface-raised` lifts menus and popovers.
- *Raw colours:* 332 of the 400 raw colours outside `tokens.css` became tokens; translucent tints became `color-mix()` of a token. The rest are shadows, white-on-colour overlays, the Google mark and map pins.
- *Contrast:* `npm run check:contrast` (`scripts/contrast.mjs`) computes 39 text/background pairs in each theme from `tokens.css`; all pass. axe runs in both themes on ten routes.
- *Images (§12.3):* avatars, post photos, the lightbox and attachments go through `next/image` with `sizes`. Supabase Storage is an allowed source, and `blob:` previews and other hosts load unoptimised. Avatars were 1 MB PNGs; they now arrive at the size they're shown. The carousel's blurred backdrop uses a 64 px copy instead of downloading the original twice.
- *Motion (§9.6):* Raise lifts the arrow and ticks the count once after a tap (never on load). The status track fills step by step when a status changes. The poster sees a Resolved moment once per post: a check draws in about 600 ms, then it waits to be dismissed. Reduced motion makes all of these instant.
- *Sharing (§12.9):* post titles read "{summary} · {status} · CitiSense". A generated 1200×630 card shows the post summary, status track and barangay, and a site card covers the other pages. Previews read posts with the anon key, so row-level security still applies.
- *Connection (§12.11):* an offline banner.
- *Removed:* `LeafletFeedbackMap` and `leafletWheelZoom`, unused since the map tab was removed.

Not done (needs people or a backend):
- the mascot pose set and the credited Urdaneta photos (a designer and a photographer);
- bundled reaction emoji (choose a set and check its licence);
- the Filipino translation (a translator);
- the offline shell and queued actions: a service worker that caches signed-in pages needs care, so the banner says changes won't send instead of claiming saved posts;
- impact summaries and "Is it fixed?": they need aggregate queries and a place to store answers.

#### Phase 7: verification (ongoing)

- Moderated usability test: 5 citizens (Compact, Android-heavy) plus 2 LGU staff (Expanded). Tasks: write a post with a photo and location, find an issue near you and raise it, check the status of your post, compare two services on City performance.
- Track the metrics: time to first post, raise rate per view, share of posts with location and photo, and the percentage of navigations over 400 ms (target under 5%).

**Status: automated part started.** `tests/e2e/verification.spec.js` checks 12 main pages on the §12.21 matrix: Android Chrome 360 px, iPhone Safari 390×844, the Facebook in-app browser (iOS user agent), phone landscape, iPad landscape, desktop Firefox, desktop Safari, 320 px reflow and 1920 px. It uses the Urdaneta mock dataset (`?demo=mock`, `src/data/mock/`). Each page must load without uncaught errors, fit the screen, and have exactly one `<h1>` and one `<main>`. The core loop (read, open, raise) and the skip link are also tested. 208 tests pass; the keyboard skip-link test is skipped on Safari and touch devices, where Tab does not reach links by default.

Fixed by this pass:
- **WebKit overflow:** on iPhone Safari and in the Facebook in-app browser, every page with a list of post cards was 41 px wider than the screen. WebKit let the status track or byline widen the card's grid column, so the card now has a shrinkable column.
- **Reflow at 320 px:** Explore was 67 px too wide at 320 px (the same as 400% zoom). The page and its section grids grew to fit the Group by control.
- **Public profiles:** opening someone else's profile crashed when no database was connected (an unguarded follows query).
- **§12.22 structure:** the post page had no `<h1>`, and there was no "Skip to content" link. Both are added; the skip link targets `#main-content`.

Still to do (needs people or real devices):
- **Moderated usability tests:** 5 citizens and 2 LGU staff.
- **Real devices and screen readers:** a mid-range Android phone, an iPhone, Samsung Internet, the real Facebook and Messenger apps, and VoiceOver, TalkBack and NVDA. The automated pass checks structure (landmarks, headings, names), not what a screen reader announces.
- **Metrics:** need analytics in production.
- ~~**Text size:** type tokens are in px.~~ Done in the next pass (below).

Follow-up pass (text size, sheets, autosave):
- **Text size (§12.22):** every font size and line height is in rem, including the type tokens (`--text-*`) and about 290 component declarations, so text follows the reader's default text size. At the default of 16 px nothing changes. At 200%, Feed, Write, Explore, Notifications and City performance fit the phone width. Three more grids that sized to their widest child (Write form, Notifications list, the segmented-control wrapper) now shrink.
- **Bottom sheets (§10.1):** `Dialog` takes a `sheet` prop. On phones the dialog rises from the bottom, full width, with a handle, and closes with Escape, the close button or a tap outside; on wider screens it stays centred (`styles/sheet.css`). Report, Report citizen, Report discussion and the status timeline use it. Menus with more than three choices open as a sheet of 48 px buttons on phones, and Search filters open in a sheet with a "Show N posts" button. Delete and log-out confirmations stay centred alerts.
- **Write autosave (§12.6):** a new post's text, type, place and category save on the device about a second after typing stops, with a quiet "Draft saved on this device at 2:14 pm" status. Returning to Write offers "Continue your post from 2:14 pm?" with Continue and Start over. Posting, discarding or saving a named draft clears it. Photos are not autosaved (they need the named-draft storage); the offer says so.
- **Tests:** `tests/e2e/phone.spec.js` covers all three.
- **Keyboard shortcuts** (§12.22: `/`, `n`, `j`/`k`, `r`) are not built.

### 13.2 Guardrails (so it stays consistent)

- **Stylelint** (`stylelint-declaration-strict-value` or equivalent rules) in CI:
  - colours, font sizes, radii, shadows, z-index and transition durations must be `var(--…)` (raw values only in `tokens.css`);
  - `font-weight` limited to 400/500/600/700;
  - ban `outline: none` without a `:focus-visible` replacement in the same rule set;
  - ban `100vh` (use `dvh`) and `!important` (allow-list exceptions with a comment).
- **ESLint:** `jsx-a11y` is already installed; enable `click-events-have-key-events`, `no-static-element-interactions` and `no-noninteractive-element-interactions` as errors; ban `window.location.reload` in `src/`; `no-restricted-imports` blocks `@phosphor-icons/react` everywhere except `src/components/ui/icons.js`; `react/forbid-component-props` (or a small custom rule) forbids `color` and `weight` props on icons outside the registry's helpers.
- **Playwright visual and behaviour suite** at 390×844, 834×1194, 1440×900 for every route: screenshot diff, `scrollWidth === clientWidth` (no overflow), no text under 12 px, interactive targets at least 44 px under `hasTouch`, `@axe-core/playwright` with zero serious or critical violations, Escape closes every dialog, same-route click is inert.
- **`docs/design-system.md`:** a one-page contract with the tokens, the type scale, the radius rule, "one meaning per colour", the five principles, and a **never-do list** (grid backgrounds, glass in content, icon tiles beside titles, uppercase tracked eyebrows, gradient avatars, emoji as icons, bold or duotone icons, coloured decorative icons, two icons for one concept, icon-only actions on touch (except the universal ones), hover-only actions, tooltip-only information, forced timers, more than one primary button per region).

---

## 14. Sources

**AI slop and the generic look**

- [AI Slop Web Design: Complete Guide (925 Studios)](https://www.925studios.co/blog/ai-slop-web-design-guide)
- [AI Slop Fonts and Gradients (925 Studios)](https://www.925studios.co/blog/ai-slop-design-tells)
- [AI Slop Design: Why AI-Generated UI Looks Generic (VibeCodeKit)](https://vibecodekit.dev/ai-slop-design)
- [Spot the Slop: A UI Designer's Guide (Mania Design)](https://www.mania.design/blog/spot-the-slop-a-ui-designers-guide-to-fixing-ai-defaults/)
- [The Purple Gradient Problem (wpnews)](https://wpnews.pro/news/the-purple-gradient-problem-why-ai-ui-all-looks-alike-and-how-to-fix-it)
- [Why Do AI-Generated Websites All Look the Same? (Joshua Snoddy)](https://www.joshuasnoddy.com/blog/why-ai-websites-look-the-same/)
- [AI Design Slop: 16 Patterns (Developers Digest)](https://www.developersdigest.tech/blog/ai-design-slop-and-how-to-spot-it)
- [Why Your Vibe-Coded App Looks Generic (DEV)](https://dev.to/alichherawalla/why-your-vibe-coded-app-looks-generic-and-how-to-fix-it-4c73)
- [The Complete UI/UX Guide for Vibe Coding](https://www.utkarshnotes.com/2026/07/complete-ui-ux-guide-for-vibe-coding.html)
- [UI Components for Vibe Coding (21st.dev)](https://21st.dev/blog/ui-components-for-vibe-coding)

**Overcorrection ("anti-AI" clichés)**

- [The generic style of AI web design (Kyle Chayka)](https://kylechayka.substack.com/p/the-generic-style-of-ai-web-design)
- [The "Anti-AI" Design Trend (Japan Print)](https://japanprint.com/the-anti-ai-design-trend-why-handmade-looking-print-is-making-a-comeback/)
- [Brutalism in the AI Era (Web Designer Depot)](https://webdesignerdepot.com/brutalism-in-the-ai-era-why-ugly-might-be-the-only-honest-aesthetic-left/)
- [Tactile brutalism 2026 (Agence Norry)](https://www.agencenorry.com/en/blog/brutalisme-tactile-web-design-2026)
- [Creating an anti-AI brand (Nimble)](https://www.nimblestudio.com/story/creating-an-anti-ai-brand-in-times-of-artificial-everything)
- [Anti-aesthetic and brutalist graphics (PutraCetol)](https://putracetol.com/brutalist-graphics/)

**Apple Human Interface Guidelines**

- [Accessibility](https://developer.apple.com/design/human-interface-guidelines/accessibility.md) · [Typography](https://developer.apple.com/design/human-interface-guidelines/typography.md) · [Layout](https://developer.apple.com/design/human-interface-guidelines/layout.md) · [Color](https://developer.apple.com/design/human-interface-guidelines/color.md) · [Materials](https://developer.apple.com/design/human-interface-guidelines/materials.md) · [Modality](https://developer.apple.com/design/human-interface-guidelines/modality.md) · [Tab bars](https://developer.apple.com/design/human-interface-guidelines/tab-bars.md) · [Buttons](https://developer.apple.com/design/human-interface-guidelines/buttons.md) · [Foundations](https://developer.apple.com/design/human-interface-guidelines/foundations.md) · [Design tips](https://developer.apple.com/design/tips)
- [ConcentricRectangle (SwiftUI)](https://developer.apple.com/documentation/swiftui/concentricrectangle.md) · [Concentric border radius (Jakub Krehel)](https://jakub.kr/work/concentric-border-radius) · [The math behind nesting rounded corners (Cloud Four)](https://cloudfour.com/thinks/the-math-behind-nesting-rounded-corners/)

**HCI**

- [10 Usability Heuristics (NN/g)](https://www.nngroup.com/articles/ten-usability-heuristics/) · [Laws of UX](https://lawsofux.com/index.md) · [Purdue HCI course summary (Fitts, Hick)](https://engineering.purdue.edu/hci/18sp/lecture/20180425/handout/course_summary.pdf)

**Responsive and platform behaviour**

- [Responsive design (Chrome modern web guidance)](https://developer.chrome.com/docs/modern-web-guidance/guides/css/responsive-design.md.txt) · [CSS breakpoints (LogRocket)](https://blog.logrocket.com/css-breakpoints-responsive-design) · [Building a UI without breakpoints (Frontend Masters)](https://frontendmasters.com/blog/building-a-ui-without-breakpoints/)
- [Philippines desktop vs mobile share (StatCounter)](https://gs.statcounter.com/platform-market-share/desktop-mobile-tablet/philippines)
- [iOS input zoom under 16 px (CSS-Tricks)](https://css-tricks.com/?p=339455) · [Preventing iOS textbox auto-zoom (Rick Strahl)](https://weblog.west-wind.com/posts/2023/Apr/17/Preventing-iOS-Textbox-Auto-Zooming-and-ViewPort-Sizing)

**Coverage addendum (§12)**

- [OpenStreetMap tile usage policy](https://operations.osmfoundation.org/policies/tiles/) · [Data Privacy Act of 2012, RA 10173 (National Privacy Commission)](https://privacy.gov.ph/data-privacy-act/) · [WCAG 2.4.2 Page Titled](https://www.w3.org/WAI/WCAG22/Understanding/page-titled.html) · [WCAG 1.4.10 Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) · [Web Vitals](https://web.dev/articles/vitals)

**Civic design systems**

- [USWDS typography](https://designsystem.digital.gov/components/typography/) · [USWDS colour tokens](https://designsystem.digital.gov/design-tokens/color/overview/) · [GOV.UK colour](https://design-system.service.gov.uk/styles/colour) · [GOV.UK typography scale accessibility](https://designnotes.blog.gov.uk/2022/12/12/making-the-gov-uk-frontend-typography-scale-more-accessible)

---

## Appendix A: raw metrics

| Metric | Value |
|---|---:|
| CSS lines | 17,776 |
| Distinct font sizes / weights / line-heights / letter-spacings | 33 / 13 / 21 / 20 |
| Declarations with weight ≥ 900 | 133 |
| Distinct border-radius values | 27 |
| Hex literals (distinct) / rgba literals (distinct) | 433 (69) / 402 (195) |
| Distinct box-shadows / backdrop-filters / gradients | 68 / 27 / 69 |
| Media-query breakpoints (distinct) | 17 (all `max-width`; none for tablet `min-width`) |
| z-index distinct values (max) | 24 (99999) |
| `!important` | 85 |
| `outline: none/0` in modules / `:focus-visible` rules in modules / `:active` rules | 34 / 9 / 4 |
| `100vh` / `dvh` / `safe-area` / `@container` / `hover: hover` | 29 / 0 / 0 / 0 / 0 |
| Hand-rolled `aria-modal` dialogs / Radix Dialog imports | ~10 / 0 |
| Undefined CSS variables in use | 6 |
| Components with zero importers | 7 |
| Distinct icons / files importing icons | 95 / 47 |
| Icon sizes (distinct) / icon styles mixed | 17 (10–48 px) / 4 (fill 70, bold 56, regular 53, duotone 27) + 15 hover swaps |
| Icons coloured through props / using the undefined `--amber` | 37 / 6 |
| Favicon size / auth hero image size | 139 KB / 2.7 MB |
| Sub-44 px targets (feed, desktop) | 48 |
| Horizontal overflow (LGU, 390 px) | +39 px |
