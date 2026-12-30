# AppLovin、Google Ads、MTG、Unity 试玩审核

适用于跨渠道适配及技术审核排查。AppLovin 条目于 2026-12-01 核对，其他渠道条目于 2026-11-19 核对。实际任务按当前官方文档、投放后台和用户提供的规范复核。以下不代表全部内容政策，也不保证正式审核通过。

## 选择平台与交付

| 平台 | 单条上传物 | 跳转出口 | 启动条件 |
|---|---|---|---|
| AppLovin | 单个 HTML，资源内嵌 | MRAID 2.0 的 `mraid.open()` | 就绪后使用 MRAID 和确定布局，首次用户交互后启动广告计时 |
| Google Ads App campaigns | 独立 ZIP，本工作流使用根目录 index.html | 自定义 CTA 调用无参数 ExitApi.exit() | 正常加载；用户交互前不播放声音 |
| MTG / Mintegral | 独立 ZIP，ZIP 主体名、资源目录名、HTML 主体名一致 | window.install() | 资源初始化完成通知 gameReady；宿主调用 gameStart |
| Unity Ads | 单个 index.html，资源全部内嵌并压缩代码 | mraid.open(确认的商店地址) | MRAID ready 后按 viewableChange 等待可见再启动 |

合集 ZIP 只作传输，不能作为一条素材上传。按实际单条上传文件计体积；本工作流保守要求严格小于 5,000,000 字节，保留余量，不把 MB/MiB 显示值作为依据。原包留存、修改范围、资源一致性和最终哈希遵循[包体修改与渠道验证](packaged-runtime-checks.md)。跨平台适配不机械复用原渠道的 SDK、自动跳转和结算整屏点击。

## AppLovin 试玩要求

