<div align="center">

<img src="whale.svg" width="68" alt="Pixel Tides Pixel Whale" />

# Pixel Tides v2.4.1

**Nocturne Tide (Pure Black OLED) & cool platinum-white Alabaster Dawn themes for DeepSeek Harness — with bi-directional host ZH/EN locale sync, 1:1 Home & active-chat cosmos reusing DSH's official sci-fi giant whale + breaching `0/1` mini whales, zero-lag GPU starlight effort slider with 1-click `⚡` Agent Team bolt, and an 8-trick interactive pixel whale.**

[简体中文](README.md) · English

<p align="center">
  <img src="https://img.shields.io/badge/Version-2.4.1-14171c?style=for-the-badge" alt="Version 2.4.1" />
  <img src="https://img.shields.io/badge/License-MIT-2ea44f?style=for-the-badge" alt="License: MIT" />
  <img src="https://img.shields.io/badge/DSH-%3E%3D0.3.0--rc.3-4D6BFE?style=for-the-badge" alt="DeepSeek Harness >=0.3.0-rc.3" />
  <img src="https://img.shields.io/badge/IAU%20Constellations-88-18181b?style=for-the-badge" alt="88 Modern Constellations" />
  <img src="https://img.shields.io/badge/100%25%20Local-0%20Token-525a66?style=for-the-badge" alt="100% Local Zero Token" />
</p>

