const COMPACT_UNITS = [
  { limit: 1_000_000_000, divisor: 1_000_000_000, suffix: 'B' },
  { limit: 1_000_000, divisor: 1_000_000, suffix: 'M' },
  { limit: 1_000, divisor: 1_000, suffix: 'K' },
]

export function formatCompact(value: number): string {
  const absolute = Math.abs(value)
  const unit = COMPACT_UNITS.find((item) => absolute >= item.limit)
  if (!unit) return String(Math.round(value * 10) / 10)
  const scaled = value / unit.divisor
  const rounded = Math.abs(scaled) >= 100 ? Math.round(scaled) : Math.round(scaled * 10) / 10
  return `${rounded}${unit.suffix}`
}

export function formatInteger(value: number): string {
  return new Intl.NumberFormat('ru-RU').format(Math.round(value))
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}
