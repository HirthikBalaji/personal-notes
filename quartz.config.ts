import { QuartzConfig } from "./quartz/cfg"
import * as Plugin from "./quartz/plugins"

/**
 * Quartz 4 Configuration
 *
 * See https://quartz.jzhao.xyz/configuration for more information.
 */
const config: QuartzConfig = {
  configuration: {
    pageTitle: "Hirthik Balaji",
    pageTitleSuffix: " · Notes & Essays",
    enableSPA: true,
    enablePopovers: true,
    analytics: {
      provider: "plausible",
    },
    locale: "en-US",
    baseUrl: "hirthikbalaji.github.io/personal-notes",
    ignorePatterns: ["private", "templates", ".obsidian"],
    defaultDateType: "modified",
    theme: {
      fontOrigin: "googleFonts",
      cdnCaching: true,
      typography: {
        header: {
          name: "Newsreader",
          weights: [400, 500, 600, 700],
          includeItalic: true,
        },
        body: {
          name: "Inter",
          weights: [400, 500, 600, 700],
          includeItalic: true,
        },
        code: {
          name: "JetBrains Mono",
          weights: [400, 500],
        },
      },
      colors: {
        lightMode: {
          light: "#ffffff",
          lightgray: "#e5e7eb",
          gray: "#6b7280",
          darkgray: "#27272a",
          dark: "#09090b",
          secondary: "#18181b",
          tertiary: "#2563eb",
          highlight: "#f4f4f5",
          textHighlight: "#fef08a",
        },
        darkMode: {
          light: "#0c0c0e",
          lightgray: "#222226",
          gray: "#8a8a93",
          darkgray: "#e4e4e7",
          dark: "#fafafa",
          secondary: "#f4f4f5",
          tertiary: "#60a5fa",
          highlight: "rgba(255, 255, 255, 0.06)",
          textHighlight: "rgba(250, 204, 21, 0.25)",
        },
      },
    },
  },
  plugins: {
    transformers: [
      Plugin.FrontMatter(),
      Plugin.CreatedModifiedDate({
        priority: ["frontmatter", "git", "filesystem"],
      }),
      Plugin.SyntaxHighlighting({
        theme: {
          light: "github-light",
          dark: "github-dark",
        },
        keepBackground: false,
      }),
      Plugin.ObsidianFlavoredMarkdown({ enableInHtmlEmbed: false }),
      Plugin.GitHubFlavoredMarkdown(),
      Plugin.TableOfContents(),
      Plugin.CrawlLinks({ markdownLinkResolution: "shortest" }),
      Plugin.Description(),
      Plugin.Latex({ renderEngine: "katex" }),
    ],
    filters: [Plugin.RemoveDrafts()],
    emitters: [
      Plugin.AliasRedirects(),
      Plugin.ComponentResources(),
      Plugin.ContentPage(),
      Plugin.FolderPage(),
      Plugin.TagPage(),
      Plugin.ContentIndex({
        enableSiteMap: true,
        enableRSS: true,
      }),
      Plugin.Assets(),
      Plugin.Static(),
      Plugin.Favicon(),
      Plugin.NotFoundPage(),
      // Comment out CustomOgImages to speed up build time
      // Plugin.CustomOgImages(),
    ],
  },
}

export default config
