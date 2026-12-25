import { compile } from 'tailwindcss'
import { describe, expect, it } from 'vitest'
import { colorTokens, formatTokens, imageTokens, pairTokens } from './tokens'

const groups = colorTokens('#70E6D2')
const image = imageTokens('#4A9C8E', ['#1D4D7E', '#FB5C4F', '#4A9C8E'])

describe('formatTokens', () => {
  it('writes CSS variables', () => {
    const lines = formatTokens(groups, 'css').split('\n')
    expect(lines[0]).toBe(':root {')
    expect(lines).toHaveLength(1 + 1 + 11 + 7 * 3 + 1)
    expect(lines).toContain('  --color-main: #70E6D2;')
    expect(lines).toContain('  --color-brand-50: #EEFBF8;')
    expect(lines).toContain('  --color-brand-300: #70E6D2;')
    expect(lines).toContain('  --color-tint-1: #86E9D8;')
    expect(lines).toContain('  --color-shade-7: #0D2722;')
    expect(lines).toContain('  --color-tone-7: #C5D1CE;')
  })

  it('writes JSON', () => {
    const { color } = JSON.parse(formatTokens(groups, 'json'))
    expect(Object.keys(color)).toEqual(['main', 'brand', 'tint', 'shade', 'tone'])
    expect(color.main).toBe('#70E6D2')
    expect(Object.keys(color.brand)).toEqual(['50', '100', '200', '300', '400', '500', '600', '700', '800', '900', '950'])
    expect(Object.keys(color.shade)).toEqual(['1', '2', '3', '4', '5', '6', '7'])
    expect(color.shade['7']).toBe('#0D2722')
    expect(JSON.parse(formatTokens(pairTokens('#112233', '#FFFFFF'), 'json')))
      .toEqual({ color: { foreground: '#112233', background: '#FFFFFF' } })
  })

  it('writes the picked colour and the palette of an image', () => {
    expect(formatTokens(image, 'css')).toBe([
      ':root {', '  --color-main: #4A9C8E;', '  --color-palette-1: #1D4D7E;', '  --color-palette-2: #FB5C4F;', '  --color-palette-3: #4A9C8E;', '}',
    ].join('\n'))
    expect(JSON.parse(formatTokens(image, 'json')))
      .toEqual({ color: { main: '#4A9C8E', palette: { 1: '#1D4D7E', 2: '#FB5C4F', 3: '#4A9C8E' } } })
    expect(imageTokens('#4A9C8E', []).map((group) => group.id)).toEqual(['main'])
  })

  it('writes a theme that Tailwind accepts, without breaking its own classes', async () => {
    const theme = [groups, pairTokens('#112233', '#FFFFFF'), image].map((g) => formatTokens(g, 'tailwind')).join('\n')
    const css = (await compile(`@theme { --text-base: 1rem; }\n${theme}\n@tailwind utilities;`)).build([
      'text-base', 'text-main', 'bg-brand-500', 'bg-tint-1', 'border-shade-7', 'text-foreground', 'bg-background', 'bg-palette-1',
    ])
    expect(css).toContain('background-color: var(--color-brand-500)')
    expect(css).toContain('background-color: var(--color-tint-1)')
    expect(css).toContain('border-color: var(--color-shade-7)')
    expect(css).toContain('color: var(--color-main)')
    expect(css).toContain('color: var(--color-foreground)')
    expect(css).toContain('background-color: var(--color-background)')
    expect(css).toContain('background-color: var(--color-palette-1)')
    expect(css).toContain('font-size: var(--text-base)')
  })
})
