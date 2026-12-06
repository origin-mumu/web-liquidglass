<script setup lang="ts">
import { ref } from "vue";

import {
  Button,
  ContextMenu,
  Dialog,
  Input,
  Menu,
  Modal,
  ModalAction,
  ModalBody,
  ModalClose,
  ModalFooter,
  ModalHeader,
  ModalTitle,
  SegmentedControl,
  Select,
  Sheet,
  Switch,
  type MenuEntry,
  type SheetSnapPoint,
} from "../../src";
import { S } from "../snippets";
import Preview from "../ui/Preview.vue";

const pencil = `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round" aria-hidden="true"><path d="m10.6 2.9 2.5 2.5-7.4 7.4-3.2.7.7-3.2Z" /></svg>`;
const clip = `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round" aria-hidden="true"><rect x="5.6" y="5.6" width="8" height="8" rx="1.6" /><path d="M10.4 5.6V4a1.6 1.6 0 0 0-1.6-1.6H4A1.6 1.6 0 0 0 2.4 4v4.8A1.6 1.6 0 0 0 4 10.4h1.6" /></svg>`;
const trash = `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" aria-hidden="true"><path d="M3 4.6h10M6.4 4.6V3.2h3.2v1.4M4.4 4.6l.6 8.2h6l.6-8.2" /></svg>`;

const items: MenuEntry[] = [
  { label: "重命名", icon: pencil },
  { label: "复制", icon: clip },
  "separator",
  { label: "删除", icon: trash, destructive: true },
];

const notes = ref<string[]>(["年度总结.md", "配色表.fig", "录音 04.m4a"]);

const disabledItems: MenuEntry[] = [
  { label: "重命名", icon: pencil },
  { label: "复制", icon: clip, disabled: true },
  "separator",
  { label: "删除", icon: trash, destructive: true },
];

const dialogOpen = ref(false);
const alertOpen = ref(false);
const plainOpen = ref(false);

const modalOpen = ref(false);
const modalSize = ref("md");
const modalSizes = [
  { value: "sm", label: "小" },
  { value: "md", label: "中" },
  { value: "lg", label: "大" },
];
const display = ref("贾鑫科");
const notify = ref(true);

const partsOpen = ref(false);

const sheetOpen = ref(false);
const drawerOpen = ref(false);
const filterOpen = ref(false);
const filterAt = ref<SheetSnapPoint | null>(0.6);
const filterPoints: SheetSnapPoint[] = [0.3, 0.6, 0.9];
const filterSegments = [
  { value: 0.3, label: "小" },
  { value: 0.6, label: "中" },
  { value: 0.9, label: "大" },
].map((item) => ({ value: String(item.value), label: item.label }));
</script>

