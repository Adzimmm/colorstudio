import { compile } from 'tailwindcss'
import { describe, expect, it } from 'vitest'
import { colorTokens, formatTokens, pairTokens } from './tokens'

const groups = colorTokens('#70E6D2')

describe('formatTokens', () => {
  it('writes CSS variables', () => {
    const lines = formatTokens(groups, 'css').split('\n')
    expect(lines[0]).toBe(':root {')
    expect(lines).toHaveLength(1 + 1 + 7 * 3 + 1)
    expect(lines).toContain('  --color-main: #70E6D2;')
    expect(lines).toContain('  --color-tint-1: #86E9D8;')
    expect(lines).toContain('  --color-shade-7: #0D2722;')
    expect(lines).toContain('  --color-tone-7: #C5D1CE;')
  })

  it('writes JSON', () => {
    const { color } = JSON.parse(formatTokens(groups, 'json'))
    expect(Object.keys(color)).toEqual(['main', 'tint', 'shade', 'tone'])
    expect(color.main).toBe('#70E6D2')
    expect(Object.keys(color.shade)).toEqual(['1', '2', '3', '4', '5', '6', '7'])
    expect(color.shade['7']).toBe('#0D2722')
    expect(JSON.parse(formatTokens(pairTokens('#112233', '#FFFFFF'), 'json')))
      .toEqual({ color: { foreground: '#112233', background: '#FFFFFF' } })
  })

  it('writes a theme that Tailwind accepts, without breaking its own classes', async () => {
    const theme = [groups, pairTokens('#112233', '#FFFFFF')].map((g) => formatTokens(g, 'tailwind')).join('\n')
    const css = (await compile(`@theme { --text-base: 1rem; }\n${theme}\n@tailwind utilities;`))
      .build(['text-base', 'text-main', 'bg-tint-1', 'border-shade-7', 'text-foreground', 'bg-background'])
    expect(css).toContain('background-color: var(--color-tint-1)')
    expect(css).toContain('border-color: var(--color-shade-7)')
    expect(css).toContain('color: var(--color-main)')
    expect(css).toContain('color: var(--color-foreground)')
    expect(css).toContain('background-color: var(--color-background)')
    expect(css).toContain('font-size: var(--text-base)')
  })
})
