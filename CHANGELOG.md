# Changelog

## 2.4.1 (2027-01-02)

### Fixed
- **Active-chat official giant whale continuity (`src/client.js`, `src/theme.css`)**: Priority-shadowed DSH's official `pixel-whale` layer on `conversation.hero.frame` (`priority: -10`, delegating directly to the host's native `PixelWhale` component via `slots.entries`) so the exact 137-frame monochrome halftone/code giant whale stays seamlessly mounted across Home and active working chats instead of being unmounted when `hero` turns `false`. Added a quiet auto-breach & AI working-state wakeup trigger (`data-tide-whale-trigger`, ignored by `SpaceSky.onClick` so zero fake meteors spawn, and auto-paused when menus/dialogs/selections/reduced-motion are active), with gentle reading-lane masking in active chats.
- **1:1 Home ↔ Active Chat cosmos parity (`src/space.js`, `src/client.js`, `src/theme.css`)**: Eliminated the stark visual drop-off when entering an active conversation by preserving the full Home celestial vault (`720/700` parallax stars, 4 open star clusters, `42/44` first-magnitude diffraction beacons, 5 diagonal Milky Way depth washes, focal constellation captions & top-right coordinates, full-size Moon/Sun with Alabaster Dawn solar corona, 9 pixel ocean shimmer rows, 42 waterline `01` surf-wake droplets, and flanking open-margin breaching mini sci-fi whales) with a softer center reading-lane mask (`0.72`) while retaining 30fps throttling and typing frame yield.

## 2.4.0 (2027-01-01)

### Added
- **Zero-lag GPU starlight effort slider & 1-click Agent Team bolt (`src/models.js`, `src/theme.css`)**: Rebuilt the native model menu card into a compact `216 × 81px` horizontal layout (`min-width: 0` overriding DSH's `240px` floor) with an `18px` full-pill whale-blue starlight capsule, `22px` proud white circular thumb, pure GPU `transform: translate3d` tracking (zero 2D canvas loop, zero React `setState` during drag, zero `MenuSurface._material` backdrop blur over the live starfield), bare top-left `⚡` 1-click direct toggle for Agent Team (matte hollow gray OFF vs vivid glowing solid blue ON; completely hides DSH's nested `[data-slot-item]` Agent Team row via `remote.agentTeams.setEnabled` + `configForms` sync), and top-right `↺` reset-to-default button.
- **Restrained directional breaching mini sci-fi whales (`src/space.js`)**: Added 1–2 lower-horizon open-water lanes where sculpted monochrome `0/1` mini sci-fi whales intermittently emerge, arc in alternating left/right directions with trailing binary micro-droplets, and plunge back beneath pixel waterline ripples — strictly confined near the horizon so the upper constellation vault stays clear.
- **Bi-directional DSH native locale sync (`src/client.js`, `src/models.js`)**: Switching `中文 | EN` in Pixel Tides Settings now syncs directly with DSH's native `locale` service (`ctx.locale.setLocale`), translating the entire host UI (`Into the Unknown`, `Preview`, sidebar, composer, settings, and menus) alongside Pixel Tides, adopting the host locale automatically on fresh installs, preserving host locale on defaults reset, and including a clean Hero headline DOM fallback for older DSH `0.3.x` builds.
- **Single-source dual-theme palettes & inner-loop verification (`src/palettes.js`, `scripts/verify-visual.mjs`)**: Extracted `THEME_PALETTES` into `src/palettes.js` shared between build-time CSS injection (`%%palettes%%`) and runtime `themeDefinition()`, added a reusable Headless Chrome 5-view visual verification harness (`npm run verify:visual`, reproducing real DSH `0.4` wrapper DOM & CSS), added `npm run verify:all` and idempotent `--reinstall` / `--unlink` desktop linker support, and excluded `src/` and `scripts/` from published npm packages.

### Improved
- **Cool platinum-white Alabaster Dawn parity (`src/space.js`, `src/art.js`, `src/theme.css`)**: Upgraded Alabaster Dawn to match Nocturne Tide's celestial richness (700 stars, 44 beacons, platinum-silver morning sun with optical corona, obsidian-ink star atlas) while eliminating all yellow/beige tints across the sky canvas, Settings preview tile, ASCII ripples, and fallback native menus.
- **Core performance & responsiveness audit (`src/constellations88.js`, `src/astrology.js`, `src/space.js`, `src/client.js`, `src/models.js`)**: Converted the 88-constellation catalog to true on-demand lazy loading and removed unused runtime SVG code; added a bounded 16-entry LRU cache on `generateDailyReading()`; memoized `withScaledAlpha()` and cached 128×128 radial halo sprites; capped active-chat sky to 30fps with editable-only typing yield that genuinely halts rAF while typing; scoped `mountHeroChipLayout`'s `MutationObserver` to skip `[data-model-menu]` mutations and measure only on real seat/row changes; slimmed `src/models.js` by ~48%; deduplicated `tide-sector-change` listeners; and improved whale rapid-click interruption (140ms) with `ResizeObserver`-cached patrol width and unmount timer cleanup.

