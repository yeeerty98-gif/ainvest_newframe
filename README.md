# 并行开发说明

这是 React + Vite 演示项目。首次安装运行 `npm install`，启动运行 `npm run dev`，提交前运行 `npm run build`。

使用 Codex 等支持 `AGENTS.md` 的工具时，AI 会读取项目及对应目录的开发说明。其他 AI 工具可以在对话中附一句“请先阅读仓库根目录和我负责目录里的 AGENTS.md”，再直接描述想做的页面或演示流程。

各功能负责人可以在独立分支中修改各自目录：

| 功能 | 主要文件 | 用途 |
| --- | --- | --- |
| News | `src/features/news/NewsPage.tsx` | News 标签页内容 |
| Watchlist | `src/features/watchlist/WatchlistPage.tsx` | Watchlist 标签页内容 |
| Screener | `src/features/screener/ScreenerPage.tsx` | Screener 标签页内容 |
| Charts | `src/features/charts/ChartsPage.tsx` | Charts 标签页内容 |
| Aime | `src/features/aime/AimeChatPanel.tsx`、`src/features/aime/useAimeDemo.ts` | 对话界面与演示回答流程 |

News 已有两个演示场景，Watchlist、Screener 和 Charts 的页面目前为空。各负责人可以在自己目录修改页面、样式、模拟数据和 `demo.ts`，框架会自动发现各目录的 `demo.ts`，通常不需要修改公共框架。

右下角的模式表示当前标签页的子场景，每个标签单独记录选择。工具负责人在自己的 `demo.ts` 中配置：
- `id` 对应标签页的工具 ID，保持唯一。
- `Page` 是该工具的页面组件。页面可从 `scenario` 获取当前场景，从 `interaction` 获取 Aime 传来的演示数据。
- `scenes` 是模式菜单中的选项，第一项为默认场景。
- `respond` 根据场景和用户消息返回演示回答，以及可选的页面互动数据。返回的数据只更新用户发送消息时所在的标签页。

News 的 `demo.ts`、`scenarios.ts` 和 `NewsPage.tsx` 提供完整示例。其余三个工具目前只有“默认”场景，尚未实现回答和页面交互。通用模式仍会生成模拟看板。共享的演示数据类型在 `src/features/toolDemo.ts`，场景状态和菜单分别由 `src/features/aime/useToolScenes.ts`、`ModeMenu.tsx` 维护。

框架布局、标签状态和组装位于 `src/AppShell.tsx`、`src/BrowserTabs.tsx` 和 `src/main.tsx`。公共文件由框架负责人协调修改；其他开发者完成自己的分支后提交合并请求。My Tools 及其排序存于浏览器本地，不会随 Git 同步。

# React Web 框架

```bash
npm install
npm run dev
npm run build
```

`src/AppShell.tsx` 导出 `AppShell` 和 `AppShellProps`。通过 `sidebar` 注入业务侧栏，通过 `headerRight` 注入任意右上角组件；`headerLeft`、`sidebarFooter` 和 `children` 分别对应标题、侧栏底部和主内容。`sidebar` 也可传入 `({ collapsed }) => ReactNode`，以适配收起状态。收起状态支持 `defaultCollapsed` 非受控模式或 `collapsed` / `onCollapsedChange` 受控模式。示例见 `src/main.tsx`。

样式通过 `src/shell.css` 引入。示例中的菜单和主内容仅展示插槽用法，业务可完全替换。

## 侧栏功能区

`SidebarSections`、`AimeSection` 和 `StudioSection` 从 `src/SidebarSections.tsx` 导出，均为受控的纯 UI 组件。Aime 选项接受 `id`、`label`、自定义 React `icon` 和可选 `unread`；Studio 选项接受 `id` 和 `label`。组件固定提供 hover 样式，通过 `onSelect(id)`、`onAdd()` 和 `onMore(id)` 接收交互，路由、数据获取和未读状态由业务方负责。

```tsx
<SidebarSections
  aime={{ items: [{ id: 'library', label: 'Library', icon: <LibraryIcon />, unread: true }], onSelect }}
  studio={{ title: 'Apps', titleIcon: <StudioIcon />, items: [{ id: 'watchlist', label: 'Watchlist' }], showAdd: true, showMore: true, onSelect, onAdd, onMore }}
/>
```

预览使用的菜单示例数据位于 `src/mock/sidebar.ts`，示例页面负责将图标名称映射为 React 节点后传给组件。

顶部使用 `src/BrowserTabs.tsx` 的 `BrowserTabs`。通过 `useBrowserTabs` 管理标签，点「+」或从 Apps 打开页面，可切换、拖动排序和关闭。移动端的底部导航使用 `MobileNavigation`，示例数据位于 `src/mock/navigation.ts`。

顶部快捷按钮 `SymbolsButton` 从 `src/HeaderButtons.tsx` 导出，支持 `onClick` 和 `disabled`；Symbols 文字可通过 `label` 配置。按钮本身不绑定业务行为。

`AimeChatButton` 的 `label` 和 `icon` 由业务传入，在 `AppShell` 内自动跟随侧栏收起状态切换样式，并通过 `onClick` 对接业务。

`PromotionButton` 接受 `expandedImage`、`collapsedImage`、`label` 和可选 `onClick`，自动按侧栏状态展示业务提供的图片或 SVG。示例资源仅用于预览。

`DownloadButton` 与付费引导组件一样，接受 `expandedImage`、`collapsedImage`、`label` 和可选 `onClick`，自动跟随侧栏状态。

`UserProfile` 是受控的用户信息组件：传入 `loggedIn: true`、`name`、`avatar` 和可选 `plan` 展示用户，或传入 `loggedIn: false` 和 `onLogin` 展示 LogIn。组件自动适配侧栏收起状态，不处理认证。

