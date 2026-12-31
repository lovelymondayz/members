/**
 * Stores pick their own card colour, so pick the ink that reads on it.
 * Pure black or white: the better of the two is at least 4.58:1 on any colour.
 */
export function inkOn(hex: string): 'text-white' | 'text-black' {
  const value = /^#?([0-9a-f]{6})$/i.exec(hex.trim())?.[1]
  if (!value) return 'text-white'
  const [r, g, b] = [0, 2, 4].map((i) => {
    const c = parseInt(value.slice(i, i + 2), 16) / 255
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b
  const onWhite = 1.05 / (luminance + 0.05)
  const onDark = (luminance + 0.05) / 0.05
  return onWhite >= onDark ? 'text-white' : 'text-black'
}