### Fixed
- **DSH `0.4.0-rc.2` re-entrant `theme/change` token wipe (`src/client.js`)**: Deferred theme re-assertion via `queueMicrotask` and embedded full `--tide-*` palette tokens in the injected stylesheet so host `ThemePresenter` can never settle with cleared dark-mode CSS variables.
- **English mode completeness & DSH 0.4 Hero hover (`src/models.js`, `src/theme.css`)**: Prevented localized Chinese host effort labels or native Agent Team titles from leaking into English tooltips/headers, and aligned the remaining Hero workspace button hover rule to `:is([data-phase=hero],[data-content-phase=hero])`.

## 2.3.0 (2026-12-31)

### Added
- **Cross-version DSH resilience (`>=0.3.0-rc.3`)**: Relaxed `engines.dsh` from `^0.3.0-rc.3` to `>=0.3.0-rc.3`, pared `dsh.client.inject` down to the 2 core runtime packages, removed top-level Cordis service locks (`inject: []`), and isolated `theme`, `slots`, `Stream`, and `modelDirectories` with automatic fallbacks (including icon-less `theme.register` retry and inline CSS variable fallback tokens). Verified against DSH Desktop `0.4.0-rc.2`.
- **Poetic dual-theme naming & full ZH/EN bilingual switching**: Renamed themes to **玄夜星潮 / Nocturne Tide** (Pure Black OLED) and **素昼晴汐 / Alabaster Dawn** (Pure White Minimalist), and added an instant **`中文 | EN`** segmented switch in Settings that live-updates Settings, theme tiles, activity overview, voyage milestones, daily constellation inscriptions & 5-factor breakdowns, star tour, sky canvas captions, model slider, and whale status tags.
- **Architectural pixel-matrix effort slider & inline model picker (`src/models.js`)**: Rebuilt the effort slider with a compact `242px` card, `20px` rounded-rect track, `16×20px` thumb, magnetic detent pull, damped spring settle, animated blur-slide level header, default detent tick, 30fps 4-row lavender-violet shimmering pixel matrix at peak effort (with static reduced-motion fallback), and inline non-closing model switcher with borderless search, up to 4 pinned favorites, and `1`–`4` keyboard shortcuts.
- **8 interactive pixel whale tricks (`src/art.js`, `src/client.js`)**: Expanded click reactions from 3 to 8 (`spout`, `hop`, `wag`, `flip` 360° somersault, `dive` plunge & breach, `nuzzle`, `dash`, `sing`), added `star` and `drop` pixel particles matched to each action, anti-repeat selection, and a 5-click combo burst.
- **Native sci-fi monochrome whale & dynamic sky upgrades (`src/space.js`)**: Layered DSH's animated monochrome sci-fi ASCII whale (`canvas[data-home-whale]`) with the upgraded 3-tier starfield by default (`starwhale`), added 4 selectable home background modes (including interactive ASCII star ripples), enlarged and accelerated 7 living parallax constellations with astronomical triangulation chords & rotating alpha reticles, and placed animated `01` binary surf-wake strictly along the lower pixel waterline + ephemeral pointer/click wake.

### Improved
- **Refined left sidebar (`src/theme.css`)**: Added obsidian/alabaster rail depth, architectural curved rim hairline beside the Windows titlebar content frame, frosted-glass `+ 新会话` button, hushed resting nav luminance, clean section dividers, and a signature `2px` whale-blue active indicator bar.
- **Compact welcome stack**: Narrowed the hero stack to `388px` with borderless `3×2` metric pairs (including active `streak`), `7px` heatmap cells, and single-line real-session voyage milestones.
- **Active chat & input polish**: Added typing frame-yield and 60fps sky pacing, subtle top scroll fade mask, minimalist `6px` scrollbars, and restrained `details` / `blockquote` styling.

### Fixed
- **Clipped 14px pixel search icon (`src/art.js`)**: Shifted the pixel magnifying glass outline from coordinate `11` to `10` so `shape-rendering="crispEdges"` no longer collapses right/bottom strokes at `14px` toolbar icon sizes.
- **Sidebar selector persistence (`src/theme.css`)**: Switched sidebar rules from transient `[data-sidebar-animating]` to permanent semantic selectors scoped to expanded state (`:not([class*="_collapsed"])`).

