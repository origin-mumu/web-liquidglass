<script setup lang="ts">
import { computed, h, ref } from "vue";

import {
  ScrollArea,
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupAction,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarProvider,
  SidebarSeparator,
  SidebarTrigger,
  SegmentedControl,
  Toolbar,
  ToolbarTitle,
  type ToolbarEntry,
} from "../../src";
import type { IconName } from "../icons";
import { S } from "../snippets";
import Icon from "../ui/Icon.vue";
import Preview from "../ui/Preview.vue";

const view = ref("grid");

const bar = computed<ToolbarEntry[]>(() => [
  h(ToolbarTitle, { title: "文档", subtitle: "12 项" }),
  "spacer",
  [
    { label: "返回", icon: h(Icon, { name: "back" }), onSelect: () => {} },
    { label: "前进", icon: h(Icon, { name: "forward" }), disabled: true },
  ],
  [
    { label: "网格", icon: h(Icon, { name: "grid" }), pressed: view.value === "grid", onSelect: () => (view.value = "grid") },
    { label: "列表", icon: h(Icon, { name: "list" }), pressed: view.value === "list", onSelect: () => (view.value = "list") },
  ],
]);

const lines = Array.from({ length: 24 }, (_, index) => `第 ${index + 1} 行`);

const mail = ref("inbox");
const collapse = ref("icon");
const collapses = [
  { value: "offcanvas", label: "滑出" },
  { value: "icon", label: "收成图标" },
  { value: "none", label: "不收" },
];
const design = ref("tokens");

interface Folder {
  value: string;
  label: string;
  icon: IconName;
  badge?: string;
}

const folders: Folder[] = [
  { value: "inbox", label: "收件箱", icon: "inbox", badge: "3" },
  { value: "sent", label: "已发送", icon: "sent" },
  { value: "drafts", label: "草稿", icon: "draft" },
];
const others: Folder[] = [
  { value: "archive", label: "已归档", icon: "archive" },
  { value: "trash", label: "已删除", icon: "trash" },
];
</script>

