<div align="center">

<img src="whale.svg" width="68" alt="Pixel Tides 像素小鲸鱼" />

# Pixel Tides v2.4

**为 DeepSeek Harness 打造「玄夜星潮 / 素昼晴汐」双极简主题、宿主级中英双向同步、科幻黑白巨鲸 × 跃浪小鲸鱼 × 三级星座星海、零卡顿星光胶囊拖条（一键 `⚡` 智能体团队协作）与 8 动作互动小鲸鱼**

简体中文 · [English](README.en.md)

<p align="center">
  <img src="https://img.shields.io/badge/Version-2.4.0-14171c?style=for-the-badge" alt="Version 2.4.0" />
  <img src="https://img.shields.io/badge/License-MIT-2ea44f?style=for-the-badge" alt="License: MIT" />
  <img src="https://img.shields.io/badge/DSH-%3E%3D0.3.0--rc.3-4D6BFE?style=for-the-badge" alt="DeepSeek Harness >=0.3.0-rc.3" />
  <img src="https://img.shields.io/badge/IAU%20Constellations-88-18181b?style=for-the-badge" alt="88 Modern Constellations" />
  <img src="https://img.shields.io/badge/100%25%20Local-0%20Token-525a66?style=for-the-badge" alt="100% Local Zero Token" />
</p>

