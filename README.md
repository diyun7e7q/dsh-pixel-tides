<div align="center">

<img src="whale.svg" width="68" alt="Pixel Tides 像素小鲸鱼" />

# Pixel Tides v2.4.1

**为 DeepSeek Harness 打造「玄夜星潮 / 素昼晴汐」双极简主题、宿主级中英双向同步、首页与对话页 1:1 统一科幻黑白巨鲸 × 跃浪 `0/1` 小鲸鱼 × 88 星座三级星海、零卡顿 GPU 星光胶囊拖条（一键 `⚡` 智能体团队协作）与 8 动作互动像素小鲸鱼**

简体中文 · [English](README.en.md)

<p align="center">
  <img src="https://img.shields.io/badge/Version-2.4.1-14171c?style=for-the-badge" alt="Version 2.4.1" />
  <img src="https://img.shields.io/badge/License-MIT-2ea44f?style=for-the-badge" alt="License: MIT" />
  <img src="https://img.shields.io/badge/DSH-%3E%3D0.3.0--rc.3-4D6BFE?style=for-the-badge" alt="DeepSeek Harness >=0.3.0-rc.3" />
  <img src="https://img.shields.io/badge/IAU%20Constellations-88-18181b?style=for-the-badge" alt="88 Modern Constellations" />
  <img src="https://img.shields.io/badge/100%25%20Local-0%20Token-525a66?style=for-the-badge" alt="100% Local Zero Token" />
</p>