<template>
  <article class="page">
    <h1>布局</h1>
    <p class="lead">把窗口搭起来的三件：顶上的工具栏、会滚的区域，以及侧边的栏。</p>

    <h2>Toolbar</h2>
    <p>窗口顶上的一条，像 macOS 的：按钮成组，每组浮在自己的一块玻璃上。<code>"spacer"</code> 把它后面的推到另一端；箭头键在按钮之间走，和系统里一样。</p>

    <Preview :code="S.toolbar" :height="260">
      <div class="demo-toolbar-wrap">
        <Toolbar :items="bar" />
      </div>
    </Preview>

    <p>一项可以只有文字，也可以是链接；<code>pressed</code> 是「开着」的那种按钮：</p>

    <Preview :code="S.toolbarText" :height="240">
      <div class="demo-toolbar-wrap">
        <Toolbar
          :items="[
            '全部文件',
            'spacer',
            [
              { label: '图标', pressed: view === 'grid', onSelect: () => (view = 'grid') },
              { label: '列表', pressed: view === 'list', onSelect: () => (view = 'list') },
            ],
            [{ label: '帮助', href: 'https://github.com/0kzh/glisse', target: '_blank' }],
          ]"
        />
      </div>
    </Preview>

    <h2>ScrollArea</h2>
    <p><code>bar</code> 说压在上面那条有多深：内容从它下面开始，滚上去时在那变软；<code>foot</code> 同理，管下面。</p>

    <Preview :code="S.scrollarea" :height="320">
      <ScrollArea class="demo-scroll" bar="52px" foot="20px">
        <p v-for="line in lines" :key="line">{{ line }}</p>
      </ScrollArea>
    </Preview>

    <p>下面留一条给侧栏的页脚时，用 <code>foot</code> 说它有多深，内容就停在它上面：</p>

    <Preview :code="S.scrollarea" :height="300">
      <ScrollArea class="demo-scroll" bar="40px" foot="44px">
        <p v-for="line in lines.slice(0, 12)" :key="line">{{ line }}</p>
      </ScrollArea>
    </Preview>

    <h2>Sidebar</h2>
    <p>窗口侧边的一条玻璃，列出可以去的地方，像 macOS 与 iPadOS 的侧栏。它由零件拼成：一个 <code>SidebarHeader</code>、一列会滚的分组，以及一个 <code>SidebarFooter</code>。<code>collapsible="icon"</code> 让它收成一列图标，<code>SidebarTrigger</code> 负责开合（⌘B / Ctrl+B 也行）。</p>

    <div class="demo-row demo-row-end">
      <SegmentedControl v-model:value="collapse" :items="collapses" />
    </div>

    <Preview :code="S.sidebar" :height="520" bleed>
      <div class="demo-window">
        <SidebarProvider :breakpoint="520">
          <Sidebar :collapsible="collapse as 'offcanvas' | 'icon' | 'none'" :value="mail" @update:value="mail = $event">
            <SidebarHeader>
              <div class="demo-brand">
                <span>邮件</span>
                <SidebarTrigger />
              </div>
            </SidebarHeader>
            <SidebarContent>
              <SidebarGroup>
                <SidebarGroupLabel>邮箱</SidebarGroupLabel>
                <SidebarGroupContent>
                  <SidebarMenu>
                    <SidebarMenuItem v-for="folder in folders" :key="folder.value">
                      <SidebarMenuButton :value="folder.value" :tooltip="folder.label">
                        <Icon :name="folder.icon" />
                        <span>{{ folder.label }}</span>
                      </SidebarMenuButton>
                      <SidebarMenuBadge v-if="folder.badge">{{ folder.badge }}</SidebarMenuBadge>
                    </SidebarMenuItem>
                  </SidebarMenu>
                </SidebarGroupContent>
              </SidebarGroup>
              <SidebarSeparator />
              <SidebarGroup>
                <SidebarGroupLabel>项目</SidebarGroupLabel>
                <SidebarGroupAction aria-label="新建项目">
                  <Icon name="plus" />
                </SidebarGroupAction>
                <SidebarGroupContent>
                  <SidebarMenu>
                    <SidebarMenuItem collapsible default-open>
                      <SidebarMenuButton>
                        <Icon name="folder" />
                        <span>设计系统</span>
                      </SidebarMenuButton>
                      <SidebarMenuAction aria-label="更多">
                        <Icon name="settings" />
                      </SidebarMenuAction>
                      <SidebarMenuSub>
                        <SidebarMenuSubItem>
                          <SidebarMenuSubButton :is-active="design === 'tokens'" @click="design = 'tokens'">
                            <span>Token</span>
                          </SidebarMenuSubButton>
                        </SidebarMenuSubItem>
                        <SidebarMenuSubItem>
                          <SidebarMenuSubButton :is-active="design === 'icons'" @click="design = 'icons'">
                            <span>图标</span>
                          </SidebarMenuSubButton>
                        </SidebarMenuSubItem>
                      </SidebarMenuSub>
                    </SidebarMenuItem>
                  </SidebarMenu>
                </SidebarGroupContent>
              </SidebarGroup>
              <SidebarGroup>
                <SidebarGroupLabel>其他</SidebarGroupLabel>
                <SidebarGroupContent>
                  <SidebarMenu>
                    <SidebarMenuItem v-for="folder in others" :key="folder.value">
                      <SidebarMenuButton :value="folder.value" :tooltip="folder.label">
                        <Icon :name="folder.icon" />
                        <span>{{ folder.label }}</span>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  </SidebarMenu>
                </SidebarGroupContent>
              </SidebarGroup>
            </SidebarContent>
            <SidebarFooter>
              <div class="demo-account">
                <Icon name="person" />
                <span>贾鑫科</span>
              </div>
            </SidebarFooter>
          </Sidebar>
          <SidebarInset>
            <div class="demo-inset">
              <h4>{{ folders.find((folder) => folder.value === mail)?.label ?? mail }}</h4>
              <p class="demo-muted">点一下左边的行；按 ⌘B / Ctrl+B 开合。分组标题右边的按钮是 <code>SidebarGroupAction</code>，行右边的是 <code>SidebarMenuAction</code>，收起时变成图标栏（<code>collapsible="icon"</code>）。</p>
            </div>
          </SidebarInset>
        </SidebarProvider>
      </div>
    </Preview>
  </article>
</template>
