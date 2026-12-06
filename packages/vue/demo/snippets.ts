/**
 * The source shown under each example. Kept here rather than in the pages, so
 * that a sample reads as one piece and no page has to hold it in its own
 * `<script>` block.
 */

export const S = {
  glass: `<script setup lang="ts">
import { Glass } from "glisse-vue";
</script>

<template>
  <Glass :style="{ borderRadius: '26px', padding: '18px 22px' }">
    一块玻璃，把身后的颜色折弯
  </Glass>
</template>`,

  glassVariants: `<template>
  <!-- regular：控制件默认的那一种；clear：更透，用于浮在内容之上 -->
  <Glass :style="{ borderRadius: '26px', padding: '16px 20px' }">regular</Glass>
  <Glass variant="clear" :style="{ borderRadius: '26px', padding: '16px 20px' }">clear</Glass>
  <!-- interactive：按住会亮起、变大、被拖动 -->
  <Glass interactive :style="{ borderRadius: '26px', padding: '16px 20px' }">interactive</Glass>
  <!-- tint：任何 CSS 颜色 -->
  <Glass tint="crimson" :style="{ borderRadius: '26px', padding: '16px 20px' }">tint</Glass>
</template>`,

  button: `<script setup lang="ts">
import { Button } from "glisse-vue";
</script>

<template>
  <Button>默认</Button>
  <Button variant="filled">主要操作</Button>
  <Button destructive>删除</Button>
  <Button tint="crimson">着色</Button>
  <Button loading>提交中</Button>
  <Button size="sm">小号</Button>
  <Button size="lg">大号</Button>

  <!-- 图标走 #icon 插槽：字符串按 SVG 内联，组件则按组件渲染 -->
  <Button>
    <template #icon><span v-html="plus" /></template>
    新建
  </Button>
</template>`,

  progress: `<script setup lang="ts">
import { Progress } from "glisse-vue";
</script>

<template>
  <!-- 给定 value 与 max（默认 1）：确定的进度 -->
  <Progress :value="0.6" />

  <!-- 不给 value：不知道还有多久，条子自己走 -->
  <Progress />
</template>`,

  spinner: `<script setup lang="ts">
import { Spinner } from "glisse-vue";
</script>

<template>
  <Spinner size="sm" />
  <Spinner size="md" />
  <Spinner size="lg" />
</template>`,

  switch: `<script setup lang="ts">
import { ref } from "vue";
import { Switch } from "glisse-vue";

const on = ref(true);
</script>

<template>
  <!-- 按住可以拖动，抬起时拇指变成透镜 -->
  <Switch v-model:checked="on" />
  <Switch v-model:checked="on" disabled />
</template>`,

  checkbox: `<script setup lang="ts">
import { ref } from "vue";
import { Checkbox } from "glisse-vue";

const done = ref(true);
</script>

<template>
  <Checkbox v-model:checked="done" />
  <!-- indeterminate：既不是勾上也不是空 -->
  <Checkbox :checked="false" indeterminate />
  <Checkbox :checked="false" disabled />
</template>`,

  slider: `<script setup lang="ts">
import { ref } from "vue";
import { Slider } from "glisse-vue";

const volume = ref(40);
</script>

<template>
  <Slider v-model:value="volume" :min="0" :max="100" :step="1" />
  <!-- 拇指抬起时是一枚透镜：轨道被放大、在边缘折弯 -->
</template>`,

  stepper: `<script setup lang="ts">
import { ref } from "vue";
import { Stepper } from "glisse-vue";

const count = ref(1);
</script>

<template>
  <!-- 它自己不显示数字：把值放在旁边 -->
  <Stepper v-model:value="count" :min="0" :max="99" />
  <span>{{ count }}</span>
</template>`,

  input: `<script setup lang="ts">
import { ref } from "vue";
import { Input } from "glisse-vue";

const name = ref("");
const mail = ref("");
</script>

<template>
  <Input v-model:value="name" placeholder="姓名" />
  <!-- icon 在文字之前，trailing 在末尾 -->
  <Input v-model:value="mail" :icon="envelope" clearable placeholder="邮箱" />
  <Input v-model:value="name" size="sm" />
</template>`,

  search: `<script setup lang="ts">
import { ref } from "vue";
import { SearchField } from "glisse-vue";

const text = ref("");
</script>

<template>
  <!-- Input 的一种：放大镜、Search 占位符，有字之后一个清除按钮 -->
  <SearchField v-model:value="text" placeholder="搜索" />
</template>`,

  select: `<script setup lang="ts">
import { ref } from "vue";
import { Select } from "glisse-vue";

const size = ref("md");
const items = [
  { value: "sm", label: "小" },
  { value: "md", label: "中" },
  { value: "lg", label: "大" },
];
</script>

<template>
  <!-- 列表是浏览器自己的 select，所以在手机上是系统的 -->
  <Select v-model:value="size" :items="items" />
</template>`,

  combobox: `<script setup lang="ts">
import { ref } from "vue";
import { Combobox } from "glisse-vue";

const city = ref<string | null>(null);
const cities = [
  { value: "beijing", label: "北京" },
  { value: "shanghai", label: "上海" },
  { value: "shenzhen", label: "深圳" },
];
</script>

<template>
  <!-- 边打字边筛，列表是输入框下（或上）的一张玻璃卡 -->
  <Combobox v-model:value="city" :items="cities" placeholder="城市" empty="没有匹配" />
</template>`,

  radio: `<script setup lang="ts">
import { ref } from "vue";
import { RadioGroup } from "glisse-vue";

const plan = ref("year");
const plans = [
  { value: "month", label: "按月" },
  { value: "year", label: "按年，省 20%" },
];
</script>

<template>
  <RadioGroup v-model:value="plan" :items="plans" />
  <RadioGroup v-model:value="plan" :items="plans" orientation="horizontal" />
</template>`,

  segmented: `<script setup lang="ts">
import { ref } from "vue";
import { SegmentedControl } from "glisse-vue";

const view = ref("week");
</script>

<template>
  <!-- 选中的那一块弹簧般在选项间移动，按住时抬成透镜 -->
  <SegmentedControl
    v-model:value="view"
    :items="[
      { value: 'day', label: '日' },
      { value: 'week', label: '周' },
      { value: 'month', label: '月' },
    ]"
  />
</template>`,

  tabbar: `<script setup lang="ts">
import { ref } from "vue";
import { TabBar } from "glisse-vue";

const tab = ref("home");
</script>

<template>
  <!-- 与 SegmentedControl 同一套引擎；带 href 的标签是链接，整条就是导航 -->
  <TabBar
    v-model:value="tab"
    :items="[
      { value: 'home', label: '首页', icon: house },
      { value: 'search', label: '搜索', icon: magnifier },
      { value: 'library', label: '资料库', icon: stack },
    ]"
  />
</template>`,

  menu: `<script setup lang="ts">
import { Menu } from "glisse-vue";
</script>

<template>
  <!-- 卡片从触发按钮边缘落下：落下的距离、收进的角度、倾斜的度数都是逐帧量出来的 -->
  <Menu
    label="更多"
    :items="[
      { label: '重命名', onSelect: rename },
      { label: '复制', onSelect: copy },
      'separator',
      { label: '删除', destructive: true, onSelect: remove },
    ]"
  />
</template>`,

  contextmenu: `<script setup lang="ts">
import { ContextMenu } from "glisse-vue";
</script>

<template>
  <!-- 右键，或用手指按住 500ms：卡片从那一点长出来 -->
  <ContextMenu label="文件" :items="items">
    <div class="context-area">右键，或按住这里</div>
  </ContextMenu>
</template>`,

  dialog: `<script setup lang="ts">
import { ref } from "vue";
import { Button, Dialog } from "glisse-vue";

const open = ref(false);
</script>

<template>
  <Button @click="open = true">删除…</Button>

  <!-- 一句话的问与答，像 macOS 的警告框：答案之前，页面被它按住 -->
  <Dialog v-model:open="open" title="删除这个文件？" description="删除后无法恢复。">
    <template #actions>
      <Button @click="open = false">取消</Button>
      <Button variant="filled" @click="remove">删除</Button>
    </template>
  </Dialog>
</template>`,

  modal: `<script setup lang="ts">
import { ref } from "vue";
import { Button, Input, Modal, ModalBody, ModalFooter } from "glisse-vue";

const open = ref(false);
</script>

<template>
  <Button @click="open = true">偏好设置</Button>

  <Modal v-model:open="open" title="偏好设置" size="md">
    <ModalBody>
      <Input v-model:value="name" placeholder="显示名" />
    </ModalBody>
    <ModalFooter>
      <Button @click="open = false">取消</Button>
      <Button variant="filled" @click="save">保存</Button>
    </ModalFooter>
  </Modal>
</template>`,

  sheet: `<script setup lang="ts">
import { ref } from "vue";
import { Button, Sheet } from "glisse-vue";

const open = ref(false);
</script>

<template>
  <Button @click="open = true">分享</Button>

  <!-- 从下边缘滑上来，在两个高度之间拖动，往下拖即关闭 -->
  <Sheet v-model:open="open" title="分享" :snap-points="[0.35, 0.8]" :fade-from-index="1">
    内容
  </Sheet>
</template>`,

  toolbar: `<script setup lang="ts">
import { h } from "vue";
import { Button, Toolbar, ToolbarTitle } from "glisse-vue";
</script>

<template>
  <!-- 分组各浮在自己的一块玻璃上；"spacer" 把它后面的推到另一端 -->
  <Toolbar
    :items="[
      h(ToolbarTitle, { title: '文档', subtitle: '12 项' }),
      'spacer',
      [
        { label: '返回', icon: back, onSelect: goBack },
        { label: '前进', icon: forward, onSelect: goForward, disabled: true },
      ],
    ]"
  />
</template>`,

  scrollarea: `<script setup lang="ts">
import { ScrollArea } from "glisse-vue";
</script>

<template>
  <!-- bar：压在顶上的那条有多深，内容从它下面开始，滚上去时在那变软 -->
  <ScrollArea bar="64px" foot="24px" class="content">
    <p v-for="line in lines" :key="line">{{ line }}</p>
  </ScrollArea>
</template>`,


  modalParts: `<script setup lang="ts">
import { ref } from "vue";
import {
  Button,
  Modal,
  ModalAction,
  ModalBody,
  ModalClose,
  ModalFooter,
  ModalHeader,
  ModalTitle,
} from "glisse-vue";

const open = ref(false);
</script>

<template>
  <!-- 零件都给了，就按你给的位置画；不给，Modal 按 props 自己组一个 -->
  <Modal v-model:open="open" size="lg">
    <ModalHeader>
      <ModalTitle>分享与权限</ModalTitle>
      <ModalClose />
      <ModalAction><Button size="sm">邀请</Button></ModalAction>
    </ModalHeader>
    <ModalBody>…</ModalBody>
    <ModalFooter>
      <Button @click="open = false">完成</Button>
    </ModalFooter>
  </Modal>
</template>`,

  sheetControlled: `<script setup lang="ts">
import { ref } from "vue";
import { Button, SegmentedControl, Sheet } from "glisse-vue";

const open = ref(false);
const at = ref<number | string>(0.6);
</script>

<template>
  <Button @click="open = true">筛选</Button>

  <!-- 停在哪一档由 v-model:active-snap-point 说了算 -->
  <Sheet
    v-model:open="open"
    v-model:active-snap-point="at"
    title="筛选"
    :snap-points="[0.3, 0.6, 0.9]"
    :handle="false"
    close-button
  >
    <SegmentedControl v-model:value="at" :items="sizes" />
  </Sheet>
</template>`,

  dialogPlain: `<template>
  <!-- 只有一句问话，没有下面的说明 -->
  <Dialog v-model:open="open" title="要退出登录吗？">
    <template #actions>
      <Button @click="open = false">取消</Button>
      <Button variant="filled" @click="signOut">退出</Button>
    </template>
  </Dialog>
</template>`,

  menuDisabled: `<template>
  <!-- disabled 的行还在，只是按不动；"separator" 是一条分隔线 -->
  <Menu
    label="更多"
    :items="[
      { label: '重命名', onSelect: rename },
      { label: '复制', onSelect: copy, disabled: true },
      'separator',
      { label: '删除', destructive: true, onSelect: remove },
    ]"
  />
</template>`,

  toolbarText: `<template>
  <!-- 一项可以只有文字，也可以是链接；pressed 是"开着"的那种按钮 -->
  <Toolbar
    :items="[
      '全部文件',
      'spacer',
      [
        { label: '图标', pressed: true, onSelect: () => (view = 'grid') },
        { label: '列表', onSelect: () => (view = 'list') },
      ],
      [{ label: '帮助', href: '/help', target: '_blank' }],
    ]"
  />
</template>`,

  sidebarSub: `<script setup lang="ts">
import {
  SidebarGroup,
  SidebarGroupAction,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from "glisse-vue";
</script>

<template>
  <SidebarGroup>
    <SidebarGroupLabel>项目</SidebarGroupLabel>
    <!-- 分组标题右边的小按钮 -->
    <SidebarGroupAction aria-label="新建项目">+</SidebarGroupAction>
    <SidebarGroupContent>
      <SidebarMenu>
        <!-- collapsible：这一行自己展开、收起子行 -->
        <SidebarMenuItem collapsible default-open>
          <SidebarMenuButton>设计系统</SidebarMenuButton>
          <!-- 行右边的小按钮 -->
          <SidebarMenuAction aria-label="更多">…</SidebarMenuAction>
          <SidebarMenuSub>
            <SidebarMenuSubItem>
              <SidebarMenuSubButton value="tokens">Token</SidebarMenuSubButton>
            </SidebarMenuSubItem>
            <SidebarMenuSubItem>
              <SidebarMenuSubButton value="icons">图标</SidebarMenuSubButton>
            </SidebarMenuSubItem>
          </SidebarMenuSub>
        </SidebarMenuItem>
      </SidebarMenu>
    </SidebarGroupContent>
  </SidebarGroup>
</template>`,

  sidebar: `<script setup lang="ts">
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from "glisse-vue";
</script>

<template>
  <SidebarProvider class="window" :breakpoint="860">
    <Sidebar collapsible="icon" value="inbox">
      <SidebarHeader>
        <SidebarTrigger />
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>邮箱</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton value="inbox" tooltip="收件箱">收件箱</SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>…</SidebarFooter>
    </Sidebar>
    <SidebarInset>…</SidebarInset>
  </SidebarProvider>
</template>`,
} as const;
