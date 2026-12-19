<div align="center">

<img src="whale.svg" width="68" alt="Pixel Tides 像素小鲸鱼" />

# Pixel Tides

**为 DeepSeek Harness 换上昼夜像素星空、88 现代星座与每日星象**

简体中文 · [English](README.en.md)

<p align="center">
  <img src="https://img.shields.io/badge/License-MIT-2ea44f?style=for-the-badge" alt="License: MIT" />
  <img src="https://img.shields.io/badge/DSH-0.3.0--rc.3%20%7C%20rc.4-4D6BFE?style=for-the-badge" alt="DeepSeek Harness" />
  <img src="https://img.shields.io/badge/IAU%20Constellations-88-18181b?style=for-the-badge" alt="88 Modern Constellations" />
  <img src="https://img.shields.io/badge/100%25%20Local-0%20Token-c97c42?style=for-the-badge" alt="100% Local Zero Token" />
</p>

[快速安装](#快速安装) · [三套昼夜主题](#三套昼夜主题) · [每日星象与历法](#每日星象与历法) · [全部配置项](#全部配置项) · [开发与测试](#开发与测试) · [许可与致谢](#许可与致谢) · [问题反馈](https://github.com/diyun7e7q/dsh-pixel-tides/issues)

</div>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/midnight.png" />
    <source media="(prefers-color-scheme: light)" srcset="docs/screenshots/dawn.png" />
    <img src="docs/screenshots/midnight.png" width="1100" alt="Pixel Tides 预览：晨曦 Dawn 与星海 Midnight 自动适配 GitHub 明暗模式" />
  </picture>
</p>

> [!TIP]
> 上方主图会自动跟随你的 GitHub 明暗外观在「**星海 Midnight**」与「**晨曦 Dawn**」之间切换。全部 88 星座渲染、历法排盘与每日运势均在**本地离线完成**，不调用任何外部 AI 接口，不消耗额外 Token。

---

## 快速安装

适配 DeepSeek Harness Desktop `0.3.0-rc.3` / `0.3.0-rc.4`，需要 Node.js `>= 18`。

### 方式一：源码一键链接（推荐，自动备份原配置）

```bash
git clone https://github.com/diyun7e7q/dsh-pixel-tides.git
cd dsh-pixel-tides
npm run link:desktop
```

安装完成后**完全退出并重启 DeepSeek Harness** 即可生效。如需随时干净卸载并还原桌面配置：

```bash
npm run unlink:desktop
```

### 方式二：通过 Release 安装包

前往 [Releases](https://github.com/diyun7e7q/dsh-pixel-tides/releases) 下载 `dsh-pixel-tides-1.0.0.tgz`（仅 726 KB，已自包含全部字体、88 星座数据与历法库），在 DeepSeek Harness 插件页选择本地包安装，或解压后执行 `npm run link:desktop`。

---

## 三套昼夜主题

三套皮肤共用完全一致的精简结构与运势引擎，仅通过设计变量呈现从**清晨 → 黄昏 → 深夜**的色彩节律。拒绝大面积渐变、霓虹光晕与传统 AI 四角星装饰，保留足够留白与克制的像素复古质感。

| 主题 | 时段意象 | 视觉要点 |
| --- | --- | --- |
| **晨曦 Dawn** | `08:00` 清透晨光 | 纯白主画布 `#ffffff` · 晨雾冷灰蓝侧栏 `#f4f7fb` · 灰银点阵星轨 · 高位像素朝阳 · 蓝鲸 |
| **暮色 Dusk** | `18:30` 落日余晖 | 暖炭暮色底 `#241f1e` · 低地平线分层橙金像素落日与水面余晖 · 柔琥珀星点与星轨 |
| **星海 Midnight** | `00:00` 纯黑星海 | 纯正 OLED 纯黑 `#000000` · 纯白像素星空与星轨 · 白色像素月牙 · 蓝鲸为主彩色点缀 |

<table>
  <tr>
    <td width="50%" align="center">
      <img src="docs/screenshots/dawn.png" alt="晨曦 Dawn" /><br/>
      <b>晨曦 Dawn · 08:00 清透晨光白</b>
    </td>
    <td width="50%" align="center">
      <img src="docs/screenshots/dusk.png" alt="暮色 Dusk" /><br/>
      <b>暮色 Dusk · 18:30 低地平线像素落日</b>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src="docs/screenshots/midnight.png" alt="星海 Midnight" /><br/>
      <b>星海 Midnight · 00:00 纯黑 OLED 星海</b>
    </td>
    <td width="50%" align="center">
      <img src="docs/screenshots/chat.png" alt="对话工作态" /><br/>
      <b>工作对话态 · 占卜区自动隐藏，星空轻视差伴随</b>
    </td>
  </tr>
</table>

---

## 每日星象与历法

新建会话时，欢迎页在精简版**活动概览与 26 周真实热力图**下方呈现今日专属星象；进入正式对话后自动隐藏，不干扰输入框、会话列表及其他插件。

- **全部 88 个现代 IAU 星座**：星点坐标与连线结构源自 `ofrohn/d3-celestial`（BSD-3-Clause）真实 J2000 数据，经单位球面立体投影归一化，自带规范中英文名与赤经赤纬。
- **前后双图同步**：今日专属星座同时显示在欢迎页左侧的独立像素星图与右侧背景旋转天球仪中；点击像素星图可重播星点渐亮与连线描绘动画并呼应点亮背景星空；**双击空白星空可巡游 88 星座**。
- **同日稳定，跨日更新**：基于确定性算法，同一用户在同一天无论重启或新建多少次会话结果完全一致；任意连续 88 天自动遍历全部 88 座星座，跨本地零点自动切换。
- **本地生辰与八字排盘（可选）**：内置 MIT 开源 `lunar-javascript`，严格按**立春与二十四节气精确交界**定年柱、月柱，支持公历 / 农历、农历闰月自动校验、出生地时区换算。
  - **未知时辰不虚构**：出生时辰选择「未知」时，严格进入**仅排三柱**的简化模式。
  - **未填生日自动降级**：未填写生日或关闭个性化时，自动使用普通每日随机星象模式。
- **偶发虚构像素彩蛋**：约 9% 概率触发流星雨、像素彗星、像素日食或像素月食等轻量视觉彩蛋（界面明确标注为虚构彩蛋，非真实天象预报）。

<p align="center">
  <img src="docs/screenshots/settings.png" width="960" alt="设置页：三套主题预览与每日星象本地生辰排盘" />
</p>

> [!NOTE]
> **隐私与免责声明**：所有生辰信息仅保存在本机浏览器存储（`localStorage`），支持随时修改或一键「清除生辰」，绝不上传网络；本插件仅读取会话列表与运行状态元数据，不触碰聊天内容、代码或工具参数。每日运势仅作传统文化与像素主题娱乐，不用于健康、财富或重大人生决定。

---

## 像素小鲸鱼与全部配置项

点击输入框右上方的 32×24 像素小鲸鱼可随机触发**喷水 / 轻跳 / 摆尾**并冒出像素泡泡与小爱心；空闲时沿输入框上沿自由游动，工作时实时映射 **9 种 Agent 状态**（待机 / 思考 / 阅读 / 搜索 / 编程 / 等待授权 / 完成 / 休眠 / 异常）。

打开左下角账号菜单 → **设置 → 像素皮肤**，所有改动即时生效：

| 分组 | 配置项 |
| --- | --- |
| **主题皮肤** | 晨曦 Dawn / 暮色 Dusk / 星海 Midnight |
| **每日星象** | 首页每日星象开关、简短寄语开关、生辰个性化开关、公历/农历、闰月、出生时辰（含未知三柱模式）、出生地时区、出生地备注、本地三柱/四柱与五行预览、一键清除生辰 |
| **像素鲸鱼** | 5 种像素装扮（原生 / 小皇冠 / 像素墨镜 / 宇航头盔 / 暖围巾）、动态鲸鱼、输入框自由游动、工作状态微标、鲸鱼尺寸（32 / 48 / 64 px） |
| **动态星图与水波** | 星空装饰、天文星图坐标、像素星座连线、像素水波倒影、天体星月、晨曦显示星图、对话页星空与亮度滑杆（20%–100%）、星空密度、流星间隔（12 / 24 / 48 / 90 秒） |
| **界面与性能** | 方舟像素字体开关、全局字号（14–18 px）、首页活动概览、动画速度（0.5×–2×）、减少动画、低性能模式（关闭后停止渲染循环） |

---

## 开发与测试

零外部打包框架，原生 Node.js 脚本直接构建单文件自包含产物：

```bash
# 构建单文件浏览器插件产物 client.js
npm run build

# 运行全部 9 项单元测试（88 星座渲染、立春/跨时区/闰月/未知时辰八字、同日确定性、彩蛋与自包含校验）
npm test

# 检查本机桌面端软链状态
npm run check:desktop
```

<details>
<summary>查看项目目录结构</summary>

```text
├── src/
│   ├── art.js              # 32×24 像素鲸鱼、装扮、WAAPI 互动、主题微缩图
│   ├── constellations88.js # 88 现代 IAU 星座真实投影数据与独立像素 SVG 渲染
│   ├── fortune.js          # 本地八字/五行/节气计算与确定性每日星象运势引擎
│   ├── space.js            # 同步 88 星座天球仪背景画布、像素日月与水波倒影
│   ├── state.js            # 会话状态映射与 26 周真实会话热力图聚合
│   ├── client.js           # DSH 插件入口、欢迎页、设置页与主题注册
│   ├── theme.css           # 三套主题设计变量与精简布局样式
│   ├── ArkPixel12.woff2    # 方舟像素 12px 比例简体字体（SIL OFL 1.1）
│   └── vendor/lunar.js     # lunar-javascript v1.7.9（MIT）
├── scripts/
│   └── install-desktop.mjs # 桌面端安全软链与回滚卸载脚本
├── docs/screenshots/       # 实机主题与设置页截图
├── build.mjs               # 零依赖构建脚本
├── test.mjs                # Node 原生单元测试套件
├── index.js / client.js    # 插件入口与编译产物
├── cordis.patch.yml        # DSH Cordis 注册补丁
├── CHANGELOG.md
├── LICENSE                 # MIT License
├── ArkPixel-OFL.txt        # SIL OFL 1.1 字体许可
└── THIRD_PARTY_LICENSES.txt
```

</details>

---

## 许可与致谢

- 本插件代码基于 **[MIT License](LICENSE)** 开源。
- **像素字体**：[Ark Pixel Font 方舟像素字体](https://github.com/TakWolf/ark-pixel-font)（SIL Open Font License 1.1，见 [ArkPixel-OFL.txt](ArkPixel-OFL.txt)）。
- **中国历法引擎**：[lunar-javascript](https://github.com/6tail/lunar-javascript) v1.7.9（MIT License）。
- **88 现代星座数据**：[ofrohn/d3-celestial](https://github.com/ofrohn/d3-celestial)（BSD 3-Clause License）。
- **核心灵感与致谢**：本项目的首页布局思路、32×24 像素小鲸鱼互动动作（喷水 / 轻跳 / 摆尾）参考以及 README 展示排版风格，均借鉴并致敬自优秀开源项目 **[zkforge/dsh-claude-desktop-theme](https://github.com/zkforge/dsh-claude-desktop-theme)**（MIT License，Copyright © 2026 zkforge）。
- 完整第三方开源声明见 [THIRD_PARTY_LICENSES.txt](THIRD_PARTY_LICENSES.txt)。

---

<div align="center">

<a href="https://www.star-history.com/#diyun7e7q/dsh-pixel-tides&Date">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/svg?repos=diyun7e7q/dsh-pixel-tides&type=Date&theme=dark" />
    <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/svg?repos=diyun7e7q/dsh-pixel-tides&type=Date" />
    <img alt="Star History Chart" src="https://api.star-history.com/svg?repos=diyun7e7q/dsh-pixel-tides&type=Date" width="680" />
  </picture>
</a>

<br/>

[MIT](./LICENSE) © 2026 [diyun7e7q](https://github.com/diyun7e7q)

</div>
