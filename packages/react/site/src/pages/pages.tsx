import { Slider } from "glisse";
import { useState, type ComponentType, type ReactNode } from "react";

import Captioned from "../examples/backdrop";
import Corners from "../examples/corners";
import Lens from "../examples/lens";
import { useText, type Text, type Translate } from "../i18n";
import { Code } from "../ui/code";
import { Page, Props, type Prop } from "../ui/page";
import { WALLPAPERS, type WallpaperName } from "../backdrops/wallpaper";
import { Link } from "../router";
import { Preview, type Scene } from "../ui/preview";

const modules = import.meta.glob<{ default: ComponentType }>("../examples/*.tsx", { eager: true });
const sources = import.meta.glob<string>("../examples/*.tsx", { eager: true, query: "?raw", import: "default" });

function Example({ name, scene, without, height, bleed }: { name: string; scene?: Scene; without?: WallpaperName[]; height?: number; bleed?: boolean }) {
  const Demo = modules[`../examples/${name}.tsx`]!.default;
  return (
    <Preview code={sources[`../examples/${name}.tsx`]!} scene={scene} without={without} height={height} bleed={bleed}>
      <Demo />
    </Preview>
  );
}

const NATIVE = (element: string): Prop => ({
  name: "...props",
  type: element,
  description: ["Everything else is passed to the element, including className, style and ref.", "其余属性都会传给元素，包括 className、style 和 ref。"],
});

// What the first page's lens is made of, each set by a slider: its size, and five of Glass's custom properties (see Theming).
const LENS = [
  { name: "size", label: ["Size", "尺寸"], min: 80, max: 240, step: 2, from: 150, places: 0 },
  { name: "depth", label: ["Depth", "深度"], min: 0.05, max: 1, step: 0.01, from: 0.55, places: 2 },
  { name: "bend", label: ["Bend", "弯曲"], min: -1, max: 3, step: 0.05, from: 1.7, places: 2 },
  { name: "dispersion", label: ["Dispersion", "色散"], min: 0, max: 3, step: 0.05, from: 1.4, places: 2 },
  { name: "zoom", label: ["Zoom", "缩放"], min: 1, max: 2, step: 0.01, from: 1.29, places: 2 },
  { name: "blur", label: ["Frost", "磨砂"], min: 0, max: 12, step: 0.5, from: 0, places: 1 },
] as const satisfies readonly { name: string; label: Text; min: number; max: number; step: number; from: number; places: number }[];
type LensSettings = Record<(typeof LENS)[number]["name"], number>;

/** A lens to drag about over a picture, under the sliders that set what it's made of. */
function LensDemo({ height = 420 }: { height?: number }) {
  const t = useText();
  const [lens, setLens] = useState(() => Object.fromEntries(LENS.map((setting) => [setting.name, setting.from])) as LensSettings);
  return (
    <>
      <div className="lens-settings" role="group" aria-label={t("Lens", "透镜") as string}>
        {LENS.map(({ name, label, min, max, step, places }) => (
          <div key={name}>
            <span>
              {t(label[0], label[1])}
              <output>{lens[name].toFixed(places)}</output>
            </span>
            <Slider
              aria-label={t(label[0], label[1]) as string}
              min={min}
              max={max}
              step={step}
              value={lens[name]}
              onValueChange={(value) => setLens((now) => ({ ...now, [name]: value }))}
            />
          </div>
        ))}
      </div>
      <Preview code={sources["../examples/lens.tsx"]!} scene="sky" height={height}>
        <Lens {...lens} />
      </Preview>
    </>
  );
}

/** Glass, a button and a segmented control, their corners shaped by the slider over them: round at 0, a squircle's at 1. */
function CornersDemo() {
  const t = useText();
  const [squircle, setSquircle] = useState(1);
  // What the slider sets, as CSS has it: a round corner is superellipse(1), and a squircle's superellipse(2).
  const shape = squircle <= 0 ? "round" : squircle >= 1 ? "squircle" : `superellipse(${(1 + squircle).toFixed(2)})`;
  return (
    <>
      <div className="lens-settings" role="group" aria-label={t("Corners", "圆角") as string}>
        <div>
          <span>
            {t("Squircle", "超椭圆")}
            <output>{shape}</output>
          </span>
          <Slider aria-label={t("Squircle", "超椭圆") as string} min={0} max={1} step={0.05} value={squircle} onValueChange={setSquircle} />
        </div>
      </div>
      <Preview code={sources["../examples/corners.tsx"]!} scene="sky" height={400}>
        <Corners shape={shape} />
      </Preview>
    </>
  );
}

function Introduction() {
  return (
    <Page
      title={["Introduction", "简介"]}
      lead={[
        "Glisse is Apple's Liquid Glass for the web: React components whose glass bends, frosts and lights what it covers, in Chrome and in Safari.",
        "Glisse 是 Web 上的 Apple 液态玻璃：一组 React 组件，玻璃会弯曲、磨砂，并照亮它背后的内容，在 Chrome 与 Safari 中都能用。",
      ]}
    >
      <Example name="tab-bar" scene="ventura" without={["sonoma", "ipad", "sky"]} height={300} />
      <LensDemo />
    </Page>
  );
}

function Installation() {
  const t = useText();
  return (
    <Page title={["Installation", "安装"]} lead={["Install the package, then use the components. Their styles come with them.", "安装这个包，然后使用组件。样式会随之而来。"]}>
      <Code plain>npm install glisse</Code>
      <Code>{`import { Button, Switch } from "glisse";

export function Settings() {
  return (
    <div>
      <Switch aria-label="Wi-Fi" defaultChecked />
      <Button variant="filled">Continue</Button>
    </div>
  );
}`}</Code>
      <p>{t("Requires React 18 or later. Works with any bundler and with server rendering.", "需要 React 18 或更高版本。适用于任何打包工具，也支持服务端渲染。")}</p>
      <h2>{t("Dark mode", "深色模式")}</h2>
      <p>
        {t("Glass follows the system's appearance. To set it yourself, put ", "玻璃会跟随系统的外观。若要自己指定，可在任意祖先元素上设置 ")}
        <code>data-theme="light"</code>
        {t(" or ", " 或 ")}
        <code>data-theme="dark"</code>
        {t(" on any ancestor.", "。")}
      </p>
      <Code>{`<html data-theme="dark">`}</Code>
      <h2>{t("Agent skill", "智能体技能")}</h2>
      <p>
        {t("Teach your coding agent to build with Glisse, or to turn the interface you have into Liquid Glass. See ", "教你的编码智能体用 Glisse 构建界面，或把现有的界面变成液态玻璃。参见 ")}
        <Link href="/docs/skill">{t("Agent skill", "智能体技能")}</Link>
        {t(".", "。")}
      </p>
      <Code plain>npx skills add 0kzh/glisse</Code>
    </Page>
  );
}

function Skill() {
  const t = useText();
  return (
    <Page
      title={["Agent skill", "智能体技能"]}
      lead={["Teach your coding agent to build with Glisse, or to turn the interface you have into Liquid Glass.", "教你的编码智能体用 Glisse 构建界面，或把现有界面变成液态玻璃。"]}
    >
      <Code plain>npx skills add 0kzh/glisse</Code>
      <p>
        {t("It adds a skill named ", "它会在你的项目中添加一个名为 ")}
        <code>glisse</code>
        {t(
          " to your project, for Claude Code, Cursor, Codex and other agents that read skills. The agent uses it whenever the work involves Glisse; call it by name to be sure.",
          " 的技能，供 Claude Code、Cursor、Codex 等能读取技能的智能体使用。只要工作涉及 Glisse，智能体就会用它；想确保用到，就直接点名调用。",
        )}
      </p>
      <h2>{t("Convert an existing app", "改造现有应用")}</h2>
      <p>
        {t(
          "In a project that already has an interface, built with shadcn/ui, Radix, MUI or components of your own, ask for it to be converted:",
          "在已经有界面的项目里——无论界面是用 shadcn/ui、Radix、MUI 还是你自己的组件搭的——直接要求它改造：",
        )}
      </p>
      <Code plain>/glisse make my app liquid glass</Code>
      <ul>
        <li>
          {t(
            "It installs Glisse and finds the controls you have: buttons, fields, selects, switches, tabs, dialogs, sheets, sidebars.",
            "它会安装 Glisse，并找出你现有的控件：按钮、输入框、下拉选择、开关、标签页、对话框、面板、侧边栏。",
          )}
        </li>
        <li>
          {t("Each is replaced with its Glisse counterpart, keeping its state, its handlers and its labels.", "每个控件都换成 Glisse 中对应的组件，同时保留它的状态、事件处理函数和标签文字。")}
        </li>
        <li>
          {t(
            "Glass is given something to be over, a picture or the page's own content, marked so it bends in every browser.",
            "为玻璃安排一个被覆盖的底层——一张图片或页面自身的内容——并加以标记，让它在所有浏览器里都能弯曲。",
          )}
        </li>
        <li>
          {t("Styling that Glisse takes the place of is removed; your layout and your logic are left as they are.", "被 Glisse 取代的样式会被移除；你的布局和逻辑保持原样。")}
        </li>
      </ul>
      <p>
        {t("Name a part to convert only that: ", "指明某一部分，就只改造那部分：")}
        <code>/glisse convert the settings page</code>
        {t(". Read the diff as you would any other change.", "。请像审阅任何改动一样查看 diff。")}
      </p>
      <h2>{t("Build something new", "从零构建")}</h2>
      <Code plain>/glisse build a settings sheet with a slider and two switches</Code>
      <p>
        {t("The skill knows which component to reach for, how each is composed and controlled, how to theme them with ", "这个技能知道该用哪个组件、每个组件如何组合与受控、如何用 ")}
        <code>--lg-*</code>
        {t(" properties, and the mistakes to avoid.", " 属性定制主题，以及要避开哪些坑。")}
      </p>
    </Page>
  );
}