[快速安装](#快速安装) · [双极简主题](#双极简主题) · [西方风格选星模型与三级星座星海](#西方风格选星模型与三级星座星海) · [铭文与字体排版](#铭文与字体排版) · [开发与测试](#开发与测试) · [许可与致谢](#许可与致谢)

</div>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/midnight.png" />
    <source media="(prefers-color-scheme: light)" srcset="docs/screenshots/dawn.png" />
    <img src="docs/screenshots/midnight.png" width="1100" alt="Pixel Tides 预览：纯黑 OLED 与纯白极简双主题（v2.0 界面截图）" />
  </picture>
</p>

> [!TIP]
> 100% 本地离线计算与渲染，无外部网络请求、无 AI Token 消耗。保留 26 周真实会话热力图（每格按该会话最后活动日归档）、像素日月、水波纹倒影与 32×24 像素小鲸鱼互动底座。

---

## 快速安装

适配 DeepSeek Harness Desktop `>=0.3.0-rc.3`（跨版本抗脆弱加载，已在 `0.3.0-rc.5` 与 `0.4.0-rc.2` 验证），需要 Node.js `>= 18`。

```bash
git clone https://github.com/diyun7e7q/dsh-pixel-tides.git
cd dsh-pixel-tides
npm run link:desktop
```

安装完成后**完全退出并重启 DeepSeek Harness** 即可生效。如需随时干净卸载并还原桌面配置：

```bash
npm run unlink:desktop
```

---

## 双极简主题与宿主级中英同步

收敛为两套克制的纯色极简主题，支持在「设置 -> 像素皮肤」顶栏通过 **`中文 | EN`** 一键与宿主 DSH 双向同步完整中英文界面（连同首页标题 `探索未至之境 / Into the Unknown`、侧边栏、输入框与菜单一并切换，兼容旧版 DSH 0.3 DOM 兜底）：

| 主题 | 定位 | 视觉层级要点 |
| --- | --- | --- |
| **玄夜星潮 · Nocturne Tide**（默认主主题） | `#000000` 纯粹暗夜星海 | 叠加宿主黑白科幻巨鲸、低空海平面交替跃浪 `0/1` 小鲸鱼与高密度 3 层视差星海、7 座流动星座与水岸 `01` 字节浪花；像素月牙与水面倒影、紧凑 3×2 概览、蓝鲸与左侧边栏 2px 鲸蓝指示条遥相呼应 |
| **素昼晴汐 · Alabaster Dawn** | `#ffffff` 冷银墨韵纯白空间 | 全界面零发黄、零高饱和杂色，**仅保留像素蓝鲸与选中指示条为克制色彩锚点**；700 颗墨黑/银灰星点、44 颗十字亮星、冷铂银像素太阳与柔银日冕，普通/黄道/本命星座以墨黑星核与冷银星晕分层呈现 |

---

## 西方风格选星模型与三级星座星海

### 1. 五因子每日选星评分（`src/astrology.js`）

这套模型用带西方占星意象的确定性规则为每日主星评分，同一日期与设置下可复现，不抽随机数。它是主题审美玩法，**不是天文测量、占星咨询或运势预测**：

1. **用户太阳本命星座（25 分）**：在设置中填写出生月日即可计算回归黄道本命太阳宫与本命黄经；未设置时自动归一其余四项权重。
2. **当季黄道与子夜中天（20 分）**：用低精度太阳黄经公式估算当季黄道宫与子夜中天扇区，精度足以驱动视觉主题，不等同于历书星历。
3. **当日月相与月宫（20 分）**：以 `29.53058867` 天平均朔望月与太阳黄经近似估算 `New / Waxing / Full / Waning` 及月宫。它是当日固定快照，未做月球轨道周期项修正，朔望时刻与实际天象可能相差数小时，不能用于航海、观测或择时。
4. **当日星期守护星（18 分）**：古典七曜守护星（Sun / Moon / Mars / Mercury / Jupiter / Venus / Saturn）本垣与元素亲和。
5. **四元素与托勒密主相位（17 分）**：火 / 土 / 风 / 水能量场点乘，叠加合相 `0°`、六分相 `60°`、四分相 `90°`、三分相 `120°`、对分相 `180°` 容许度加权。

- 在首页点击铭文卡片或「解读五因子」，可展开当日主星的五项原始分、归一化上限与判定依据；未设置出生月日时，「本命太阳」明确标为未计入。

### 2. 逐日刷新与三级视觉层级（`src/space.js`）

每天根据出生月日与五因子评分**刷新不同的每日主星座**（西方十度旬度周期约 10 天内零重复、全年零连续重复，且生日当天固定守护本命太阳星座），并动态刷新少量周边伴星；全部 88 座星座都在星表与巡游序列中，但单帧只突出呈现今日主星与柔和远景伴星，并非 88 座同时出现在屏幕上。主星持续点亮在画布星场中呼吸流动，思考态会有一缕星光沿主星连线缓流，并具备三级视觉差异：

- **Tier 1 普通星座（其余 76 座）**：精致微星等、雾银灰/霜白渐隐连线与稀疏星尘，安静耐看。
- **Tier 2 黄道 12 星座**：清晰星等、中长十字星芒、冷墨石板灰/浅银光晕与渐隐连线。
- **Tier 3 本命星座**：在每月本命共振峰值日推算命中时，以最高层级登临主焦位——锐利十字星芒、香槟金/银双层光晕、流动星尘与专属本命铭文。

### 3. 巡游、键盘与阅读体验

- 首页铭文下方提供克制的「巡游星海」上一座 / 下一座按钮（静止时自动弱化，双击空白不再误切）；巡游时左侧铭文会同步预览对应星座，并可一键「回到今日」。键盘 `Tab` 可聚焦按钮、铭文和热力图，`Enter` / `空格` 展开解读，方向键在热力图中逐日移动，`Home` / `End` 跳到首尾。
- 伴星在远景中保持轻微自然的慢速漂浮与微倾，不抢主星焦点；Agent 工作态下日月会浮现柔和工作光晕与像素星闪，且长时间待机后切换状态星海不跳位。
- 底部原生模型按钮弹出紧凑 `216 × 81px` 双主题**零卡顿星光胶囊推理强度拖条**（仅显示当前模型实际支持的推理档位，纯 GPU `translate3d` 位移、鲸蓝液态星点填充配 `22px` 纯白立体圆球，无全屏模糊与拖拽卡顿）；左上角无框 `⚡` 一键直接开关**智能体团队协作**（关闭纯灰空心 / 开启亮蓝实心，并隐藏多余底行），右上角 `↺` 一键恢复默认强度，点击居中模型名可在卡片内直接搜索切换模型与置顶 4 个常用模型（支持 `1`–`4` 快捷键）；输入框采用不遮挡文字的 `2.5px` 像素竖线光标，中文输入法拼字时自动回退原生光标；点击小鲸鱼支持 8 种像素互动动作与 5 连击彩蛋。
- 活动概览的「全部 / 30天 / 7天」现在统一约束会话数、活跃天、高峰时段、常用工作区、运行中数量与热力图高亮；「今日」始终表示今天。热力图每格仍按会话最后活动日归档，这是 v1 以来的既有口径。
- 星场离屏或窗口隐藏时暂停重绘；窗口失焦会释放按键状态；「低性能模式」与「减少动画」保持可用。

---

## 铭文与字体排版

- **100 组独立双语短铭文**：76 座普通星座 + 12 座黄道星座 + 12 组本命级专属铭文，语气随三级递进，自然放置于 26 周热力图下方留白区域，绝不遮挡日月、水波纹、蓝鲸与热力图。
- **极简单色星座符号**：自绘超细线条 SVG 符号，避免系统彩色 Emoji 破坏画面统一感。
- **字体随包与可选回退**：
  - 随插件分发并内嵌的只有 **方舟像素字体 Ark Pixel 12px**（SIL OFL 1.1），用于像素界面与内置字体按钮。
  - 拉丁星名默认引用本机 `Cinzel`，中文铭文默认引用本机 `Noto Serif SC`，可切换为本机 `LXGW WenKai`。这三款字体**没有随包分发**；未安装时会分别回退到 Georgia / 系统宋体或楷体等衬线字体，所以不同机器上的铭文观感可能不同。若要对所有用户一致呈现，需要另行安装这些字体，或后续把它们打包进插件（会显著增大体积并需附带对应 OFL 文本）。

---

## 开发与测试

零外部打包框架，原生 Node.js 构建单文件自包含产物：

```bash
# 构建单文件浏览器插件产物 client.js
npm run build

# 构建并运行完整单元测试（27 项覆盖选星、缓存、懒加载、双主题、中英双向同步、拖条、DSH 0.3/0.4 兼容与装卸回环）
npm run verify:all

# 生成 5 视角双主题视觉回归截图
npm run verify:visual

# 检查或干净重装本机桌面端软链
npm run check:desktop
npm run reinstall:desktop
```

---

## 许可与致谢

- 代码许可：**[MIT License](LICENSE)** © 2026 [diyun7e7q](https://github.com/diyun7e7q)
- 像素字体：[Ark Pixel Font 方舟像素字体](https://github.com/TakWolf/ark-pixel-font)（SIL OFL 1.1）
- 88 星座数据：[ofrohn/d3-celestial](https://github.com/ofrohn/d3-celestial)（BSD 3-Clause）
- 仅在 CSS 中按名称引用的可选本机字体：Cinzel / Noto Serif SC / LXGW WenKai（SIL OFL 1.1，未随包分发）
- 布局、像素鲸鱼互动与字符波纹灵感致谢：[zkforge/dsh-claude-desktop-theme](https://github.com/zkforge/dsh-claude-desktop-theme)（MIT）
- 推理强度滑块磁吸物理与像素流光矩阵参考致谢：[zanwei/claude-model-selector](https://github.com/zanwei/claude-model-selector)（MIT）
- 完整声明见 [THIRD_PARTY_LICENSES.txt](THIRD_PARTY_LICENSES.txt)。
