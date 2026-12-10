import { sentryVitePlugin } from "@sentry/vite-plugin"
import MyPreset from "./assets/wnyc-theme.js"

const isSsrEnabled =
  process.env.NUXT_SSR === "true" && process.env.FORCE_APP_MODE !== "true"

export default defineNuxtConfig({
  //devtools: { enabled: true },

  // Nitro doesn't self-terminate after build in Docker; force-exit when Nuxt closes.
  // Skip for `nuxi prepare` (close fires inside writeTypes, before .nuxt/tsconfig.json
  // is written) and for dev (close fires on every dev-server restart).
  hooks: {
    close: (nuxt) => {
      if (!nuxt.options._prepare && !nuxt.options.dev) process.exit(0)
    },
  },

  modules: [
    "@nuxtjs/supabase",
    ...(isSsrEnabled ? [] : ["@nuxtjs/ionic"]),
    "@nuxtjs/device",
    "@nuxt/image",
    "@hypernym/nuxt-gsap",
    "@vueuse/nuxt",
    "@primevue/nuxt-module",
  ],

  vue: {
    runtimeCompiler: true,
  },



  primevue: {
    options: {
      ripple: true,
      theme: {
        preset: MyPreset,
        options: {
          darkModeSelector: ".style-mode-dark",
          cssLayer: true,
        },
      },
    },
  },

  supabase: {
    url: process.env.SUPABASE_URL,
    key: process.env.SUPABASE_KEY,
    redirect: false,
    useSsrCookies: isSsrEnabled,
    // Allow insecure cookies on localhost:
    cookieOptions: {
      secure: process.env.NODE_ENV === 'production',
    }
  },

  image: {
    // In app/client-only builds there is no runtime IPX server at https://localhost,
    // so default to original image URLs instead of /_ipx transformed URLs.
    provider: isSsrEnabled ? 'ipx' : 'none',
    dir: "public/",
    // Remote hosts IPX is allowed to fetch + resize. Without this, external images
    // (e.g. full-res Simplecast podcast art) bypass optimization and ship at source size.
    domains: [
      'image.simplecastcdn.com',
    ],
    screens: {
      xxs: 375,
      xs: 390,
      sm: 640,
      md: 767,
      lg: 1024,
      xl: 1280,
      xxl: 1536,
      "2xl": 1920,
    },
    wagtail: {
      baseURL: process.env.IMAGE_BASE_URL,
      screens: {
        xxs: 375,
        xs: 390,
        sm: 640,
        md: 767,
        lg: 1024,
        xl: 1280,
        xxl: 1536,
        "2xl": 1920,
      },
    },
  },

  ssr: isSsrEnabled,

  nitro: {
    // Ensure generate output always goes to dist/ for Capacitor (webDir: 'dist')
    ...(!isSsrEnabled ? {
      output: {
        publicDir: 'dist',
      },
    } : {}),
    prerender: {
      // When building for the app (SPA), don't crawl — just generate the shell
      ...(!isSsrEnabled ? { crawlLinks: false, routes: ['/'] } : {}),
      // Don't crawl into show pages during generate — they are client-rendered
      // and transient CMS 500s should not block the entire build
      ignore: ['/browse/shows/**'],
    },
    // Route rules only apply in SSR/website mode
    routeRules: isSsrEnabled && process.env.NODE_ENV === 'production' ? {
      '/home': { swr: 60 },
      // These are unbounded URL spaces (one entry per show/episode/event). `swr`
      // stores full responses in Nitro's in-process memory cache with no eviction,
      // which leaked ~1MB/entry until the process hit its heap limit and crashed.
      // CloudFront already caches on this same header, so emit it directly instead.
      '/browse/shows/**': { headers: { 'cache-control': 's-maxage=900, stale-while-revalidate' } },
      '/npr/**': { headers: { 'cache-control': 's-maxage=900, stale-while-revalidate' } },
      '/events/**': { headers: { 'cache-control': 's-maxage=900, stale-while-revalidate' } },
      '/confirm': { ssr: false },
      // Simplecast sources are external/uncontrolled, so don't cache hard. Serve fresh
      // for 1 day, then stale-while-revalidate for a week (background refresh, no stall).
      '/_ipx/**': { headers: { 'cache-control': 'public, max-age=86400, stale-while-revalidate=604800' } },
      // Static brand art; long TTL but not immutable so edits recover within a month.
      '/personalities/**': { headers: { 'cache-control': 'public, max-age=2592000' } },
    } : {},
  },

  ionic: {
    integrations: {
      router: false,
      pwa: false,
    },
    css: {
      core: false,
      basic: false,
    },
  },

  app: {
    head: {
      // viewport-fit=cover must be in the initial HTML (app.vue's useHead adds it too late):
      // Capacitor 8's SystemBars checks it at first paint on Android to decide between
      // edge-to-edge with CSS safe-area insets and padding the WebView natively.
      viewport: "viewport-fit=cover, width=device-width, initial-scale=1",
      link: [
        // Preconnect only to origins requested early in the load. Others (supabase,
        // api.wnyc.org, api/cms.prod.nypr.digital) resolved too late to help and were
        // flagged as unused by Lighthouse, so they're dropped to stay under ~4 hints.
        { rel: 'preconnect', href: 'https://firebase.googleapis.com' },
        { rel: 'preconnect', href: 'https://assets.webstream.wnyc.org' },
      ]
    },
    //pageTransition: { name: 'rotate', mode: 'out-in' },
    pageTransition: false,
    layoutTransition: false,
  },

  css: [
    "~/assets/scss/fonts/fonts.css",
    "~/assets/scss/primeflex-xxl.min.css",
    "primeicons/primeicons.css",
    "~/assets/scss/_main.scss",
  ],

  //serverMiddleware: ['~/search/algolia-index'],

  vite: {
    server: {
      allowedHosts: ["local.dev.nypr.digital"],
    },
    resolve: {
      // Use the app's single copy of @capacitor/core, even when Capacitor plugins
      // are linked locally (file:../…) and bring their own copy along
      dedupe: ["@capacitor/core"],
    },
    define: {
      __VUE_PROD_HYDRATION_MISMATCH_DETAILS__: true,
    },
    css: {
      preprocessorOptions: {
        scss: {
          // be sure to mirror theses imports in the vitest.config.ts
          additionalData: '@import "~/assets/scss/_global.scss";',
        },
      },
      postcss: {
        plugins: [
          {
            postcssPlugin: "internal:charset-removal",
            AtRule: {
              charset: (atRule: { name: string; remove: () => void }) => {
                if (atRule.name === "charset") {
                  atRule.remove()
                }
              },
            },
          },
        ],
      },
    },
    plugins: [
      process.env.SENTRY_ENV === "development" || !process.env.SENTRY_AUTH_TOKEN
        ? null
        : sentryVitePlugin({
          sourcemaps: {
            assets: ".nuxt/dist/**",
            ignore: ["node_modules", "nuxt.config.ts"],
          },
          org: "nypublicradio",
          project: "wnyc-vue3",
          authToken: process.env.SENTRY_AUTH_TOKEN,
        }),
    ],
  },

  sourcemap: {
    client: Boolean(process.env.SENTRY_AUTH_TOKEN),
    server: Boolean(process.env.SENTRY_AUTH_TOKEN),
  },

  components: ["~/components", "~/components/icons", "~/components/logos"],

  imports: {
    dirs: [
      "composables", // top-level modules
      "composables/icons",
      "composables/*/index.{ts,js,mjs,mts}", // one level directories's index.js,
    ],
  },

  build: {
    transpile: ["primevue"],
  },

  plugins: [
    "~/plugins/router-guards.client.js",
    "~/plugins/firebase.client.js",
  ],

  experimental: {
    // crossOriginPrefetch only makes sense in SSR/website mode
    crossOriginPrefetch: isSsrEnabled,
  },



  runtimeConfig: {
    // Server-only runtime values (read at runtime by Nitro)

    aviaryBaseApi: process.env.AVIARY_BASE_API,
    simplecastUrl: process.env.SIMPLECAST_URL ?? 'https://api.simplecast.com',
    simplecastApiKey: process.env.SIMPLECAST_API_KEY,
    featuredShowsPageId: process.env.FEATURED_SHOWS_PAGE_ID,
    public: {
      cmsSite: process.env.CMS_SITE ?? 'demo.wnyc.org:443',
      SENTRY_DSN: process.env["SENTRY_DSN"],
      SENTRY_ENV: process.env.SENTRY_ENV ?? "development",
      ENV: process.env.ENV ?? "prod",
      HTL_CSS: process.env.HTL_CSS ?? "https://htlbid.com/stage/v3/wnyc.org/htlbid.css",
      HTL_JS: process.env.HTL_JS ?? "https://htlbid.com/stage/v3/wnyc.org/htlbid.js",
      HTL_IS_TESTING: process.env.HTL_IS_TESTING ?? "yes",
      LIVESTREAM_URL:
        process.env.LIVESTREAM_URL ?? "https://api.prod.nypr.digital/api/v4/whats_on/",
      HEADER_NAVIGATION_API:
        process.env.HEADER_NAVIGATION_API ??
        "https://cms.prod.nypr.digital/api/v2/navigation/4/",
      NAVIGATION_API:
        process.env.NAVIGATION_API ??
        "https://cms.prod.nypr.digital/api/v2/navigation/4/",
      SYSTEM_MESSAGES_API:
        process.env.SYSTEM_MESSAGES_API ??
        "https://cms.prod.nypr.digital/api/v2/system_messages/4/",
      SYSTEM_NAVIGATION_API:
        process.env.SYSTEM_NAVIGATION_API ??
        "https://cms.prod.nypr.digital/api/v2/navigation/4/",
      STORIES_API:
        process.env.STORIES_API ??
        "https://cms.prod.nypr.digital/api/v2/pages/?type=news.ArticlePage&fields=ancestry%2Cdescription%2Clead_asset%2Clegacy_id%2Clisting_image%2Cpublication_date%2Cshow_as_feature%2Csponsored_content%2Ctags%2Cupdated_date%2Curl%2Cuuid%2Clisting_title%2Clisting_summary%2Crelated_authors&order=-publication_date&show_on_index_listing=true&limit=3&show_as_feature=true&sponsored_content=false",
      PUBLISHER_BASE_API: process.env.PUBLISHER_BASE_API ?? "https://api.wnyc.org/api/",
      AVIARY_BASE_API: process.env.AVIARY_BASE_API,
      IMAGE_BASE_URL:
        process.env.IMAGE_BASE_URL ?? "https://cms.demo.nypr.digital/images/",
      FEATURED_SHOWS:
        process.env.FEATURED_SHOWS ?? "https://www.wnyc.org/api/v2/discover/shows/",
      FB_MEASUREMENT_ID: process.env.FB_MEASUREMENT_ID,
      FB_API_KEY_WEB: process.env.FB_API_KEY_WEB,
      FB_API_KEY_IOS: process.env.FB_API_KEY_IOS,
      FB_API_KEY_ANDROID: process.env.FB_API_KEY_ANDROID,
      FB_AUTH_DOMAIN: process.env.FB_AUTH_DOMAIN,
      FB_PROJECT_ID: process.env.FB_PROJECT_ID,
      FB_STORAGE_BUCKET: process.env.FB_STORAGE_BUCKET,
      FB_MESSAGING_SENDER_ID: process.env.FB_MESSAGING_SENDER_ID,
      FB_APP_ID_WEB: process.env.FB_APP_ID_WEB,
      FB_APP_ID_IOS: process.env.FB_APP_ID_IOS,
      FB_APP_ID_ANDROID: process.env.FB_APP_ID_ANDROID,
      ONESIGNAL_APP_ID: process.env.ONESIGNAL_APP_ID,
      BFF_URL: process.env.BFF_URL ?? "https://demo.wnyc.org",
      NATIVE_URL_SCHEME: process.env.NATIVE_URL_SCHEME ?? "wnycalpha",
      GTM_ID: process.env.GTM_ID ?? "GTM-TKFJ684",
      environment: process.env.environment ?? "prod",
      supabaseUrl: process.env.SUPABASE_URL,
      supabaseKey: process.env.SUPABASE_KEY,
      supabaseAuthSignInRedirectTo: process.env.SUPABASE_AUTH_SIGN_IN_REDIRECT_TO,
      supabaseAuthTokenName: process.env.SUPABASE_AUTH_TOKEN_NAME,
      OPENWEB_SPOT_ID: process.env["OPENWEB_SPOT_ID"],
      NPR_CDS_API: process.env.NPR_CDS_API ?? "https://content.api.npr.org",
      WNYC_NOW_FEED_URL:
        process.env.WNYC_NOW_FEED_URL ?? "https://feeds.simplecast.com/ysE9ORt_-VYpSuDO",
      WNYC_SHOW_SHARE_BASE_URL:
        process.env.WNYC_SHOW_SHARE_BASE_URL ?? "https://www.wnyc.org/shows/",
      ARTICLE_STREAMFIELD_DONATION_URL:
        process.env.ARTICLE_STREAMFIELD_DONATION_URL ??
        "https://pledge.wnyc.org/support/wnyc-app/?utm_medium=wnyc-app&utm_source=donation-block&utm_campaign=article-block",
      SCHEDULE_PDF_DOCUMENT_ID: process.env.SCHEDULE_PDF_DOCUMENT_ID,
        SETTINGS_MENU_DONATION_URL:
        process.env.SETTINGS_MENU_DONATION_URL ??
        "https://pledge.wnyc.org/support/wnyc-app/?utm_medium=wnyc-app&utm_source=donation-button&utm_campaign=settings_menu",
      APP_VERSION: process.env.APP_VERSION ?? "x.x.x",
      SPRINGBOARD_URL: process.env.SPRINGBOARD_URL ?? "https://nypr.hosted.jacksonriverdev.com",
      NEWSLETTER_API: process.env.NEWSLETTER_API ?? 'https://api.demo.nypr.digital/email-proxy/subscribe',
      NEWSLETTER_MULTI_LIST_IDS: 'WNYC Weekly Brief++WNYC Membership',
      NUXT_SSR: isSsrEnabled ? 'true' : 'false',
      FORCE_APP_MODE: process.env.FORCE_APP_MODE === 'true' ? 'true' : 'false',
    },
  },

  compatibilityDate: "2024-07-16",
})