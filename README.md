# Pixel Tides (`dsh-pixel-tides`)

> 为 **DeepSeek Harness** 打造的克制复古像素星空主题插件：三套昼夜节律主题、完整 **88 现代星座数据库**、本地中国历法与每日星象运势、**方舟像素字体（Ark Pixel）**，以及可换装、可互动的 32×24 像素小鲸鱼。
>
> A restrained retro pixel-astronomy theme plugin for **DeepSeek Harness** (`0.3.0-rc.3` / `0.3.0-rc.4`). 100% local, zero external API calls, zero extra Token cost.

---

## 视觉预览 / Previews

### 三套昼夜节律主题

| 晨曦 Dawn（08:00 清透晨光白） | 暮色 Dusk（18:30 落日余晖） |
| :---: | :---: |
| ![晨曦 Dawn](docs/screenshots/dawn.png) | ![暮色 Dusk](docs/screenshots/dusk.png) |

| 星海 Midnight（00:00 纯黑星海） | 对话工作态（自动隐藏占卜区） |
| :---: | :---: |
| ![星海 Midnight](docs/screenshots/midnight.png) | ![对话页](docs/screenshots/chat.png) |

### 设置页与本地生辰排盘

![设置页预览](docs/screenshots/settings.png)

---

## 核心特性 / Features

- **三套共用布局的昼夜主题（克制、去 AI 味、无重卡片与霓虹光晕）**
  - **晨曦 Dawn**：纯白主画布（`#ffffff`）、极淡晨雾冷灰蓝侧栏（`#f4f7fb`）、冷灰银点阵星轨、高位金黄像素朝阳与蓝色像素鲸鱼。
  - **暮色 Dusk**：暖炭暮色背景（`#241f1e`）、贴近地平线的分层橙金像素落日与水面余晖倒影、柔琥珀星点与星轨。
  - **星海 Midnight**：纯黑 OLED 背景（`#000000`）、纯白像素星空与星轨、白色像素月牙，蓝色像素鲸鱼为主彩色点缀。
- **完整 88 现代 IAU 星座数据库 & 每日星象同步**
  - 内置全部 **88 个现代星座**真实 J2000 投影坐标与连线结构（源自 `ofrohn/d3-celestial`，BSD-3-Clause），含规范简体中文名、IAU 英文名与赤经赤纬。
  - 欢迎页在精简版活动概览与 26 周热力图下方自动呈现今日专属星座独立像素星图、今日运势（`大吉 / 中吉 / 小吉 / 平 / 末吉`）、今日宜忌与简短寄语，并**实时同步**至背景旋转天球仪星空中；进入正式对话后自动隐藏占卜区，不影响输入与会话列表。
  - 同一用户在同一天无论重启或新建多少次会话结果保持一致，跨零点自动更新；连续 88 天自动遍历全部 88 星座。
  - 偶发虚构像素天象彩蛋（流星雨 / 像素彗星 / 像素日食 / 像素月食），明确标注非真实天文预报。
  - 交互：单击空白星空发射流星并扩散坐标准星；**双击空白星空可巡游 88 星座**；点击欢迎页像素星图可呼应点亮背景星座。
- **可选本地生辰与八字排盘**
  - 设置 → **像素皮肤** → **每日星象** 支持填写公历 / 农历生日（完整支持**农历闰月校验**、**立春与二十四节气精确交界**、**出生地时区换算**）与出生时辰。
  - **出生时辰未知时严格采用仅排三柱的简化模式，绝不虚构时辰**；未填写生日或关闭个性化时自动回退至普通每日随机模式。
  - 基于 MIT 开源历法库 `lunar-javascript` 全部在本机完成运算，全部出生信息仅存储在本地 `localStorage`，支持随时修改与一键清除。
  - *免责声明：每日星象与运势仅作传统文化与像素主题娱乐，不用于健康、财富或重大人生决定。*
- **32×24 互动像素小鲸鱼 & 性能友好**
  - 点击播放喷水 / 轻跳 / 摆尾与像素粒子气泡；支持 5 种像素装扮（原生 / 小皇冠 / 像素墨镜 / 宇航头盔 / 暖围巾）与输入框上沿自由游动。
  - 实时映射 9 种 Agent 会话状态（待机 / 思考 / 阅读 / 搜索 / 编程 / 等待授权 / 完成 / 休眠 / 异常），仅读取会话列表与状态元数据，不触碰对话正文、工具参数或文件内容。
  - 内置开源 **方舟像素字体（Ark Pixel 12px 比例简体）**；支持关闭动画、减少动画、低性能模式，页面不可见或打字时自动暂停渲染。