/** What glass needs of the page behind it: the Glass page's last section. */
function Backdrops() {
  const t = useText();
  return (
    <>
      <h2 id="backdrops">{t("Backdrops", "背景")}</h2>
      <p>
        {t("Chrome bends whatever is behind the glass. For Safari and Firefox, add ", "Chrome 会弯曲玻璃背后的一切。在 Safari 和 Firefox 中，需要给玻璃背后的图片、视频或容器加上 ")}
        <code>data-glisse-backdrop</code>
        {t(" to the image, video or container behind it.", "。")}
      </p>
      {/* The picture is the example's own, so it's shown over the plain page alone. */}
      <Preview code={sources["../examples/backdrop.tsx"]!} scene="plain" without={["ventura", "sonoma", "ipad", "sky"]} height={320}>
        <div data-theme="dark" style={{ display: "contents" }}>
          <Captioned photo={WALLPAPERS.sky.src} />
        </div>
      </Preview>
      <p>
        {t("Without it, the glass still frosts there but doesn't bend. Images from another site need CORS headers and ", "不加的话，那里的玻璃依然会磨砂，但不会弯曲。来自其他站点的图片需要 CORS 响应头以及 ")}
        <code>crossOrigin="anonymous"</code>
        {t(".", "。")}
      </p>
    </>
  );
}

const TOKENS: [string, Text][] = [
  ["--lg-glass", ["The glass's tint.", "玻璃的着色。"]],
  ["--lg-blur", ["How far the glass frosts what's behind it, in px.", "玻璃把背景磨砂到什么程度，单位为 px。"]],
  [
    "--lg-glass-bend",
    [
      "How far its edges bend, as a share of the bevel's width. Under 0, it bends the other way, pinching the picture at the edges as a magnifier does.",
      "边缘弯曲的程度，以斜面宽度的比例表示。小于 0 时向反方向弯曲，像放大镜那样把边缘处的画面压紧。",
    ],
  ],
  [
    "--lg-glass-depth",
    [
      "Over a picture, how wide the bevel is, as a share of half the glass's shorter side. At 1 the glass is a dome: a lens. Glass alone; a control's lens is tuned already.",
      "覆盖在图片上时，斜面宽度占玻璃较短边一半的比例。为 1 时玻璃就是一个穹顶：一枚透镜。仅适用于 Glass；控件的透镜已单独调好。",
    ],
  ],
  ["--lg-glass-dispersion", ["How far its edge splits colour. 0 turns that off.", "边缘分离色彩的程度。0 表示关闭。"]],
  [
    "--lg-glass-zoom",
    ["Over a picture, how much the glass magnifies it, from its centre. 1, by default, doesn't. Glass alone.", "覆盖在图片上时，玻璃以中心为基准放大的倍数。默认为 1。仅适用于 Glass。"],
  ],
  ["--lg-rim-shine", ["How brightly its rim catches the light, from 0 to 1.", "边缘受光的亮度，从 0 到 1。"]],
  ["--lg-press-stretch", ["Whether pressed glass stretches and squashes under a drag: normal (the default) or none.", "拖动时是否让被按下的玻璃拉伸与压扁：normal（默认）或 none。"]],
  ["--lg-corner-shape", ["The shape of each corner: round (the default) or squircle.", "每个圆角的形状：round（默认）或 squircle。"]],
  ["--lg-fill", ["The accent colour of filled buttons and sliders.", "填充按钮与滑块的强调色。"]],
  ["--lg-on", ["A switch's track when it's on.", "开关打开时的轨道。"]],
  ["--lg-off", ["A switch's track when it's off.", "开关关闭时的轨道。"]],
  ["--lg-destructive", ["The colour of a destructive action.", "破坏性操作的颜色。"]],
  ["--lg-foreground", ["The text and icons on glass.", "玻璃上的文字与图标。"]],
];