[Quick Install](#quick-install) · [Dual Themes & Host Locale Sync](#dual-minimalist-themes--host-locale-sync) · [Effort Slider & Interactions](#zero-lag-starlight-slider--interactions) · [Daily Scoring & 3-Tier Starfield](#western-themed-daily-scoring--3-tier-starfield) · [Development](#development--tests) · [Licenses](#licenses--credits)

</div>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/midnight.png" />
    <source media="(prefers-color-scheme: light)" srcset="docs/screenshots/dawn.png" />
    <img src="docs/screenshots/dawn.png" width="1100" alt="Pixel Tides v2.4 Hero Preview: Nocturne Tide & Alabaster Dawn" />
  </picture>
</p>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/widgets-midnight.png" />
    <source media="(prefers-color-scheme: light)" srcset="docs/screenshots/widgets-dawn.png" />
    <img src="docs/screenshots/widgets-dawn.png" width="960" alt="Pixel Tides v2.4 Zero-Lag Starlight Effort Slider, 1-Click Agent Team Bolt, and Settings" />
  </picture>
</p>

> [!TIP]
> 100% offline and local — zero external network requests, zero extra Token cost. Includes bi-directional **中文 / EN** host locale sync, 26-week session heatmap with active streak & voyage milestones, pixel Sun/Moon, waterline `01` surf wake, breaching mini sci-fi whales, and a 32×24 interactive blue whale with 8 pixel tricks.

---

## Quick Install

Requires DeepSeek Harness Desktop `>=0.3.0-rc.3` (cross-version resilient loader verified on `0.3.0-rc.5` and `0.4.0-rc.2`) and Node.js `>= 18`.

```bash
git clone https://github.com/diyun7e7q/dsh-pixel-tides.git
cd dsh-pixel-tides
npm run link:desktop
```

Quit DeepSeek Harness completely (including from the Windows system tray) and reopen it after installation. Once loaded, subsequent JS/CSS updates apply with `Ctrl+R`.

```bash
npm run reinstall:desktop # Rebuild and cleanly relink Desktop profile
npm run unlink:desktop    # Cleanly unlink and restore original Desktop config
```

---

## Dual Minimalist Themes & Host Locale Sync

Driven by a single-source palette module (`src/palettes.js`) shared between build-time CSS and runtime theme registration (with microtask-deferred `theme/change` safety for DSH `0.4.x`). Switching **中文 | EN** in Settings syncs bi-directionally with DeepSeek Harness's native `locale` service (translating the full host UI including *Into the Unknown*, *Preview*, sidebar, composer, and menus, with a clean Hero DOM fallback for DSH `0.3.x`; resetting plugin defaults preserves the active host locale):

- **Nocturne Tide (`midnight`, default)**: True `#000000` OLED canvas layering DSH's animated monochrome sci-fi whale, intermittent lower-horizon breaching `0/1` mini whales, a 720-star 3-tier parallax starfield, 7 cruising constellations, waterline `01` binary surf wake, and a refined obsidian sidebar anchored by a `2px` whale-blue active bar.
- **Alabaster Dawn (`dawn`)**: Pure `#ffffff` cool platinum-silver & obsidian-ink minimalist canvas with zero yellow cast — matching Nocturne Tide's celestial richness (700 stars, 44 beacons, cool platinum-silver morning sun with optical corona) while keeping the pixel **Blue Whale** and restrained active indicators as the sole color accents.

---

## Zero-Lag Starlight Slider & Interactions

- **Zero-Lag Starlight Effort Slider (`src/models.js`)**: Clicking the native model trigger opens a compact `216 × 81px` horizontal card (overriding DSH's `240px` minimum width and disabling `MenuSurface`'s hidden `_material` blur layer over the live starfield) exposing only reasoning levels actually supported by the active model. An `18px` whale-blue full-pill starlight capsule and `22px` proud white circular orb track purely via GPU `transform: translate3d` and direct DOM updates — zero 2D canvas loop, zero React re-renders during drag, and zero layout thrashing.
- **1-Click `⚡` Agent Team Bolt & `↺` Default Reset**: Top-left bare lightning bolt toggles Agent Team directly in one click (**hollow matte gray OFF vs bright glowing solid blue ON**, completely hiding DSH's nested bottom Agent Team row); top-right `↺` restores the default effort; clicking the centered model name opens an inline non-closing model picker with search, up to 4 pinned favorites, and `1`–`4` shortcuts.
- **8-Trick Interactive Pixel Whale (`src/art.js`)**: Supports 5 pixel accessories, 9 live Agent status badges, composer-edge free swim, 8 anti-repeat click tricks (`spout`, `hop`, `wag`, `flip`, `dive`, `nuzzle`, `dash`, `sing`) with 140ms rapid-click chaining, and a 5-click combo burst.
- **Crisp Input & Activity Reading**: Uses a `2.5px` vertical bar caret that hands back to the native bar caret during IME composition, top scroll fade masks, `6px` scrollbars, and a compact `3×2` activity overview + 26-week keyboard-navigable heatmap (`All / 30d / 7d` scoping every derived metric consistently).

---

## Western-Themed Daily Scoring & 3-Tier Starfield

- **Deterministic Aesthetic Model (Not Astronomy or Fortune-Telling)**: Five computable factors (100 pts, cached in a 16-entry LRU): natal Sun sign from birth month/day (25), seasonal solar longitude & midnight meridian with true spherical ecliptic latitude weighting (20), approximate lunar phase & moon sign from the mean synodic month (20), Chaldean weekday ruler (18), and Western Elements + major Ptolemaic aspects (17). Lunar estimates omit periodic corrections and can differ from actual ephemerides by hours. Click the inscription plaque or **5 Factors** on Home to inspect the full breakdown.
- **Daily Refresh & 88-Constellation Tour**: Refreshes daily across a ~10-day Western Decan cycle (zero consecutive-day repeats all year; exact birthday Tier 3 protection for your Natal Sun Sign) across Tier 1 (deep sky), Tier 2 (zodiac), and Tier 3 (natal resonance peak). The 88-constellation catalog lazy-loads on demand; use the quiet prev/next **Star Tour** controls to browse all 88 constellations live-synced with the inscription plaque, and **Today** to return.
- **100 Bilingual Inscriptions & Optional Local Typography**: Only **Ark Pixel 12px** (SIL OFL 1.1) is bundled. Latin titles and Chinese inscriptions reference locally installed `Cinzel`, `Noto Serif SC`, or `LXGW WenKai` and fall back gracefully to system serif fonts when absent.
- **1:1 Home & Active-Chat Cosmos + Official Giant Whale**: Priority-shadows DSH's official `pixel-whale` layer on `conversation.hero.frame` so the exact same 137-frame monochrome halftone/code giant whale stays seamlessly mounted across Home and active working chats (with silent auto-breach & AI working-state wakeup), paired with the full celestial vault (`720/700` stars, 4 clusters, `42/44` crosshair beacons, 5 Milky Way washes, 42 waterline `01` surf droplets, Dawn solar corona, and flanking open-margin breaching mini sci-fi whales) softly feathered behind the center reading column.
- **Performance Discipline**: Offscreen-cached halo sprites, 30fps active-chat cap, editable-only typing frame yield that halts rAF while typing, automatic pause offscreen or when hidden, plus **Reduce motion** and **Low-power mode** toggles.

---

## Development & Tests

```bash
npm run build             # Build self-contained client.js
npm run verify:all        # Build client.js & run full 28-test suite
npm run verify:visual     # Render 5 dual-theme 2× visual snapshots via Headless Chrome
npm run check:desktop     # Check Desktop profile symlink status
npm run reinstall:desktop # Cleanly relink Desktop profile
```

---

## Licenses & Credits

- Code: **[MIT License](LICENSE)** © 2026 [diyun7e7q](https://github.com/diyun7e7q)
- Fonts & Data: Ark Pixel Font (SIL OFL 1.1), `ofrohn/d3-celestial` (BSD 3-Clause), optional local CSS font stacks Cinzel / Noto Serif SC / LXGW WenKai (SIL OFL 1.1).
- Inspiration & Physics: layout, pixel whale interactions & character ripples inspired by [zkforge/dsh-claude-desktop-theme](https://github.com/zkforge/dsh-claude-desktop-theme) (MIT); magnetic detent slider feel adapted from [zanwei/claude-model-selector](https://github.com/zanwei/claude-model-selector) (MIT). See [THIRD_PARTY_LICENSES.txt](THIRD_PARTY_LICENSES.txt).
