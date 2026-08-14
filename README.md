# dsh-user-message-nav

**DeepSeek Harness 用户消息导航栏插件**

在 Harness Web 界面右侧新增一个浮动「消息导航」栏：默认折叠为一个小胶囊，鼠标悬停展开，列出当前会话中你发送的每一条消息（序号 + 时间 + 两行预览），点击即可快捷跳转到聊天流中的对应位置。跳转带「先快后慢」的滚动动画与高亮描边，并支持逐条上翻/下翻、一键跳转最新，以及加载被历史窗口折叠掉的更早消息。

---

## 功能特性

- **默认折叠 / 悬停展开**：右侧小胶囊（💬 消息 + 数量徽标），鼠标移上去面板淡入，移开自动收起；
- **消息列表**：当前会话中所有用户消息（含运行中插话的 steering 消息），按聊天顺序编号，显示发送时间与两行内容预览；
- **快捷跳转**：点击条目，聊天区以 easeOutCubic（先快后慢）动画滚动到该消息，并带品牌色高亮描边；
- **工具栏**：`上一条` / `下一条`（以当前高亮消息为基准逐条跳转）、`最新`（一键回到底部最新消息）；
- **滚动联动**：手动滚动聊天流时自动高亮视口附近的用户消息；
- **加载更早消息**：Harness 的会话历史是「窗口式」的，较早的消息（约 3 轮以前，或内容超长时更少）会被折叠，需先加载才会出现在聊天流中。面板列表顶部的「加载更早消息」按钮可一键扩展历史窗口，加载后更早的消息进入列表、可正常跳转；
- **状态栏**：面板底部实时反馈操作结果（已定位 / 正在加载 / 失败原因等），出错时可直接看到错误信息；
- **主题跟随**：背景使用 Harness 主题令牌 `--dsw-alias-bg-base`（毛玻璃），浅色/深色主题自动适配。

---

## 文件说明

| 文件 | 说明 |
| --- | --- |
| `client.js` | 插件「客户端半」完整源码，即 `cordis_define` 的 `code.client` 字段内容 |
| `define-payload.json` | 可直接用于创建插件的完整定义载荷（名称、用途、代码），结构与 `cordis_define` 工具入参一致 |
| `README.md` | 本说明文件 |

---

## 安装方法

本插件是 **DSH 动态 Cordis 插件**，运行在 Harness Web 页面（浏览器端），不需要修改部署配置，也不需要重启服务。有两种安装方式：

### 方式 A：让 Agent 创建（推荐）

在任意 DSH Web 会话中，直接对你的 Agent 说：

> 请用 `dsh-user-message-nav/client.js` 的内容作为 `code.client`，创建一个名为 `user-message-nav` 的动态 Cordis 插件（idPrefix 用 `msgnav`），并在浏览器中运行它。

然后把 `client.js` 的完整内容粘贴给 Agent（或告诉 Agent 代码文件的位置）。Agent 会调用 `cordis_define` 定义插件并执行 `cordis_run` 激活。

### 方式 B：使用定义载荷

如果环境支持以 JSON 载荷定义插件，可以直接读取 `define-payload.json` 作为输入（它包含 `plugin` / `name` / `purpose` / `code.client` 四个字段，与 `cordis_define` 工具的参数一一对应）。

### 批准运行

插件首次（或每次升级）运行时，浏览器端会弹出 **Run 卡片**，需要你点击「允许 / approve」才会真正加载生效。之后页面右侧即可看到消息导航胶囊。

> 提示：插件是**会话级**的——它由某个会话的 Agent 创建并绑定该会话，其他会话需要各自创建一份；插件在浏览器端加载，刷新页面后会自动重新装载。

---

## 使用说明

1. **展开**：鼠标悬停右侧胶囊（或点击/键盘回车），面板展开；鼠标移开面板自动收起；
2. **跳转**：点击列表条目，聊天区滚动到该消息并高亮；底部状态栏显示「已定位到 #n」；
3. **逐条浏览**：用底部工具栏 `上一条` / `下一条` 按顺序翻阅；`最新` 直接跳到最后一条；
4. **查看更早消息**：当状态栏提示「更早的消息尚未加载」、或点击条目提示「未加载，请先点『加载更早消息』」时，点击列表顶部的 `加载更早消息` 按钮，历史窗口向前扩展，随后即可跳转；
5. **当前定位**：手动滚动聊天流时，列表会自动高亮视口附近的那条用户消息。

---

## 自定义

所有样式集中在 `client.js` 顶部的 `NAV_CSS` 模板字符串中，按需修改后重新走「安装方法」流程即可（定义新 Package 并 update 运行）。

常用调整点：