<template>
  <article class="page">
    <h1>浮层</h1>
    <p class="lead">从某个点长出来、压在页面上并按住它的一切：菜单、右键菜单、警告框、模态框与上滑的面板。它们都从触发处开始，逐帧按弹簧展开。</p>

    <h2>Menu</h2>
    <p>卡片从触发按钮的边缘落下来：落下的距离、收进的角度、倾斜的度数，都是从 iOS 菜单上一帧帧量出来的曲线。</p>

    <Preview :code="S.menu" :height="300">
      <div class="demo-stack">
        <div class="demo-row">
          <Menu label="更多" :items="items" />
          <Menu label="更多，靠左对齐" :items="items" align="start" />
        </div>
        <span class="demo-muted">剩下的 {{ notes.length }} 个文件</span>
      </div>
    </Preview>

    <p>禁用的一行还在，只是按不动：</p>

    <Preview :code="S.menuDisabled" :height="260">
      <div class="demo-row">
        <Menu label="更多" :items="disabledItems" />
      </div>
    </Preview>

    <h2>ContextMenu</h2>
    <p>右键，或用手指按住 500 毫秒（手指挪开超过 10 像素就算拖动）：卡片从那一点长出来。</p>

    <Preview :code="S.contextmenu" :height="320">
      <ContextMenu label="文件" :items="items">
        <div class="context-area">右键，或按住这里</div>
      </ContextMenu>
    </Preview>

    <p><code>disabled</code> 关掉时，右键还是浏览器自己的菜单：</p>

    <Preview :code="S.contextmenu" :height="280">
      <ContextMenu label="文件" :items="items" disabled>
        <div class="context-area">这块区域不管右键</div>
      </ContextMenu>
    </Preview>

    <h2>Dialog</h2>
    <p>一句话的问与答，像 macOS 的警告框：答案之前，页面被它按住。<code>dismissible</code> 关掉时，Escape 与点击外面都不算数——需要答案的警告框就该这样。</p>

    <Preview :code="S.dialog" :height="260">
      <div class="demo-row">
        <Button @click="dialogOpen = true">删除…</Button>
        <Button destructive @click="alertOpen = true">需要确认</Button>
      </div>

      <Dialog v-model:open="dialogOpen" title="删除这个文件？" description="删除后无法恢复。">
        <template #actions>
          <Button @click="dialogOpen = false">取消</Button>
          <Button variant="filled" @click="dialogOpen = false">删除</Button>
        </template>
      </Dialog>

      <Dialog v-model:open="alertOpen" :dismissible="false" title="还没有保存" description="离开会丢掉刚才的改动。">
        <template #actions>
          <Button @click="alertOpen = false">留下</Button>
          <Button variant="filled" @click="alertOpen = false">离开</Button>
        </template>
      </Dialog>
    </Preview>

    <p>也可以只有一句问话：</p>

    <Preview :code="S.dialogPlain" :height="240">
      <div class="demo-row">
        <Button @click="plainOpen = true">退出登录…</Button>
      </div>

      <Dialog v-model:open="plainOpen" title="要退出登录吗？">
        <template #actions>
          <Button @click="plainOpen = false">取消</Button>
          <Button variant="filled" @click="plainOpen = false">退出</Button>
        </template>
      </Dialog>
    </Preview>

    <h2>Modal</h2>
    <p>页面中间的一块玻璃，装需要慢慢说的事，比如一张表单。它按住页面直到被关掉，里面比窗口还高时自己滚。<code>size</code> 决定里面所有没写尺寸的按钮与字段有多高。</p>

    <Preview :code="S.modal" :height="300">
      <div class="demo-row">
        <Button @click="modalOpen = true">打开偏好设置</Button>
        <Select v-model:value="modalSize" :items="modalSizes" />
      </div>

      <Modal v-model:open="modalOpen" title="偏好设置" :size="modalSize as 'sm' | 'md' | 'lg'">
        <ModalBody>
          <div class="demo-field">
            <label>显示名</label>
            <Input v-model:value="display" placeholder="你的名字" />
          </div>
          <div class="demo-field demo-field-row">
            <label>通知</label>
            <Switch v-model:checked="notify" />
          </div>
          <p class="demo-muted">这些设置只存在这台设备上。</p>
        </ModalBody>
        <ModalFooter>
          <Button @click="modalOpen = false">取消</Button>
          <Button variant="filled" @click="modalOpen = false">保存</Button>
        </ModalFooter>
      </Modal>
    </Preview>

    <p>零件也可以自己拼：<code>ModalHeader</code>、<code>ModalTitle</code>、<code>ModalAction</code>、<code>ModalClose</code>、<code>ModalBody</code>、<code>ModalFooter</code>。给了就按你给的位置画，不给就按 props 自己组一个。</p>

    <Preview :code="S.modalParts" :height="260">
      <div class="demo-row">
        <Button @click="partsOpen = true">自己拼一个</Button>
      </div>

      <Modal v-model:open="partsOpen" size="lg">
        <ModalHeader>
          <ModalTitle>分享与权限</ModalTitle>
          <ModalClose />
          <ModalAction><Button size="sm">邀请</Button></ModalAction>
        </ModalHeader>
        <ModalBody>
          <p class="demo-muted">拿到链接的人可以查看，但不能编辑。</p>
        </ModalBody>
        <ModalFooter>
          <Button @click="partsOpen = false">完成</Button>
        </ModalFooter>
      </Modal>
    </Preview>

    <h2>Sheet</h2>
    <p>从窗口下边缘滑上来的玻璃，像 iOS 26 的面板：在几个高度之间拖动，往下拖即关闭。<code>fade-from-index</code> 之前的高度上，身后的页面是清的。</p>

    <Preview :code="S.sheet" :height="280">
      <div class="demo-row">
        <Button @click="sheetOpen = true">分享</Button>
        <Button @click="drawerOpen = true">整宽抽屉</Button>
      </div>

      <Sheet v-model:open="sheetOpen" title="分享" :snap-points="[0.35, 0.8]" :fade-from-index="1">
        <div class="demo-stack demo-stack-wide">
          <p class="demo-muted">往上拖，它会停在 80% 的高度；再往上，页面开始变暗。</p>
          <Button variant="filled">拷贝链接</Button>
          <Button>存到文件</Button>
          <Button>打印</Button>
        </div>
      </Sheet>

      <Sheet v-model:open="drawerOpen" title="筛选" full-width :snap-points="[0.3, 0.7]">
        <div class="demo-stack demo-stack-wide">
          <p class="demo-muted">整宽的抽屉，像 vaul 的 drawer。</p>
        </div>
      </Sheet>
    </Preview>

    <p>停在哪一档也可以由外面说了算（<code>v-model:active-snap-point</code>），<code>handle</code> 关掉就没有抓手的横条，<code>close-button</code> 给指针一个关闭按钮：</p>

    <Preview :code="S.sheetControlled" :height="280">
      <div class="demo-row">
        <Button @click="filterOpen = true">筛选（受控）</Button>
        <span class="demo-muted">{{ filterAt }}</span>
      </div>

      <Sheet
        v-model:open="filterOpen"
        v-model:active-snap-point="filterAt"
        title="筛选"
        :snap-points="filterPoints"
        :handle="false"
        close-button
      >
        <div class="demo-stack demo-stack-wide">
          <SegmentedControl
            :items="filterSegments"
            :value="String(filterAt)"
            @update:value="filterAt = Number($event)"
          />
        </div>
      </Sheet>
    </Preview>
  </article>
</template>
