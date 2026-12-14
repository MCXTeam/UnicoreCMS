import { DEFAULT_LAYOUT, layoutPresets, type LayoutPreset } from 'unicore-common/layout-presets'
import type { LayoutBlock, LayoutBlockType, LayoutLink, LayoutPlace, LayoutRow, LayoutState } from 'unicore-common/layout'
import type { DragState, DropTarget } from '~/types/content'
import { cloneLayout, layoutToHtml, layoutUid, linkTarget, relocateBlock, swapItems } from '~/utils/layout'

export function useLayoutEditor() {
  const { $api } = useNuxtApp()
  const { t } = useI18n()
  const notify = useNotify()
  const confirm = useConfirmAction()
  const locales = useLocales()
  const defaultLocale = useDefaultLocale()
  const messages = useMessages()
  const { canUpdate } = useAccess({ canUpdate: 'panel.layout.update' })
  const { saving, run } = useSaveAction()

  const state = ref<LayoutState>(cloneLayout(DEFAULT_LAYOUT))
  const place = ref<LayoutPlace>('header')
  const locale = ref(defaultLocale.value)
  const selected = ref<LayoutBlock | null>(null)
  const loaded = ref(false)
  const dragging = ref<DragState | null>(null)
  const dropTarget = ref<DropTarget | null>(null)
  const openLinks = ref(new Set<string>())
  const preset = ref<string | null>(null)

  const current = computed(() => state.value[place.value])
  const presets = computed(() =>
    layoutPresets(place.value).map((item: LayoutPreset) => ({ id: item.id, name: messages.value[item.name] || item.name })),
  )
  const editable = computed(() => canUpdate.value && loaded.value)

  function pick(id: string) {
    selected.value = current.value.rows.flatMap((row) => row.blocks).find((block) => block.id === id) || null
  }

  function clearSelection() {
    selected.value = null
  }

  function addRow() {
    current.value.rows.push({ id: layoutUid(), align: 'between', blocks: [] })
  }

  function removeRow(index: number) {
    current.value.rows.splice(index, 1)
    selected.value = null
  }

  function moveRow(index: number, delta: number) {
    swapItems(current.value.rows, index, index + delta)
  }

  function addBlock(row: LayoutRow, type: LayoutBlockType | null) {
    if (!type) return

    const block: LayoutBlock = { id: layoutUid(), type, when: 'always', hideOn: [], links: [], title: {}, text: {} }
    row.blocks.push(block)
    selected.value = block
  }

  function removeBlock(row: LayoutRow, index: number) {
    const [removed] = row.blocks.splice(index, 1)
    if (selected.value?.id === removed.id) selected.value = null
  }

  function moveBlock(row: LayoutRow, index: number, delta: number) {
    if (editable.value) swapItems(row.blocks, index, index + delta)
  }

  function startDrag(row: LayoutRow, index: number, id: string, event: DragEvent) {
    if (!editable.value) return

    dragging.value = { row: row.id, index, id }
    if (!event.dataTransfer) return

    event.dataTransfer.effectAllowed = 'move'
    event.dataTransfer.setData('text/plain', id)
  }

  function markDrop(row: LayoutRow, index: number, event: DragEvent) {
    if (!dragging.value) return

    event.preventDefault()
    if (event.dataTransfer) event.dataTransfer.dropEffect = 'move'
    dropTarget.value = { row: row.id, index }
  }

  function overChip(row: LayoutRow, index: number, event: DragEvent) {
    const rect = (event.currentTarget as HTMLElement).getBoundingClientRect()
    markDrop(row, event.clientX > rect.left + rect.width / 2 ? index + 1 : index, event)
  }

  function overRow(row: LayoutRow, event: DragEvent) {
    if ((event.target as HTMLElement).closest('[data-chip]')) return
    markDrop(row, row.blocks.length, event)
  }

  function endDrag() {
    dragging.value = null
    dropTarget.value = null
  }

  function drop() {
    const from = dragging.value
    const to = dropTarget.value
    endDrag()
    if (from && to) relocateBlock(current.value.rows, from, to)
  }

  const dropsBefore = (row: LayoutRow, index: number) => dropTarget.value?.row === row.id && dropTarget.value.index === index

  const dropsAfterLast = (row: LayoutRow, index: number) => index === row.blocks.length - 1 && dropsBefore(row, row.blocks.length)

  function setText(field: 'title' | 'text', value: string) {
    if (selected.value) selected.value[field] = { ...(selected.value[field] || {}), [locale.value]: value }
  }

  function setLinkLabel(link: LayoutLink, value: string) {
    link.label = { ...(link.label || {}), [locale.value]: value }
  }

  function setLinkUrl(link: LayoutLink, value: string) {
    Object.assign(link, linkTarget(value))
  }

  function setLinkIcon(link: LayoutLink, value: string | null | undefined) {
    link.icon = value || ''
  }

  function addLink() {
    if (!selected.value) return

    const id = layoutUid()
    openLinks.value.add(id)
    selected.value.links = [...(selected.value.links || []), { id, label: {}, to: '', icon: '' }]
  }

  function removeLink(index: number) {
    selected.value?.links?.splice(index, 1)
  }

  function setHtml(html: string) {
    current.value.html = html
  }

  function changeMode(mode: string) {
    if (mode === 'html' && !current.value.html) current.value.html = layoutToHtml(current.value, locale.value)
  }

  async function choosePreset(id: string | null) {
    preset.value = id
    applyPreset(id)
    await nextTick()
    preset.value = null
  }

  function applyPreset(id: string | null) {
    const found = id ? layoutPresets(place.value).find((item: LayoutPreset) => item.id === id) : null
    if (!found) return

    confirm.ask({
      header: presets.value.find((item) => item.id === id)?.name,
      message: t('admin.layout_preset_confirm'),
      accept: () => {
        state.value[place.value] = cloneLayout(found.definition)
        selected.value = null
      },
    })
  }

  async function load() {
    try {
      const data = (await $api.get('/admin/layouts')).data
      if (data) state.value = { ...cloneLayout(DEFAULT_LAYOUT), ...data }
      loaded.value = true
    } catch (error) {
      notify.error(error)
    }
  }

  function save() {
    return run(() => $api.patch(`/admin/layouts/${place.value}`, current.value), {
      success: 'admin.layout_saved',
      failure: 'admin.invalid_data',
    })
  }

  watch(place, clearSelection)

  watch(defaultLocale, (value) => {
    if (value) locale.value = value
  })

  return {
    setHtml,
    state,
    place,
    locale,
    locales,
    selected,
    current,
    presets,
    messages,
    saving,
    loaded,
    editable,
    dragging,
    openLinks,
    pick,
    clearSelection,
    addRow,
    removeRow,
    moveRow,
    addBlock,
    removeBlock,
    moveBlock,
    startDrag,
    overChip,
    overRow,
    endDrag,
    drop,
    dropsBefore,
    dropsAfterLast,
    setText,
    setLinkLabel,
    setLinkUrl,
    setLinkIcon,
    addLink,
    removeLink,
    changeMode,
    preset,
    choosePreset,
    load,
    save,
  }
}
