<script setup lang="ts">
import { computed, ref } from "vue";

import { Checkbox, Combobox, Input, RadioGroup, SearchField, Select, Slider, Stepper, Switch, type ComboboxItem } from "../../src";
import { S } from "../snippets";
import Preview from "../ui/Preview.vue";

const envelope = `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="3.5" width="12" height="9" rx="2" /><path d="m2.8 4.6 4.4 3.3a1.3 1.3 0 0 0 1.6 0l4.4-3.3" /></svg>`;
const person = `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" aria-hidden="true"><circle cx="8" cy="5.6" r="2.6" /><path d="M3.4 13.2a4.9 4.9 0 0 1 9.2 0" /></svg>`;

const on = ref(true);
const off = ref(false);
const done = ref(true);
const some = ref(false);
const volume = ref(40);
const count = ref(1);
const name = ref("");
const mail = ref("");
const text = ref("");

const size = ref("md");
const sizes = [
  { value: "sm", label: "小" },
  { value: "md", label: "中" },
  { value: "lg", label: "大" },
];

const city = ref<string | null>(null);
const cities = [
  { value: "beijing", label: "北京" },
  { value: "shanghai", label: "上海" },
  { value: "shenzhen", label: "深圳" },
  { value: "hangzhou", label: "杭州" },
  { value: "chengdu", label: "成都" },
];

const plan = ref("year");
const plans = [
  { value: "month", label: "按月" },
  { value: "year", label: "按年，省 20%" },
];

const mailHint = computed(() => (mail.value ? `将发送到 ${mail.value}` : "还没有填写"));

const mail2 = ref("jia@example.com");
const volume2 = ref(70);
const count2 = ref(3);
const filterCity = ref<string | null>(null);
// 自己定匹配规则：从开头匹配 value，或者 label 里包含
const starts = (item: ComboboxItem, text: string) => item.value.startsWith(text.toLowerCase()) || (item.label ?? "").includes(text);
</script>

