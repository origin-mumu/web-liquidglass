<script setup lang="ts">
import { computed, h, nextTick, onMounted, onUnmounted, ref, watch, watchEffect, type Component } from "vue";

import {
  ScrollArea,
  SearchField,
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
  Toolbar,
  ToolbarTitle,
  type ToolbarEntry,
} from "../src";
import type { IconName } from "./icons";
import BasicsPage from "./pages/BasicsPage.vue";
import ChoicePage from "./pages/ChoicePage.vue";
import FormsPage from "./pages/FormsPage.vue";
import LayoutPage from "./pages/LayoutPage.vue";
import OverlayPage from "./pages/OverlayPage.vue";
import Icon from "./ui/Icon.vue";

interface Page {
  value: string;
  title: string;
  icon: IconName;
  component: Component;
}

const PAGES: Page[] = [
  { value: "basics", title: "基础", icon: "star", component: BasicsPage },
  { value: "forms", title: "表单", icon: "list", component: FormsPage },
  { value: "choice", title: "选择", icon: "grid", component: ChoicePage },
  { value: "overlay", title: "浮层", icon: "folder", component: OverlayPage },
  { value: "layout", title: "布局", icon: "sidebar", component: LayoutPage },
];

const github = `<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M8 .2a8 8 0 0 0-2.5 15.6c.4.1.5-.2.5-.4v-1.4c-2.2.5-2.7-1-2.7-1-.4-.9-.9-1.2-.9-1.2-.7-.5.1-.5.1-.5.8.1 1.2.8 1.2.8.7 1.2 1.9.9 2.3.7.1-.5.3-.9.5-1.1-1.8-.2-3.6-.9-3.6-4 0-.9.3-1.6.8-2.1-.1-.2-.4-1 .1-2.1 0 0 .7-.2 2.2.8a7.6 7.6 0 0 1 4 0c1.5-1 2.2-.8 2.2-.8.4 1.1.2 1.9.1 2.1.5.6.8 1.3.8 2.1 0 3.1-1.9 3.7-3.7 3.9.3.3.6.8.6 1.5v2.2c0 .2.1.5.6.4A8 8 0 0 0 8 .2z"/></svg>`;
const sun = `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" aria-hidden="true"><circle cx="8" cy="8" r="3" /><path d="M8 1.6v1.5M8 12.9v1.5M1.6 8h1.5M12.9 8h1.5M3.5 3.5l1.1 1.1M11.4 11.4l1.1 1.1M12.5 3.5l-1.1 1.1M4.6 11.4l-1.1 1.1"/></svg>`;
const moon = `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round" aria-hidden="true"><path d="M13 9.6A5.6 5.6 0 0 1 6.4 3a5.6 5.6 0 1 0 6.6 6.6Z"/></svg>`;

const active = ref("basics");
const sought = ref("");
const current = computed(() => PAGES.find((page) => page.value === active.value) ?? PAGES[0]!);
const found = computed(() => {
  const text = sought.value.trim().toLowerCase();
  return text ? PAGES.filter((page) => page.title.toLowerCase().includes(text)) : PAGES;
});

// The theme is the system's until the visitor picks one, and theirs from then on.
const chosen = ref<"light" | "dark" | null>(null);
const system = ref<"light" | "dark">(matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
const theme = computed(() => chosen.value ?? system.value);

watchEffect(() => {
  document.documentElement.dataset.theme = theme.value;
});

const chooseTheme = () => {
  chosen.value = theme.value === "dark" ? "light" : "dark";
  try {
    localStorage.setItem("glisse-vue-theme", chosen.value);
  } catch {
    // Private browsing: the choice lasts for this page.
  }
};

// A page says what it is in its own heading: the bar says it once that has gone up under it.
const covered = ref(false);
let observer: IntersectionObserver | null = null;

const follow = () => {
  observer?.disconnect();
  const heading = document.querySelector(".site-page h1");
  const bar = document.querySelector<HTMLElement>(".site-bar");
  if (!heading || !bar) {
    covered.value = true;
    return;
  }
  const under = bar.offsetHeight;
  covered.value = heading.getBoundingClientRect().bottom < under;
  observer = new IntersectionObserver((entries) => (covered.value = !entries.at(-1)?.isIntersecting), {
    rootMargin: `-${under}px 0px 0px`,
  });
  observer.observe(heading);
};

const bar = computed<ToolbarEntry[]>(() => [
  h(ToolbarTitle, {
    class: "site-title",
    "data-named": covered.value ? "" : undefined,
    title: current.value.title,
    subtitle: "glisse-vue",
  }),
  "spacer",
  [
    { label: "GitHub 上的 glisse", icon: github, href: "https://github.com/0kzh/glisse", target: "_blank" },
    {
      label: theme.value === "dark" ? "切换到浅色主题" : "切换到深色主题",
      icon: theme.value === "dark" ? sun : moon,
      onSelect: chooseTheme,
    },
  ],
]);

const scheme = matchMedia("(prefers-color-scheme: dark)");
const read = () => (system.value = scheme.matches ? "dark" : "light");

onMounted(() => {
  try {
    const kept = localStorage.getItem("glisse-vue-theme");
    if (kept === "light" || kept === "dark") chosen.value = kept;
  } catch {
    // Private browsing: the system's.
  }
  scheme.addEventListener("change", read);
  void nextTick(follow);
});

watch(active, () => {
  sought.value = "";
  void nextTick(follow);
});

onUnmounted(() => {
  scheme.removeEventListener("change", read);
  observer?.disconnect();
});
</script>

<template>
  <SidebarProvider class="site" :breakpoint="860" shortcut="b">
    <Sidebar :value="active" collapsible="icon" @update:value="active = $event">
      <SidebarHeader>
        <div class="site-brand">
          <button class="brand" type="button" @click="active = 'basics'">
            <span class="brand-name">glisse</span>
            <span class="brand-version">vue 0.1.0</span>
          </button>
          <SidebarTrigger />
        </div>
        <div class="site-search">
          <SearchField v-model:value="sought" placeholder="搜索" :trailing="sought ? null : '<kbd>/</kbd>'" aria-label="查找页面" />
        </div>
      </SidebarHeader>

      <!-- The header and the footer lie over the list, which scrolls under each and softens there. -->
      <ScrollArea bar="var(--site-nav-bar)" foot="var(--site-nav-foot)" class="site-nav">
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>组件</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                <SidebarMenuItem v-for="page in found" :key="page.value">
                  <SidebarMenuButton :value="page.value" :tooltip="page.title">
                    <Icon :name="page.icon" />
                    <span>{{ page.title }}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
          <p v-if="!found.length" class="site-none">没有这个名称的页面。</p>
        </SidebarContent>
      </ScrollArea>

      <SidebarFooter>
        <span class="site-credit">照 glisse 做的 Vue 3 版本</span>
      </SidebarFooter>
    </Sidebar>

    <SidebarInset>
      <Toolbar class="site-bar" aria-label="站点" :items="bar" />
      <div class="site-page" :key="active">
        <component :is="current.component" />
      </div>
    </SidebarInset>
  </SidebarProvider>
</template>