---

## 安装方式 / Installation

适配 DeepSeek Harness `0.3.0-rc.3` / `0.3.0-rc.4`，需要 Node.js `>= 18`。

### 方式一：源码克隆并一键软链到本机桌面端（推荐）

```bash
git clone https://github.com/diyun7e7q/dsh-pixel-tides.git
cd dsh-pixel-tides
npm run link:desktop
```

- 脚本会自动备份你原有桌面端配置到 `backups/` 目录，并以原子写入方式链接插件。
- 安装完成后，**完全退出并重新启动 DeepSeek Harness** 即可生效。
- 如需安全卸载还原：

```bash
npm run unlink:desktop
```

### 方式二：从 GitHub Releases 下载 `.tgz` 安装包

在 Releases 页面下载 `dsh-pixel-tides-1.0.0.tgz`，在 DeepSeek Harness 插件管理中通过本地包安装，或解压后执行 `npm run link:desktop`。

---

## 本地开发与测试 / Development

```bash
# 构建单文件浏览器插件产物 client.js
npm run build

# 运行单元测试（覆盖 88 星座、立春/闰月/未知时辰/时区八字、每日一致性、彩蛋渲染与自包含校验）
npm test

# 检查桌面端软链状态
npm run check:desktop
```

### 项目结构

```text
├── src/
│   ├── art.js              # 32×24 像素鲸鱼、装扮、WAAPI 互动、主题微缩图
│   ├── constellations88.js # 88 现代 IAU 星座真实投影数据与独立像素 SVG 渲染
│   ├── fortune.js          # 本地八字/五行/节气计算与确定性每日星象运势引擎
│   ├── space.js            # 同步 88 星座天球仪背景画布、像素日月与水波倒影
│   ├── state.js            # 会话状态映射与 26 周真实会话热力图聚合
│   ├── client.js           # DSH 插件入口、欢迎页、设置页与主题注册
│   ├── theme.css           # 三套主题变量与精简像素布局样式
│   ├── ArkPixel12.woff2    # 方舟像素 12px 比例简体字体（SIL OFL 1.1）
│   └── vendor/lunar.js     # lunar-javascript v1.7.9（MIT）
├── scripts/
│   └── install-desktop.mjs # 桌面端安全软链与回滚卸载脚本
├── build.mjs               # 零外部构建工具的自包含单文件打包脚本
├── test.mjs                # Node 原生单元测试套件
├── index.js / client.js    # 插件入口与编译产物
├── cordis.patch.yml        # DSH Cordis 注册补丁
├── LICENSE                 # MIT License
├── ArkPixel-OFL.txt        # 方舟像素字体 SIL OFL 1.1 许可
└── THIRD_PARTY_LICENSES.txt
```

---

## 隐私声明 / Privacy

- **100% 本地运行**：不调用任何外部 AI API，不产生额外 Token 消耗，不上传任何生辰信息或使用记录。
- **最小元数据权限**：仅订阅 DeepSeek Harness 暴露的会话状态与会话列表时间元数据，不读取聊天内容、代码或工具调用参数。

---

## 开源许可与致谢 / Licenses & Credits

- 本插件代码采用 **[MIT License](LICENSE)** 开源。
- 像素字体：[Ark Pixel Font 方舟像素字体](https://github.com/TakWolf/ark-pixel-font)（SIL Open Font License 1.1，见 [ArkPixel-OFL.txt](ArkPixel-OFL.txt)）。
- 中国历法与八字引擎：[lunar-javascript](https://github.com/6tail/lunar-javascript) v1.7.9（MIT License）。
- 88 现代星座星图坐标数据：[ofrohn/d3-celestial](https://github.com/ofrohn/d3-celestial)（BSD 3-Clause License）。
- 32×24 像素鲸鱼互动机制与布局灵感参考：[zkforge/dsh-claude-desktop-theme](https://github.com/zkforge/dsh-claude-desktop-theme)（MIT License）。
- 完整第三方开源声明见 [THIRD_PARTY_LICENSES.txt](THIRD_PARTY_LICENSES.txt)。
