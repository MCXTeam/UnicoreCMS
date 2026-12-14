const NICE_STEPS = [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10]
const HEADROOM = 1.1

export interface AxisScale {
  max: number
  ticks: number[]
}

export function niceAxis(peak: number, gridlines = 4): AxisScale {
  const safePeak = peak > 0 ? peak : 1
  const raw = (safePeak * HEADROOM) / gridlines
  const magnitude = 10 ** Math.floor(Math.log10(raw))
  const step = (NICE_STEPS.find((factor) => factor * magnitude >= raw) ?? 10) * magnitude
  const ticks = Array.from({ length: gridlines + 1 }, (_, index) => step * index)
  return { max: step * gridlines, ticks }
}
