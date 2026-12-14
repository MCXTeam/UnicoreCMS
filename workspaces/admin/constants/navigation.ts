export interface NavItem {
  label: string
  icon: string
  to: string
}

export interface NavGroup {
  id: string
  label?: string
  items: NavItem[]
}

export const EXTENSIONS_GROUP_ID = 'extensions'

export const CORE_NAVIGATION: NavGroup[] = [
  {
    id: 'overview',
    items: [{ label: 'admin.menu_dashboard', icon: 'pi pi-chart-bar', to: '/' }],
  },
  {
    id: 'accounts',
    label: 'admin.nav_accounts',
    items: [
      { label: 'admin.menu_users', icon: 'pi pi-users', to: '/users' },
      { label: 'admin.menu_roles', icon: 'pi pi-lock', to: '/roles' },
      { label: 'punishments.title', icon: 'pi pi-shield', to: '/punishments' },
      { label: 'admin.menu_referals', icon: 'pi pi-share-alt', to: '/referals' },
    ],
  },
  {
    id: 'store',
    label: 'admin.menu_store',
    items: [
      { label: 'admin.menu_catalog', icon: 'pi pi-shopping-cart', to: '/store/products' },
      { label: 'admin.menu_categories', icon: 'pi pi-list', to: '/store/categories' },
      { label: 'admin.menu_kits', icon: 'pi pi-briefcase', to: '/store/kits' },
      { label: 'admin.menu_donate_groups', icon: 'pi pi-star', to: '/donate/groups' },
      { label: 'admin.menu_donate_permissions', icon: 'pi pi-key', to: '/donate/permissions' },
      { label: 'admin.menu_donate_kits', icon: 'pi pi-box', to: '/donate/kits' },
      { label: 'admin.menu_periods', icon: 'pi pi-calendar', to: '/donate/periods' },
      { label: 'admin.menu_gifts', icon: 'pi pi-gift', to: '/gifts' },
    ],
  },
  {
    id: 'money',
    label: 'admin.nav_money',
    items: [
      { label: 'admin.menu_revenue', icon: 'pi pi-wallet', to: '/revenue' },
      { label: 'admin.menu_payment', icon: 'pi pi-credit-card', to: '/payment' },
      { label: 'admin.payment_settings_title', icon: 'pi pi-building-columns', to: '/payment-settings' },
      { label: 'admin.menu_votes', icon: 'pi pi-thumbs-up', to: '/votes' },
    ],
  },
  {
    id: 'content',
    label: 'admin.nav_content',
    items: [
      { label: 'admin.menu_news', icon: 'pi pi-megaphone', to: '/news' },
      { label: 'admin.menu_pages', icon: 'pi pi-file', to: '/pages' },
      { label: 'admin.menu_layout', icon: 'pi pi-objects-column', to: '/layout' },
      { label: 'admin.menu_email', icon: 'pi pi-envelope', to: '/email' },
      { label: 'admin.menu_locales', icon: 'pi pi-language', to: '/locales' },
    ],
  },
  {
    id: 'servers',
    label: 'admin.menu_servers',
    items: [
      { label: 'admin.menu_servers', icon: 'pi pi-server', to: '/servers' },
      { label: 'admin.menu_mods', icon: 'pi pi-th-large', to: '/mods' },
    ],
  },
  {
    id: 'system',
    label: 'admin.nav_system',
    items: [
      { label: 'admin.menu_settings', icon: 'pi pi-sliders-h', to: '/config' },
      { label: 'admin.menu_modules', icon: 'pi pi-box', to: '/modules' },
      { label: 'admin.menu_themes', icon: 'pi pi-palette', to: '/themes' },
      { label: 'updates.title', icon: 'pi pi-cloud-download', to: '/updates' },
      { label: 'licensing.title', icon: 'pi pi-id-card', to: '/licenses' },
      { label: 'admin.menu_api', icon: 'pi pi-code', to: '/api' },
      { label: 'admin.menu_webhooks', icon: 'pi pi-link', to: '/webhooks' },
      { label: 'admin.menu_logs', icon: 'pi pi-history', to: '/logs' },
    ],
  },
]
