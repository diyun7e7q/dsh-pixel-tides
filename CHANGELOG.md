# Changelog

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
