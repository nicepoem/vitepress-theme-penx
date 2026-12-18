import { createContentLoader } from 'vitepress';
import markdownItIns from 'markdown-it-ins';
import markdownItMark from 'markdown-it-mark';
import markdownItSub from 'markdown-it-sub';
import markdownItSup from 'markdown-it-sup';
import { groupIconMdPlugin, groupIconVitePlugin } from 'vitepress-plugin-group-icons';
import container from 'markdown-it-container';
import Sidebar from 'vitepress-plugin-sidebar-resolve';

// config/articles.ts
function list(value) {
  return [value].flat().filter((s) => typeof s === "string" && !!s.trim());
}
function labels(fm) {
  return [.../* @__PURE__ */ new Set([...list(fm.tags), ...list(fm.categories ?? fm.category)])];
}
function searchTerms(fm) {
  return [...labels(fm), ...list(fm.keywords)].join(" ").replace(/[&<>]/g, " ");
}
function route(path, clean) {
  return "/" + path.replace(/(^|\/)index\.md$/, "$1").replace(/\.md$/, clean ? "" : ".html");
}
async function buildIndex(site) {
  const index = /* @__PURE__ */ new Map();
  const files = site.pages.filter((p) => !p.includes("[")).map((p) => site.srcDir + "/" + p);
  const posts = await createContentLoader("**/*.md", { includeSrc: true }).load(files);
  for (const { frontmatter: fm, src, url } of posts) {
    if (fm.draft || fm.archive === false || fm.article === false || fm.layout && fm.layout !== "doc")
      continue;
    const title = fm.title || src?.match(/^#\s+(.+)$/m)?.[1]?.trim();
    if (!title) continue;
    for (const key of labels(fm)) {
      if (!index.has(key)) index.set(key, /* @__PURE__ */ new Map());
      index.get(key).set(url, title);
    }
  }
  return index;
}
function articleData(hostname) {
  let pages;
  let pending;
  return {
    invalidate() {
      pages = void 0;
      pending = void 0;
    },
    async apply(page, site) {
      const fm = page.frontmatter;
      if (page.isNotFound || page.relativePath === "404.md") return;
      pages ??= new Set(site.pages.map((p) => site.rewrites.map[p] || p));
      const dirs = page.relativePath.split("/").slice(0, -1);
      fm.penxIndexes = dirs.map((_, i) => "/" + dirs.slice(0, i + 1).join("/")).filter((dir) => pages.has(dir.slice(1) + "/index.md"));
      const url = route(page.relativePath, !!site.cleanUrls);
      const head = fm.head ??= [];
      function meta(property, content) {
        if (content && !head.some(([, attrs]) => attrs?.property === property))
          head.push(["meta", { property, content }]);
      }
      meta("og:title", page.title || site.site.title);
      meta("og:description", page.description || site.site.description);
      meta("og:type", fm.layout === "home" ? "website" : "article");
      if (hostname) {
        const base = new URL(site.site.base, hostname);
        const href = new URL(url.slice(1), base).href;
        if (!head.some(([, attrs]) => attrs?.rel === "canonical"))
          head.push(["link", { rel: "canonical", href }]);
        meta("og:url", href);
        if (typeof fm.cover === "string")
          meta("og:image", new URL(fm.cover.replace(/^\//, ""), base).href);
      }
      const keys = labels(fm);
      if (!keys.length || fm.related === false || fm.article === false || fm.layout && fm.layout !== "doc" || site.site.themeConfig.penx?.related === false) return;
      const index = await (pending ??= buildIndex(site));
      const scores = /* @__PURE__ */ new Map();
      for (const key of keys) {
        for (const [link, title] of index.get(key) ?? []) {
          if (link === url) continue;
          const score = (scores.get(link)?.score ?? 0) + (list(fm.tags).includes(key) ? 3 : 1);
          scores.set(link, { url: link, title, score });
        }
      }
      fm.penxRelated = [...scores.values()].sort((a, b) => b.score - a.score || a.url.localeCompare(b.url)).slice(0, 3).map(({ url: url2, title }) => ({ url: url2, title }));
    }
  };
}
function penxTimelinePlugin(md) {
  container(md, "timeline", {
    render(tokens, idx) {
      const token = tokens[idx];
      if (token.nesting === 1) {
        const title = token.info.trim().slice("timeline".length).trim();
        const titleHtml = title ? md.renderInline(title) : "";
        return `<div class="timeline-dot"><span class="timeline-dot-title">${titleHtml}</span>
`;
      }
      return `</div>
`;
    }
  });
}

// config/markdown.ts
function countWords(text) {
  return text.match(new RegExp("\\p{Script=Han}|[a-zA-Z0-9]+(?:['\u2019][a-zA-Z0-9]+)*", "gu"))?.length ?? 0;
}
function createMarkdownOptions(options = {}) {
  const { tasklist, codeCopyButton, container: container2, config, ...rest } = options;
  return {
    lineNumbers: true,
    math: true,
    ...rest,
    // VitePress 2 已内置任务列表，重复注册插件会生成多组复选框。
    tasklist: tasklist === false ? false : {
      containerClass: "task-list",
      ...typeof tasklist === "object" ? tasklist : {}
    },
    codeCopyButton: {
      tooltipText: "\u590D\u5236\u4EE3\u7801",
      copiedText: "\u5DF2\u590D\u5236",
      ...codeCopyButton
    },
    container: container2 === false ? false : {
      infoLabel: "\u4FE1\u606F",
      tipLabel: "\u63D0\u793A",
      warningLabel: "\u8B66\u544A",
      dangerLabel: "\u5371\u9669",
      detailsLabel: "\u8BE6\u60C5",
      noteLabel: "\u6CE8\u610F",
      importantLabel: "\u91CD\u8981",
      cautionLabel: "\u5C0F\u5FC3",
      ...typeof container2 === "object" ? container2 : {}
    },
    config(md) {
      md.use(groupIconMdPlugin);
      penxTimelinePlugin(md);
      md.use(markdownItMark);
      md.use(markdownItIns);
      md.use(markdownItSub);
      md.use(markdownItSup);
      md.core.ruler.push("penx-word-count", (state) => {
        const fm = state.env?.frontmatter;
        if (state.inlineMode || !fm || fm.layout === "home" || fm.layout === "page" || fm.article === false)
          return;
        let total = 0;
        let summary = "";
        let paragraph = false;
        for (const token of state.tokens) {
          if (token.type === "paragraph_open") paragraph = true;
          if (token.type === "paragraph_close") paragraph = false;
          if (token.type !== "inline" || !token.children)
            continue;
          if (paragraph && !summary.trim())
            summary += token.children.filter((t) => ["text", "code_inline"].includes(t.type)).map((t) => t.content).join("") + " ";
          for (const child of token.children) {
            if (child.type === "text" || child.type === "code_inline")
              total += countWords(child.content);
          }
        }
        if (fm.articleMeta !== false) fm.penxWordCount = total;
        if (!fm.description && summary.trim())
          fm.description = Array.from(summary.trim().replace(/\s+/g, " ")).slice(0, 140).join("");
      });
      if (config && config !== markdown.config)
        return config(md);
    }
  };
}
var markdown = createMarkdownOptions();

// config/search.ts
var search = {
  provider: "local",
  options: {
    async _render(raw, env, md) {
      const html = await md.renderAsync(raw, env);
      const fm = env.frontmatter ?? {};
      if (fm.search === false) return "";
      const terms = [searchTerms(fm), html.includes("\u4FA7\u8FB9\u680F") ? "\u4FA7\u680F" : ""].join(" ");
      return html.replace(/<\/h[1-6]>/i, (end) => end + " " + terms + " ");
    },
    detailedView: true,
    translations: {
      button: {
        buttonText: "\u641C\u7D22",
        buttonAriaLabel: "\u641C\u7D22\u6587\u6863"
      },
      modal: {
        displayDetails: "\u663E\u793A\u8BE6\u7EC6\u5217\u8868",
        resetButtonTitle: "\u6E05\u9664\u67E5\u8BE2",
        backButtonTitle: "\u5173\u95ED\u641C\u7D22",
        noResultsText: "\u6CA1\u6709\u76F8\u5173\u7ED3\u679C",
        footer: {
          selectText: "\u9009\u62E9",
          selectKeyAriaLabel: "\u56DE\u8F66",
          navigateText: "\u5207\u6362",
          navigateUpKeyAriaLabel: "\u4E0A\u7BAD\u5934",
          navigateDownKeyAriaLabel: "\u4E0B\u7BAD\u5934",
          closeText: "\u5173\u95ED",
          closeKeyAriaLabel: "Esc"
        }
      }
    }
  }
};

// config/sidebar.ts
var sidebarOption = {
  type: "array",
  // 侧栏数据类型：array=全部目录合成一个侧栏；object=按目录多侧栏
  collapsed: true,
  // 分组默认折叠（手风琴）；也可传函数按路径/标题控制
  scannerRootMd: true,
  // 扫描 docs 根目录下的 md 作为侧栏项（忽略根 index.md）
  rootTitle: "\u6587\u6863",
  // type=array 且扫描根 md 时，根分组标题
  ignoreIndexMd: true,
  // 忽略各目录下的 index.md，不进入侧栏
  ignoreList: ["snippets", ".data", "page", "archive.data.ts"],
  // 忽略站点页、数据目录与非文档文件
  titleFormMd: true,
  // 侧栏文案优先取 frontmatter.title，其次文内一级标题，再文件名
  sort: true,
  // 开启排序（可读 frontmatter.sidebarSort）
  sortNumFromFileName: true,
  // 用文件名前缀序号作为排序值（如 01.xxx.md）
  fileIndexPrefix: false
  // false=不强制要求文件名必须带「序号.」前缀
};

// config/vite.ts
function createViteConfig(sidebarOption2 = {}) {
  return {
    plugins: [
      ...sidebarOption2 === false ? [] : [Sidebar({ ...sidebarOption, ...sidebarOption2 })],
      groupIconVitePlugin()
    ]
  };
}
var vite = createViteConfig();

// config/index.ts
function definePenxConfig(config = {}) {
  const { penxHostname, transformPageData, penxSidebar, markdown: markdown2, vite: vite2, themeConfig, ...rest } = config;
  const articles = articleData(penxHostname ?? config.sitemap?.hostname);
  const manualSidebar = themeConfig?.sidebar !== void 0 || Object.values(config.locales ?? {}).some((locale) => locale.themeConfig?.sidebar !== void 0);
  const baseVite = createViteConfig(manualSidebar ? false : penxSidebar);
  return {
    ...rest,
    sitemap: config.sitemap ?? (penxHostname ? { hostname: penxHostname } : void 0),
    async transformPageData(page, ctx) {
      const extra = await transformPageData?.(page, ctx);
      if (extra) Object.assign(page, extra);
      await articles.apply(page, ctx.siteConfig);
    },
    markdown: createMarkdownOptions(markdown2),
    themeConfig: {
      search,
      ...themeConfig
    },
    vite: {
      ...baseVite,
      ...vite2,
      plugins: [
        { name: "penx:articles", watchChange(id) {
          if (id.endsWith(".md")) articles.invalidate();
        } },
        ...baseVite.plugins ?? [],
        ...vite2?.plugins ?? []
      ]
    }
  };
}

export { createViteConfig, definePenxConfig, markdown, search, sidebarOption, vite };
//# sourceMappingURL=index.js.map
//# sourceMappingURL=index.js.map