import './load-env'
import { publicConfig } from 'unicore-common/public-config'
import { dataRoot } from 'unicore-common/ports'
import { buildParallelism } from 'unicore-common/build'
import { CHUNK_SIZE_WARNING_LIMIT, EDITOR_OPTIMIZE_DEPS, vendorChunks, woff2Only } from 'unicore-common/vite'
import { FRONTEND_TEMPLATE_ROOTS, usedPrimevueComponents } from 'unicore-common/primevue'
import { components as primevueComponents } from '@primevue/metadata'
import { createRequire } from 'module'
import { dirname, resolve } from 'path'
import { fileURLToPath } from 'url'
import { resolveLayers } from 'unicore-api/nuxt'
import { adminPreset } from './theme/preset'
import { prepareLicenses, commercialExtension } from 'unicore-api/licensing'

await prepareLicenses(dataRoot)
const layers = resolveLayers({ side: 'admin', root: dataRoot })

for (const problem of layers.problems) console.warn(`[unicore] ${problem}`)
if (layers.themeLayer?.manifest.primevue)
  console.warn(`[unicore] тема ${layers.themeLayer.id}: поле primevue для админки не используется, цвета задаются токенами primevueTokens`)

const templateRoots = FRONTEND_TEMPLATE_ROOTS.map((entry) => resolve(dirname(fileURLToPath(import.meta.url)), entry))
const primevueRoot = resolve(dirname(createRequire(import.meta.url).resolve('primevue/config')), '..')
const uiLayer = dirname(createRequire(import.meta.url).resolve('unicore-ui/package.json'))
const uiComponents = resolve(uiLayer, 'components')

const primevueInUse = usedPrimevueComponents({
  roots: [...templateRoots, uiComponents, ...layers.theme, ...layers.modules],
  components: primevueComponents,
  primevueRoot,
})

export default defineNuxtConfig({
  srcDir: '.',
  extends: [uiLayer, ...layers.theme, ...layers.modules],

  ssr: false,

  devServer: {
    port: publicConfig.adminPort,
    host: '0.0.0.0',
  },

  modules: ['~/modules/unicore-guard', '@primevue/nuxt-module', '@pinia/nuxt', '@vueuse/nuxt', '@nuxtjs/color-mode'],

  colorMode: {
    preference: 'system',
    fallback: 'light',
    classSuffix: '',
    storageKey: 'unicore-admin-color-mode',
  },

  css: [
    'primeicons/primeicons.css',
    'primeflex/primeflex.css',
    'boxicons/css/boxicons.min.css',
    'unicore-common/styles/role-badge.css',
    '~/assets/fonts/fonts.css',
    '~/assets/styles/index.css',
  ],

  components: [
    { path: '~/components/ui', prefix: 'U' },
    { path: '~/components', ignore: ['ui/**'] },
  ],

  app: {
    pageTransition: { name: 'u-page', mode: 'out-in' },
    head: {
      title: 'Панель управления',
      htmlAttrs: { lang: 'ru' },
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'format-detection', content: 'telephone=no' },
      ],
      link: [{ rel: 'icon', type: 'image/x-icon', href: '/favicon.ico' }],
    },
  },

  runtimeConfig: {
    public: {
      licensedFrontend:
        layers.moduleLayers.some((item) =>
          commercialExtension({ kind: 'module', id: item.id, directory: item.path, manifest: item.manifest }),
        ) ||
        Boolean(
          layers.themeLayer &&
          commercialExtension({
            kind: 'theme',
            id: layers.themeLayer.id,
            directory: layers.themeLayer.path,
            manifest: layers.themeLayer.manifest,
          }),
        ),
      apiBaseurl: publicConfig.apiBaseurl,
      baseurl: publicConfig.baseurl,
      sitename: publicConfig.sitename,
      timezone: publicConfig.timezone,
      recaptchaPublic: publicConfig.recaptchaPublic,
      jwtExpires: publicConfig.jwtExpires,
      jwtRefreshExpires: publicConfig.jwtRefreshExpires,
      realDecimals: publicConfig.realDecimals,
      virtualDecimals: publicConfig.virtualDecimals,
      ingameDecimals: publicConfig.ingameDecimals,
    },
  },

  primevue: {
    autoImport: true,

    components: {
      include: primevueInUse,
    },

    options: {
      ripple: false,
      theme: {
        preset: adminPreset(layers.themeLayer?.manifest.primevueTokens),
        options: {
          darkModeSelector: '.dark',
          cssLayer: false,
        },
      },
    },
  },

  typescript: {
    shim: false,
    tsConfig: {
      exclude: ['./dist'],
    },
  },

  vite: {
    plugins: [woff2Only()],

    build: {
      chunkSizeWarningLimit: CHUNK_SIZE_WARNING_LIMIT,

      rollupOptions: {
        output: {
          manualChunks: vendorChunks(),
        },
      },
    },

    resolve: {
      alias: [
        { find: /^moment-timezone$/, replacement: 'moment-timezone/builds/moment-timezone-with-data-10-year-range' },
        { find: /^moment$/, replacement: 'moment/moment.js' },
      ],
    },
    optimizeDeps: {
      include: EDITOR_OPTIMIZE_DEPS,
    },
  },

  nitro: {
    sourceMap: false,
    externals: { trace: false },
    rollupConfig: { maxParallelFileOps: buildParallelism() },
  },

  compatibilityDate: '2025-01-01',
})
