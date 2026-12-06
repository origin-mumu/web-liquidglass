# web-liquidglass

Apple 的液态玻璃（Liquid Glass）在 Web 上的实现，同一套引擎，两个框架的组件库。

折射、棱镜边缘、squircle 光照、自绘边缘图，以及逐帧量出来的弹簧曲线，都是**同一份代码**（`lens`、`optics`、`drawn`、`refraction`、`spring`）和**同一份样式表**（`styles.css`）。React 版和 Vue 版的差别只在组件层：同一块玻璃，两种写法。

## 目录

```
packages/
  react/        glisse —— React 组件（含文档站 site/）
    src/        48 个导出、引擎、样式表
    test/       321 个测试（vitest + jsdom）
    site/       文档站：预览卡片、props 表、代码示例
  vue/          glisse-vue —— Vue 3 组件
    src/        同样 48 个导出，组件用 <script setup> 重写
    demo/       演示站：五页 28 张示例卡片
```

两个包各自独立：各有 `package.json`、`tsconfig`、构建配置，可以单独安装、单独发布。

## 跑起来

```bash
# 装依赖（三个项目各装各的，一条命令跑完）
npm run install:all

# Vue 版演示站 → http://localhost:5173
npm run dev:vue

# React 版文档站 → http://localhost:5173（另一个端口）
npm run dev:react

# 构建
npm run build:vue
npm run build:react

# 测试（React 版的引擎测试）
npm run test:react
```

也可以进各自的目录跑，`npm install && npm run dev`，效果一样 —— 每个包都是独立的，互不依赖（没有用 workspaces，npm 处理两个包名相近的 workspace 时会报 `edgesOut`）。

## 两个版本

| | React | Vue |
|---|---|---|
| 包名 | `glisse` | `glisse-vue` |
| 组件写法 | `forwardRef` + `useLayoutEffect` | `<script setup>` + composable |
| 受控 | `value` + `onValueChange` | `v-model:value` |
| 插槽 | `children` / `icon` prop | 默认插槽 / `#icon` |
| 门户 | `createPortal` | `<Teleport>` |
| 上下文 | `createContext` | `provide` / `inject` |
| 演示站 | 每个组件一页，带 props 表 | 五页分组，每张卡片可换壁纸与材质 |

引擎的框架无关部分（`refraction.ts` 里的 `attachRefraction`、`attachPress`）由 Vue 版提供，React 版在它之上包了一层 hook。

## 这个仓库在 glisse 基础上做了什么

`packages/react` 源自 [0kzh/glisse](https://github.com/0kzh/glisse)，在原项目上做了三处改动：

1. **文档站中英双语** —— 保留英文原文，新增中文，顶栏一个按钮切换，选择记在 localStorage。
2. **修菜单展开时闪白圈** —— 卡片从触发按钮长出来时，边缘高光图还是触发按钮那张 40×40 的圆，被拉伸到卡片上就是一个错位的椭圆环。改成落定那一帧先按卡片尺寸重画边缘，再让"变形中的边缘"让位给它。
3. **修对话框打开时材质跳变** —— 卡片在 `<dialog>` 里，`showModal()` 之前没有尺寸，引擎就当成"小玻璃"先给磨砂，等它落定才换成有折射的玻璃。改成等对话框打开之后再挂折射。

`packages/vue` 是照着同一套引擎重写的 Vue 版本，并额外补了：字符串图标（`<span v-html>`）的尺寸与基线、布尔 prop 的三态（Vue 会把没传的 `boolean` 当成 `false`）、函数式组件的写法（不能返回函数）。

## 许可

MIT。引擎与样式来自 [glisse](https://github.com/0kzh/glisse)，版权归原作者 Kelvin Zhang。