| 想改什么 | 位置 |
| --- | --- |
| 面板宽度 / 最大高度 | `.dsh-msg-nav-panel` 的 `width` / `max-height` |
| 背景（跟随主题 / 透明度 / 毛玻璃） | `.dsh-msg-nav-panel` 与 `.dsh-msg-nav-pill` 的 `background` / `backdrop-filter`（`--dsw-alias-bg-base` 即 Harness 底色） |
| 滚动动画时长与缓动 | `UserMessageNav` 内 `animateScroll` 的 `duration = 420` 与 `eased` 公式（当前为 easeOutCubic：先快后慢） |
| 悬停位置（上/下/左） | `.dsh-msg-nav-host` 的 `top` / `right` |
| 预览行数 | `.dsh-msg-nav-preview` 的 `-webkit-line-clamp: 2` |
| 跳转对齐偏移（默认上方 96px） | `jumpTo` 中 `animateScroll(port, port.scrollTop + top - 96)` 的 `96` |

---

## 工作原理（给开发者）

- **挂载点**：注册在 `shell.overlay` 槽位（根级可叠加浮层，additive，不替换任何现有 UI）；浮层默认点击穿透，面板自身通过 `pointer-events: auto` 接收交互；
- **数据来源**：客户端 `sessions` 服务 —— `sessions.list` 快照读取当前会话 id，`sessions.binding(id).session` 订阅 `ConversationSnapshot`，从 `chat.nodes`（keyed 节点存储）过滤 `kind === 'user'` / `'steering'` 节点，只提取 `key / seq / time / 文本预览` 等标量字段；
- **跳转机制**：消息行 DOM 带有产品自身的锚点属性 `data-chat-anchor-key`，滚动容器为 `[data-conversation-scroll]`（找不到时向上回溯第一个可滚动祖先，再兜底 `scrollIntoView`）；用 `requestAnimationFrame` 驱动 420ms easeOutCubic 缓动，连续跳转自动取消上一次动画；
- **加载更早**：调用会话面的 `session.loadOlder()` 扩展历史窗口（对应聊天流里的「加载更早内容」按钮），加载完成后快照更新、列表自动追加更早消息；
- **主题**：颜色全部使用 `--dsw-alias-*` 主题令牌（`bg-base` / `border-l1` / `label-primary` / `label-secondary` / `brand-primary`），并保留纯色 fallback 以兼容不支持 `color-mix` 的旧浏览器。

> 注意：动态客户端插件的运行环境是受限闭包——只能用 `React` / `styles` / `host` / `ctx` 等注入符号与浏览器原生全局（如 `document`），**不能**使用 `import` / `require`、JSX、`setTimeout` / `fetch` 等被屏蔽的全局；本插件全部遵守该约束。

---

## 故障排查

| 现象 | 原因与处理 |
| --- | --- |
| 面板不显示 | 未批准 Run 卡片；或刷新页面后等待客户端包重新装载（几秒） |
| 点击条目不滚动 | 状态栏会显示具体原因：`未加载，请先点「加载更早消息」` 表示该消息还在历史窗口之外；`跳转出错: ...` 请把错误文字反馈给维护者 |
| 列表只有少量消息 | 是 Harness 历史窗口机制所致（约 3 轮前的消息被折叠），点列表顶部「加载更早消息」逐步展开 |
| 面板盖住聊天内容 | 默认悬停才展开，移开鼠标即收起；如需常驻可改 `.dsh-msg-nav-panel` 的 `position` 或让 `open` 默认 `true` |
| 深浅色主题下背景不跟随 | 确认浏览器支持 `color-mix`（Chrome 111+ / Firefox 113+ / Safari 16.2+）；不支持时已回退为纯 `--dsw-alias-bg-base` |

---

## 版本历史

| 包版本 | 说明 |
| --- | --- |
| pkg-10 | 初版：右侧浮动消息导航面板（常驻展开） |
| pkg-11 | 默认折叠胶囊 + 悬停展开；毛玻璃背景跟随 Harness 底色；样式重做 |
| pkg-12 | 修复列表裁剪无法滚动、字号过大；两行预览；跳转加固 + 状态栏反馈 |
| pkg-13 | 修复 `flashRef` 判空 bug（`null.classList` 抛错导致跳转中断） |
| pkg-14 | 新增 上一条/下一条/最新 跳转按钮；先快后慢滚动动画；「加载更早消息」按钮（`session.loadOlder()`） |
| pkg-15 | 代码审查修复：展开面板时列表自动贴底（最新消息可见）；列表通知去抖（仅会话切换时重建订阅）；会话切换清空状态残留；`activeKey` 仅在找到消息行后设置 |
