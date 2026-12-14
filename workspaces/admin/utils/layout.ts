import {
  layoutText,
  type LayoutBlock,
  type LayoutBlockType,
  type LayoutDefinition,
  type LayoutLink,
  type LayoutRow,
} from 'unicore-common/layout'
import { escapeHtml } from 'unicore-common/sanitize'
import { LAYOUT_BLOCK_ICONS, LAYOUT_COMPONENT_BLOCKS, LAYOUT_FALLBACK_ICON } from '~/constants/content'
import type { DragState, DropTarget } from '~/types/content'

const HTTP_URL = /^https?:\/\//

export const layoutUid = () => Math.random().toString(36).slice(2, 10)

export const layoutBlockName = (type: LayoutBlockType, t: (key: string) => string) => t(`admin.layout_block_${type}`)

export const layoutBlockIcon = (type: LayoutBlockType) => LAYOUT_BLOCK_ICONS[type] || LAYOUT_FALLBACK_ICON

export const cloneLayout = <T>(value: T): T => JSON.parse(JSON.stringify(value))

export function swapItems<T>(list: T[], from: number, to: number) {
  if (to < 0 || to >= list.length) return
  ;[list[from], list[to]] = [list[to], list[from]]
}

export function linkTarget(value: string): Pick<LayoutLink, 'href' | 'to'> {
  return HTTP_URL.test(value) ? { href: value, to: '' } : { to: value, href: '' }
}

export function relocateBlock(rows: LayoutRow[], from: DragState, to: DropTarget): boolean {
  const source = rows.find((row) => row.id === from.row)
  const target = rows.find((row) => row.id === to.row)
  if (!source || !target) return false

  const index = source === target && from.index < to.index ? to.index - 1 : to.index
  if (source === target && index === from.index) return false

  const [moved] = source.blocks.splice(from.index, 1)
  target.blocks.splice(index, 0, moved)
  return true
}

function blockToHtml(block: LayoutBlock, locale: string): string {
  if (LAYOUT_COMPONENT_BLOCKS.includes(block.type)) return `  {{${block.type}}}`
  if (block.type === 'text') return `  <div>${layoutText(block.text, locale)}</div>`
  if (block.type === 'html') return `  ${block.html || ''}`
  if (block.type === 'image') return `  <img src="${escapeHtml(block.image)}" height="${Number(block.size) || 100}" />`
  if (block.type === 'icons') {
    const links = (block.links || []).map(
      (link) => `<a href="${escapeHtml(link.href || link.to || '#')}"><i class="${escapeHtml(link.icon)}"></i></a>`,
    )
    return `  <div class="icons">${links.join('')}</div>`
  }
  return ''
}

export function layoutToHtml(definition: LayoutDefinition, locale: string): string {
  return definition.rows
    .map((row) => {
      const blocks = row.blocks
        .map((block) => blockToHtml(block, locale))
        .filter(Boolean)
        .join('\n')
      if (!blocks) return ''
      if (row.blocks.some((block) => LAYOUT_COMPONENT_BLOCKS.includes(block.type))) return blocks
      return `<div class="layout-row layout-row--${row.align || 'between'}">\n${blocks}\n</div>`
    })
    .filter(Boolean)
    .join('\n')
}