## 2.2.0 (2026-12-26)

### Added
- **Starlight reasoning-effort slider & inline model switcher (`src/models.js`)**: Mounted inside DSH's native model menu (`conversation.input.model.options`, skipping non-continuable subagent sessions). Displays a compact model-name header above a flowing celestial slider with 4-point starlight glints, star stops, and drifting stardust/shimmer tailored to both Pure Black OLED (silver moonlight) and Pure White Minimalist (mist-to-champagne silk) themes. Exposes only the reasoning strengths supported by the active model, shows a transient floating level pill while dragging, and opens an inline grouped/searchable model list so switching models stays inside the card without closing the popover.
- **Working-state celestial glow (`src/space.js`)**: Adds a subtle soft aura and staggered pixel glints around the Moon (cool moonlight in Midnight) and Sun (warm sunlit halo in Dawn) plus gentle focal constellation, starfield, and water-shimmer elevation during active agent states (`thinking` / `reading` / `searching` / `coding`), smoothly fading out at rest and honoring sky visibility, chat brightness, and reduced-motion settings.

### Improved
- **Crisp 2.5px vertical pixel caret (`src/client.js`, `src/theme.css`)**: Replaced the character-obscuring `caret-shape: block` with a clean `2.5px` vertical bar caret that stays solid while typing and automatically falls back to native `caret-shape: bar` during IME composition, range selection, or blur without mutating editor DOM.

### Fixed
- **Long-idle starfield jump (`src/space.js`)**: Switched active-state motion boost from scaling total elapsed time to frame-delta accumulation (`workTime`), eliminating starfield and wave jumps when work starts after a long idle session.

## 2.1.1 (2026-12-25)

### Fixed
- **Ecliptic latitude & daily relevance**: Added true J2000 spherical ecliptic latitude weighting (`eclipticLat` / `eclipticBelt`) so high-latitude polar constellations (e.g. Ursa Minor) no longer falsely match zodiac ecliptic transits. Switched the daily non-repetition window from a 30-day hard blocklist to a 10-day Western Decan cycle with exact calendar birthday Tier 3 protection, keeping daily winners tightly tied to the user's birth date and five factors while guaranteeing zero consecutive-day repeats.
- **Visual foreground/background hierarchy**: Today's focal constellation now clearly commands the right sky vault at every tier (Tier 1/2/3), while companion constellations recede softly into background depth without competing text labels.
- **Tour ↔ Inscription sync**: Touring constellations with `‹ / ›` now previews the active constellation's bilingual inscription, glyph, tier badge, and coordinates in real time alongside the sky canvas.
- **Removed accidental double-click tour**: Double-clicking open sky no longer switches constellations unexpectedly; tour switching is now exclusively controlled via the quiet tour bar.

### Improved
- **Living sensory immersion**: Added gentle non-repeating companion floating/tilting (`constellationFloat`), a subtle pinpoint diagonal Milky Way dust stream, a calm starlight pulse tracing today's focal constellation edges during Agent thinking, and a celebratory focal bloom when a turn finishes.
- **Quiet UI polish**: Reduced visual noise on idle tour controls (borderless low-opacity arrows) and styled the native DSH model selector trigger and menu in a restrained Codex-inspired surface across Pure Black OLED and Pure White Minimalist themes.
- **Clearer factor explanation**: Added a one-line astrological selection rationale (`connectionNote`) at the top of the expanded “解读五因子” panel.

## 2.1.0 (2026-12-24)

### Added
- **Transparent five-factor breakdown**: Click the welcome inscription or “解读五因子” to expand normalized scores, raw contributions, and the reasoning for natal Sun, seasonal longitude, approximate lunar phase, weekday ruler, and element/aspect. Explains when natal data is excluded and labels the model as aesthetic scoring, not measurement or prediction.
- **Discoverable constellation tour**: Previous / next / back-to-today controls on the welcome stack, synchronized with double-click sky browsing through `tide-tour` and `tide-sector-change` events; all controls are keyboard reachable.
- **Heatmap reading aids**: Month labels, a low-to-high legend, a persistent selected cell, click/tap selection, and arrow-key / Home / End navigation. With no explicit selection the latest day is shown.
- **Settings reset**: “恢复默认设置” requires a second click within 3.5 seconds, resets preferences to defaults, and clears the legacy storage key.