- **文件与启动。** 交付单个 HTML，官方上限为 5 MB。资源以 Base64 或 Base122 内嵌，运行时禁止外部网络请求。检查横竖屏均能完成加载并在合理时间内接受操作。
- **MRAID 2.0。** 若 `mraid.getState()` 为 `loading`，等待 `ready`。确认就绪后再调用其余 MRAID 接口、决定布局和尺寸。真实宿主中的下载点击通过 `mraid.open()` 打开确认的商店地址。
- **用户交互与声音。** 第一次点击须留在试玩内，广告计时在首次用户交互后开始。下载必须由用户操作触发。首触前保持静音，广告隐藏或关闭时停止或静音。用首次触点落在下载按钮上的情况验证首触保护。
- **WebGL。** 使用 WebGL 的包要在初始化失败和上下文丢失时提供备用界面，分别触发这两种情况检查显示。上述要求见 [AppLovin 官方试玩规范](https://support.applovin.com/en/growth/promoting-your-apps/welcome-to-applovin/creative-specs-and-guidelines)。

结算哪些区域可点击、重玩按钮的优先级和本地预览出口，沿用对应项目版本。再次修改成品时见[上轮基线与回归用例](packaged-runtime-checks.md#继续优化已交付的-applovin-包)。

## Google Ads：硬性要求与当前适配约定

依据：[官方 App campaigns HTML5/Playable 说明](https://support.google.com/google-ads/answer/9981650)、[上传问题说明](https://support.google.com/google-ads/answer/12771973)。CTA 和最佳实践还依据用户提供的《HTML5 Playables Best Practices》PDF 第 1–4 页；它不是实时政策来源。

- 官方 ZIP 上限 5 MB、最多 512 文件；本工作流按上面的保守字节预算交付。使用完整 HTML 文档、UTF-8，head 内声明实际支持的 ad.orientation；双向适配用 portrait,landscape。按官方要求核对显式结束标签，尤其内联 SVG。
- 自定义 CTA 在 head 引入 https://tpc.googlesyndication.com/pagead/gadgets/html5/api/exitapi.js ，由已确认的 CTA 点击区域调用 ExitApi.exit()，零参数、无返回值；不能写 window.open(ExitApi.exit())。本工作流沿用 PDF 的 ExitApi 接法，商店目标由广告配置决定。
- 用清楚表达安装意图的 CTA 承接退出。计数达标、超时和展示结算只改变玩法状态。配置为先结算的版本，由结算显示后的独立有效点击调用渠道出口。
- 代码和资源使用 ZIP 内相对路径；外链只限官方允许的 Google 字体、Google 托管库和渠道 API 等，不自行扩展白名单。Google 的本地存储及具体制作工具限制按官方对应章节复核，不能套用普通展示广告规范。
- 首次用户操作前无声音；布局随可用空间变化，除常见横竖屏外验证 320×388 等被平台控件压缩的视口。上传预览检查关闭按钮、倒计时、底栏是否遮挡玩法和 CTA。
- 已遇到上传检测限制文件名不超过 50 字符：默认用 GA 缩写，计入 .zip 扩展名检查最终完整名称；若后台不同则以当前提示为准，不能只替换长单词而漏查总长。

优化建议单列：延迟加载非首屏资源、减少 Base64、优化图片/脚本、避开角落交互。未发现懒加载通常是优化警告，不能仅据此说校验失败或已审核通过；不要添加无实际作用的标记骗过检测。资源拆分适用于 Google，不可直接套到要求全部内嵌的 Unity。

### SandPuzzle 结算 CTA 范围（2026-11-25）

- AppLovin 和 Google Ads 的结算层可整屏点击，命中范围含边角、背景、标题、图案和可见下载按钮。Google Ads 的下载型吸铁石弹窗同样整屏点击，免费使用弹窗保留 `Use` 动作。Mintegral 和 Unity Ads 以明确的 `Install` 按钮为结算下载入口。渠道范围按项目已确认的版本配置，Google Ads 出口沿用同一个无参数 `ExitApi.exit()`。
- 出包后从最终总 ZIP 抽取实际素材，在横屏、竖屏和紧凑容器实点上述区域。核对达标后用于打开结算的那一击与结算后的下载点击，检查拖动、取消和合成事件没有发起出口，每次有效点击只调用一次 SDK。排查“又只有按钮能跳转”时核对共享运行时和渠道转换是否用宿主桥接存在与否代替了渠道命中范围。参见[结算整屏点击](level-variants.md#结算整屏点击)与[包体修改与渠道验证](packaged-runtime-checks.md)。

## MTG / Mintegral：技术必检项

依据：[Playturbo 文档入口](https://www.playturbo.com/review/doc)、[官方规范 PDF](https://www.playturbo.com/_nuxt/doc/en-doc.86decc5.pdf)；[在线技术自测](https://www.playturbo.com/review)与正式投放审核分开。

- 显式写出 DOCTYPE、html/head/body 及闭合标签，head 前部放 UTF-8 声明。浏览器能自动补齐标签不等于扫描器接受；特别检查省略的 </head>、<body>。
- CTA 全程可见，所有下载/网页出口调用宿主 window.install && window.install()；不自行导航。禁止无用户操作的自动跳转，检测器未报错也不能视为允许。
- 所有资源加载且实际初始化完成后通知 window.gameReady && window.gameReady()，每次初始化一次。暴露全局 gameStart、gameClose 接受宿主开始/关闭通知，控制游戏与声音；不能把解压完成或占位首屏当成就绪。
- 真实胜利或失败进入结算时通知 window.gameEnd && window.gameEnd()，避免重复。仅设计了重玩才在重玩开始通知 window.gameRetry && window.gameRetry()；不为凑接口新增重玩玩法。
- 关闭按钮及 Loading 页由宿主提供，不另建同类页面。胜负页下载按钮应有点击提示效果。支持横竖屏自由旋转及 PC 鼠标点击、拖动。
- 非 JS/HTML 文件按规范做 Base64；依赖放本地，不动态请求外部资源。移除无用引擎库、调试插件及失效引用；不要覆盖全局 console。
- ZIP 不大于 5M（本工作流严格小于 5,000,000 字节）；主体文件名只用字母、数字、下划线，ZIP、目录、HTML 同名，扩展名按格式保留。解压 HTML 可本地打开；缺宿主时说明等待开始状态，不擅自增加网页商店兜底。
- action.json / HttpAPI 埋点是可选项，最多 5 个；仅按任务需求添加。

Game End 尚未检测到时先核对是否已到真实结算。玩法中未触发不等于接线失败；结算后仍缺失才沿实际入口排查，不在加载或随意点击时伪造 gameEnd。

## Unity Ads：技术必检项

依据：[Unity 试玩广告资源规范](https://docs.unity.com/zh-cn/grow/acquire/creatives/playable/specifications)。

- 单个 index.html，所有资源内嵌、代码缩小，无其他文件/目录依赖，小于 5 MB；按本工作流保守字节预算验收。符合 MRAID 3.0；官方系统下限 Android 4.4 / iOS 9.0，不把这些下限当作已完成设备兼容验证。
- 等待 MRAID ready，检查状态并监听 viewableChange，在宿主确认可见后只启动一次；普通浏览器缺 MRAID 不启动应明确说明，测试替身只用于测试，不进正式包。
- 支持横竖屏；不遮挡关闭按钮及容器 UI。不依赖外部网络资源；官方对合规分析请求有例外，不将其误写成绝对禁止一切请求，也不自行增加分析上报。
- 用户明确操作 CTA 才通过 mraid.open 直达确认的商店目标，禁止自动跳转和普通网页导航兜底。隐藏时暂停音频，恢复时尊重原声音状态；真实输入保护实现及测试遵循既有生命周期规则。

上传问题经验（不等同于官方新增硬性条款）：若提示 Google Play 地址缺失，检查有效地址是否只藏在内嵌压缩载荷中。可将用户已确认地址置于外层实际配置并接入真实跳转入口；不要猜地址、仅塞无用链接字面量或据此承诺平台已通过。Android/iOS、市场分流分别核对；素材名称和审核语言缺失属于后台填写问题。

## Unity 上传报错排查

遇到 “Your playable is missing mraid.open()” 时，先核对截图中的实际文件名、渠道、系统、版本和上传文件。旧关报错不能证明新关也失败。

1. 解包检查每个最终 HTML。定位真实入口到商店调用的完整路径，检查是否只有别名、字符串、注释，或调用被打进很长的压缩数据。厨房模板可按 [Room Sort 验收](room-sort-video.md) 运行预检。
2. 为提高静态可识别性，可在大型内嵌资源前的普通脚本中定义实际使用的商店函数，在函数体明确调用 `mraid.open(已确认地址)`。保留 ready、可见性、真实手势和正确的系统分流。不要在加载时执行跳转，不加空函数、测试替身或网页兜底。前置是兼容性处理，未证实平台有固定扫描字节上限。
3. 用模拟宿主检查加载、隐藏、恢复、用户点击和单次调用参数。分别报告静态检查、模拟运行与后台上传结果。第 N 次直跳实验另列其与 CTA 规则的风险，检测到调用不代表素材符合投放政策。
4. 多关同包分开归档。按上传入口保留各关独立文件或各自目录下的 index.html，避免同名覆盖。更新对应合集并从最终 ZIP 回读逐项比较 SHA256，确认其他渠道和原关卡未变。录屏文件单独存放，注明实际上传文件。

## 验收证据与错误分级

检查最终文件结构、体积、文件名、接口实际调用、可见启动、声音、旋转及 CTA 点击区域。报告绑定最终 SHA256；更新独立包后，获授权同步合集时逐项核对内部字节一致，旧版本可恢复。

按实际范围分别报告：静态检查、浏览器接口替身、真实宿主预览、真机、自然通关、正式审核。组件隔离调用或受控显示结算只证明接线，不证明自然通关。无报错、一次成功及技术自测绿勾都不能替代正式平台审核结果。

外部上传按用户授权执行；用户选择自行上传时交付单条文件和步骤，不继续代传。区分硬错误、优化警告、尚未触发的检测项和后台表单缺项，再决定修复；不为消除静态提示改变未授权玩法。
