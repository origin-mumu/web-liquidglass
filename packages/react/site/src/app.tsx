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
  useSidebar,
} from "glisse";
import { useEffect, useLayoutEffect, useRef, useState } from "react";

import { LanguageProvider, plain, useLanguage, useText, type Text } from "./i18n";
import { ROUTES, SECTIONS, TRYOUT } from "./pages/pages";
import { Link, Router, usePath } from "./router";
import { Symbol, SYMBOL_OF } from "./ui/symbol";
import { Wordmark } from "./ui/wordmark";

type Theme = "light" | "dark";

// The theme is the system's until the visitor picks one, and theirs from then on.
function useTheme(): [Theme, () => void] {
  const [chosen, setChosen] = useState<Theme | null>(() => {
    const set = document.documentElement.dataset.theme;
    return set === "light" || set === "dark" ? set : null;
  });
  const [system, setSystem] = useState<Theme>(() => (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"));
  useEffect(() => {
    const scheme = matchMedia("(prefers-color-scheme: dark)");
    const read = () => setSystem(scheme.matches ? "dark" : "light");
    scheme.addEventListener("change", read);
    return () => scheme.removeEventListener("change", read);
  }, []);
  useEffect(() => {
    if (chosen) document.documentElement.dataset.theme = chosen;
  }, [chosen]);
  const theme = chosen ?? system;
  return [
    theme,
    () => {
      const next = theme === "dark" ? "light" : "dark";
      try {
        localStorage.setItem("glisse-theme", next);
      } catch {
        // Private browsing: the choice lasts for this page.
      }
      setChosen(next);
    },
  ];
}

const github = (
  <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden>
    <path d="M8 .2a8 8 0 0 0-2.5 15.600c.4.100.5-.2.5-.4v-1.400c-2.200.5-2.700-1-2.700-1-.4-.9-.9-1.200-.9-1.200-.7-.5.100-.5.100-.5.800.100 1.200.800 1.200.800.700 1.200 1.900.900 2.300.700.100-.5.300-.9.500-1.100-1.800-.2-3.600-.9-3.600-4 0-.900.300-1.600.800-2.100-.100-.2-.4-1 .100-2.100 0 0 .700-.2 2.200.800a7.600 7.600 0 0 1 4 0c1.500-1 2.200-.8 2.200-.8.400 1.100.200 1.900.100 2.100.5.600.800 1.300.800 2.100 0 3.100-1.900 3.700-3.700 3.900.300.300.600.800.600 1.500v2.200c0 .2.100.5.600.4A8 8 0 0 0 8 .2z" />
  </svg>
);

/** What npm says the latest version is, asked once for everything that shows it. */
let latest: Promise<string | null> | undefined;

/** The version that's out: the one this site was built from, until npm says what the latest is. */
function useVersion(): string {
  const [version, setVersion] = useState(__GLISSE_VERSION__);
  useEffect(() => {
    let wanted = true;
    latest ??= fetch("https://registry.npmjs.org/glisse/latest")
      .then((answer) => (answer.ok ? answer.json() : null))
      .then((found: { version?: unknown } | null) => (typeof found?.version === "string" ? found.version : null))
      .catch(() => null);
    void latest.then((found) => wanted && found && setVersion(found));
    return () => {
      wanted = false;
    };
  }, []);
  return version;
}

/** How many stars GitHub says the library has, asked once for everything that shows it. */
let starred: Promise<number | null> | undefined;

/** The stars as last heard, kept so a visitor back again sees them at once. */
function remembered(): number | null {
  try {
    const kept = Number(localStorage.getItem("glisse-stars"));
    return Number.isInteger(kept) && kept > 0 ? kept : null;
  } catch {
    return null;
  }
}

/** The library's stars on GitHub: none until GitHub says, or if it won't, as when it's been asked too often. */
function useStars(): number | null {
  const [stars, setStars] = useState(remembered);
  useEffect(() => {
    let wanted = true;
    starred ??= fetch("https://api.github.com/repos/0kzh/glisse")
      .then((answer) => (answer.ok ? answer.json() : null))
      .then((found: { stargazers_count?: unknown } | null) => (typeof found?.stargazers_count === "number" ? found.stargazers_count : null))
      .catch(() => null);
    void starred.then((found) => {
      if (found === null) return;
      try {
        localStorage.setItem("glisse-stars", String(found));
      } catch {
        // Private browsing: they're asked for again next time.
      }
      if (wanted) setStars(found);
    });
    return () => {
      wanted = false;
    };
  }, []);
  return stars;
}

// As GitHub writes a count: 987, 1.2k, 15k.
const briefly = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 });

