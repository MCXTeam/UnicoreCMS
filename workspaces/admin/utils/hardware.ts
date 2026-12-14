const BYTES_IN_GIGABYTE = 1073741824
const HERTZ_IN_GIGAHERTZ = 1000000000

export function formatMemory(bytes?: number | null): string | null {
  return bytes ? `${(bytes / BYTES_IN_GIGABYTE).toFixed(1)} GB` : null
}

export function formatFrequency(hertz?: number | null): string | null {
  return hertz ? `${(hertz / HERTZ_IN_GIGAHERTZ).toFixed(2)} GHz` : null
}
