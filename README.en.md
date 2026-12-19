<div align="center">

<img src="whale.svg" width="68" alt="Pixel Tides Pixel Whale" />

# Pixel Tides

**A retro pixel-astronomy theme for DeepSeek Harness with 3 day-to-night themes, all 88 IAU constellations, local Chinese calendar fortune, and an interactive pixel whale.**

[简体中文](README.md) · English

<p align="center">
  <img src="https://img.shields.io/badge/License-MIT-2ea44f?style=for-the-badge" alt="License: MIT" />
  <img src="https://img.shields.io/badge/DSH-0.3.0--rc.3%20%7C%20rc.4-4D6BFE?style=for-the-badge" alt="DeepSeek Harness" />
  <img src="https://img.shields.io/badge/IAU%20Constellations-88-18181b?style=for-the-badge" alt="88 Modern Constellations" />
  <img src="https://img.shields.io/badge/100%25%20Local-0%20Token-c97c42?style=for-the-badge" alt="100% Local Zero Token" />
</p>

[Installation](#installation) · [Three Themes](#three-day-to-night-themes) · [Daily Star & Calendar](#daily-star--chinese-calendar) · [Settings](#settings) · [Licenses](#licenses--credits)

</div>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/midnight.png" />
    <source media="(prefers-color-scheme: light)" srcset="docs/screenshots/dawn.png" />
    <img src="docs/screenshots/midnight.png" width="1100" alt="Pixel Tides Preview" />
  </picture>
</p>

> [!TIP]
> 100% offline and local — zero external AI API calls, zero extra Token cost, and zero network telemetry.

---

## Installation

Supports DeepSeek Harness Desktop `0.3.0-rc.3` / `0.3.0-rc.4` with Node.js `>= 18`.

```bash
git clone https://github.com/diyun7e7q/dsh-pixel-tides.git
cd dsh-pixel-tides
npm run link:desktop
```

Restart **DeepSeek Harness** completely to apply. To uninstall cleanly and restore your desktop profile:

```bash
npm run unlink:desktop
```

You can also download the pre-packed `dsh-pixel-tides-1.0.0.tgz` (726 KB, self-contained) from [Releases](https://github.com/diyun7e7q/dsh-pixel-tides/releases).

---

## Three Day-to-Night Themes

All three themes share the exact same layout and daily star engine, shifting purely through design tokens across **Morning → Dusk → Midnight** — free of heavy cards, neon glows, gradients, or cliché AI sparkles.

| Theme | Mood | Palette |
| --- | --- | --- |
| **Dawn** | `08:00` Clear Morning | Pure white `#ffffff` · cool morning-mist sidebar `#f4f7fb` · silver-gray dotted orbits · high golden pixel sun |
| **Dusk** | `18:30` Golden Hour | Warm charcoal `#241f1e` · low-horizon layered orange-gold pixel sunset & water reflection · warm amber orbits |
| **Midnight** | `00:00` Pure Starfield | True OLED `#000000` · crisp white pixel stars & crescent moon · DeepSeek blue whale as the lone color accent |

<table>
  <tr>
    <td width="50%" align="center"><img src="docs/screenshots/dawn.png" alt="Dawn" /><br/><b>Dawn · 08:00</b></td>
    <td width="50%" align="center"><img src="docs/screenshots/dusk.png" alt="Dusk" /><br/><b>Dusk · 18:30</b></td>
  </tr>
  <tr>
    <td width="50%" align="center"><img src="docs/screenshots/midnight.png" alt="Midnight" /><br/><b>Midnight · 00:00</b></td>
    <td width="50%" align="center"><img src="docs/screenshots/chat.png" alt="Active Chat" /><br/><b>Active Chat · Parallax Sky</b></td>
  </tr>
</table>

---

## Daily Star & Chinese Calendar

- **All 88 Modern IAU Constellations**: Real J2000 coordinates and stick figures derived from `ofrohn/d3-celestial` (BSD-3-Clause), stereographically projected per constellation.
- **Synchronized Welcome & Live Sky**: Your daily constellation renders as an animated pixel SVG star chart under the slimmed activity heatmap and simultaneously appears inside the live rotating astrolabe background. Automatically hidden once you enter an active chat. Double-click empty sky to browse across all 88 constellations.
- **Optional Local BaZi Calendar Engine**: Powered offline by `lunar-javascript` (MIT), properly handling Gregorian/Lunar dates, leap months, exact `LiChun` & 24 Solar Term transitions, birthplace timezones, and a strict 3-pillar mode when birth hour is unknown (never fabricates a birth hour).
- **Deterministic & Rare Visual Easter Eggs**: Consistent all day across restarts, refreshes at local midnight, cycles all 88 constellations without repeats, and occasionally spawns fictional pixel sky events (meteor shower, pixel comet, solar/lunar eclipse).

> [!NOTE]
> All birth information stays strictly in local `localStorage` and can be edited or cleared at any time. Daily readings are strictly for cultural and visual enjoyment — never for health, financial, or major life decisions.

---

## Settings & Development

Open **Settings → 像素皮肤** to switch themes, configure optional birth info, dress the 32×24 pixel whale (5 accessories, free-swim patrol, 9 live Agent states), tune sky density/brightness, or enable reduced-motion / eco mode.

```bash
npm run build        # Build self-contained client.js
npm test             # Run all 9 Node unit test suites
npm run check:desktop
```

---

## Licenses & Credits

- Code: **[MIT License](LICENSE)** © 2026 [diyun7e7q](https://github.com/diyun7e7q)
- Pixel Font: [Ark Pixel Font](https://github.com/TakWolf/ark-pixel-font) (SIL OFL 1.1, see [ArkPixel-OFL.txt](ArkPixel-OFL.txt))
- Calendar Engine: [lunar-javascript](https://github.com/6tail/lunar-javascript) v1.7.9 (MIT)
- 88 Constellations Data: [ofrohn/d3-celestial](https://github.com/ofrohn/d3-celestial) (BSD 3-Clause)
- **Primary Inspiration & Credits**: Homepage layout architecture, 32×24 pixel whale interactive reaction choreography (spout / hop / wag), and README presentation style are inspired by and adapted with gratitude from **[zkforge/dsh-claude-desktop-theme](https://github.com/zkforge/dsh-claude-desktop-theme)** (MIT License, Copyright © 2026 zkforge).
- Full notices in [THIRD_PARTY_LICENSES.txt](THIRD_PARTY_LICENSES.txt)