const NAVIGATION = SECTIONS.map((section) => ({
  title: section.title,
  pages: section.routes.map(({ path, title }) => ({ path, title })),
}));

const titleOf = (path: string) => NAVIGATION.flatMap((section) => section.pages).find((page) => page.path === path)?.title;

/** The site's own window bar: the page it's on, and what's done to the whole site. */
function Bar() {
  const t = useText();
  const [lang, choose] = useLanguage();
  const [theme, toggle] = useTheme();
  const path = usePath();
  const version = useVersion();
  const stars = useStars();
  // A page says what it is in its own heading: the bar says it once that has
  // gone up under it, as a large title does on its way into a navigation bar.
  // Kept as the page it's true of, so a new page doesn't start with the last one's answer.
  const [covered, setCovered] = useState<string | null>(null);
  const named = covered === path;
  useLayoutEffect(() => {
    const heading = document.querySelector(".site-page h1");
    const bar = document.querySelector<HTMLElement>(".site-bar");
    if (!heading || !bar) return setCovered(path);
    const under = bar.offsetHeight;
    const say = (gone: boolean) => setCovered(gone ? path : null);
    say(heading.getBoundingClientRect().bottom < under);
    const watching = new IntersectionObserver((entries) => say(!entries.at(-1)?.isIntersecting), { rootMargin: `${-under}px 0px 0px` });
    watching.observe(heading);
    return () => watching.disconnect();
  }, [path]);
  return (
    <Toolbar
      aria-label={t("Site", "站点") as string}
      className="site-bar"
      items={[
        <ToolbarTitle key={path} className="site-title" data-named={named || undefined} aria-hidden={!named || undefined} title={t(...(titleOf(path) ?? (["Glisse", "Glisse"] as Text)))} />,
        "spacer",
        [
          {
            label: t(`Glisse ${version} on npm`, `Glisse ${version}（npm）`) as string,
            icon: (
              <span className="site-package">
                <Symbol name="package" />
                {version}
              </span>
            ),
            href: "https://www.npmjs.com/package/glisse",
            target: "_blank",
          },
          {
            label: stars === null ? "GitHub" : (t(`GitHub, ${stars.toLocaleString("en")} stars`, `GitHub，${stars.toLocaleString("zh-CN")} 颗星`) as string),
            icon:
              stars === null ? (
                github
              ) : (
                <span className="site-stars">
                  {github}
                  {briefly.format(stars).toLowerCase()}
                </span>
              ),
            href: "https://github.com/0kzh/glisse",
            target: "_blank",
          },
          {
            // The language it switches to, written in that language.
            label: t("Switch to Chinese", "切换到英文") as string,
            icon: <span className="site-lang">{lang === "zh" ? "EN" : "中"}</span>,
            onSelect: () => choose(lang === "zh" ? "en" : "zh"),
          },
          { label: t(`Use the ${theme === "dark" ? "light" : "dark"} theme`, `切换到${theme === "dark" ? "浅色" : "深色"}主题`) as string, icon: <Symbol name="halves" />, onSelect: toggle },
        ],
      ]}
    />
  );
}

/** The field that finds a page. "/" puts the caret in it from anywhere on the page, opening the sidebar if it's shut. */
function Search({ value, onValueChange }: { value: string; onValueChange: (value: string) => void }) {
  const t = useText();
  const field = useRef<HTMLInputElement>(null);
  const { isMobile, setOpen, setOpenMobile } = useSidebar();
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "/" || event.metaKey || event.ctrlKey || event.altKey || event.defaultPrevented) return;
      const at = event.target as HTMLElement | null;
      // Typed into a field, it's a slash.
      if (at?.closest("input, textarea, select, [contenteditable]")) return;
      event.preventDefault();
      if (isMobile) setOpenMobile(true);
      else setOpen(true);
      // Once it's open: a shut sidebar can't take the caret.
      requestAnimationFrame(() => field.current?.focus());
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [isMobile, setOpen, setOpenMobile]);
  return (
    <div className="site-search">
      <SearchField
        ref={field}
        trailing={value ? null : <kbd aria-hidden>/</kbd>}
        aria-label={t("Find a page", "查找页面") as string}
        aria-keyshortcuts="/"
        placeholder={t("Search", "搜索") as string}
        value={value}
        onValueChange={onValueChange}
        onKeyDown={(event) => {
          if (event.key === "Escape" && !value) event.currentTarget.blur();
        }}
      />
    </div>
  );
}

