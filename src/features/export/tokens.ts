import { shades, tints, tones, type Hex } from '../../engine'

export interface TokenGroup {
  id: string
  label: string
  /** Each name is a path, such as `['tint', '1']`. */
  tokens: { path: string[]; hex: Hex }[]
}

export const FORMATS = [
  { value: 'css', label: 'CSS' },
  { value: 'tailwind', label: 'Tailwind' },
  { value: 'json', label: 'JSON' },
] as const

export type Format = (typeof FORMATS)[number]['value']

/** The main colour is step 0 of every ramp, so ramps are numbered from 1. */
function rampGroup(id: string, label: string, colors: Hex[]): TokenGroup {
  return { id, label, tokens: colors.slice(1).map((hex, i) => ({ path: [id, String(i + 1)], hex })) }
}

export function colorTokens(hex: Hex): TokenGroup[] {
  return [
    // Not "base": in Tailwind, `--color-base` would turn the `text-base` font size into a colour.
    { id: 'main', label: 'Main color', tokens: [{ path: ['main'], hex }] },
    rampGroup('tint', 'Tints', tints(hex)),
    rampGroup('shade', 'Shades', shades(hex)),
    rampGroup('tone', 'Tones', tones(hex)),
  ]
}

export function pairTokens(text: Hex, background: Hex): TokenGroup[] {
  return [
    { id: 'foreground', label: 'Text', tokens: [{ path: ['foreground'], hex: text }] },
    { id: 'background', label: 'Background', tokens: [{ path: ['background'], hex: background }] },
  ]
}

export function formatTokens(groups: TokenGroup[], format: Format): string {
  const tokens = groups.flatMap((group) => group.tokens)
  if (format === 'json') {
    const color: Record<string, string | Record<string, string>> = {}
    for (const { path, hex } of tokens) {
      const [name, step] = path as [string, string?]
      if (step === undefined) color[name] = hex
      else color[name] = { ...(color[name] as Record<string, string> | undefined), [step]: hex }
    }
    return JSON.stringify({ color }, null, 2)
  }
  const lines = tokens.map(({ path, hex }) => `  --color-${path.join('-')}: ${hex};`)
  return [format === 'css' ? ':root {' : '@theme {', ...lines, '}'].join('\n')
}
