export interface Identified {
  id: string | number
}

export function pickKnown<T extends object>(blank: T, source: Partial<T>): T {
  const known = (Object.keys(blank) as (keyof T)[]).filter((key) => source[key] !== undefined)
  return { ...blank, ...Object.fromEntries(known.map((key) => [key, source[key]])) }
}

export function pickReturned<T extends object>(blank: T, source: Partial<T>): T {
  const returned = Object.keys(blank).filter((key) => key in source)
  return Object.fromEntries(returned.map((key) => [key, source[key as keyof T]])) as T
}

export function omitKeys<T extends object, K extends keyof T>(value: T, keys: K[]): Omit<T, K> {
  return Object.fromEntries(Object.entries(value).filter(([key]) => !keys.includes(key as K))) as Omit<T, K>
}

export function idsOf(items: Identified[] | null | undefined): (string | number)[] {
  return (items ?? []).map((item) => item.id)
}

export function matchOne<T extends Identified>(options: T[], value: Identified | null | undefined): T | null {
  if (!value) return null
  return options.find((option) => option.id === value.id) ?? (value as T)
}

export function matchMany<T extends Identified>(options: T[], selected: Identified[] | null | undefined): T[] {
  return (selected ?? []).map((item) => matchOne(options, item) as T)
}