function Theming() {
  const t = useText();
  return (
    <Page
      title={["Theming", "主题定制"]}
      lead={[
        "Every colour and every quality of the glass is a CSS custom property. Set them on any ancestor.",
        "玻璃的每一种颜色、每一个属性都是 CSS 自定义属性。在任意祖先元素上设置它们即可。",
      ]}
    >
      <Code>{`.toolbar {
  --lg-fill: #ff2d55;
  --lg-glass: rgb(255 255 255 / 0.2);
  --lg-glass-dispersion: 1;
}`}</Code>
      <div className="props">
        <table>
          <thead>
            <tr>
              <th>{t("Property", "属性")}</th>
              <th>{t("What it does", "作用")}</th>
            </tr>
          </thead>
          <tbody>
            {TOKENS.map(([name, text]) => (
              <tr key={name}>
                <td>
                  <code>{name}</code>
                </td>
                <td>{t(...text)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p>
        {t("Glass turns opaque under ", "在 ")}
        <code>prefers-reduced-transparency</code>
        {t(" and ", " 与 ")}
        <code>prefers-contrast: more</code>
        {t(", and its springs settle at once under ", " 下，玻璃会变成不透明；在 ")}
        <code>prefers-reduced-motion</code>
        {t(".", " 下，它的弹簧动画会立即静止。")}
      </p>
      <h2 id="stretch-and-squash">{t("Stretch and squash", "拉伸与压扁")}</h2>
      <p>
        {t(
          "Pressed and dragged, glass stretches along the drag, squashes across it and follows the pointer a little. To turn that off, set ",
          "被按住并拖动时，玻璃沿拖动方向拉伸、垂直方向压扁，并略微跟随指针。要关闭它，把 ",
        )}
        <code>--lg-press-stretch</code>
        {t(" to ", " 设为 ")}
        <code>none</code>
        {t(": on ", "：放在 ")}
        <code>:root</code>
        {t(" for the whole app. The glass still lights up and grows under the press.", " 上可对整个应用生效。玻璃在按下时依然会亮起并放大。")}
      </p>
      <Code>{`:root {
  --lg-press-stretch: none;
}`}</Code>
      <p>
        {t("normal, the default, turns it back on for what's inside. It reaches everything that answers a press this way: ", "normal 是默认值，会把效果重新打开并作用于内部元素。凡是会这样响应按压的都受它影响：")}
        <code>Button</code>
        {t(", ", "、")}
        <code>Toolbar</code>
        {t(", ", "、")}
        <code>Stepper</code>
        {t(", interactive ", "、可交互的 ")}
        <code>Glass</code>
        {t(" and a menu's card. Press each of these, and drag.", "，以及菜单的卡片。挨个按一按，再拖一拖。")}
      </p>
      <Example name="press" height={240} />
      <h2 id="corners">{t("Corners", "圆角")}</h2>
      <p>
        {t("Corners are round. For squircles, set ", "圆角默认是正圆。想要超椭圆（squircle），把 ")}
        <code>--lg-corner-shape</code>
        {t(" to ", " 设为 ")}
        <code>squircle</code>
        {t(": on ", "：放在 ")}
        <code>:root</code>
        {t(" for the whole app.", " 上可对整个应用生效。")}
      </p>
      <Code>{`:root {
  --lg-corner-shape: squircle;
}`}</Code>
      <CornersDemo />
      <p>
        {t("For one piece of glass, set CSS's ", "只想改某一块玻璃，可以直接在它上面设置 CSS 的 ")}
        <a href="https://developer.mozilla.org/en-US/docs/Web/CSS/corner-shape" target="_blank" rel="noreferrer">
          <code>corner-shape</code>
        </a>
        {t(" on it instead. It works in Chrome and Edge 139 and Safari 27.3. Other browsers keep corners round.", " 即可。它适用于 Chrome 与 Edge 139 以及 Safari 27.3；其他浏览器仍保持正圆角。")}
      </p>
      <h2 id="refraction">{t("Refraction", "折射")}</h2>
      <p>
        {t("Glass bends what's behind it. To turn that off, put ", "玻璃会弯曲它背后的内容。要关闭它，在任意祖先元素上设置 ")}
        <code>data-glisse-refraction="off"</code>
        {t(" on any ancestor: ", "：")}
        <code>&lt;html&gt;</code>
        {t(" for the whole app. The glass keeps its frost, its tint and the light on its rim.", " 可对整个应用生效。玻璃仍保留磨砂、着色和边缘的光。")}
      </p>
      <Code>{`<html data-glisse-refraction="off">`}</Code>
      <p>
        {t("Remove it, or set it to ", "移除它，或设为 ")}
        <code>"on"</code>
        {t(
          ", to turn bending back on. The nearest one above the glass decides, so a part of the page can differ from the rest, and it can change at any time. Menus open outside that part: set it on ",
          "，即可重新开启弯曲。以玻璃上方最近的一个为准，所以页面的某一部分可以与其他部分不同，而且随时可以改变。菜单是开在该部分之外的：想影响它们，就设在 ",
        )}
        <code>&lt;html&gt;</code>
        {t(" to reach them.", " 上。")}
      </p>
      <Example name="refraction" scene="sky" height={320} />
      <p>{t("In Chrome, bending is most of what glass costs. A page with a lot of large glass runs smoother without it.", "在 Chrome 中，弯曲是玻璃开销的主要部分。大面积玻璃较多的页面关掉它会更流畅。")}</p>
    </Page>
  );
}

interface Doc {
  title: Text;
  lead: Text;
  usage: string;
  /** `without` names the pictures an example isn't offered over: the ones where over 15% of its text and icons fall under 3:1 against what's behind them. */
  examples: { name: string; title?: Text; text?: Text; scene?: Scene; without?: WallpaperName[]; height?: number; bleed?: boolean }[];
  props: Prop[];
  notes?: (t: Translate) => ReactNode;
}

const COMPONENTS: Record<string, Doc> = {
  glass: {
    title: ["Glass", "玻璃"],
    lead: ["The material itself. Every other component is built on it.", "材质本身。其他所有组件都建立在它之上。"],
    usage: `import { Glass } from "glisse";\n\n<Glass style={{ borderRadius: 24, padding: 16 }}>…</Glass>`,
    examples: [
      {
        name: "glass",
        without: ["ventura", "ipad"],
        text: [
          "Regular frosts what's behind it. Clear lets it through, for glass over pictures and video. With no variant, it's the glass a control is made of. Press it, and drag.",
          "Regular 会把背后磨砂。Clear 让背后透过来，适合覆盖在图片和视频上。不指定变体时，就是控件所用的那块玻璃。按一下，再拖一拖。",
        ],
      },
      {
        name: "glass-lens",
        scene: "sky",
        title: ["As a lens", "作为透镜"],
        text: [
          "The glass takes the shape of its border-radius. A circle is a lens: drag it about, and set what it's made of.",
          "玻璃的形状取自它的 border-radius。圆形就是一枚透镜：拖动它，并调整它的构成。",
        ],
      },
      {
        name: "glass-tint",
        without: ["ipad", "sky"],
        title: ["Tint", "着色"],
        text: ["A tint colours the glass while what's behind it still shows through.", "着色会给玻璃染上颜色，同时仍能看到背后的内容。"],
      },
    ],
    props: [
      {
        name: "variant",
        type: `"regular" | "clear"`,
        description: ["Which of Apple's two glasses it is. With none, it's the glass every Glisse control is made of.", "Apple 两种玻璃中的哪一种。省略时，就是每个 Glisse 控件所用的那块玻璃。"],
      },
      {
        name: "interactive",
        type: "boolean",
        default: "false",
        description: ["Whether it answers a press: lights up and grows under the pointer, then springs back after a drag.", "是否响应按压：指针按下时亮起、放大，拖动后回弹。"],
      },
      { name: "tint", type: "string", description: ["A colour to tint the glass with.", "给玻璃着色的颜色。"] },
      NATIVE("HTMLAttributes<HTMLDivElement>"),
    ],
    notes: () => <Backdrops />,
  },
  button: {
    title: ["Button", "按钮"],
    lead: ["A button made of glass, or filled with the accent colour to mark what's main.", "一块玻璃做的按钮，或填充强调色以表示主操作。"],
    usage: `import { Button } from "glisse";\n\n<Button variant="filled">Continue</Button>`,
    examples: [
      { name: "button", scene: "sky", without: ["ipad"] },
      {
        name: "button-icon",
        title: ["With an icon", "带图标"],
        text: ["With an icon and nothing else, the button is round.", "只放一个图标时，按钮会变成圆形。"],
        scene: "sky",
      },
    ],
    props: [
      { name: "variant", type: `"glass" | "filled"`, default: `"glass"`, description: ["Clear glass, or filled with the accent colour.", "透明玻璃，或填充强调色。"] },
      { name: "icon", type: "ReactNode", description: ["Shown before the label.", "显示在标签之前。"] },
      { name: "destructive", type: "boolean", default: "false", description: ["Marks an action that deletes or can't be undone.", "标记会删除或无法撤销的操作。"] },
      { name: "tint", type: "string", description: ["Any CSS colour: a glass button's label, or a filled button's fill.", "任意 CSS 颜色：玻璃按钮的标签色，或填充按钮的填充色。"] },
      {
        name: "loading",
        type: "boolean",
        default: "false",
        description: ["Working on what pressing it asked for: a Spinner takes the place of its icon, and it takes no more presses.", "正在处理按下它的那件事：Spinner 会取代它的图标，且不再接受按压。"],
      },
      {
        name: "size",
        type: `"sm" | "md" | "lg"`,
        description: ["How tall it is: 28, 32 or 40 px. With none, its own height, or the size of the Modal it's in.", "它的高度：28、32 或 40 px。不指定时用自身高度，或跟随所在 Modal 的尺寸。"],
      },
      NATIVE("ButtonHTMLAttributes<HTMLButtonElement>"),
    ],
  },
  switch: {
    title: ["Switch", "开关"],
    lead: ["A switch whose knob lifts into a lens of clear glass while it's held.", "一个开关，按住时它的滑块会抬起成一块透明玻璃的透镜。"],
    usage: `import { Switch } from "glisse";\n\n<Switch aria-label="Wi-Fi" defaultChecked />`,
    examples: [{ name: "switch", scene: "sonoma" }],
    props: [
      { name: "checked", type: "boolean", description: ["Whether it's on, when controlled.", "受控时是否打开。"] },
      { name: "defaultChecked", type: "boolean", default: "false", description: ["Whether it starts on, when uncontrolled.", "非受控时初始是否打开。"] },
      { name: "onCheckedChange", type: "(checked: boolean) => void", description: ["Called when it's switched or dragged across.", "切换或被拖过时调用。"] },
      NATIVE("ButtonHTMLAttributes<HTMLButtonElement>"),
    ],
  },
  slider: {
    title: ["Slider", "滑块"],
    lead: ["A value on a track. Held, its knob becomes a lens that magnifies the track beneath it.", "轨道上的一个数值。按住时，滑块会变成一枚透镜，放大它下面的轨道。"],
    usage: `import { Slider } from "glisse";\n\n<Slider aria-label="Volume" defaultValue={40} />`,
    examples: [{ name: "slider", scene: "ventura" }],
    props: [
      { name: "value", type: "number", description: ["The value, when controlled.", "受控时的数值。"] },
      { name: "defaultValue", type: "number", default: "min", description: ["Where it starts, when uncontrolled.", "非受控时的起始值。"] },
      { name: "onValueChange", type: "(value: number) => void", description: ["Called as the value moves.", "数值变化时调用。"] },
      { name: "min", type: "number", default: "0", description: ["The lowest it goes.", "最小值。"] },
      { name: "max", type: "number", default: "100", description: ["The highest it goes.", "最大值。"] },
      { name: "step", type: "number", default: "1", description: ["How far each step moves it.", "每一步的大小。"] },
      NATIVE("InputHTMLAttributes<HTMLInputElement>"),
    ],
  },
  "segmented-control": {
    title: ["Segmented Control", "分段控件"],
    lead: ["A choice between a few options, whose slider lifts into a lens over the label it covers.", "在少数几个选项之间做选择，滑块会抬起成一枚透镜盖在标签上。"],
    usage: `import { SegmentedControl } from "glisse";\n\n<SegmentedControl items={items} defaultValue="week" />`,
    examples: [{ name: "segmented-control", scene: "plain", without: ["sonoma", "ipad", "sky"] }],
    props: [
      { name: "items", type: "{ value: string; label: ReactNode }[]", description: ["Its segments, in order.", "各个分段，按顺序。"] },
      { name: "value", type: "string | null", description: ["The segment that's chosen, when controlled.", "受控时选中的分段。"] },
      { name: "defaultValue", type: "string | null", description: ["The segment that starts chosen, when uncontrolled.", "非受控时初始选中的分段。"] },
      { name: "onValueChange", type: "(value: string) => void", description: ["Called when a segment is chosen.", "选择某个分段时调用。"] },
      {
        name: "size",
        type: `"sm" | "md" | "lg"`,
        description: ["How tall it is: 28, 32 or 40 px. With none, its own height, or the size of the Modal it's in.", "它的高度：28、32 或 40 px。不指定时用自身高度，或跟随所在 Modal 的尺寸。"],
      },
      NATIVE("HTMLAttributes<HTMLDivElement>"),
    ],
  },
  "tab-bar": {
    title: ["Tab Bar", "标签栏"],
    lead: ["A row of tabs on glass, the chosen one lifting into a lens while it's held.", "一行位于玻璃上的标签页，按住时选中的那一项会抬起成透镜。"],
    usage: `import { TabBar } from "glisse";\n\n<TabBar items={items} defaultValue="home" />`,
    examples: [{ name: "tab-bar", scene: "ventura", without: ["sonoma", "ipad", "sky"] }],
    props: [
      { name: "items", type: "TabBarItem[]", description: ["Its tabs: a value, a label, and an icon and an href if it has them.", "各个标签页：一个 value、一个 label，可选图标与 href。"] },
      { name: "value", type: "string | null", description: ["The tab that's chosen, when controlled.", "受控时选中的标签页。"] },
      { name: "defaultValue", type: "string | null", description: ["The tab that starts chosen, when uncontrolled.", "非受控时初始选中的标签页。"] },
      { name: "onValueChange", type: "(value: string) => void", description: ["Called when a tab is chosen.", "选择某个标签页时调用。"] },
      { name: "link", type: "ElementType", default: `"a"`, description: ["What a tab with an href is rendered as, such as a router's Link.", "有 href 的标签页所用的组件，例如路由的 Link。"] },
      NATIVE("HTMLAttributes<HTMLDivElement>"),
    ],
  },
  menu: {
    title: ["Menu", "菜单"],
    lead: ["A button that opens a menu of actions, growing out of the button as it does on iOS.", "一个按钮，点击后弹出操作菜单，并像 iOS 那样从按钮处展开。"],
    usage: `import { Menu } from "glisse";\n\n<Menu aria-label="More" items={[{ label: "Rename" }]} />`,
    examples: [
      { name: "menu", height: 360 },
      {
        name: "menu-icons",
        title: ["With icons", "带图标"],
        text: ["Give an action an icon and it's drawn before its label.", "给某个操作一个图标，它就会画在标签之前。"],
        height: 400,
      },
    ],
    props: [
      {
        name: "items",
        type: `(MenuItem | "separator")[]`,
        description: ["Its actions: a label, and an icon, an onSelect, destructive and disabled if they have them.", "各项操作：一个 label，可选 icon、onSelect、destructive 与 disabled。"],
      },
      { name: "aria-label", type: "string", description: ["Names the trigger and the menu.", "为触发按钮和菜单命名。"] },
      { name: "icon", type: "ReactNode", description: ["The trigger's icon. An ellipsis by default.", "触发按钮的图标。默认为省略号。"] },
      {
        name: "align",
        type: `"start" | "end"`,
        default: `"end"`,
        description: ["Which side of the trigger the menu lines up with: end is the right edge, or the left in right-to-left text.", "菜单对齐触发按钮的哪一侧：end 是右边缘，在从右往左排版时是左边。"],
      },
    ],
  },
  "context-menu": {
    title: ["Context Menu", "右键菜单"],
    lead: ["A menu of glass, opened where an area is right-clicked.", "一块玻璃菜单，在区域上右键的位置打开。"],
    usage: `import { ContextMenu } from "glisse";\n\n<ContextMenu aria-label="Photo" items={[{ label: "Rename" }]}>\n  <img src="/photo.jpg" alt="" />\n</ContextMenu>`,
    examples: [{ name: "context-menu", scene: "ventura", without: ["ipad", "sky"], height: 360 }],
    props: [
      {
        name: "items",
        type: `(MenuItem | "separator")[]`,
        description: ["Its actions, as a Menu's: a label, and an icon, an onSelect, destructive and disabled if they have them.", "各项操作，写法同 Menu：一个 label，可选 icon、onSelect、destructive 与 disabled。"],
      },
      { name: "aria-label", type: "string", description: ["Names the menu.", "为菜单命名。"] },
      { name: "disabled", type: "boolean", default: "false", description: ["Leaves the area its browser's own menu.", "让该区域使用浏览器自带的菜单。"] },
      { name: "onOpenChange", type: "(open: boolean) => void", description: ["Called as the menu opens and closes.", "菜单打开与关闭时调用。"] },
      { name: "children", type: "ReactNode", description: ["What the area holds.", "该区域包含的内容。"] },
      NATIVE("HTMLAttributes<HTMLDivElement>"),
    ],
  },
  sheet: {
    title: ["Sheet", "面板"],
    lead: ["A panel of glass that slides up from the bottom edge. Drag it between heights, or down to close it.", "一块从底部边缘滑上来的玻璃面板。可在不同高度间拖动，或向下拖以关闭。"],
    usage: `import { Sheet } from "glisse";\n\n<Sheet aria-label="Share" open={open} onOpenChange={setOpen}>\n  …\n</Sheet>`,
    examples: [
      { name: "sheet", scene: "plain", height: 220 },
      {
        name: "sheet-close",
        title: ["Title, close button and action", "标题、关闭按钮与操作"],
        text: ["closeButton, title and action put a bar across the panel's top.", "closeButton、title 和 action 会在面板顶部铺一条栏。"],
        scene: "plain",
        height: 220,
      },
      {
        name: "sheet-snap",
        title: ["Snap points", "吸附点"],
        text: ["The heights it rests at: a share of the window, or a length in pixels.", "它停靠的高度：窗口的比例，或像素长度。"],
        scene: "plain",
        height: 220,
      },
      {
        name: "sheet-full-width",
        title: ["Full width", "通栏"],
        text: ["fullWidth spans it across the bottom edge.", "fullWidth 让它横贯底部边缘。"],
        scene: "plain",
        height: 220,
      },
    ],
    props: [
      { name: "open", type: "boolean", description: ["Whether it's open, when controlled.", "受控时是否打开。"] },
      { name: "defaultOpen", type: "boolean", default: "false", description: ["Whether it starts open, when uncontrolled.", "非受控时初始是否打开。"] },
      { name: "onOpenChange", type: "(open: boolean) => void", description: ["Called as it asks to open or close.", "它请求打开或关闭时调用。"] },
      {
        name: "snapPoints",
        type: "(number | string)[]",
        description: ["The heights it rests at, lowest first: in its own heights, as pixels, or as a share of the window. With none, the height of what it holds.", "它停靠的高度，从低到高：自身高度，以像素或窗口比例表示。不指定时，高度由内容决定。"],
      },
      { name: "activeSnapPoint", type: "number | string | null", description: ["The snap point it rests at, when controlled.", "受控时它停靠的吸附点。"] },
      { name: "setActiveSnapPoint", type: "(snapPoint: number | string | null) => void", description: ["Called when a drag ends at a snap point.", "拖动结束后停在某个吸附点时调用。"] },
      { name: "dismissible", type: "boolean", default: "true", description: ["Whether a drag down, Escape or a press outside closes it.", "向下拖动、按 Escape 或点击外部是否关闭它。"] },
      {
        name: "fadeFromIndex",
        type: "number",
        description: ["From which of its snapPoints the page behind it dims. Below that it stays bright. With none, only at the highest; 0 dims at every height.", "从 snapPoints 中第几个吸附点开始，让背后的页面变暗。低于它时页面保持明亮。省略时，在最高处才变暗；设为 0 则每个高度都变暗。"],
      },
      { name: "handle", type: "boolean", default: "true", description: ["Whether it shows the grabber along its top edge.", "是否在顶部边缘显示拖拽条。"] },
      { name: "title", type: "ReactNode", description: ["What it's for, centred in a bar across its top. It names the panel unless there's an aria-label.", "它的名称，居中显示在顶部栏里。除非提供了 aria-label，否则它会作为面板的标签。"] },
      { name: "closeButton", type: "boolean", default: "false", description: ["Whether it has a button that closes it: at the far corner of its top, or the near one with an action.", "是否带一个关闭按钮：在顶部的远端角，若有 action 则在近端角。"] },
      { name: "action", type: "ReactNode", description: ["What sits at the far corner of its top, such as a Done button.", "放在顶部远端角的内容，例如一个「完成」按钮。"] },
      { name: "fullWidth", type: "boolean", default: "false", description: ["Whether it spans the window's bottom edge, rather than floating above it, inset from its sides.", "是否横贯窗口底部边缘，而不是从边缘略微内缩地浮起。"] },
      NATIVE("HTMLAttributes<HTMLDialogElement>"),
    ],
  },
  dialog: {
    title: ["Dialog", "对话框"],
    lead: ["A card of glass that asks or tells, and holds the page until it's answered.", "一张玻璃卡片，提出或告知一件事，并在得到回答前占据页面。"],
    usage: `import { Dialog } from "glisse";\n\n<Dialog open={open} onOpenChange={setOpen} title="Delete “Notes”?" actions={…} />`,
    examples: [{ name: "dialog", scene: "plain", without: ["sonoma", "ipad", "sky"], height: 220 }],
    props: [
      { name: "open", type: "boolean", description: ["Whether it's open, when controlled.", "受控时是否打开。"] },
      { name: "defaultOpen", type: "boolean", default: "false", description: ["Whether it starts open, when uncontrolled.", "非受控时初始是否打开。"] },
      { name: "onOpenChange", type: "(open: boolean) => void", description: ["Called as it asks to open or close.", "它请求打开或关闭时调用。"] },
      { name: "title", type: "ReactNode", description: ["What it asks or tells, in a line. It names the dialog.", "它提出或告知的内容，一行。用作对话框的名称。"] },
      { name: "description", type: "ReactNode", description: ["More about it, under the title.", "关于它的更多说明，在标题之下。"] },
      { name: "actions", type: "ReactNode", description: ["The buttons along its bottom edge.", "沿底部边缘排列的按钮。"] },
      { name: "dismissible", type: "boolean", default: "true", description: ["Whether Escape or a press outside closes it. No makes it an alert.", "按 Escape 或点击外部是否关闭。设为否时，它是一个警示对话框。"] },
      NATIVE("HTMLAttributes<HTMLDialogElement>"),
    ],
  },
  modal: {
    title: ["Modal", "模态框"],
    lead: ["A panel of glass at the centre of the window: a titlebar, a footer, and what's between them, scrolling.", "窗口中央的一块玻璃面板：标题栏、底栏，以及夹在两者之间可滚动的内容。"],
    usage: `import { Modal } from "glisse";

<Modal open={open} onOpenChange={setOpen}>
  <Modal.Header>
    <Modal.Title>New project</Modal.Title>
    <Modal.Close />
  </Modal.Header>
  <Modal.Body>…</Modal.Body>
  <Modal.Footer>
    <Modal.Close>Cancel</Modal.Close>
    <Button variant="filled">Create</Button>
  </Modal.Footer>
</Modal>

// The same, in props
<Modal open={open} onOpenChange={setOpen} title="New project" footer={…}>
  …
</Modal>`,
    examples: [
      { name: "modal", scene: "plain", height: 220 },
      {
        name: "modal-scroll",
        scene: "plain",
        height: 220,
        title: ["An action, and more than fits", "一个操作，以及放不下的内容"],
        text: ["Taller than the window, what's in it scrolls under the titlebar.", "比窗口还高时，里面的内容会在标题栏下方滚动。"],
      },
      {
        name: "modal-compact",
        height: 220,
        title: ["Compact", "紧凑"],
        text: ["size makes every control in it that tall: sm here, as on a Mac's panel.", "size 让内部每个控件采用同一高度：这里是 sm，如同 Mac 的面板。"],
      },
    ],
    notes: (t) => (
      <>
        <h2>{t("Parts", "组成")}</h2>
        <ul>
          <li>
            <code>Modal.Header</code>
            {t(" is the bar: ", " 是那条栏：")}
            <code>Modal.Title</code>
            {t(" names the modal, ", " 为模态框命名，")}
            <code>Modal.Action</code>
            {t(" sits at its far corner.", " 位于远端角。")}
          </li>
          <li>
            <code>Modal.Close</code>
            {t(" closes it: a cross when it holds nothing, a Button when it holds a label.", " 关闭它：里面没有内容时是叉号，有标签时是一个 Button。")}
          </li>
          <li>
            <code>Modal.Body</code>
            {t(" scrolls under the titlebar; ", " 在标题栏下方滚动；")}
            <code>Modal.Footer</code>
            {t(" holds its buttons.", " 放按钮。")}
          </li>
        </ul>
        <p>
          {t("Each part is exported by name too, as ", "每一部分也按名称单独导出，如 ")}
          <code>ModalHeader</code>
          {t(". The ", "。")}
          <code>title</code>
          {t(", ", "、")}
          <code>closeButton</code>
          {t(", ", "、")}
          <code>action</code>
          {t(" and ", " 和 ")}
          <code>footer</code>
          {t(" props compose the same parts.", " 这几个属性能拼出同样的部分。")}
        </p>
      </>
    ),
    props: [
      { name: "open", type: "boolean", description: ["Whether it's open, when controlled.", "受控时是否打开。"] },
      { name: "defaultOpen", type: "boolean", default: "false", description: ["Whether it starts open, when uncontrolled.", "非受控时初始是否打开。"] },
      { name: "onOpenChange", type: "(open: boolean) => void", description: ["Called as it asks to open or close.", "它请求打开或关闭时调用。"] },
      { name: "title", type: "ReactNode", description: ["What it's for, shown in the top bar. It names the modal.", "它的用途，显示在顶栏。用作模态框的名称。"] },
      { name: "closeButton", type: "boolean", default: "true", description: ["A button at the top's corner that closes it, even when it can't be dismissed.", "顶角的一个按钮，用来关闭它，即使不可关闭时也有。"] },
      { name: "action", type: "ReactNode", description: ["What sits at the far corner of the top bar, such as a Done button. The close button moves to the near corner.", "放在顶部远端角的内容，例如一个「完成」按钮。此时关闭按钮改到近端角。"] },
      { name: "footer", type: "ReactNode", description: ["The buttons along the bottom edge.", "沿底部边缘排列的按钮。"] },
      { name: "dismissible", type: "boolean", default: "true", description: ["Whether Escape or a press outside closes it.", "按 Escape 或点击外部是否关闭它。"] },
      {
        name: "size",
        type: `"sm" | "md" | "lg"`,
        description: ["How tall every Button, Input, Select, Stepper and Segmented Control in it is that's given no size of its own: 28, 32 or 40 px.", "内部所有未指定尺寸的 Button、Input、Select、Stepper 和 Segmented Control 的高度：28、32 或 40 px。"],
      },
      NATIVE("HTMLAttributes<HTMLDialogElement>"),
    ],
  },
  sidebar: {
    title: ["Sidebar", "侧边栏"],
    lead: ["A column of glass beside what the window holds, collapsible, made of parts.", "窗口内容旁一列可折叠的玻璃，由多个部件拼成。"],
    usage: `import {
  Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarHeader,
  SidebarInset, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarProvider, SidebarTrigger,
} from "glisse";

<SidebarProvider>
  <Sidebar aria-label="Mail" defaultValue="inbox">
    <SidebarHeader>
      <SidebarTrigger />
    </SidebarHeader>
    <SidebarContent>
      <SidebarGroup>
        <SidebarGroupLabel>Mailboxes</SidebarGroupLabel>
        <SidebarGroupContent>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton value="inbox">
                <Tray />
                <span>Inbox</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarGroupContent>
      </SidebarGroup>
    </SidebarContent>
  </Sidebar>
  <SidebarInset>…</SidebarInset>
</SidebarProvider>`,
    examples: [
      { name: "sidebar", height: 600, bleed: true },
      {
        name: "sidebar-icon",
        title: ["Down to its icons", "收起到只剩图标"],
        text: [
          'With collapsible="icon" it shrinks to a rail of icons, and a row\'s tooltip names it. It starts collapsed here.',
          '用 collapsible="icon" 时，它会收成一条图标栏，此时行的 tooltip 用来标识它。这里初始为收起状态。',
        ],
        height: 420,
        bleed: true,
      },
      {
        name: "sidebar-rows",
        title: ["Rows that hold more", "能装更多内容的行"],
        text: [
          'A row of size="lg" holds anything: a conversation in Messages, a city in Weather. The chosen one takes its colour from --lg-sidebar-selection, as in Settings.',
          'size="lg" 的行可以装下任何东西，像「信息」里的会话或「天气」里的城市。选中项的颜色取自 --lg-sidebar-selection，如同「设置」。',
        ],
        height: 520,
        bleed: true,
      },
      {
        name: "sidebar-scroll",
        title: ["A list that scrolls under the header", "在标题栏下滚动的列表"],
        text: [
          "Wrap SidebarContent in a ScrollArea, and pass the header's height as its bar. The header then lies over the list, whose rows soften and fade as they go up under it, as under a window's toolbar.",
          "把 SidebarContent 包进 ScrollArea，并把标题栏的高度作为 bar 传给它。标题栏便盖在列表之上，行在上滚经过时变模糊并淡出，如同窗口工具栏之下。",
        ],
        height: 420,
        bleed: true,
      },
    ],
    notes: (t) => (
      <>
        <h2>{t("Parts", "组成")}</h2>
        <ul>
          <li>
            <code>SidebarProvider</code>
            {t(" holds the sidebar and what's beside it; ", " 容纳侧边栏和它旁边的内容；")}
            <code>SidebarInset</code>
            {t(" is what's beside it, and ", " 就是那份内容，")}
            <code>SidebarTrigger</code>
            {t(" shows and hides it.", " 用来显示和隐藏侧边栏。")}
          </li>
          <li>
            <code>Sidebar</code>
            {t(" is the glass, with ", " 是那块玻璃，含 ")}
            <code>SidebarHeader</code>
            {t(", ", "、")}
            <code>SidebarContent</code>
            {t(" and ", " 和 ")}
            <code>SidebarFooter</code>
            {t(".", "。")}
          </li>
          <li>
            <code>SidebarGroup</code>
            {t(" is a group of rows: ", " 是一个分组：")}
            <code>SidebarGroupLabel</code>
            {t(", ", "、")}
            <code>SidebarGroupAction</code>
            {t(" and ", " 和 ")}
            <code>SidebarGroupContent</code>
            {t(".", "。")}
          </li>
          <li>
            <code>SidebarMenu</code>
            {t(" lists the rows: ", " 列出各行：")}
            <code>SidebarMenuItem</code>
            {t(", ", "、")}
            <code>SidebarMenuButton</code>
            {t(", ", "、")}
            <code>SidebarMenuBadge</code>
            {t(", ", "、")}
            <code>SidebarMenuAction</code>
            {t(", and ", "，以及用于行下子行的 ")}
            <code>SidebarMenuSub</code>
            {t(" for the rows under a row.", "。")}
          </li>
          <li>
            <code>useSidebar()</code>
            {t(" gives ", " 提供 ")}
            <code>state</code>
            {t(", ", "、")}
            <code>open</code>
            {t(", ", "、")}
            <code>setOpen</code>
            {t(" and ", " 和 ")}
            <code>toggleSidebar</code>
            {t(".", "。")}
          </li>
        </ul>
        <p>
          <code>--lg-sidebar-width</code>
          {t(" (240px), ", "（240px）、")}
          <code>--lg-sidebar-width-icon</code>
          {t(" (50px) and ", "（50px）和 ")}
          <code>--lg-sidebar-glass</code>
          {t(" set its width and its colour.", " 设置它的宽度与颜色。")}
        </p>
      </>
    ),
    props: [
      { name: "SidebarProvider defaultOpen", type: "boolean", default: "true", description: ["Whether the sidebar starts open, when uncontrolled.", "非受控时侧边栏初始是否展开。"] },
      { name: "SidebarProvider open", type: "boolean", description: ["Whether the sidebar is open, when controlled.", "受控时侧边栏是否展开。"] },
      { name: "SidebarProvider onOpenChange", type: "(open: boolean) => void", description: ["Called as the sidebar shows and hides.", "侧边栏显示或隐藏时调用。"] },
      { name: "SidebarProvider shortcut", type: "string | false", default: `"b"`, description: ["The key that shows and hides it with ⌘ or Ctrl.", "与 ⌘ 或 Ctrl 一起按下、用来显示和隐藏它的键。"] },
      { name: "SidebarProvider breakpoint", type: "number", default: "768", description: ["Narrower than this many px, the sidebar lies over what it's beside rather than beside it.", "窄于这么多 px 时，侧边栏盖在内容之上，而不是并列在旁边。"] },
      {
        name: "Sidebar collapsible",
        type: `"offcanvas" | "icon" | "none"`,
        default: `"offcanvas"`,
        description: ["How it folds away: off the edge, down to a rail of icons, or not at all.", "它如何收起：移出边缘、收成一条图标栏，或不收起。"],
      },
      { name: "Sidebar side", type: `"start" | "end"`, default: `"start"`, description: ["Which side of what's beside it, it's on. Put it after in the markup to have it at the end.", "它在内容的哪一侧。放在内容之后即为 end。"] },
      { name: "Sidebar value", type: "string | null", description: ["The value of the row that's open, when controlled.", "受控时展开的那一行的值。"] },
      { name: "Sidebar defaultValue", type: "string | null", description: ["The value of the row that starts open, when uncontrolled.", "非受控时初始展开的那一行。"] },
      { name: "Sidebar onValueChange", type: "(value: string) => void", description: ["Called when another row is opened.", "打开另一行时调用。"] },
      {
        name: "SidebarMenuButton value",
        type: "string",
        description: ["What the row is called in the Sidebar's value, which pressing it sets. Also on SidebarMenuSubButton.", "这一行在 Sidebar 的 value 中叫什么，按下它即设为该值。SidebarMenuSubButton 上也有。"],
      },
      { name: "SidebarMenuButton isActive", type: "boolean", description: ["Marks the open row yourself, instead of with a value. Also on SidebarMenuSubButton.", "由你自己标记展开的行，用来代替 value。SidebarMenuSubButton 上也有。"] },
      {
        name: "SidebarMenuButton render",
        type: "ReactElement",
        description: ['What the row is rendered as, in place of a button: an <a href="…" />, or a router\'s link. Also on SidebarMenuSubButton.', "用来渲染这一行的元素，取代 button：<a href=\"…\" />，或路由的链接。SidebarMenuSubButton 上也有。"],
      },
      { name: "SidebarMenuButton size", type: `"sm" | "default" | "lg"`, default: `"default"`, description: ["lg is a taller row, which holds anything.", "lg 是更高的行，可以装下任何内容。"] },
      { name: "SidebarMenuButton tooltip", type: "ReactNode", description: ["Its label, shown beside it while the sidebar is down to its icons.", "它的标签，在侧边栏收到只剩图标时显示在旁边。"] },
      {
        name: "SidebarGroup collapsible",
        type: "boolean",
        description: ["Lets its label show and hide what it holds. Also on SidebarMenuItem, where it works on the rows under it, with defaultOpen, open and onOpenChange.", "让它的标签可以显示和隐藏其内容。SidebarMenuItem 上也有，作用于它下面的行，并可配合 defaultOpen、open 和 onOpenChange。"],
      },
      { name: "SidebarMenuAction showOnHover", type: "boolean", description: ["Shows it only while the pointer or the keyboard is on its row.", "只在指针或键盘落在它所在的行上时才显示。"] },
      NATIVE("Each part's element"),
    ],
  },
  toolbar: {
    title: ["Toolbar", "工具栏"],
    lead: ["A bar across the top of a window, its buttons gathered into groups of glass.", "窗口顶部横贯的一条栏，按钮聚成一组组玻璃。"],
    usage: `import { Toolbar, ToolbarTitle } from "glisse";\n\n<Toolbar\n  aria-label="Library"\n  items={[\n    [{ label: "Back", icon: <ChevronLeft /> }],\n    <ToolbarTitle title="Library" subtitle="24 albums" />,\n    "spacer",\n    <SearchField />,\n  ]}\n/>`,
    examples: [
      { name: "toolbar", scene: "plain", without: ["ventura", "sonoma", "ipad", "sky"], height: 200 },
      {
        name: "window",
        title: ["In a window", "在窗口里"],
        text: ["With a sidebar beside it and controls below, as a macOS window has.", "旁边带侧边栏、下面带控件，如同一个 macOS 窗口。"],
        scene: "sonoma",
        without: ["ipad"],
        height: 540,
      },
    ],
    props: [
      {
        name: "items",
        type: "ToolbarEntry[]",
        description: [
          'What it holds, in order. An array of { label, icon, onSelect, href, target, disabled, pressed } is a group of buttons on one piece of glass, one with an href a link (where pressed does nothing); "spacer" pushes what follows to the far end; anything else sits in the bar as it is, its field sized to the buttons and lying on their glass.',
          '它包含的内容，按顺序。由 { label, icon, onSelect, href, target, disabled, pressed } 组成的数组是同一块玻璃上的一组按钮，带 href 的会变成链接（此时 pressed 不适用）；"spacer" 把后面的内容推到远端；其他内容原样放在栏里，输入框会对齐到按钮的高度并落在它们的玻璃上。',
        ],
      },
      {
        name: "ToolbarTitle title",
        type: "ReactNode",
        description: [
          "The window's title, in the bar: the thing a folder, a page, a conversation is. Too long for the room it has, it's cut short before the buttons give way.",
          "窗口的标题，显示在栏中：一个文件夹、一个页面、一段对话的对象。空间不够时，它会在按钮让位之前先被截断。",
        ],
      },
      {
        name: "ToolbarTitle subtitle",
        type: "ReactNode",
        description: ["A line of smaller type under it that says more: how many items, where it is.", "标题下方一行更小的字，说明更多：有多少项、在哪里。"],
      },
      NATIVE("HTMLAttributes<HTMLDivElement>"),
    ],
  },
  "scroll-area": {
    title: ["Scroll Area", "滚动区域"],
    lead: ["A view that scrolls under a bar: what passes behind the bar softens and fades there.", "在一条栏下方滚动的视图：经过栏背后的内容会变模糊并淡出。"],
    usage: `import { ScrollArea, Toolbar } from "glisse";\n\n<div style={{ position: "relative", display: "flex", flexDirection: "column", height: 400 }}>\n  <Toolbar style={{ position: "absolute", inset: "0 0 auto", zIndex: 1 }} items={items} />\n  <ScrollArea bar={52}>…</ScrollArea>\n</div>`,
    examples: [{ name: "scroll-area", scene: "plain", height: 400 }],
    notes: (t) => (
      <>
        <p>
          {t("Lay your bar over the top of the area and pass its height as ", "把你的栏铺在区域的顶部，并把它的高度作为 ")}
          <code>bar</code>
          {t(". ", " 传入。")}
          <code>foot</code>
          {t(" does the same at the bottom.", " 在底部做同样的事。")}
        </p>
        <h2>{t("In a sidebar", "在侧边栏中")}</h2>
        <p>
          {t("Wrap the area around ", "把这个区域包在 ")}
          <code>SidebarContent</code>
          {t(" and the header and footer lie over it on their own.", " 外层，标题栏和底栏就会自动铺在它上面。")}
        </p>
        <Code>{`<Sidebar>
  <SidebarHeader>
    <SidebarTrigger />
    <SearchField placeholder="Search" />
  </SidebarHeader>
  <ScrollArea bar={102} foot={56}>
    <SidebarContent>…</SidebarContent>
  </ScrollArea>
  <SidebarFooter>…</SidebarFooter>
</Sidebar>`}</Code>
      </>
    ),
    props: [
      { name: "bar", type: "number | string", description: ["How tall the bar over it is, in px or as a CSS length.", "它上方那条栏的高度，单位为 px 或 CSS 长度。"] },
      { name: "foot", type: "number | string", description: ["How tall what lies over its bottom is, such as a sidebar's footer. What scrolls softens under it too.", "它底部上方覆盖物的高度，例如侧边栏的底栏。滚动的内容在它下面同样会变柔和。"] },
      NATIVE("HTMLAttributes<HTMLDivElement>"),
    ],
  },
  input: {
    title: ["Input", "输入框"],
    lead: ["A field for text, on glass.", "一块玻璃上的文本输入框。"],
    usage: `import { Input } from "glisse";\n\n<Input aria-label="Name" placeholder="Name" />`,
    examples: [
      { name: "input", without: ["ventura"] },
      {
        name: "input-trailing",
        without: ["ventura"],
        title: ["At its far end", "在末端"],
        text: ["trailing puts a unit, a key or a button after the text; clearable adds the button that clears it.", "trailing 会在文字之后放一个单位、一个按键或一个按钮；clearable 会加上清空按钮。"],
      },
    ],
    props: [
      { name: "value", type: "string", description: ["The text, when controlled.", "受控时的文字。"] },
      { name: "defaultValue", type: "string", default: `""`, description: ["The text it starts with, when uncontrolled.", "非受控时的起始文字。"] },
      { name: "onValueChange", type: "(value: string) => void", description: ["Called as the text changes.", "文字变化时调用。"] },
      { name: "icon", type: "ReactNode", description: ["Shown before the text.", "显示在文字之前。"] },
      { name: "trailing", type: "ReactNode", description: ["Shown after the text: a unit, a key, a button.", "显示在文字之后：一个单位、一个按键、一个按钮。"] },
      { name: "clearable", type: "boolean", default: "false", description: ["Whether it has a button that clears it while it holds text. A search field has one unless this is false.", "有文字时是否带一个清空按钮。搜索框默认带一个，除非设为 false。"] },
      {
        name: "size",
        type: `"sm" | "md" | "lg"`,
        description: ["How tall it is: 28, 32 or 40 px. With none, its own height, or the size of the Modal it's in.", "它的高度：28、32 或 40 px。不指定时用自身高度，或跟随所在 Modal 的尺寸。"],
      },
      NATIVE("InputHTMLAttributes<HTMLInputElement>"),
    ],
  },
  "search-field": {
    title: ["Search Field", "搜索框"],
    lead: ["A field for searching: a magnifier, a hint of what to look for, and a button that clears it.", "用于搜索的输入框：一个放大镜、一个占位提示和一个清除按钮。"],
    usage: `import { SearchField } from "glisse";\n\n<SearchField aria-label="Search" />`,
    examples: [
      { name: "search-field", without: ["ventura", "sky"] },
      {
        name: "search-field-shortcut",
        without: ["ventura", "sky"],
        title: ["A key that brings the caret", "一个召唤光标的按键"],
        text: ["With a kbd as its trailing, it shows that key until there's text, and the clear button after.", "在 trailing 放一个 kbd，有文字之前显示这个按键，之后由清除按钮接替。"],
      },
    ],
    props: [NATIVE(`Omit<InputProps, "type">`)],
  },
  checkbox: {
    title: ["Checkbox", "复选框"],
    lead: ["A checkbox as macOS has it. It uses the browser's own input.", "一个复选框，如同 macOS 上那样。它用的是浏览器原生的 input。"],
    usage: `import { Checkbox } from "glisse";\n\n<label><Checkbox defaultChecked /> Show hidden files</label>`,
    examples: [{ name: "checkbox", scene: "plain", without: ["ipad", "sky"] }],
    props: [
      { name: "checked", type: "boolean", description: ["Whether it's ticked, when controlled.", "受控时是否勾选。"] },
      { name: "defaultChecked", type: "boolean", default: "false", description: ["Whether it starts ticked, when uncontrolled.", "非受控时初始是否勾选。"] },
      { name: "onCheckedChange", type: "(checked: boolean) => void", description: ["Called when it's ticked or unticked.", "勾选或取消勾选时调用。"] },
      { name: "indeterminate", type: "boolean", default: "false", description: ["Neither ticked nor unticked: some of what it stands for are.", "既非选中也非未选：它所代表的项目中有部分被选中。"] },
      NATIVE("InputHTMLAttributes<HTMLInputElement>"),
    ],
  },
  combobox: {
    title: ["Combobox", "组合框"],
    lead: ["A field of glass that lists what matches as you type.", "一块玻璃做的输入框，随输入列出匹配项。"],
    usage: `import { Combobox } from "glisse";\n\n<Combobox aria-label="City" items={[{ value: "Lisbon" }, { value: "Paris" }]} onValueChange={setCity} />`,
    examples: [
      { name: "combobox", without: ["sky"], height: 380 },
      {
        name: "combobox-modal",
        scene: "plain",
        height: 220,
        title: ["In a modal", "在模态框中"],
        text: ["Its list opens above the field's layer.", "列表会开在输入框所在层级之上。"],
      },
    ],
    props: [
      { name: "items", type: "ComboboxItem[]", description: ["What can be chosen: a value, a label to show if it differs, and disabled if it can't be.", "可以选的内容：一个 value，可选的显示用 label，以及可选的 disabled。"] },
      { name: "value", type: "string | null", description: ["The value of what's chosen, when controlled; null when nothing is.", "受控时选中项的 value；未选中时为 null。"] },
      { name: "defaultValue", type: "string | null", default: "null", description: ["The value it starts with, when uncontrolled.", "非受控时的起始值。"] },
      { name: "onValueChange", type: "(value: string | null) => void", description: ["Called when an item is chosen, and with null when the field is cleared.", "选中某一项时调用；输入框被清空时以 null 调用。"] },
      { name: "inputValue", type: "string", description: ["The text in the field, when controlled.", "受控时输入框里的文字。"] },
      { name: "onInputValueChange", type: "(text: string) => void", description: ["Called as the text changes: to fetch what matches it, say.", "输入的文字变化时调用，例如用来拉取匹配的条目。"] },
      { name: "filter", type: "(item: ComboboxItem, text: string) => boolean", description: ["Whether an item is listed for the text typed. By default, its label holds the text, in any case.", "某项是否因输入的文字而被列出。默认按标签包含来判断，不区分大小写。"] },
      {
        name: "size",
        type: `"sm" | "md" | "lg"`,
        description: ["How tall its field is: 28, 32 or 40 px. With none, its own height, or the size of the Modal it's in.", "它的输入框高度：28、32 或 40 px。不指定时用自身高度，或跟随所在 Modal 的尺寸。"],
      },
      { name: "empty", type: "ReactNode", default: '"No results"', description: ["What its list says when nothing matches.", "没有匹配项时列表显示的内容。"] },
      { name: "icon", type: "ReactNode", description: ["Shown before the text.", "显示在文字之前。"] },
      { name: "name", type: "string", description: ["What the chosen value is submitted as, in a form.", "以这个名字随表单一同提交选中的值。"] },
      NATIVE("InputHTMLAttributes<HTMLInputElement>"),
    ],
  },
  "radio-group": {
    title: ["Radio Group", "单选组"],
    lead: ["One of a few options, as macOS has it. It uses the browser's own inputs.", "从几个选项中选一个，如同 macOS 的单选按钮。用的是浏览器原生的 input。"],
    usage: `import { RadioGroup } from "glisse";\n\n<RadioGroup aria-label="Appearance" defaultValue="auto" items={[{ value: "auto", label: "Automatic" }]} />`,
    examples: [{ name: "radio-group", scene: "plain", without: ["ipad", "sky"] }],
    props: [
      { name: "items", type: "RadioGroupItem[]", description: ["Its options: a value, a label, and disabled if it can't be chosen.", "它的各个选项：一个 value、一个 label，以及可选的 disabled。"] },
      { name: "value", type: "string | null", description: ["The value of what's chosen, when controlled.", "受控时选中项的 value。"] },
      { name: "defaultValue", type: "string | null", default: "null", description: ["What starts chosen, when uncontrolled.", "非受控时初始选中的项。"] },
      { name: "onValueChange", type: "(value: string) => void", description: ["Called when another option is chosen.", "选中另一项时调用。"] },
      { name: "name", type: "string", description: ["What its value is submitted as, in a form.", "在表单中提交它的值时所使用的名称。"] },
      { name: "orientation", type: `"vertical" | "horizontal"`, default: `"vertical"`, description: ["Whether the options run down or across.", "各项是纵向排布还是横向排布。"] },
      { name: "disabled", type: "boolean", description: ["Turns every option off.", "关闭所有选项。"] },
      NATIVE("HTMLAttributes<HTMLDivElement>"),
    ],
  },
  stepper: {
    title: ["Stepper", "步进器"],
    lead: ["Two buttons on one piece of glass that walk a number down or up a step at a time.", "同一块玻璃上的两个按钮，把数字往下或往上走一步。"],
    usage: `import { Stepper } from "glisse";\n\n<Stepper aria-label="Copies" defaultValue={1} min={1} max={10} />`,
    examples: [{ name: "stepper", without: ["ipad", "sky"] }],
    props: [
      { name: "value", type: "number", description: ["The number, when controlled.", "受控时的数字。"] },
      { name: "defaultValue", type: "number", default: "0", description: ["The number it starts at, when uncontrolled.", "非受控时的起始数字。"] },
      { name: "onValueChange", type: "(value: number) => void", description: ["Called as the number changes.", "数字变化时调用。"] },
      { name: "min", type: "number", description: ["The lowest it can go.", "它能降到的最小值。"] },
      { name: "max", type: "number", description: ["The highest it can go.", "它能升到的最大值。"] },
      { name: "step", type: "number", default: "1", description: ["How much each press adds or takes away.", "每次按下增加或减少多少。"] },
      {
        name: "size",
        type: `"sm" | "md" | "lg"`,
        description: ["How tall it is: 28, 32 or 40 px. With none, its own height, or the size of the Modal it's in.", "它的高度：28、32 或 40 px。不指定时用自身高度，或跟随所在 Modal 的尺寸。"],
      },
      { name: "name", type: "string", description: ["What its value is submitted as, in a form.", "在表单中提交它的值时所使用的名称。"] },
      { name: "disabled", type: "boolean", description: ["Turns both buttons off.", "关闭两个按钮。"] },
      NATIVE("HTMLAttributes<HTMLDivElement>"),
    ],
  },
  select: {
    title: ["Select", "下拉选择"],
    lead: ["A button of glass that shows what's chosen, and opens the rest in a list of glass, as a macOS pop-up button does.", "一个玻璃按钮，显示当前选择，其余选项在一张玻璃卡片里弹出，如同 macOS 的下拉按钮。"],
    usage: `import { Select } from "glisse";\n\n<Select aria-label="Appearance" items={[{ value: "auto", label: "Automatic" }]} />`,
    examples: [{ name: "select", without: ["ipad"] }],
    props: [
      { name: "items", type: "SelectItem[]", description: ["Its options: a value, a label, and disabled if it can't be chosen.", "它的各个选项：一个 value、一个 label，以及可选的 disabled。"] },
      { name: "value", type: "string", description: ["The value of what's chosen, when controlled.", "受控时选中项的 value。"] },
      { name: "defaultValue", type: "string", description: ["What starts chosen, when uncontrolled. The first, by default.", "非受控时初始选中的项。默认为第一项。"] },
      { name: "onValueChange", type: "(value: string) => void", description: ["Called when another option is chosen.", "选中另一项时调用。"] },
      {
        name: "size",
        type: `"sm" | "md" | "lg"`,
        description: ["How tall it is: 28, 32 or 40 px. With none, its own height, or the size of the Modal it's in.", "它的高度：28、32 或 40 px。不指定时用自身高度，或跟随所在 Modal 的尺寸。"],
      },
      NATIVE("ButtonHTMLAttributes<HTMLButtonElement>"),
    ],
  },
  progress: {
    title: ["Progress", "进度条"],
    lead: ["A bar that fills as work is done, as macOS's progress bar does.", "一条随进度填充的条，如同 macOS 的进度条。"],
    usage: `import { Progress } from "glisse";\n\n<Progress aria-label="Uploading" value={0.4} />`,
    examples: [{ name: "progress", scene: "plain" }],
    props: [
      { name: "value", type: "number", description: ["How far along it is, from 0 to max. With none, how far is unknown, and the bar keeps moving.", "进行到哪一步，从 0 到 max。省略时表示进度未知，进度条会持续移动。"] },
      { name: "max", type: "number", default: "1", description: ["The value at which it's done.", "达到这个值即完成。"] },
      NATIVE("HTMLAttributes<HTMLDivElement>"),
    ],
  },
  spinner: {
    title: ["Spinner", "加载指示器"],
    lead: ["Spokes that light in turn while something of unknown length is done, as macOS's spinner does.", "在长度未知的事情进行时轮流亮起的辐条，如同 macOS 的旋转进度指示器。"],
    usage: `import { Spinner } from "glisse";\n\n<Spinner aria-label="Loading messages" />`,
    examples: [
      { name: "spinner", scene: "plain" },
      {
        name: "spinner-button",
        scene: "plain",
        title: ["In a button", "在按钮里"],
        text: ["A Button with loading shows it in place of its icon, keeps its size, and takes no more presses.", "带 loading 的 Button 会在图标位置显示它，保持原有外观，且不再接受按压。"],
      },
    ],
    props: [
      { name: "size", type: `"sm" | "md" | "lg"`, default: `"md"`, description: ["How wide it is: 16, 20 or 32 px.", "它的宽度：16、20 或 32 px。"] },
      { name: "aria-label", type: "string", default: `"Loading"`, description: ["What it's waiting for, for a screen reader.", "它在等什么，供屏幕阅读器使用。"] },
      NATIVE("HTMLAttributes<HTMLSpanElement>"),
    ],
  },
};

function Component({ doc }: { doc: Doc }) {
  const t = useText();
  return (
    <Page title={doc.title} lead={doc.lead}>
      {doc.examples.map((example, index) => (
        <section key={example.name}>
          {example.title && <h2>{t(...example.title)}</h2>}
          {example.text && <p>{t(...example.text)}</p>}
          {/* The Glass page's lens is the one to play with: the sliders set it. */}
          {example.name === "glass-lens" ? (
            <LensDemo height={example.height ?? 360} />
          ) : (
            <Example name={example.name} scene={example.scene} without={example.without} height={example.height} bleed={example.bleed} />
          )}
          {index === 0 && (
            <>
              <h2>{t("Usage", "用法")}</h2>
              <Code>{doc.usage}</Code>
            </>
          )}
        </section>
      ))}
      <h2>{t("Props", "属性")}</h2>
      <Props rows={doc.props} />
      {doc.notes?.(t)}
    </Page>
  );
}

/** macOS's more involved modals rebuilt with Modal, to see what it can hold. Not in the navigation. */
function ModalTryouts() {
  const t = useText();
  return (
    <Page
      title={["Modal try-outs", "模态框试验"]}
      lead={["macOS's more involved modals rebuilt with Modal, to see what it can hold.", "用现有的 Modal 重建 macOS 中较复杂的模态框，看看它能装下什么。"]}
    >
      <h2>{t("Wi-Fi details", "Wi-Fi 详情")}</h2>
      <Example name="modal-network" height={200} />
      <h2>{t("Save panel", "存储面板")}</h2>
      <Example name="modal-save" height={200} />
      <h2>{t("Print", "打印")}</h2>
      <Example name="modal-print" height={200} />
      <h2>{t("Add account", "添加账户")}</h2>
      <Example name="modal-assistant" height={200} />
    </Page>
  );
}

export interface Route {
  path: string;
  title: Text;
  render: () => ReactNode;
}

export const SECTIONS: { title: Text; routes: Route[] }[] = [
  {
    title: ["Getting started", "开始"],
    routes: [
      { path: "/", title: ["Introduction", "简介"], render: () => <Introduction /> },
      { path: "/docs/installation", title: ["Installation", "安装"], render: () => <Installation /> },
      { path: "/docs/theming", title: ["Theming", "主题定制"], render: () => <Theming /> },
      { path: "/docs/skill", title: ["Agent skill", "智能体技能"], render: () => <Skill /> },
    ],
  },
  {
    title: ["Components", "组件"],
    routes: Object.entries(COMPONENTS).map(([slug, doc]) => ({
      path: `/docs/components/${slug}`,
      title: doc.title,
      render: () => <Component doc={doc} />,
    })),
  },
];

export const TRYOUT: Route = {
  path: "/try/modals",
  title: ["Modal try-outs", "模态框试验"],
  render: () => <ModalTryouts />,
};

export const ROUTES: Route[] = SECTIONS.flatMap((section) => section.routes);
