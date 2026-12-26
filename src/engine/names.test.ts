import { describe, expect, it } from 'vitest'
import { colorByName, COLOR_NAMES, FAMILIES, nearestName, nearestNames, readColor, searchNames } from './index'

const names = (text: string) => searchNames(text).colors.map((color) => color.name)

describe('colour names', () => {
  it('are unique, however they are typed', () => {
    const typed = COLOR_NAMES.map(({ name }) => name.toLowerCase().replace(/[^a-z]/g, ''))
    expect(new Set(typed).size).toBe(COLOR_NAMES.length)
    expect(COLOR_NAMES.length).toBeGreaterThan(2200)
  })

  it('all have a valid code and lead back to it', () => {
    for (const { name, hex } of COLOR_NAMES) {
      expect(hex, name).toMatch(/^#[0-9A-F]{6}$/)
      expect(colorByName(name), name).toBe(hex)
    }
  })

  it('include the CSS names with their CSS values', () => {
    const css = COLOR_NAMES.filter((color) => color.css)
    // CSS defines 148 names, and 7 of them only repeat another one with the "grey" spelling.
    expect(css).toHaveLength(141)
    expect(css.find((color) => color.css === 'rebeccapurple')).toMatchObject({ name: 'Rebecca purple', hex: '#663399' })
    expect(css.find((color) => color.css === 'mediumseagreen')).toMatchObject({ name: 'Medium sea green', hex: '#3CB371' })
  })

  it('fill every family, light to dark', () => {
    for (const family of FAMILIES) expect(COLOR_NAMES.some((color) => color.family === family), family).toBe(true)
    expect(COLOR_NAMES[0]!.hex).toBe('#FFFFFF')
    expect(COLOR_NAMES.at(-1)!.hex).toBe('#000000')
  })

  it.each([
    ['Tomato', 'red'], ['Dusty blue', 'blue'], ['Sienna', 'brown'], ['Hot pink', 'pink'], ['Gold', 'yellow'],
    ['Turquoise', 'teal'], ['Lavender', 'purple'], ['Silver', 'neutral'], ['Olive green', 'green'], ['Tangerine', 'orange'],
  ])('puts %s in %s', (name, family) =>
    expect(COLOR_NAMES.find((color) => color.name === name)?.family).toBe(family))
})

describe('nearestNames', () => {
  it('agrees with the quick search for one name', () => {
    for (const hex of ['#70E6D2', '#3366CC', '#808080', '#010203', '#FEFEFE'] as const) {
      expect(nearestName(hex)).toEqual(nearestNames(hex, 1)[0])
    }
  })

  // Goes through every name, which takes longer than the usual 5 seconds on a busy computer.
  it('finds a named colour itself', () => {
    for (const { hex } of COLOR_NAMES) {
      const [match] = nearestNames(hex, 1)
      expect(match).toMatchObject({ color: { hex }, distance: 0 })
    }
  }, 30_000)

  it('sorts by distance', () => {
    const matches = nearestNames('#3366CC', 10)
    expect(matches).toHaveLength(10)
    expect(matches.slice(0, 2).map((match) => match.color.name)).toEqual(['Savoy blue', 'Royal blue'])
    expect(matches.map((match) => match.distance)).toEqual(matches.map((match) => match.distance).toSorted((a, b) => a - b))
  })
})

describe('searchNames', () => {
  it('puts the best match first', () => {
    expect(names('coral')).toEqual([
      'Coral', 'Coral kiss', 'Coral pink', 'Coral paradise', 'Light coral', 'Island coral', 'Sun-kissed coral', 'Red coral', 'Dark coral',
    ])
    expect(names('blue')[0]).toBe('Blue')
  })

  it('accepts words in any order, and both spellings of gray', () => {
    expect(names('blue dusty')).toContain('Dusty blue')
    expect(names('Dark GREY')[0]).toBe('Dark gray')
  })

  it.each([
    ['cafe noir', 'Café noir'], ['Café noir', 'Café noir'], ['CREME BRULEE', 'Crème brûlée'], ['jalapeno', 'Jalapeño'],
    ["fool's gold", "Fool's gold"], ['fool’s gold', "Fool's gold"], ['fools gold', "Fool's gold"], ['sun kissed', 'Sun-kissed coral'],
  ])('finds %s without its accents, apostrophes or hyphens', (typed, name) => expect(names(typed)).toContain(name))

  it('shows everything for an empty search and nothing for nonsense', () => {
    expect(names('  ')).toHaveLength(COLOR_NAMES.length)
    expect(names('xyzzy')).toEqual([])
    expect(names('!!!')).toEqual([])
  })

  it('finds the nearest names for a colour code', () => {
    expect(searchNames('#3366cc')).toMatchObject({ kind: 'nearest', hex: '#3366CC' })
    expect(searchNames('rgb(51, 102, 204)')).toMatchObject({ kind: 'nearest', hex: '#3366CC' })
    // Short codes made of letters also start words.
    expect(searchNames('cad')).toMatchObject({ kind: 'names' })
    expect(names('cad')).toContain('Cadet blue')
  })
})

it('reads codes and names alike', () => {
  expect(readColor('70e6d2')).toBe('#70E6D2')
  expect(readColor(' dustyblue ')).toBe(colorByName('Dusty blue'))
  expect(readColor('Slate Grey')).toBe('#708090')
  expect(readColor('nope')).toBeNull()
  expect(readColor('')).toBeNull()
})