`RewardsButton` 使用固定图标；通过 `unread` 控制红点，通过 `onClick` 对接业务。

Studio 的 `title` 由外部传入；`showAdd` 和 `showMore` 分别控制添加按钮和选项更多按钮，默认均为 `false`。按钮点击通过 `onAdd`、`onMore(id)` 回调处理。

Studio 的 `titleIcon` 用于收起态标题入口，`onTitleClick` 处理其点击。`showCollapsedItemIcons` 默认为 `false`，此时展示标题图标；设为 `true` 时展示各选项的 `icon` 并隐藏标题图标。没有 `icon` 的选项在图标模式下不显示。收起态使用 `CollapsedStudioSection`，与展开态共享同一份配置。

Studio 通过 `menuActions` 传入更多菜单的 `id`、`label`、`icon`，操作点击通过 `onMenuAction(itemId, actionId)` 通知业务；示例数据位于 `src/mock/studioActions.tsx`。

顶部左侧可使用 `HeaderNavigation`，通过 `showSymbols` 和 `showMenu` 控制搜索和菜单展示，默认均展示。`symbols` 和 `menu` 传入各组件的业务配置。

Aime 区域支持 `defaultExpanded` 设置初始展开状态，选项的 `exposed: true` 表示区域收起时仍显示。整条分割线按钮用于切换。

同时使用展开态和收起态 Aime 区域时，将同一份 `expanded` 和 `onExpandedChange` 传给两者以共享状态；也可只使用 `defaultExpanded` 管理单个展开态区域。

Aime 选项可传入 `submenu.sections` 启用 hover 二级菜单。每组支持外部 `title`、可选 `headerIcon` 和 `onHeaderClick`；选项支持 `actionIcon`、`onAction` 和 `onClick`。示例见 `src/mock/aimeSubmenu.tsx`。

Aime 二级菜单或分组没有选项时展示空状态；可用 `emptyText` 自定义文案，默认 `No Record`。

Studio 收起态标题入口可设置 `collapsedTitleMenu` 和 `collapsedTitleMenuTrigger`（`hover` 或 `click`）复用 Aime 菜单；不传菜单时不显示，选项图标模式下不显示标题入口。

Aime 和 Studio 的二级悬浮菜单共用 `src/SidebarSubmenu.tsx`，统一维护样式、空状态、尺寸和交互。


`AppShell` 支持独立 `login` 插槽（可使用 `LoginButton`），`rightActions` 接受包含 `id`、`label`、`icon`、可选 `showLabel` 和 `content` 的操作项；点击后在内容区右侧显示对应内容，重复点击或点击关闭按钮可收起。`headerRight` 仍可注入自定义内容。

左侧业务面板由 `leftPanelOpen`、`leftPanel` 和 `onLeftPanelClose` 控制；业务方将 Aime Chat 和 New Chat 的点击事件接到同一个打开状态。面板内容由业务传入，支持拖拽调整宽度。

付费引导可选传入 `popover`：包含 `image`、`title` 和自定义 React `button`，不传时不显示浮层。

付费浮层支持 `onCardClick`、`onTitleClick`；按钮点击由外部传入的 `button` 自行处理。标题有独立回调时及点击按钮时不会触发卡片回调。

响应式内容区：768px 及以上主内容最小 370px，空间不足时按侧栏、右面板、左面板顺序让出空间；必要时先关闭右面板再通知业务关闭左面板。使用受控 `leftPanelOpen` 时，业务必须在 `onLeftPanelClose` 中更新状态；受控侧栏同样需响应 `onCollapsedChange`。小于 768px 时，左右面板覆盖内容区并按打开顺序叠放。

左右内容面板每次打开时：768–1279px 默认 340px；1280px 及以上左侧默认 420px、右侧默认 350px；空间不足时仍遵循自动收缩规则。

小于 768px 时，顶部操作按钮合并为入口，操作项移至右侧面板标题栏；`defaultRightActionId` 设置入口首次打开时默认选中的操作项，未配置或无效时使用第一项。`headerRight` 在移动端也移至面板标题栏。

`PortfolioButton`、`TradeButton` 可通过 `tradingShortcuts` 传入 AppShell，支持 `onClick`；小于 1280px 时仅显示图标，位于 Log In 右侧；小于 768px 时也保留在顶部。

侧栏手动展开/收起会保存到浏览器 localStorage；响应式尺寸和空间不足引起的自动收起不会覆盖记录。受控模式由业务方根据 `onCollapsedChange` 恢复状态。

右侧入口 `HeaderAction` 默认在 hover 或键盘聚焦时显示下方提示，文案使用 `label`；设置 `showTooltip: false` 可关闭单个入口的提示。

侧栏收起态图标可用 `showTooltip` 配置提示；带 hover 二级菜单的 Aime 选项默认不显示提示，可显式覆盖。Studio 标题入口使用 `showCollapsedTitleTooltip`，hover 菜单存在时默认不显示提示。

## 交付与接入说明

- React + TypeScript + Vite 项目，推荐 Node.js 18 及以上。执行 `npm ci` 安装依赖，`npm run dev` 本地预览，`npm run build` 类型检查并生成 `dist/`。
- `src/main.tsx` 包含模拟用户、菜单和状态切换，业务接入时应替换示例数据及回调；登录状态切换仅用于演示。
- `HeaderAction` 的 `showLabel` 和 `showTooltip` 控制文案和提示；`UserProfile` 的 `menuActions` 提供已登录菜单回调。
- 预览使用 localStorage 保存主题、手动侧栏状态。`TooltipManager` 提供通用提示，集成时应在应用根部挂载一次。
- 768px 以下 AInvest 的左右面板为全屏浮层。768px 及以上左右面板和主内容区间隔 6px。