### Fixed
- **Range metrics were inconsistent**: `全部 / 30天 / 7天` now scopes peak hour, peak-hour count, workspaces, top workspace, running sessions, and heatmap emphasis, not just session count and active days. “今日” remains global by definition. Out-of-range heatmap cells are dimmed instead of silently counted. Exposed `future` on mapped heatmap cells so keyboard navigation skips future days.
- **Astrology wording overstated precision**: Removed “实时月相 / 实时天象” claims. The lunar phase uses the mean synodic month and an approximate longitude and can differ from real ephemerides by hours; docs now say so.
- **Font bundling was ambiguous**: Documentation now states that only Ark Pixel 12px is bundled; Cinzel, Noto Serif SC, and LXGW WenKai are optional local fonts referenced by name with serif fallbacks.
- **Canvas life cycle**: Pauses the animation loop offscreen via IntersectionObserver and on hidden documents; window blur releases stuck keyboard activity state. Tour controls remain synchronized with the canvas focal star.

### Changed
- **Legibility & accessibility**: Brightened small sky labels/telemetry in both themes (tier-1 label and telemetry now exceed 4.5:1 contrast on their pure backgrounds); inscription became a real keyboard-operable button with `aria-expanded`; heatmap exposes range and today's data; focus outlines added for new controls.
- **Less noisy settings**: Dawn-only canvas option appears only for the white theme; sky detail rows collapse when the sky is disabled; dependent chat-sky brightness hides when chat sky is off; added explanatory hint.
- **Honest docs**: README / English README / third-party notices describe daily focal plus limited companions, the full 88-star tour, last-activity heatmap bucketing, and the optional nature of local typography.

## 2.0.1 (2026-12-24)

### Fixed
- **DSH 0.3.0-rc.5 compatibility**: Widened `engines.dsh` from `0.3.0-rc.3 || 0.3.0-rc.4` to `^0.3.0-rc.3` so DSH 0.3.0-rc.5 no longer rejects the bundle as `incompatible-version`.
- Verified on DSH 0.3.0-rc.5: host plugin fiber active, client slots (`conversation.input.overlay`, `settings.section`) active, `--tide-*` theme tokens registered, and the midnight starfield skin renders after reloading the Web UI.

## 2.0.0 (2026-12-24)

### Changed
- **Dual-Theme Convergence (3 → 2)**: Converged to **Pure Black OLED (`midnight`, default primary theme)** and **Pure White Minimalist (`dawn`)**. Completely removed the Dusk (`ink`) theme, variables, selectors, and previews.
- **Pure White Minimalist Palette Discipline**: Removed all high-saturation bright blue accents from UI tokens, heatmap cells, focus borders, and sky canvas so the pixel **Blue Whale** stands as the sole vivid color accent.
- **Pure Western Astronomical & Astrological Engine (`src/astrology.js`)**: Completely removed `lunar-javascript`, Chinese BaZi, WuXing, lunar calendar, and fortune-telling rank/Yi-Ji copy. Replaced with a zero-randomness, 100-point 5-factor Western engine driven by Natal Sun Sign (birth month/day), Seasonal Zodiac transit & midnight meridian, real-time synodic Lunar Phase (`New` / `Waxing` / `Full` / `Waning`), Chaldean weekday Planetary Ruler, and Western Elements + Major Ptolemaic Aspects.
- **Daily Refreshed 3-Tier Living Starfield (`src/space.js`)**: Removed all large circular astrolabe rings and outer frames. Every day refreshes to a distinct birth-date-driven daily constellation (zero repeats within a synodic lunation and zero consecutive-day repeats across the entire year) rendered continuously in the focal sky vault at its authentic visual tier (Tier 1 Ordinary / Tier 2 Zodiac / Tier 3 Natal resonance peak), surrounded by dynamically refreshed daily companions with distinct magnitude sizing, color temperatures, optical crosshair diffraction spikes, gradually fading constellation lines, sparse stardust, phased breathing, gentle celestial drift, and thinking-state sensory attunement.
- **100 Unique Bilingual Inscriptions & SIL OFL Typography (`src/inscriptions.js`)**: Added unique restrained Chinese & English short inscriptions for all 88 IAU constellations plus 12 elevated Tier 3 natal inscriptions, ultra-thin monochrome SVG constellation glyphs, and customizable SIL OFL CSS font variables (`Cinzel` for Latin, `Noto Serif SC` 200–900 default with `LXGW WenKai` switch in Settings).

### Preserved
- Overall welcome page layout, pixel Sun & Moon, pixel water shimmer & reflection, 32×24 interactive pixel Blue Whale (5 accessories, 9 Agent states, WAAPI reactions), and 26-week (182-day) real session heatmap.

## 1.0.0 (2026-12-19)

### Added
- Initial release with 88 modern IAU constellations, 26-week real session heatmap, interactive 32×24 pixel whale, and bundled Ark Pixel Font.
