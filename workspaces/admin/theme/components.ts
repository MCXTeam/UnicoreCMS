const solid = (background: string, hover: string, active: string, color: string) => ({
  background,
  hoverBackground: hover,
  activeBackground: active,
  borderColor: background,
  hoverBorderColor: hover,
  activeBorderColor: active,
  color,
  hoverColor: color,
  activeColor: color,
  focusRing: { color: '{brand.500}', shadow: 'none' },
})

const quiet = {
  background: '{form.field.background}',
  hoverBackground: '{content.hover.background}',
  activeBackground: '{content.sunken.background}',
  borderColor: '{content.strong.border.color}',
  hoverBorderColor: '{form.field.hover.border.color}',
  activeBorderColor: '{form.field.hover.border.color}',
  color: '{text.color}',
  hoverColor: '{text.hover.color}',
  activeColor: '{text.hover.color}',
  focusRing: { color: '{brand.500}', shadow: 'none' },
}

const statusSolid = (tone: 'danger' | 'warn' | 'info', color: string) =>
  solid(
    `{status.${tone}.color}`,
    tone === 'danger' ? '{status.danger.hover.color}' : `{status.${tone}.color}`,
    `{status.${tone}.color}`,
    color,
  )

const tinted = (tone: 'ok' | 'warn' | 'danger' | 'info' | 'neutral') => ({
  hoverBackground: `{status.${tone}.background}`,
  activeBackground: `{status.${tone}.background}`,
  borderColor: '{content.strong.border.color}',
  color: `{status.${tone}.text}`,
})

const buttonScheme = (dangerColor: string) => ({
  root: {
    primary: solid('{primary.color}', '{primary.hover.color}', '{primary.active.color}', '{primary.contrast.color}'),
    secondary: quiet,
    contrast: solid('{shell.background}', '{shell.raised.background}', '{shell.raised.background}', '{shell.strong.color}'),
    success: solid('{primary.color}', '{primary.hover.color}', '{primary.active.color}', '{primary.contrast.color}'),
    info: statusSolid('info', '#ffffff'),
    warn: statusSolid('warn', '#1f1503'),
    help: quiet,
    danger: statusSolid('danger', dangerColor),
  },
  outlined: {
    primary: {
      hoverBackground: '{accent.soft}',
      activeBackground: '{accent.soft.hover}',
      borderColor: '{content.strong.border.color}',
      color: '{accent.text}',
    },
    secondary: {
      hoverBackground: '{content.hover.background}',
      activeBackground: '{content.sunken.background}',
      borderColor: '{content.strong.border.color}',
      color: '{text.color}',
    },
    success: tinted('ok'),
    info: tinted('info'),
    warn: tinted('warn'),
    help: tinted('neutral'),
    danger: tinted('danger'),
    contrast: {
      hoverBackground: '{content.hover.background}',
      activeBackground: '{content.sunken.background}',
      borderColor: '{content.strong.border.color}',
      color: '{text.color}',
    },
    plain: {
      hoverBackground: '{content.hover.background}',
      activeBackground: '{content.sunken.background}',
      borderColor: '{content.strong.border.color}',
      color: '{text.color}',
    },
  },
  text: {
    primary: { hoverBackground: '{accent.soft}', activeBackground: '{accent.soft.hover}', color: '{accent.text}' },
    secondary: {
      hoverBackground: '{content.hover.background}',
      activeBackground: '{content.sunken.background}',
      color: '{text.muted.color}',
    },
    success: { hoverBackground: '{status.ok.background}', activeBackground: '{status.ok.background}', color: '{status.ok.text}' },
    info: { hoverBackground: '{status.info.background}', activeBackground: '{status.info.background}', color: '{status.info.text}' },
    warn: { hoverBackground: '{status.warn.background}', activeBackground: '{status.warn.background}', color: '{status.warn.text}' },
    help: { hoverBackground: '{content.hover.background}', activeBackground: '{content.sunken.background}', color: '{text.muted.color}' },
    danger: {
      hoverBackground: '{status.danger.background}',
      activeBackground: '{status.danger.background}',
      color: '{status.danger.text}',
    },
    contrast: { hoverBackground: '{content.hover.background}', activeBackground: '{content.sunken.background}', color: '{text.color}' },
    plain: { hoverBackground: '{content.hover.background}', activeBackground: '{content.sunken.background}', color: '{text.color}' },
  },
  link: { color: '{accent.text}', hoverColor: '{accent.text}', activeColor: '{accent.text}' },
})