[快速安装](#快速安装) · [双极简主题与宿主级中英同步](#双极简主题与宿主级中英同步) · [星光胶囊拖条与交互细节](#星光胶囊拖条与交互细节) · [西方五因子选星与三级星海](#西方五因子选星与三级星海) · [铭文与字体排版](#铭文与字体排版) · [开发与测试](#开发与测试) · [许可与致谢](#许可与致谢)

</div>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/midnight.png" />
    <source media="(prefers-color-scheme: light)" srcset="docs/screenshots/dawn.png" />
    <img src="docs/screenshots/midnight.png" width="1100" alt="Pixel Tides v2.4 主页预览：玄夜星潮（纯黑 OLED）与素昼晴汐（冷银纯白）" />
  </picture>
</p>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/widgets-midnight.png" />
    <source media="(prefers-color-scheme: light)" srcset="docs/screenshots/widgets-dawn.png" />
    <img src="docs/screenshots/widgets-midnight.png" width="960" alt="Pixel Tides v2.4 零卡顿星光胶囊拖条、一键小闪电团队协作与设置面板" />
  </picture>
</p>

> [!TIP]
> 100% 本地离线计算与渲染，无外部网络请求、无 AI Token 消耗。覆盖 26 周真实会话热力图（含连续活跃天数与星航里程碑）、像素日月、水波纹倒影、跃浪 `0/1` 小鲸鱼与 32×24 像素小鲸鱼互动底座。

---

## 快速安装

适配 DeepSeek Harness Desktop `>=0.3.0-rc.3`（跨版本抗脆弱加载，已在 `0.3.0-rc.5` 与 `0.4.0-rc.2` 实测验证），需要 Node.js `>= 18`。

```bash
git clone https://github.com/diyun7e7q/dsh-pixel-tides.git
cd dsh-pixel-tides
npm run link:desktop
```

安装或升级后**完全退出并重启 DeepSeek Harness**（Windows 需从系统托盘退出）即可生效；已加载后的纯样式/脚本更新可直接在界面按 `Ctrl+R` 刷新。

```bash
# 重新构建并干净重装桌面端软链
npm run reinstall:desktop

# 干净卸载并还原桌面端原始配置
npm run unlink:desktop
```

---

## 双极简主题与宿主级中英同步

收敛为两套克制的纯色极简主题，由单一色板真源（`src/palettes.js`）同时驱动构建期 CSS 与运行时主题注册，并修复 DSH `0.4.0-rc.2` 主题切换竞态。在「设置 → 像素皮肤」顶栏点击 **`中文 | EN`** 可与宿主 DSH 原生 `locale` 服务双向同步完整中英文界面（同步切换首页标题 `探索未至之境 / Into the Unknown`、侧边栏、输入框与菜单；旧版 DSH `0.3.x` 自动启用标题 DOM 兜底；恢复默认设置时自动保留宿主当前语言）：

| 主题 | 定位 | 视觉层级要点 |
| --- | --- | --- |
| **玄夜星潮 · Nocturne Tide**（默认主主题） | `#000000` 纯粹暗夜星海 | 叠加宿主黑白科幻巨鲸、低空海平面交替跃浪 `0/1` 小鲸鱼、720 颗 3 层视差星海、7 座流动星座与水岸 `01` 字节浪花；像素月牙与水面倒影、紧凑 3×2 概览、蓝鲸与左侧边栏 `2px` 鲸蓝指示条遥相呼应 |
| **素昼晴汐 · Alabaster Dawn** | `#ffffff` 冷银墨韵纯白空间 | 全界面零发黄、零高饱和杂色，**仅保留像素蓝鲸与选中指示条为克制色彩锚点**；700 颗墨黑/银灰星点、44 颗十字亮星、冷铂银像素太阳与柔银日冕，普通 / 黄道 / 本命星座以墨黑星核与冷银光晕分层呈现 |

---

## 星光胶囊拖条与交互细节

- **零卡顿 GPU 星光胶囊拖条（`src/models.js`）**：点击底部原生模型按钮弹出紧凑 `216 × 81px` 横向卡片（覆盖宿主 `240px` 最小宽度并关闭 `MenuSurface` 隐藏模糊层），仅暴露当前模型实际支持的推理档位。`18px` 深鲸蓝全圆角胶囊内含轻盈漂浮的星点星光，配 `22px` 略凸纯白立体圆球；拖动全程采用纯 GPU `transform: translate3d` 与直接 DOM 变量更新，无 2D Canvas 循环、无拖拽期 React 重渲染、无全页布局回流。
- **一键 `⚡` 智能体团队协作 & `↺` 恢复默认**：左上角无框小闪电一键直开/直关智能体团队协作（**关闭 = 纯灰空心无发光，开启 = 亮蓝实心带收紧微光**，并彻底隐藏底部重复原生行）；右上角 `↺` 一键恢复默认推理强度；点击居中模型名可在卡片内直接搜索切换模型与置顶 4 个常用模型（支持 `1`–`4` 快捷键），切换后不关闭卡片。
- **8 动作互动像素小鲸鱼（`src/art.js`）**：支持 5 种像素配饰（原生 / 小皇冠 / 像素墨镜 / 宇航头盔 / 暖围巾）、9 种 Agent 工作态微标、输入框顶部自由巡游，以及 8 种不重复点击互动动作（喷水、跳跃、摆尾、360° 翻滚、潜跃破浪、撒娇、冲刺、鲸歌）与 5 连击爆发彩蛋，支持 140ms 快速连点无缝衔接。
- **克制编辑与阅读体验**：输入框采用不遮挡字符的 `2.5px` 像素竖线光标（中文输入法拼字时自动回退原生光标）；侧边栏与对话页提供细微顶部渐隐遮罩、极简 `6px` 滚动条与克制的折叠思考块/引用排版；活动概览的 `全部 / 30天 / 7天` 统一约束会话数、活跃天、连续天数、高峰时段、常用工作区与 26 周热力图高亮（支持方向键与 `Home` / `End` 浏览）。

---

## 西方五因子选星与三级星海

### 1. 五因子每日选星评分（`src/astrology.js`）

使用确定性西方星象规则为每日主星评分（带 16 条 LRU 缓存），同一日期与设置下完全复现，无随机数。它是主题审美玩法，**不是天文测量、占星咨询或运势预测**：

1. **用户太阳本命星座（25 分）**：填写出生月日即可计算回归黄道本命太阳宫与本命黄经；未设置时自动归一其余四项权重。
2. **当季黄道与子夜中天（20 分）**：按太阳黄经与真球面黄纬衰减估算当季黄道宫与子夜中天扇区，避免高纬极区星座误抢黄道主位。
3. **当日月相与月宫（20 分）**：以 `29.53058867` 天平均朔望月近似估算 `New / Waxing / Full / Waning` 及月宫，属当日审美快照，与实测星历可能相差数小时。
4. **当日星期守护星（18 分）**：古典七曜守护星（Sun / Moon / Mars / Mercury / Jupiter / Venus / Saturn）本垣与元素亲和。
5. **四元素与托勒密主相位（17 分）**：火 / 土 / 风 / 水能量场点乘，叠加合相 `0°`、六分相 `60°`、四分相 `90°`、三分相 `120°`、对分相 `180°` 容许度加权。

在首页点击铭文卡片或「解读五因子」，可展开五项原始分、归一化上限与判定依据。

### 2. 逐日刷新、三级星座星海与跃浪小鲸鱼（`src/space.js`）

- **逐日刷新与巡游**：按西方十度旬度周期（约 10 天内零重复、全年零连续重复，且生日当天固定守护本命太阳星座）刷新每日主星与周边伴星；88 星座星表采用按需懒加载，可通过铭文下方的「巡游星海」按钮逐座浏览全部 88 星座并实时同步铭文，随时一键「回到今日」。
- **三级视觉层级**：
  - **Tier 1 普通星座（76 座）**：精致微星等、雾银灰/霜白渐隐连线与稀疏星尘。
  - **Tier 2 黄道 12 星座**：清晰星等、中长十字星芒、冷墨石板灰/浅银光晕与天文三角测绘细线。
  - **Tier 3 本命星座**：本命共振峰值日以最高层级登临主焦位，配锐利十字星芒、旋转准星角标、双层光晕与专属本命铭文。
- **首页与工作对话页 1:1 统一星海与动态背景**：默认叠加宿主原版 137 帧科幻黑白大鲸鱼（通过官槽 `conversation.hero.frame` 优先级代理在进入工作对话页后无缝延续同一只官方巨鲸，支持静默定时自跃与 AI 思考/工作态唤醒）、海平面交替跃浪的 `0/1` 迷你科幻鲸鱼（对话页自动避开中间消息区，在左右两侧海域跃出）、银河微光、星团、一等星十字芒与 42 滴水线 `01` 字节浪花；设置内可选「星海 + 科幻黑白巨鲸 / 仅科幻黑白巨鲸 / 纯星海 / 字符星波纹」4 种模式。对话页星空仅在阅读中栏柔化防挡字，同时自动限帧 30fps、输入框打字让帧暂停 rAF、离屏/隐藏自动停绘，完整支持「减少动画」与「低性能模式」。

---

## 铭文与字体排版

- **100 组独立双语短铭文**：76 座普通星座 + 12 座黄道星座 + 12 组本命级专属铭文，搭配自绘超细单色 SVG 星座符号，自然安放于 26 周热力图下方留白区域。
- **字体随包与可选本机回退**：
  - 随插件内嵌分发的只有 **方舟像素字体 Ark Pixel 12px**（SIL OFL 1.1）。
  - 拉丁星名默认引用本机 `Cinzel`，中文铭文默认引用本机 `Noto Serif SC`（可在设置中切换本机 `LXGW WenKai`）。这三款字体未随包分发，本机未安装时自动回退系统衬线字体。

---

## 开发与测试

零外部打包框架，原生 Node.js 构建单文件自包含产物（所有开发修改仅在 `src/` 进行，勿直接编辑生成的 `client.js`）：

```bash
# 构建单文件浏览器插件产物 client.js
npm run build

# 构建并运行完整单元测试（28 项覆盖选星、缓存、懒加载、双主题、中英双向同步、拖条、对话页 1:1 星空与原生巨鲸代理、DSH 0.3/0.4 兼容与装卸回环）
npm run verify:all

# 生成 5 视角双主题 2× 视觉回归截图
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
- 推理强度滑块磁吸物理参考致谢：[zanwei/claude-model-selector](https://github.com/zanwei/claude-model-selector)（MIT）
- 完整声明见 [THIRD_PARTY_LICENSES.txt](THIRD_PARTY_LICENSES.txt)。
