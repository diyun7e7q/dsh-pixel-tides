<div align="center">

<img src="whale.svg" width="68" alt="Pixel Tides Pixel Whale" />

# Pixel Tides v2.4

**Nocturne Tide (Pure Black OLED) & cool platinum-white Alabaster Dawn themes for DeepSeek Harness — with bi-directional host ZH/EN locale sync, 3-tier 88-constellation starfield with breaching mini sci-fi whales, zero-lag GPU starlight effort slider with 1-click Agent Team bolt, and 8-trick interactive pixel whale.**

[简体中文](README.md) · English

<p align="center">
  <img src="https://img.shields.io/badge/Version-2.4.0-14171c?style=for-the-badge" alt="Version 2.4.0" />
  <img src="https://img.shields.io/badge/License-MIT-2ea44f?style=for-the-badge" alt="License: MIT" />
  <img src="https://img.shields.io/badge/DSH-%3E%3D0.3.0--rc.3-4D6BFE?style=for-the-badge" alt="DeepSeek Harness >=0.3.0-rc.3" />
  <img src="https://img.shields.io/badge/IAU%20Constellations-88-18181b?style=for-the-badge" alt="88 Modern Constellations" />
</p>

</div>

> [!TIP]
> 100% offline and local — zero external network requests, zero extra Token cost. Includes instant **中文 / EN** switching in Settings, 26-week session heatmap with active streak & voyage milestones, pixel Sun/Moon, waterline `01` surf wake, and a 32×24 interactive blue whale with 8 pixel tricks.

Requires DeepSeek Harness Desktop `>=0.3.0-rc.3` (cross-version resilient loader verified on `0.3.0-rc.5` and `0.4.0-rc.2`) and Node.js `>= 18`.

## Dual Minimalist Themes & Host Locale Sync

Switching **中文 | EN** in Settings syncs bi-directionally with DeepSeek Harness's native `locale` service (translating the full host UI including *Into the Unknown*, *Preview*, sidebar, composer, and menus, with a clean DOM fallback for DSH `0.3.x`).

- **Nocturne Tide (`midnight`, default)**: True `#000000` OLED canvas layering DSH's animated monochrome sci-fi whale and intermittent horizon-breaching `0/1` mini whales with a lush 3-tier parallax starfield, 7 cruising constellations, waterline `01` binary surf wake, and a refined obsidian sidebar anchored by a `2px` whale-blue active bar.
- **Alabaster Dawn (`dawn`)**: Pure `#ffffff` cool platinum-silver & obsidian-ink minimalist canvas with zero yellow cast — matching Nocturne Tide's starfield richness (700 stars, 44 beacons, platinum-silver morning sun with optical corona) while keeping the pixel **Blue Whale** and restrained active indicators as the sole color accents.

## Western-Themed Daily Scoring & 3-Tier Starfield

- **A deterministic aesthetic model, not astronomy or fortune-telling**: Five factors (100 pts): natal Sun sign from birth month/day (25), an approximate seasonal solar longitude and midnight meridian (20), lunar phase and moon sign estimated from the mean synodic month (20), Chaldean weekday ruler (18), and Western Elements plus major aspects (17). Lunar estimates omit periodic corrections and can differ from actual phases by hours; the score only chooses the daily theme constellation. Click the inscription card or **5 Factors** on the welcome page to inspect the factor breakdown.
- **Daily Refresh & 3-Tier Visual Hierarchy**: Every day refreshes to a distinct constellation (zero consecutive-day repeats across all 365 days; zero repeats within a ~10-day Western Decan, with exact birthday protection for your Natal Sun Sign) at Tier 1, Tier 2 (zodiac), or Tier 3 (natal resonance peak). Today's focal constellation leads the open sky while gently floating companions recede softly into the background, and active agent states gently illuminate the Moon/Sun and focal star without long-idle starfield jumps. Use the quiet prev/next tour controls to browse all 88 constellations (live-synced with the inscription plaque) and **Today** to return; double-clicking empty sky no longer switches constellations. The canvas pauses offscreen or when hidden, and the composer uses a crisp `2.5px` vertical pixel caret that hands back to the native bar caret during IME composition.
- **100 Unique Bilingual Inscriptions & Optional Local Typography**: Only Ark Pixel 12px is bundled. Latin titles and Chinese inscriptions prefer locally installed `Cinzel`, `Noto Serif SC`, or `LXGW WenKai` via CSS variables and fall back to system serif fonts when absent; those three fonts are not distributed with the plugin.
- **Reading comfort**: The activity range tabs now consistently scope session count, active days, peak hour, top workspace, running count, and heatmap emphasis. The heatmap supports keyboard navigation and persistent selection; reduced-motion and low-power settings remain available, and Settings can restore all defaults with a two-step confirmation.

- **Zero-Lag Starlight Effort Slider & 1-Click Agent Team**: Clicking the native model trigger opens a sleek `216 × 81px` horizontal card with an `18px` full-pill whale-blue starlight track and `22px` proud white circular thumb driven purely by GPU `transform: translate3d` (zero canvas loop, zero backdrop-filter blur over the starfield, zero React re-renders during drag), a bare top-left `⚡` 1-click toggle for Agent Team (hollow matte gray OFF vs bright glowing solid blue ON, hiding the redundant bottom native row), a top-right `↺` reset-to-default icon, and an inline non-closing model picker with search, pinned favorites, and `1`–`4` shortcuts.
- **Core Performance & Clean Lifecycle**: Lazy-loaded 88-constellation catalog, bounded 16-entry daily astrology LRU cache, memoized radial halo sprites, 30fps quiet chat cap, editable-only typing frame yield, microtask-deferred `theme/change` safety for DSH `0.4.x`, and clean idempotent desktop linking.

## Development & Tests

```bash
npm run verify:all        # Build client.js & run full 27-test suite
npm run verify:visual     # Render 5 dual-theme visual snapshots via Headless Chrome
npm run link:desktop      # Link into DeepSeek Harness Desktop
npm run reinstall:desktop # Cleanly relink Desktop profile
```

## Licenses & Credits

- Code: **[MIT License](LICENSE)** © 2026 [diyun7e7q](https://github.com/diyun7e7q)
- Fonts & Data: Ark Pixel Font (SIL OFL 1.1), `ofrohn/d3-celestial` (BSD 3-Clause), Cinzel / Noto Serif SC / LXGW WenKai (SIL OFL 1.1), layout/whale/ripple inspiration from `zkforge/dsh-claude-desktop-theme` (MIT), and effort slider physics & pixel-flow field adapted from `zanwei/claude-model-selector` (MIT). See [THIRD_PARTY_LICENSES.txt](THIRD_PARTY_LICENSES.txt).
