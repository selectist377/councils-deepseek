# 对议牌 · 署名与依赖

版本 2.0。标题为《对议牌》。

## 原项目与人物

原项目为 selectist377 维护的《对议牌 · 蓝色大肥鱼版本 / Councils (deepseek-chan edition)》：[项目页面](https://selectist377.github.io/deepseek-chan-councils/)、[源码仓库](https://github.com/selectist377/deepseek-chan-councils)。素材引用提交为 `50cf843f30c95ef9917994962fcbdada0b214ba0`。原说明保留在 [原项目说明](input/original-README.md)，基础规则保留在 [基础规则](input/base-rules.txt)。

[人物目录](characters/) 中 DeepSeek、ChatGPT、Claude、Gemini、Qwen、Zhipu、Grok 七席 PNG 与鲸鱼标志原样保留，没有替换绘画、重绘或重新压缩。单文件构建把每张 PNG 的原字节嵌入一次。CSS 和 Three.js 平面仅改变显示大小与位置。

本版剧情中的 21 条原作台词逐句保留，标记为 `〔原作《对议牌》4.5〕`；其他问候、人物对话、物品和结局为本版新增的衍生内容，不作为原作设定声称。人物、标志、名称、原作文本及规则仍属于各自原权利人。本包不额外授予原素材的商业授权。

## 用户提供的规则

《未完成规则.zip》原 ZIP 为 22,041 字节，SHA256 为 `b2232f09c494f619d9fcb8f7460cb2ce259d6433598fb7ed20f64b6be580b71b`。25 份文本、20 个去重主题完整整理在 [原稿合集](input/notes.md)，保留文件名与重复版本，并内置游戏手册。

另行提供的《特殊模式——荒宴记.txt》为 1,105 字节，SHA256 为 `b0887b53a35bd67d7723daeeb1b82fb30b434523bd18951d9461fc027a789270`，原字节保留在 [荒宴记原稿](input/荒宴记原稿.txt)。实现包含朝外盲手、同时换牌、混洗盲扣、秘密调整与原稿胜负规则；执行时序与边界约定见 [规则映射](RULES-MAP.md)。规则文本的权利不因电子化而转移。

## 本版代码、场景与音乐

本版独立编写对局状态机、电脑决策、终极追问三幕、同机交接、四槽存档、剧情收藏、教程、UI 与原生启动器。十二间厅室由 [世界代码](src/world.js) 构建地面、墙体、吧台、家具、瓶杯、烛光、窗外鲸影与粒子；七席原图作为透明平面。背景无外部贴图，牌面由 HTML/CSS 生成。[SVG 背景](src/harbor.svg) 为代码生成的兼容背景。

红青双牌与金色交点的应用图标由 [图标生成程序](tools/draw-icon.py) 以几何代码原创生成，SVG、PNG、ICO 与 Android 矢量输出均随源码提供。它只用于本版应用入口和窗口，原鲸鱼标志与人物 PNG 保持原字节。

八首乐曲的旋律、低音、节奏和乐器参数存于 [故事与乐谱](src/narrative.js)，[音乐引擎](src/music.js) 用 Web Audio 在本机合成，[导出程序](tools/render-music.py) 可生成 WAV。没有打包网络录音或现成商业音乐。

用户提出以《酒鬼女神的酒诡》与《骗子酒馆》作为酒馆氛围、未知饮品和面对面纸片牌局的体验参考。本版没有使用这两款作品的专有美术、角色、录音、文案或代码。

## 第三方依赖

| 依赖 | 用途 | 版本与许可证 |
| --- | --- | --- |
| Three.js | 随成品内置的 WebGL 三维引擎 | 0.160.1，MIT；[随附许可证](vendor/three-LICENSE.txt) |
| Electron | Windows x64 便携版运行时 | 45.8.1，MIT 及 Chromium 等依赖；原始 LICENSE 与 LICENSES.chromium.html 保留在 Windows 包内 |
| Android SDK / WebView | APK 构建 API 与设备提供的运行组件 | 依固定工具链构建；系统 WebView 由设备提供 |
| jsdom | DOM 自动化测试 | 24.1.3，MIT；测试依赖不内嵌游戏 |
| Node.js / Python | 构建、测试与音乐导出 | 主体游戏使用浏览器运行；构建工具链详见 [原生说明](native/README.md) |

原生工具链清单固定下载地址与 SHA256。源码包不带下载缓存、开发签名私钥、node_modules 或第三方软件包缓存。Windows 运行时按官方发行物随便携包交付其许可证。
