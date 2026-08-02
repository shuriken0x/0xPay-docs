import type * as Preset from "@docusaurus/preset-classic"
import type { Config } from "@docusaurus/types"
import type * as OpenApiPlugin from "docusaurus-plugin-openapi-docs"
import { themes as prismThemes } from "prism-react-renderer"

// This runs in Node.js - Don't use client-side code here (browser APIs, JSX...)
console.log(process.env.NODE_ENV)

const isDevelopment = process.env.NODE_ENV === "development"

const config: Config = {
  title: "0xPay",
  tagline: "Crypto Payment Gateway",
  favicon: "images/favicon.ico",

  // Future flags, see https://docusaurus.io/docs/api/docusaurus-config#future
  future: {
    v4: true, // Improve compatibility with the upcoming Docusaurus v4
  },

  // Set the production url of your site here
  url: isDevelopment ? "http://localhost" : "https://shuriken0x.github.io",
  // Set the /<baseUrl>/ pathname under which your site is served
  // For GitHub pages deployment, it is often '/<projectName>/'
  baseUrl: isDevelopment ? "/" : "/0xPay-docs/",

  // GitHub pages deployment config.
  // If you aren't using GitHub pages, you don't need these.
  organizationName: "shuriken0x", // Usually your GitHub org/user name.
  projectName: "0xPay", // Usually your repo name.

  onBrokenLinks: "throw",

  // Even if you don't use internationalization, you can use this field to set
  // useful metadata like html lang. For example, if your site is Chinese, you
  // may want to replace "en" with "zh-Hans".
  i18n: {
    defaultLocale: "en",
    locales: ["en"],
  },

  presets: [
    [
      "classic",
      {
        docs: {
          sidebarPath: "./sidebars.ts",
          docItemComponent: "@theme/ApiItem",
          // Please change this to your repo.
          // Remove this to remove the "edit this page" links.
        },
        blog: {
          showReadingTime: true,
          feedOptions: {
            type: ["rss", "atom"],
            xslt: true,
          },
          // Please change this to your repo.
          // Remove this to remove the "edit this page" links.
          // Useful options to enforce blogging best practices
          onInlineTags: "warn",
          onInlineAuthors: "warn",
          onUntruncatedBlogPosts: "warn",
        },
        theme: {
          customCss: "./src/css/custom.css",
        },
      } satisfies Preset.Options,
    ],
  ],
  plugins: [
    // [
    //   "docusaurus-plugin-openapi-docs",
    //   {
    //     id: "api", // plugin id
    //     docsPluginId: "classic", // configured for preset-classic
    //     config: {
    //       OpenApi: {
    //         specPath: "openapi.yaml",
    //         outputDir: "docs/openapi",
    //         sidebarOptions: {
    //           groupPathsBy: "tag",
    //         },
    //       } satisfies OpenApiPlugin.Options,
    //     },
    //   },
    // ],
  ],
  themes: ["docusaurus-theme-openapi-docs"],
  themeConfig: {
    image: "images/preview.png",

    colorMode: {
      defaultMode: "dark",
      disableSwitch: true,
      // respectPrefersColorScheme: true,
    },
    navbar: {
      title: "0xPay",
      logo: {
        alt: "Logo",
        src: "images/logo.png",
      },
      items: [
        {
          href: "https://t.me/shuriken0x1",
          label: "Contact",
          position: "right",
        },
        // {
        //   href: "https://github.com/shuriken0x/0xPay",
        //   label: "GitHub",
        //   position: "right",
        // },
      ],
    },
    footer: {
      style: "dark",
      // style: "dark",
      // links: [
      //   {
      //     title: "Support",
      //     items: [
      //       {
      //         label: "Telegram Support",
      //         href: "https://t.me/shuriken0x",
      //         to: ""
      //       },
      //     ],
      //   },
      // ],
      // copyright: `
      // <div style="text-align: center;">
      //   <div>© ${new Date().getFullYear()} 0xPay</div>
      //   <div>
      //     Support:
      //     <a style="color: var(--ifm-color-primary)" href="https://t.me/shuriken0x">shuriken0x</a>
      //   </div>
      // </div>`,
    },
    prism: {
      theme: prismThemes.github,
      darkTheme: prismThemes.oneDark,
      additionalLanguages: ["bash", "json"],
    },
  } satisfies Preset.ThemeConfig,
}

export default config
