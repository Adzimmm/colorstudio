import { describe, expect, it } from 'vitest'
import { colorUrl, contrastUrl, gradientsUrl, imageUrl, libraryUrl, readRoute } from './link'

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
    ['', '#70E6D2', false],
    ['?c=4a9c8e&utm_source=x', '#4A9C8E', false],
    ['?c=nope', '#70E6D2', true],
  ])('reads Image %j', (search, hex, invalid) => {
    const expected = { screen: 'image', hex, invalid }
    expect(readRoute('/image', search)).toEqual(expected)
    expect(readRoute('/image/', search)).toEqual(expected)
  })

  it.each([
    ['', '', null],
    ['?q=sea+green&f=green&utm_source=x', 'sea green', 'green'],
    ['?f=nope', '', null],
  ])('reads Library %j', (search, query, family) =>
    expect(readRoute('/library', search)).toEqual({ screen: 'library', query, family, invalid: false }))
})

it.each([
  ['', ['#70E6D2', '#7084E6'], {}, false],
  ['?c=3366cc-ffcc00', ['#3366CC', '#FFCC00'], {}, false],
  ['?c=3366cc-ffcc00&g=conic&a=0&m=classic', ['#3366CC', '#FFCC00'], { kind: 'conic', angle: 0, smooth: false }, false],
  ['?c=111111-222222-333333-444444-555555-666666', ['#111111', '#222222', '#333333', '#444444', '#555555'], {}, false],
  ['?c=3366cc-ffcc00&g=nope&a=999&m=nope', ['#3366CC', '#FFCC00'], {}, false],
  ['?c=3366cc-nope', ['#70E6D2', '#7084E6'], {}, true],
])('reads Gradients %j', (search, colors, other, invalid) => {
  const route = readRoute('/gradients', search)
  expect(route).toEqual({ screen: 'gradients', invalid, gradient: { colors, kind: 'linear', angle: 90, smooth: true, ...other } })
  if (route.screen !== 'gradients') throw new Error()
  const [path, query] = gradientsUrl(route.gradient).split('?')
  expect(readRoute(path!, `?${query}`)).toEqual({ ...route, invalid: false })
})

it('Library links keep any search text', () => {
  const [path, search] = libraryUrl('#3366cc & 100%', 'blue').split('?')
  expect(readRoute(path!, `?${search}`)).toMatchObject({ query: '#3366cc & 100%', family: 'blue' })
  expect(libraryUrl()).toBe('/library')
})

it('never writes a # into links', () => {
  expect(colorUrl('#FF0000')).toBe('/?c=ff0000')
  expect(contrastUrl('#FF0000', '#FFFFFF')).toBe('/contrast?t=ff0000&b=ffffff')
  expect(imageUrl('#4A9C8E')).toBe('/image?c=4a9c8e')
})

it('reads links inside the folder that the app is served from', () => {
  expect(readRoute('/colorstudio/contrast', '?t=112233&b=ffffff', '/colorstudio')).toMatchObject({ screen: 'contrast', text: '#112233' })
  expect(readRoute('/colorstudio/', '?c=112233', '/colorstudio')).toMatchObject({ screen: 'color', hex: '#112233' })
  expect(readRoute('/colorstudio/library/', '', '/colorstudio')).toMatchObject({ screen: 'library' })
})
