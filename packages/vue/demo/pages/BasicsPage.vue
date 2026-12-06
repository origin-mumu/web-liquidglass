<script setup lang="ts">
import { ref } from "vue";

import { Button, Glass, Progress, Spinner } from "../../src";
import { S } from "../snippets";
import Preview from "../ui/Preview.vue";

const plus = `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" aria-hidden="true"><path d="M8 3.2v9.6M3.2 8h9.6" /></svg>`;

const busy = ref(false);
const done = ref(0.6);

const load = () => {
  busy.value = true;
  window.setTimeout(() => (busy.value = false), 1800);
};
</script>

<template>
  <article class="page">
    <h1>基础</h1>
    <p class="lead">玻璃本身，以及站在它上面的按钮、进度与转圈。折射、棱镜边缘和 squircle 光照都由同一套引擎画出来，和 React 版是同一份。</p>

    <h2>Glass</h2>
    <p>一块玻璃：它把身后的一切折弯，边缘按落下的光分成明暗两半。控制件身上的玻璃都是它，直接用它也可以。</p>

    <Preview :code="S.glass" :height="240">
      <Glass class="demo-panel">一块玻璃，把身后的颜色折弯</Glass>
    </Preview>

    <p>两种玻璃、按住会动的一种，以及给它上色：</p>

    <Preview :code="S.glassVariants" :height="300">
      <div class="demo-grid">
        <Glass class="demo-tile">regular</Glass>
        <Glass variant="clear" class="demo-tile">clear</Glass>
        <Glass interactive class="demo-tile">interactive</Glass>
        <Glass tint="crimson" class="demo-tile">tint</Glass>
      </div>
    </Preview>

    <h2>Button</h2>
    <p>默认是玻璃，<code>filled</code> 填满强调色给主要操作，<code>destructive</code> 是红玻璃配白字。<code>loading</code> 把一个 Spinner 放进图标的位置：它保持自己的样子和焦点，但不接受按压。</p>

    <Preview :code="S.button" :height="300">
      <div class="demo-stack">
        <div class="demo-row">
          <Button @click="load">默认</Button>
          <Button variant="filled">主要操作</Button>
          <Button destructive>删除</Button>
          <Button tint="crimson">着色</Button>
        </div>
        <div class="demo-row">
          <Button :loading="busy" @click="load">{{ busy ? "提交中" : "点我加载" }}</Button>
          <Button size="sm">小号</Button>
          <Button size="lg">大号</Button>
          <Button disabled>禁用</Button>
        </div>
        <div class="demo-row">
          <Button>
            <template #icon><span v-html="plus" /></template>
            新建
          </Button>
          <Button variant="filled">
            <template #icon><span v-html="plus" /></template>
            新建
          </Button>
        </div>
      </div>
    </Preview>

    <h2>Progress</h2>
    <p>给 <code>value</code> 与 <code>max</code>（默认 1）就是确定的进度；不给 <code>value</code> 就是不知道还有多久，条子自己走。</p>

    <Preview :code="S.progress" :height="220">
      <div class="demo-stack demo-stack-wide">
        <Progress :value="done" />
        <Progress :value="7" :max="20" />
        <Progress />
        <div class="demo-row">
          <Button size="sm" @click="done = Math.max(0, done - 0.2)">−</Button>
          <Button size="sm" @click="done = Math.min(1, done + 0.2)">＋</Button>
          <span class="demo-muted">{{ Math.round(done * 100) }}%</span>
        </div>
      </div>
    </Preview>

    <h2>Spinner</h2>
    <p>八根辐条，一根接一根地亮。</p>

    <Preview :code="S.spinner" :height="200">
      <div class="demo-row">
        <Spinner size="sm" />
        <Spinner size="md" />
        <Spinner size="lg" />
      </div>
    </Preview>
  </article>
</template>
