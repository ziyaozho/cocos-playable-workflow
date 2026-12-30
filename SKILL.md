---
name: cocos-playable-workflow
description: 制作、还原或修复 Cocos Creator 2D/3D 试玩广告。也适用于 Room Sort / Tidying Up the Room 的视频还原、生图分层、场景编辑器改图与保留手调布局、遮挡判定、次数跳转、录屏版和 HTML 换关。适用于参考视频与策划案、换关与结算实验、场景和 UI 调整、横竖屏适配、性能优化，以及 SuperHTML、AppLovin、Google Ads、Mintegral 和 Unity Ads 的导出、压包或运行验证。
---

# Cocos 试玩开发协作

## 开工与验收

- 先辨明交付对象。改源工程时，核对用户确认的工程路径、Creator 版本、场景和保存状态。只查或只改现有 HTML 时，从指定文件入手。画面与磁盘不一致时，核对未保存的场景、并行编辑和预览身份。
- 检查 Git 状态并保留本次修改对象的恢复点。已有改动按归属保留。没有 Git 时，已有本地 Git 基线约定的项目才初始化，其余可备份目标文件。具体见[工作规则](references/workflow.md#修改范围与恢复点)。
- 改代码前写 Given/When/Then，覆盖原问题和受影响的行为。纯摆放写可观察条件即可。只读排查从最短复现或已有证据开始。
- 从实际渲染器、运行时模板和调用者定位修改对象，保留有效 UUID、引用与业务绑定。修复未通过时先收集新证据，再沿调用链定位。

## 包体授权与交付

- 沿用当前任务已确认的范围，分别处理源工程修改、正式构建和现有 HTML 补丁。只有历史出包记录或本次仅要求预览时，保留现有正式包。
- 制作或调整源工程时，默认用当前工程的截图或可运行预览供审看。约定先审看的，在约定节点出包。明确要求直接导出的，从当前定稿构建并核对最终文件。
- 仅改现有 HTML 时，核对并备份目标文件，交付时说明以后从源工程重建能否保留该补丁。
- 交付时沿用用户命名，区分文件名和构建模式。报告实际文件、字节数及已覆盖的验证范围。换关、保留旧包或同关实验查[构建身份与文件命名](references/level-variants.md#构建身份与文件命名)。

## 测试与预览

主动完成与当前任务相称的检查。用户接手或限制范围时按其指令执行。交付说明写清实际查到的是源码、Creator 预览、最终包静态检查、实际包运行、真机还是渠道审核。

## 按任务查阅

先读对应段落。遇到已知症状时检索[共享经验](references/shared-lessons.md)，根据当前版本和证据判断能否复用。

| 任务或现象 | 对应参考 |
|---|---|
| Room Sort / Tidying Up the Room 视频还原、独立物品生图、遮挡、手调编辑器、次数跳转或录屏版 | 先读[收纳试玩制作与验收](references/room-sort-video.md)。只换一件物品时直接看[保留手调布局](references/room-sort-video.md#保留手调布局)。厨房模板与多关编辑器可用[只读预检](scripts/check-room-sort.cjs)。 |
| 按参考视频或策划案制作 | [创意制作流程](references/creative-production.md)。直接制作时落实到工程，先出方案时按用户约定审看。 |
| 换关、调整进度或次数跳转、结算点击 | [关卡模式与独立交付](references/level-variants.md)。分别确认玩法终点、商店触发和结算点击范围。 |
| 用原始房间底图做概念图、还原物品摆放 | [底图与样式参考图的用法](references/level-variants.md#从原始背景生成收纳关卡概念预览) · [摆放、遮挡与订单数量](references/level-variants.md#换关时的素材摆放与数量) |
| 横竖屏或多机型适配、转屏后引导错位 | [布局与触控验收](references/performance-and-input.md#横竖屏与多机型适配)。检查可用空间、落点和结算按钮。 |
| 收纳或找物关卡的控件布局 | [已确认的收纳 UI](references/approved-ui-layout.md)。沿用横竖屏布局、单背景与储物格提示。 |
| 模型、贴图、动画、产物与 UI 替换 | [资源与导出专项检查](references/asset-and-export-checks.md)。按人物换皮、材质绑定、画面异常、主题替换或动画驱动摆放定位。 |
| 批量 UI、语言、声明 | [批量 UI 与单文件预算](references/asset-and-export-checks.md#批量-ui-与单文件预算)、[缩放与多语言文字](references/asset-and-export-checks.md#缩放与多语言文字)、[声明与多语言布局](references/asset-and-export-checks.md#声明与多语言布局)。 |
| 已出画面但首次拖动无反应 | [启动性能与就绪状态](references/asset-and-export-checks.md#启动性能与就绪状态)。核对输入注册、事件与首次实际位移。 |
| 启动慢、首次动作长帧、持续掉帧、内存、低帧率拖动或近景血条 | [运行性能与输入适配](references/performance-and-input.md)。按症状选同条件对照。 |
| SuperHTML 报 WASM 错、旧画面、包超限、上传完整源工程 | [构建设置与旧包排查](references/asset-and-export-checks.md#superhtml-构建设置与旧包排查)、[严格体积预算](references/asset-and-export-checks.md#严格体积预算)、[完整 Cocos 工程 ZIP](references/asset-and-export-checks.md#完整-cocos-工程-zip-交付)。 |
| 受限 iframe 启动失败、`SecurityError` 或缺少 `allow-same-origin` | 按首个异常定位[受限沙盒启动](references/packaged-runtime-checks.md#受限沙盒启动)。堆栈指向 `localStorage` 时，查[引擎探测与业务直接读取](references/packaged-runtime-checks.md#受限-iframe-的浏览器存储)。 |
| 在已优化的 AppLovin 包上继续改、从源码重建并保留包内修复 | [以上轮交付为基线](references/packaged-runtime-checks.md#继续优化已交付的-applovin-包) · [AppLovin 渠道要求](references/platform-review-standards.md#applovin-试玩要求) |
| 现有 HTML、SDK、商店分流、声音、沙盒故障 | [包体修改与渠道验证](references/packaged-runtime-checks.md)。Unity 按钮或传送带故障、iPhone 启动黑屏和运行中整页消失各有对应段落。 |
| Unity 提示 missing mraid.open() | [Unity 上传报错排查](references/platform-review-standards.md#unity-上传报错排查) |
| AppLovin、Google Ads、Mintegral、Unity Ads 适配或审核 | [平台审核标准](references/platform-review-standards.md)。按目标平台核对封装、SDK 入口和生命周期。 |

## 收尾与技能维护

- 交付时说明改动、验证结果和可查看的文件。项目文档维护已授权时，将可复用的原因与检查补到现有文档。仅在用户明确要求或已有维护授权时更新共享技能。
- 更新技能前备份原文件并检查并行改动。合并重复规则，把已验证且可迁移的经验写入对应参考。具体实现留在项目，用户的命名约定标明适用项目与渠道。
- 更新后运行技能格式校验，检查受影响的引用，并用典型任务复核修改后的执行路径。
