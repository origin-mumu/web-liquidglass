<script setup lang="ts">
import { ref } from "vue";

import { SegmentedControl, TabBar } from "../../src";
import { S } from "../snippets";
import Preview from "../ui/Preview.vue";

const house = `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round" aria-hidden="true"><path d="M2.6 6.9 8 2.6l5.4 4.3V13a.8.8 0 0 1-.8.8H3.4a.8.8 0 0 1-.8-.8Z" /></svg>`;
const magnifier = `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" aria-hidden="true"><circle cx="7" cy="7.25" r="4.3" /><path d="m10.3 10.6 3 3" /></svg>`;
const stack = `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round" aria-hidden="true"><path d="M8 2.4 13.6 5 8 7.6 2.4 5Z" /><path d="m2.4 8.4 5.6 2.6 5.6-2.6" /><path d="m2.4 11.6 5.6 2.6 5.6-2.6" /></svg>`;

const view = ref("week");
const views = [
  { value: "day", label: "日" },
  { value: "week", label: "周" },
  { value: "month", label: "月" },
];

const wide = ref("all");
const wides = [
  { value: "all", label: "全部" },
  { value: "unread", label: "未读" },
  { value: "flagged", label: "已标记" },
  { value: "attachments", label: "附件" },
];

const tab = ref("home");
const tabs = [
  { value: "home", label: "首页", icon: house },
  { value: "search", label: "搜索", icon: magnifier },
  { value: "library", label: "资料库", icon: stack },
];
</script>

<template>
  <article class="page">
    <h1>选择</h1>
    <p class="lead">一行选项里选一个：选中的那块弹簧般在它们之间移动，跟随拖动，按住时抬成透镜。两者共用同一套引擎（<code>internal/segments.ts</code>），只是选中意味着什么不同。</p>

    <h2>SegmentedControl</h2>
    <p>选一个值，像 iOS 26 的分段控件。拖过它时选中块跟着手指走，松开就落到最近的一格。</p>

    <Preview :code="S.segmented" :height="300">
      <div class="demo-stack">
        <SegmentedControl v-model:value="view" :items="views" />
        <span class="demo-muted">当前：{{ view }}</span>
      </div>
    </Preview>

    <p>三个高度，以及装得下更多选项的时候：</p>

    <Preview :code="S.segmented" :height="320">
      <div class="demo-stack">
        <SegmentedControl v-model:value="view" :items="views" size="sm" />
        <SegmentedControl v-model:value="view" :items="views" size="lg" />
        <SegmentedControl v-model:value="wide" :items="wides" />
      </div>
    </Preview>

    <h2>TabBar</h2>
    <p>一排标签，像 iOS 26 的标签栏。带 <code>href</code> 的标签是链接，这时整条就是导航；<code>link</code> 可以换成路由自己的链接组件。</p>

    <Preview :code="S.tabbar" :height="320">
      <div class="demo-stack">
        <TabBar v-model:value="tab" :items="tabs" />
        <span class="demo-muted">当前：{{ tab }}</span>
      </div>
    </Preview>

    <p>一排只有文字的标签，装在窗口底部时也是它：</p>

    <Preview :code="S.tabbar" :height="260">
      <TabBar v-model:value="tab" :items="tabs.map(({ value, label }) => ({ value, label }))" />
    </Preview>

    <p>带 <code>href</code> 的标签是链接，这时整条就是导航：</p>

    <Preview :code="S.tabbar" :height="240">
      <TabBar
        :items="[
          { value: 'home', label: '首页', icon: house, href: 'https://github.com/0kzh/glisse' },
          { value: 'search', label: '搜索', icon: magnifier, href: 'https://github.com/0kzh/glisse' },
          { value: 'library', label: '资料库', icon: stack, href: 'https://github.com/0kzh/glisse' },
        ]"
      />
    </Preview>
  </article>
</template>
