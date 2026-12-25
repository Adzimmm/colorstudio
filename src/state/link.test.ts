import { describe, expect, it } from 'vitest'
import { colorUrl, contrastUrl, namesUrl, readRoute } from './link'

describe('readRoute', () => {
  it.each([
    ['', '#70E6D2', false],
    ['?c=3366cc', '#3366CC', false],
    ['?c=%23FF0000', '#FF0000', false],
    ['?utm_source=x&c=3366CC', '#3366CC', false],
    ['?utm_source=x', '#70E6D2', false],
    ['?c=nope', '#70E6D2', true],
    ['?c=', '#70E6D2', true],
  ])('reads Color %j', (search, hex, invalid) =>
    expect(readRoute('/', search)).toEqual({ screen: 'color', hex, invalid }))

  it.each([
    ['', '#70E6D2', '#FFFFFF', false],
    ['?t=112233&b=ddeeff&utm_source=x', '#112233', '#DDEEFF', false],
    ['?t=nope&b=ddeeff', '#70E6D2', '#DDEEFF', true],
    ['?t=112233&b=nope', '#112233', '#FFFFFF', true],
  ])('reads Contrast %j', (search, text, background, invalid) => {
    const expected = { screen: 'contrast', text, background, invalid }
    expect(readRoute('/contrast', search)).toEqual(expected)
    expect(readRoute('/contrast/', search)).toEqual(expected)
  })

  it.each([
    ['', '', null],
    ['?q=sea+green&f=green&utm_source=x', 'sea green', 'green'],
    ['?f=nope', '', null],
  ])('reads Names %j', (search, query, family) =>
    expect(readRoute('/names', search)).toEqual({ screen: 'names', query, family, invalid: false }))
})

it('Names links keep any search text', () => {
  const [path, search] = namesUrl('#3366cc & 100%', 'blue').split('?')
  expect(readRoute(path!, `?${search}`)).toMatchObject({ query: '#3366cc & 100%', family: 'blue' })
  expect(namesUrl()).toBe('/names')
})

it('never writes a # into links', () => {
  expect(colorUrl('#FF0000')).toBe('/?c=ff0000')
  expect(contrastUrl('#FF0000', '#FFFFFF')).toBe('/contrast?t=ff0000&b=ffffff')
})