export const COMPONENT_TOKENS = {
  button: {
    root: {
      borderRadius: '{form.field.border.radius}',
      gap: '8px',
      paddingX: '14px',
      paddingY: '8px',
      iconOnlyWidth: '{control.height.md}',
      label: { fontWeight: '550' },
      sm: { fontSize: '13px', paddingX: '10px', paddingY: '6px', iconOnlyWidth: '{control.height.sm}' },
      lg: { fontSize: '16px', paddingX: '18px', paddingY: '12px', iconOnlyWidth: '{control.height.lg}' },
      focusRing: { width: '{focus.ring.width}', style: '{focus.ring.style}', offset: '{focus.ring.offset}' },
    },
    colorScheme: { light: buttonScheme('#ffffff'), dark: buttonScheme('#ffffff') },
  },
  datatable: {
    header: { background: '{content.background}', borderColor: '{content.border.color}', padding: '12px 18px' },
    headerCell: {
      background: '{content.sunken.background}',
      hoverBackground: '{content.hover.background}',
      color: '{text.muted.color}',
      hoverColor: '{text.color}',
      selectedColor: '{accent.text}',
      selectedBackground: '{content.sunken.background}',
      padding: '0 12px',
      gap: '6px',
    },
    columnTitle: { fontWeight: '600' },
    row: {
      background: '{content.background}',
      hoverBackground: '{content.hover.background}',
      selectedBackground: '{accent.soft}',
      selectedColor: '{text.color}',
    },
    bodyCell: { padding: '8px 12px' },
    footerCell: { background: '{content.sunken.background}', padding: '8px 12px' },
    footer: { background: '{content.background}', padding: '10px 18px' },
    sortIcon: { color: '{text.subtle.color}', hoverColor: '{text.color}', size: '10px' },
  },
  paginator: {
    root: { padding: '0', gap: '4px', borderRadius: '0', background: 'transparent' },
    navButton: {
      background: 'transparent',
      hoverBackground: '{content.hover.background}',
      selectedBackground: '{accent.soft}',
      color: '{text.muted.color}',
      hoverColor: '{text.color}',
      selectedColor: '{accent.text}',
      width: '{control.height.sm}',
      height: '{control.height.sm}',
      borderRadius: '{border.radius.md}',
    },
  },
  dialog: {
    root: { borderRadius: '{border.radius.lg}' },
    header: { padding: '16px 20px', gap: '12px' },
    title: { fontSize: '20px', fontWeight: '650' },
    content: { padding: '20px' },
    footer: { padding: '14px 20px', gap: '8px' },
  },
  chip: { root: { paddingX: '10px', gap: '6px' } },
  tag: {
    root: {
      fontSize: '12px',
      fontWeight: '600',
      padding: '0 8px',
      gap: '6px',
      borderRadius: '{border.radius.sm}',
      roundedBorderRadius: '999px',
    },
  },
  tooltip: { root: { maxWidth: '18rem', padding: '6px 10px', borderRadius: '{border.radius.sm}', gutter: '6px' } },
  toast: {
    root: { width: '22.5rem', borderRadius: '{border.radius.lg}', borderWidth: '0' },
    content: { padding: '12px 14px', gap: '10px' },
  },
  card: {
    root: { borderRadius: '{border.radius.lg}', shadow: 'none' },
    body: { padding: '18px', gap: '16px' },
    title: { fontSize: '16px', fontWeight: '600' },
  },
  tabs: {
    tablist: { background: 'transparent' },
    tab: { padding: '10px 12px', fontWeight: '550', margin: '0', activeColor: '{accent.text}' },
    navButton: { background: 'var(--u-tabs-surface)', shadow: '0 0 12px 12px var(--u-tabs-surface)' },
    tabpanel: { background: 'transparent', padding: '16px 0 0 0' },
    activeBar: { height: '2px', background: '{accent.graphic}' },
  },
  checkbox: { root: { width: '18px', height: '18px', borderRadius: '{border.radius.xs}' }, icon: { size: '12px' } },
  toggleswitch: { root: { width: '36px', height: '20px', borderRadius: '999px', gap: '2px' }, handle: { size: '16px' } },
  selectbutton: { root: { borderRadius: '{border.radius.md}' } },
  togglebutton: {
    root: { padding: '0', borderRadius: '{border.radius.sm}', gap: '8px', fontWeight: '550' },
    content: {
      padding: '0 12px',
      borderRadius: '{border.radius.sm}',
      checkedShadow: '0 1px 2px rgba(20, 28, 25, 0.12), 0 0 0 1px {content.border.color}',
    },
    colorScheme: {
      light: {
        root: {
          background: 'transparent',
          checkedBackground: 'transparent',
          hoverBackground: 'transparent',
          borderColor: 'transparent',
          checkedBorderColor: 'transparent',
          color: '{text.muted.color}',
          hoverColor: '{text.color}',
          checkedColor: '{text.color}',
        },
        content: { checkedBackground: '{form.field.background}' },
        icon: { color: '{text.muted.color}', hoverColor: '{text.color}', checkedColor: '{text.color}' },
      },
      dark: {
        root: {
          background: 'transparent',
          checkedBackground: 'transparent',
          hoverBackground: 'transparent',
          borderColor: 'transparent',
          checkedBorderColor: 'transparent',
          color: '{text.muted.color}',
          hoverColor: '{text.color}',
          checkedColor: '{text.color}',
        },
        content: { checkedBackground: '{content.hover.background}' },
        icon: { color: '{text.muted.color}', hoverColor: '{text.color}', checkedColor: '{text.color}' },
      },
    },
  },
}