<template>
  <article class="page">
    <h1>表单</h1>
    <p class="lead">开关、勾选框、滑杆、步进器与各种字段。它们都是浏览器自己的控件披上玻璃，所以键盘、表单提交与读屏都照常。</p>

    <h2>Switch</h2>
    <p>按住可以拖动，抬起时拇指变成一枚透镜：轨道在它下面被放大、在边缘折弯。</p>

    <Preview :code="S.switch" :height="240">
      <div class="demo-stack">
        <div class="demo-row">
          <Switch v-model:checked="on" />
          <span class="demo-muted">{{ on ? "已打开" : "已关闭" }}</span>
        </div>
        <div class="demo-row">
          <Switch v-model:checked="off" />
          <span class="demo-muted">{{ off ? "已打开" : "已关闭" }}</span>
          <Switch :default-checked="true" disabled />
          <span class="demo-muted">禁用</span>
        </div>
      </div>
    </Preview>

    <h2>Checkbox</h2>
    <p><code>indeterminate</code> 是既非勾上、也非空的那一种，用于「部分选中」的父项。</p>

    <Preview :code="S.checkbox" :height="220">
      <div class="demo-stack">
        <div class="demo-row">
          <Checkbox v-model:checked="done" />
          <span class="demo-muted">{{ done ? "已勾选" : "未勾选" }}</span>
        </div>
        <div class="demo-row">
          <Checkbox v-model:checked="some" :indeterminate="!some" />
          <span class="demo-muted">{{ some ? "全选" : "部分选中" }}</span>
          <Checkbox :checked="false" disabled />
          <span class="demo-muted">禁用</span>
        </div>
      </div>
    </Preview>

    <h2>Slider</h2>
    <p>拖动时拇指抬起成透镜：轨道被放大，边缘折弯。<code>--lg-slider-bend</code> 可以改折弯的强度。</p>

    <Preview :code="S.slider" :height="240">
      <div class="demo-stack demo-stack-wide">
        <Slider v-model:value="volume" :min="0" :max="100" />
        <div class="demo-row">
          <span class="demo-muted">音量 {{ volume }}</span>
        </div>
        <Slider v-model:value="volume2" :min="0" :max="100" disabled />
        <div class="demo-row">
          <span class="demo-muted">禁用</span>
        </div>
      </div>
    </Preview>

    <h2>Stepper</h2>
    <p>它自己不显示数字：把值放在旁边。按住按钮会连续步进，先是停顿，然后每秒十次。</p>

    <Preview :code="S.stepper" :height="220">
      <div class="demo-row">
        <Stepper v-model:value="count" :min="0" :max="99" />
        <span class="demo-count">{{ count }}</span>
        <Stepper v-model:value="count" :min="0" :max="99" size="sm" />
        <Stepper v-model:value="count2" :min="0" :max="9" disabled />
        <span class="demo-muted">禁用</span>
      </div>
    </Preview>

    <h2>Input</h2>
    <p><code>icon</code> 在文字之前，<code>trailing</code> 在末尾，<code>clearable</code> 给它一个清除按钮。<code>class</code> 与 <code>style</code> 落在最外层，其余属性都落到里面那个 <code>&lt;input&gt;</code> 上。</p>

    <Preview :code="S.input" :height="300">
      <div class="demo-stack demo-stack-wide">
        <Input v-model:value="name" :icon="person" placeholder="姓名" />
        <Input v-model:value="mail" :icon="envelope" clearable placeholder="邮箱" />
        <div class="demo-row">
          <Input v-model:value="name" size="sm" placeholder="小号" />
          <Input v-model:value="name" size="lg" placeholder="大号" />
        </div>
        <div class="demo-row">
          <Input v-model:value="mail2" :icon="envelope" trailing="<kbd>⌘K</kbd>" />
          <Input v-model:value="name" placeholder="禁用" disabled />
        </div>
        <span class="demo-muted">{{ mailHint }}</span>
      </div>
    </Preview>

    <h2>SearchField</h2>
    <p>一个 Input 的特例：放大镜、Search 占位符，有字之后一个清除按钮。<code>trailing</code> 可以放快捷键提示。</p>

    <Preview :code="S.search" :height="240">
      <div class="demo-stack demo-stack-wide">
        <SearchField v-model:value="text" placeholder="搜索" />
        <SearchField v-model:value="text" placeholder="带快捷键提示" trailing="<kbd>/</kbd>" />
        <span class="demo-muted">{{ text ? `正在搜「${text}」` : "还没输入" }}</span>
      </div>
    </Preview>

    <h2>Select</h2>
    <p>玻璃上的一枚按钮，弹出其余的选择，像 macOS 的下拉按钮。列表是浏览器自己的 <code>&lt;select&gt;</code>，所以在手机上是系统的，也照常被读屏与表单认。</p>

    <Preview :code="S.select" :height="240">
      <div class="demo-row">
        <Select v-model:value="size" :items="sizes" />
        <span class="demo-muted">{{ size }}</span>
        <Select v-model:value="size" :items="sizes" size="sm" />
        <Select :items="sizes" disabled />
      </div>
    </Preview>

    <h2>Combobox</h2>
    <p>边打字边筛，列表是字段下面（或上面，哪里空间多就在哪）的一张玻璃卡。<code>filter</code> 可以换成自己的匹配规则。</p>

    <Preview :code="S.combobox" :height="300">
      <div class="demo-stack demo-stack-wide">
        <Combobox v-model:value="city" :items="cities" placeholder="城市" empty="没有匹配的城市" />
        <span class="demo-muted">{{ city ?? "还没选" }}</span>
      </div>
    </Preview>

    <p><code>filter</code> 换成自己的匹配规则，<code>empty</code> 说没匹配上时的那句话：</p>

    <Preview :code="S.combobox" :height="260">
      <div class="demo-stack demo-stack-wide">
        <Combobox v-model:value="filterCity" :items="cities" :filter="starts" placeholder="从开头匹配" empty="没有这个城市" />
        <span class="demo-muted">{{ filterCity ?? "还没选" }}</span>
      </div>
    </Preview>

    <h2>RadioGroup</h2>
    <p>几个里选一个。它们是浏览器自己的单选按钮，所以方向键换选项，表单照常提交。</p>

    <Preview :code="S.radio" :height="300">
      <div class="demo-stack">
        <RadioGroup v-model:value="plan" :items="plans" />
        <RadioGroup v-model:value="plan" :items="plans" orientation="horizontal" />
        <RadioGroup v-model:value="plan" :items="plans" disabled />
        <span class="demo-muted">{{ plan === "year" ? "按年付费" : "按月付费" }}（最后一个禁用）</span>
      </div>
    </Preview>
  </article>
</template>