function Navigation() {
  const t = useText();
  const [lang] = useLanguage();
  const path = usePath();
  const [sought, setSought] = useState("");
  const found = sought.trim().toLowerCase();
  const sections = NAVIGATION.map((section) => ({
    ...section,
    pages: section.pages.filter((page) => plain(page.title, lang).toLowerCase().includes(found)),
  })).filter((section) => section.pages.length);
  const version = useVersion();
  return (
    <Sidebar aria-label={t("Documentation", "文档") as string} value={path}>
      <SidebarHeader>
        <div className="site-brand">
          <Link href="/" className="brand" aria-current={undefined}>
            <Wordmark />
            <span className="brand-version">{version}</span>
          </Link>
          <SidebarTrigger />
        </div>
        <Search value={sought} onValueChange={setSought} />
      </SidebarHeader>
      {/* The header and the footer lie over the list, which scrolls under each and softens there. */}
      <ScrollArea bar="var(--site-nav-bar)" foot="var(--site-nav-foot)" className="site-nav">
        <SidebarContent>
          {sections.map((section) => (
            <SidebarGroup key={plain(section.title, lang)}>
              <SidebarGroupLabel>{t(...section.title)}</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {section.pages.map((page) => (
                    <SidebarMenuItem key={page.path}>
                      <SidebarMenuButton value={page.path} render={<Link href={page.path} />}>
                        <Symbol name={SYMBOL_OF[page.path] ?? "book"} />
                        <span>{t(...page.title)}</span>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          ))}
          {!sections.length && <p className="site-none">{t("No page by that name.", "没有这个名称的页面。")}</p>}
        </SidebarContent>
      </ScrollArea>
      <SidebarFooter>
        <a className="site-credit" href="https://kelvinzhang.com" target="_blank" rel="noopener">
          {t("By Kelvin Zhang", "作者 Kelvin Zhang")}
        </a>
      </SidebarFooter>
    </Sidebar>
  );
}

function Pager({ path }: { path: string }) {
  const t = useText();
  const at = ROUTES.findIndex((route) => route.path === path);
  const previous = ROUTES[at - 1];
  const next = ROUTES[at + 1];
  return (
    <footer className="pager">
      {previous ? <Link href={previous.path}>← {t(...previous.title)}</Link> : <span />}
      {next ? <Link href={next.path}>{t(...next.title)} →</Link> : <span />}
    </footer>
  );
}

function Content() {
  const t = useText();
  const [lang] = useLanguage();
  const path = usePath();
  const route = ROUTES.find((each) => each.path === path) ?? (path === TRYOUT.path ? TRYOUT : undefined);
  useEffect(() => {
    document.title =
      route && route.path !== "/"
        ? `${plain(route.title, lang)} — Glisse`
        : plain(["Glisse — Liquid Glass for React", "Glisse — 面向 React 的液态玻璃"], lang);
  }, [path, route, lang]);
  return (
    <div className="site-page" key={path}>
      {route ? (
        <>
          {route.render()}
          <Pager path={path} />
        </>
      ) : (
        <article className="page">
          <h1>{t("Not found", "页面不存在")}</h1>
          <p className="lead">
            {t("There's nothing here. ", "这里什么都没有。")}
            <Link href="/">{t("Back to the docs.", "返回文档。")}</Link>
          </p>
        </article>
      )}
    </div>
  );
}

export function App() {
  return (
    <LanguageProvider>
      <Router>
        {/* ⌘/ or Ctrl+/ shows and hides the sidebar: / alone is the search's. */}
        <SidebarProvider className="site" breakpoint={860} shortcut="/">
          <Navigation />
          <SidebarInset>
            <Bar />
            <Content />
          </SidebarInset>
        </SidebarProvider>
      </Router>
    </LanguageProvider>
  );
}
