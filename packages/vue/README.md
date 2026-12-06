# glisse-vue

Apple 的液态玻璃（Liquid Glass）在 Web 上的实现，一套 Vue 3 组件。

这是 [glisse](https://github.com/0kzh/glisse) 的 Vue 版本：**引擎与样式表原样共用**，只把组件层从 React 换成了 Vue。折射、棱镜边缘、squircle 光照、逐帧量出来的弹簧曲线，都还是同一份代码。

- 光学引擎（`src/internal/lens.ts`、`optics.ts`、`drawn.ts`、`refraction.ts`、`spring.ts`）—— 一行没改
- 样式表（`src/styles.css`）—— 同一份，只多了一小段给「字符串图标」定尺寸的规则
- 组件层 —— 用 `<script setup>` 重写，React hook 换成 `attach*` 函数，再由 composable 包一层

所以视觉上和 React 版是同一个东西，差别只在怎么写。

## 快速开始

```bash
npm install        # 安装依赖
npm run dev        # 演示站，http://localhost:5173
npm run build      # 打包到 dist/（ESM + 类型声明 + 样式表）
```

```vue
<script setup lang="ts">
import { ref } from "vue";
import { Button, Glass, Switch } from "glisse-vue";

const on = ref(true);
</script>

<template>
  <Glass :style="{ borderRadius: '24px', padding: '16px' }">
    <Button variant="filled">确定</Button>
    <Switch v-model:checked="on" />
  </Glass>
</template>
```

**样式不用另引。** 组件包在第一次 import 时把样式表注入到 `<head>` 的最前面（和 React 版一样，这样页面自己的 CSS 排在它后面，同权重时压得住它）。想自己 link 一份也行：

```ts
import "glisse-vue/styles.css";
```

演示站（`npm run dev`）把每个组件、每个零件都摆了一遍：五页共 28 个示例卡片。每张卡片可以切「预览 / 代码」，换它身后的壁纸（玻璃折的是身后的画面），也可以点右上角的太阳/月亮换材质——玻璃的颜色取自它所在的主题，所以同一张卡片能看深色和浅色两种。

## 与 React 版对照

| React | Vue |
|---|---|
| `value` + `onValueChange` | `v-model:value`，或 `:value` + `@value-change`（两个事件都会发） |
| `checked` + `onCheckedChange` | `v-model:checked` / `@checked-change` |
| `open` + `onOpenChange` | `v-model:open` / `@open-change` |
| `children` | 默认插槽 |
| `icon={...}`（ReactNode） | `icon`（字符串或组件，见下） |
| `useSidebar()` | `useSidebar()`，同一套上下文 |
| `createPortal` | `<Teleport>` |
| `createContext` | `provide` / `inject` |

**受控与非受控**由「那个 prop 有没有传」决定，和 React 版一致：不传 `value` / `checked` / `open`，组件自己记着；传了，就以你给的为准，同时把改动通过事件告诉你。

```vue
<!-- 非受控 -->
<Switch :default-checked="true" />

<!-- 受控 -->
<Switch v-model:checked="on" />
```

## 图标

图标有两条路，都通：

```vue
<!-- 1. 字符串：按 SVG 内联（v-html） -->
<Input :icon="magnifier" />

<!-- 2. 组件：直接渲染。根节点最好就是 <svg>，样式表是按 .xxx > svg 给尺寸的 -->
<Input :icon="Magnifier" />
```

`Menu` 的 `items[].icon`、`SegmentedControl` / `TabBar` 的 `items[].icon`、`Toolbar` 的 `items[].icon` 同理。

## 组件

一共 48 个导出，和 React 版的清单一一对应。

### 基础

| 组件 | 说明 | 主要 props |
|---|---|---|
| `Glass` | 一块玻璃 | `variant` `regular\|clear`、`interactive`、`tint` |
| `Button` | 按钮，加载时宽度弹性变形 | `variant` `glass\|filled`、`destructive`、`tint`、`loading`、`size`、`type`；`#icon` 插槽 |
| `Progress` | 进度条 | `value`、`max`（默认 1）；不给 `value` 就自己走 |
| `Spinner` | 八根辐条 | `size` `sm\|md\|lg` |

### 表单

| 组件 | 说明 | 主要 props |
|---|---|---|
| `Switch` | 开关，拇指抬起时是透镜 | `checked`、`defaultChecked`、`disabled` |
| `Checkbox` | 勾选框 | `checked`、`defaultChecked`、`indeterminate`、`disabled` |
| `Slider` | 滑杆，拇指抬起时放大轨道 | `value`、`defaultValue`、`min`、`max`、`step`、`disabled`、`name` |
| `Stepper` | 步进器（自己不显示数字） | `value`、`defaultValue`、`min`、`max`、`step`、`name`、`disabled`、`size` |
| `Input` | 输入框 | `value`、`defaultValue`、`icon`、`trailing`、`clearable`、`size`、`disabled`、`type` |
| `SearchField` | 带放大镜与清除按钮的 Input | `icon`、`placeholder`，其余透传给 `Input` |
| `Select` | 下拉按钮，列表是浏览器自己的 `<select>` | `items`、`value`、`defaultValue`、`disabled`、`name`、`size` |
| `Combobox` | 边打字边筛的字段 | `items`、`value`、`defaultValue`、`inputValue`、`filter`、`empty`、`icon`、`size`、`disabled`、`name` |
| `RadioGroup` | 单选组 | `items`、`value`、`defaultValue`、`name`、`disabled`、`orientation` |

`Input` / `Select` / `Combobox` / `ScrollArea` 是 `inheritAttrs: false` 的：`class` 与 `style` 落在最外层，其余属性落到真正的那一个元素上（`<input>`、`<select>`、滚动的那层）。

### 选择

| 组件 | 说明 | 主要 props |
|---|---|---|
| `SegmentedControl` | 分段控件，选中块弹簧般移动、跟随拖动、按住抬成透镜 | `items`、`value`、`defaultValue`、`size`、`link` |
| `TabBar` | 标签栏，与上面同一套引擎 | `items`、`value`、`defaultValue`、`link` |

`items` 的形状：`{ value, label, icon?, href? }`。带 `href` 的标签是链接；`link` 可以换成路由自己的链接组件。

### 浮层

| 组件 | 说明 | 主要 props |
|---|---|---|
| `Menu` | 从触发按钮边缘落下的菜单卡片 | `items`、`label`、`icon`、`align` `start\|end` |
| `ContextMenu` | 右键或长按打开的菜单，包住一块区域 | `items`、`label`、`disabled` |
| `Dialog` | 一句话的问与答 | `open`、`defaultOpen`、`title`、`description`、`dismissible`；`#actions` 插槽 |
| `Modal` | 页面中间的玻璃面板 | `open`、`defaultOpen`、`title`、`closeButton`、`dismissible`、`size`；`#footer`、`#action` 插槽 |
| `Sheet` | 从下边缘滑上来的面板 | `open`、`defaultOpen`、`snapPoints`、`activeSnapPoint`、`dismissible`、`fadeFromIndex`、`handle`、`title`、`closeButton`、`fullWidth`；`#action` 插槽 |

`Menu` / `ContextMenu` 的 `items` 是 `(MenuItem | "separator")[]`，`MenuItem` 为 `{ label, icon?, onSelect?, destructive?, disabled? }`。

`Modal` 的零件也可以自己拼：`ModalHeader`、`ModalTitle`、`ModalAction`、`ModalClose`、`ModalBody`、`ModalFooter`。都给了，就按你给的位置画；不给，`Modal` 按 props 自己组一个。

### 布局

| 组件 | 说明 | 主要 props |
|---|---|---|
| `Toolbar` | 窗口顶上的一条，按钮成组各浮一块玻璃 | `items`：`ToolbarItem[]`、VNode、`"spacer"` |
| `ToolbarTitle` | 工具栏里的标题 | `title`、`subtitle` |
| `ScrollArea` | 会滚的区域，内容在压住它的那条下面变软 | `bar`、`foot` |
| `Sidebar` | 侧栏（需要 `SidebarProvider`） | `side`、`collapsible` `offcanvas\|icon\|none`、`value`、`defaultValue` |
| `SidebarProvider` | 侧栏与内容的外框，管开合 | `defaultOpen`、`open`、`shortcut`（默认 `"b"`，配 ⌘/Ctrl）、`breakpoint` |
| `SidebarHeader` `SidebarFooter` `SidebarContent` `SidebarInset` `SidebarSeparator` | 侧栏的各个部分 | — |
| `SidebarGroup` `SidebarGroupLabel` `SidebarGroupAction` `SidebarGroupContent` | 分组 | `collapsible`、`defaultOpen`、`open` |
| `SidebarMenu` `SidebarMenuItem` `SidebarMenuButton` `SidebarMenuAction` `SidebarMenuBadge` | 行 | `value`、`isActive`、`as`、`size`、`tooltip` |
| `SidebarMenuSub` `SidebarMenuSubItem` `SidebarMenuSubButton` | 子行 | `value`、`isActive`、`as` |
| `SidebarTrigger` | 开合按钮（写在侧栏里会跟着面板走） | `icon` |

`Toolbar` 的 `items` 里放 VNode 要用 `h()`：

```ts
const items = computed<ToolbarEntry[]>(() => [
  h(ToolbarTitle, { title: "文档", subtitle: "12 项" }),
  "spacer",
  [{ label: "返回", icon: h(Icon, { name: "back" }), onSelect: goBack }],
]);
```

## 组合式函数

| 函数 | 作用 |
|---|---|
| `useRefraction(el, selection?, bendsBackdrop?)` | 让 `el` 折射身后的东西，并画出它的边缘（引擎入口，自己造玻璃时用） |
| `usePress(el, active?)` | 按下会亮、会长、会被拖动 |
| `useControllable(value, defaultValue, onChange)` | 受控/非受控统一，返回 `[current, set]` |
| `useSidebar()` | 侧栏状态：`state`、`open`、`setOpen`、`openMobile`、`isMobile`、`toggleSidebar` |

## 玻璃要看得见，得有个东西可折

玻璃折的是身后的画面，所以演示站的每个示例都摆在一张壁纸上，并且把那层图标出来：

```html
<img class="backdrop" data-glisse-backdrop src="/backdrop.webp" />
```

`data-glisse-backdrop` 告诉引擎「这层就是它要折的东西」，跨浏览器都会去折它。深色主题由 `data-theme="dark"` 交给玻璃自己（壁纸是深的，玻璃就得按深色算）：

```html
<div data-theme="dark">…玻璃…</div>
```

## 目录结构

```
src/
  index.ts              入口：导出组件、类型，并注入样式
  styles.css            样式表（与 React 版同一份）
  composables.ts        useRefraction / usePress / useControllable
  components/           48 个组件
  internal/
    lens.ts optics.ts drawn.ts refraction.ts spring.ts svg.ts hold.ts
                        光学与绘制引擎（从 React 版原样搬来）
    segments.ts menu-rows.ts scroll.ts modal.ts press.ts styles.ts
                        引擎的框架无关部分
    *.vue               组件共用的内部模板（Segments、MenuSurface、SheetPanel…）
    *-context.ts        provide/inject 的键与类型
demo/
  App.vue               演示站：侧栏导航 + 工具栏 + 五个分组
  pages/                基础 / 表单 / 选择 / 浮层 / 布局
  ui/Preview.vue        预览卡片：预览/代码切换、壁纸切换
  snippets.ts           每个示例的源码
  site.css              演示站的样式
```

## 开发

```bash
npm run dev        # 演示站
npm run typecheck  # vue-tsc --noEmit
npm run build      # 类型检查 → 打包 → 生成 .d.ts
```

`vite build` 出三样东西：`dist/glisse-vue.js`（ESM，样式已内联）、`dist/styles.css`（想自己 link 的话）、`dist/index.d.ts` 与各组件的声明文件。

## 与 React 版的差异

1. **字符串图标**：Vue 这边允许把图标写成 SVG 字符串，内部用 `v-html` 画。样式表为此补了几条 `.xxx > span > svg` 的尺寸规则。
2. **`Toolbar` 的 `items`**：React 那边直接放 JSX，这边放 VNode（`h(...)`）、字符串或 `"spacer"`。
3. **`Modal` 的插槽**：React 用 `footer` / `action` 这两个 prop，这边是 `#footer` / `#action` 插槽；`Dialog` 的 `actions` 同理。
4. **布尔 prop 的三态**：`open` / `checked` / `isActive` 这些「传了才受控」的布尔量，默认值显式写成 `undefined` —— Vue 会把没传的布尔 prop 当成 `false`，不这样写就永远是非受控失效。

## 许可

MIT。引擎与样式来自 [glisse](https://github.com/0kzh/glisse)，版权归原作者 Kelvin Zhang。
