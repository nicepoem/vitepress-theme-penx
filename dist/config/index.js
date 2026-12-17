import markdownItIns from 'markdown-it-ins';
import markdownItMark from 'markdown-it-mark';
import markdownItSub from 'markdown-it-sub';
import markdownItSup from 'markdown-it-sup';
import markdownItTaskCheckbox from 'markdown-it-task-checkbox';
import { groupIconVitePlugin, groupIconMdPlugin } from 'vitepress-plugin-group-icons';
import { vitepressInfographicPreview } from 'vitepress-infographic-preview';
import container from 'markdown-it-container';
import Sidebar from 'vitepress-plugin-sidebar-resolve';

// config/markdown.ts
function penxTimelinePlugin(md) {
  md.use(container, "timeline", {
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
var markdown = {
  lineNumbers: true,
  math: true,
  /** 代码块复制按钮中文文案（写入 button[data-copied]） */
  codeCopyButton: {
    tooltipText: "\u590D\u5236\u4EE3\u7801",
    copiedText: "\u5DF2\u590D\u5236"
  },
  /** 自定义容器默认标题（::: info / tip / warning / danger / details） */
  container: {
    infoLabel: "\u4FE1\u606F",
    tipLabel: "\u63D0\u793A",
    warningLabel: "\u8B66\u544A",
    dangerLabel: "\u5371\u9669",
    detailsLabel: "\u8BE6\u60C5",
    noteLabel: "\u6CE8\u610F",
    importantLabel: "\u91CD\u8981",
    cautionLabel: "\u5C0F\u5FC3"
  },
  config: (md) => {
    md.use(groupIconMdPlugin);
    penxTimelinePlugin(md);
    md.use(markdownItMark);
    md.use(markdownItIns);
    md.use(markdownItSub);
    md.use(markdownItSup);
    md.use(markdownItTaskCheckbox, {
      disabled: true,
      ulClass: "task-list",
      liClass: "task-list-item"
    });
    vitepressInfographicPreview(md, {
      showToolbar: false
    });
  }
};

// config/search.ts
var search = {
  provider: "local",
  options: {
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
function createViteConfig(sidebarOption2 = sidebarOption) {
  return {
    plugins: [Sidebar(sidebarOption2), groupIconVitePlugin()]
  };
}
var vite = createViteConfig();

// config/private-page.ts
function isPrivateEnabled(raw) {
  return !!raw && raw !== false && typeof raw === "object";
}
function applyPenxPrivatePageData(pageData, penxPrivate) {
  if (pageData.frontmatter.private !== true)
    return;
  if (!isPrivateEnabled(penxPrivate))
    return;
  if (penxPrivate.autoExcludeSearch !== false && pageData.frontmatter.search === void 0)
    pageData.frontmatter.search = false;
  const redirect = penxPrivate.noscriptRedirect?.trim();
  if (!redirect)
    return;
  const head = pageData.frontmatter.head ??= [];
  const already = head.some(
    (item) => Array.isArray(item) && item[0] === "noscript" && String(item[2] || "").includes("http-equiv")
  );
  if (already)
    return;
  const safeUrl = redirect.replace(/"/g, "&quot;");
  head.push([
    "noscript",
    {},
    `<meta http-equiv="refresh" content="0; url=${safeUrl}">`
  ]);
}

// config/index.ts
function definePenxConfig(config = {}) {
  const { penxSidebar, markdown: markdown2, vite: vite2, themeConfig, transformPageData, ...rest } = config;
  const sidebarOption2 = penxSidebar ?? sidebarOption;
  const baseVite = createViteConfig(sidebarOption2);
  const penxPrivate = themeConfig?.penxPrivate;
  return {
    ...rest,
    markdown: markdown2 ?? markdown,
    themeConfig: {
      search,
      ...themeConfig
    },
    transformPageData(pageData, ctx) {
      transformPageData?.(pageData, ctx);
      applyPenxPrivatePageData(pageData, penxPrivate);
    },
    vite: {
      ...baseVite,
      ...vite2,
      resolve: {
        ...baseVite.resolve,
        ...vite2?.resolve,
        alias: {
          ...baseVite.resolve?.alias,
          ...vite2?.resolve?.alias
        }
      },
      optimizeDeps: {
        ...baseVite.optimizeDeps,
        ...vite2?.optimizeDeps,
        include: [
          ...baseVite.optimizeDeps?.include ?? [],
          ...vite2?.optimizeDeps?.include ?? []
        ]
      },
      plugins: [
        ...baseVite.plugins ?? [],
        ...vite2?.plugins ?? []
      ]
    }
  };
}

export { applyPenxPrivatePageData, createViteConfig, definePenxConfig, markdown, search, sidebarOption, vite };
//# sourceMappingURL=index.js.map
//# sourceMappingURL=index.js.map