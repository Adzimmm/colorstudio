import { describe, expect, it } from 'vitest'
import { formatCodes, fromCmyk, parseColor, toCmyk, type Cmyk, type Hex } from './index'

describe('CMYK', () => {
  it.each<[Hex, Cmyk]>([
    ['#FFFFFF', { c: 0, m: 0, y: 0, k: 0 }], ['#000000', { c: 0, m: 0, y: 0, k: 100 }],
    ['#00FFFF', { c: 100, m: 0, y: 0, k: 0 }], ['#FF00FF', { c: 0, m: 100, y: 0, k: 0 }],
    ['#FFFF00', { c: 0, m: 0, y: 100, k: 0 }], ['#0000FF', { c: 100, m: 100, y: 0, k: 0 }],
    ['#330000', { c: 0, m: 100, y: 100, k: 80 }],
  ])('%s is made of the inks that are expected', (hex, ink) => {
    expect(toCmyk(hex)).toEqual(ink)
    expect(fromCmyk(ink)).toBe(hex)
  })

  it('has a code with up to one decimal', () => {
    expect(formatCodes('#70E6D2').cmyk).toBe('cmyk(51.3%, 0%, 8.7%, 9.8%)')
    expect(formatCodes('#808080').cmyk).toBe('cmyk(0%, 0%, 0%, 49.8%)')
    expect(formatCodes('#000000').cmyk).toBe('cmyk(0%, 0%, 0%, 100%)')
  })

  it('hides every other ink under full black', () => {
    expect(fromCmyk({ c: 50, m: 20, y: 0, k: 100 })).toBe('#000000')
  })

  it('gives the same colour back, from the inks and from the code', () => {
    // Steps of the golden ratio spread evenly over all 16.7 million colours. All of them pass, but that takes minutes.
    for (let i = 0; i < 20000; i++) {
      const hex: Hex = `#${((i * 0x9e3779) % 0x1000000).toString(16).padStart(6, '0').toUpperCase()}`
      const { cmyk } = formatCodes(hex)
      expect(fromCmyk(toCmyk(hex))).toBe(hex)
      expect(parseColor(cmyk), cmyk).toBe(hex)
    }
  })
})

describe('reading CMYK codes', () => {
  it.each([
    'cmyk(51%, 0%, 9%, 10%)', 'cmyk(51% 0% 9% 10%)', 'cmyk(51, 0, 9, 10)', '  CMYK( 51 0 9 10 ) ',
    'device-cmyk(51% 0% 9% 10%)', 'device-cmyk(0.51 0 .09 0.1)',
  ])('reads %j', (input) => expect(parseColor(input)).toBe('#70E6D1'))

  it.each([
    'cmyk(101%, 0%, 9%, 10%)', 'cmyk(51%, -1%, 9%, 10%)', 'cmyk(51%, 0%, 9%)', 'cmyk(51%, 0%, 9%, 10%, 0%)',
    'cmyk(51% 0% 9% 10% / 50%)', 'cmyka(51%, 0%, 9%, 10%, 0.5)', 'cmyk()', '51%, 0%, 9%, 10%', '51 0 9 10',
    // In CSS, 51 without a percent sign would be 5100%.
    'device-cmyk(51 0 9 10)',
  ])('rejects %j', (input) => expect(parseColor(input)).toBeNull())
})
