import { useState, useSyncExternalStore } from 'react'
import { FAMILIES, GRADIENT_KINDS, MAX_GRADIENT_COLORS, parseColor, startGradient, type Family, type Gradient, type Hex } from '../engine'

export const DEFAULT_COLOR: Hex = '#70E6D2'
export const DEFAULT_BACKGROUND: Hex = '#FFFFFF'

/** The folder that the app is served from, as `/colorstudio`. Empty at the root of a domain. */
const BASE = import.meta.env.BASE_URL.replace(/\/$/, '')

const CHANGE_EVENT = 'colorstudio:link'

export type Route = {
  /** True when the link names a colour that cannot be read. The default is used instead. */
  invalid: boolean
} & (
  | { screen: 'color'; hex: Hex }
  | { screen: 'contrast'; text: Hex; background: Hex }
  | { screen: 'image'; hex: Hex }
  | { screen: 'gradients'; gradient: Gradient }
  | { screen: 'library'; query: string; family: Family | null }
)

export type Screen = Route['screen']

function readColor(params: URLSearchParams, name: string, fallback: Hex) {
  const value = params.get(name)
  if (value === null) return { hex: fallback, invalid: false }
  const hex = parseColor(value)
  return { hex: hex ?? fallback, invalid: hex === null }
}

/** One colour alone gets a second one that goes with it. */
function readGradient(params: URLSearchParams): { gradient: Gradient; invalid: boolean } {
  const colors = (params.get('c') ?? DEFAULT_COLOR).split('-', MAX_GRADIENT_COLORS).map(parseColor)
  const known = colors.filter((hex) => hex !== null)
  const invalid = known.length < colors.length
  const start = startGradient(invalid ? DEFAULT_COLOR : known[0]!)
  const angle = /^\d{1,3}$/.test(params.get('a') ?? '') ? Number(params.get('a')) : start.angle
  return {
    invalid,
    gradient: {
      colors: invalid || known.length < 2 ? start.colors : known,
      kind: GRADIENT_KINDS.find((kind) => kind === params.get('g')) ?? start.kind,
      angle: angle <= 360 ? angle : start.angle,
      smooth: params.get('m') !== 'classic',
    },
  }
}

/**
 * Reads `/?c=70e6d2`, `/contrast?t=70e6d2&b=ffffff`, `/image?c=70e6d2`,
 * `/gradients?c=70e6d2-7086e6&g=conic&a=45&m=classic` or `/library?q=sea&f=blue`.
 * Every other parameter is ignored. The folder of the app may come first.
 */
export function readRoute(pathname: string, search: string, base = BASE): Route {
  const params = new URLSearchParams(search)
  const path = (pathname.startsWith(`${base}/`) ? pathname.slice(base.length) : pathname).replace(/\/+$/, '')
  if (path === '/contrast') {
    const text = readColor(params, 't', DEFAULT_COLOR)
    const background = readColor(params, 'b', DEFAULT_BACKGROUND)
    return {
      screen: 'contrast', text: text.hex, background: background.hex,
      invalid: text.invalid || background.invalid,
    }
  }
  // Only the picked colour is in the link. The image itself never leaves the device.
  if (path === '/image') return { screen: 'image', ...readColor(params, 'c', DEFAULT_COLOR) }
  if (path === '/gradients') return { screen: 'gradients', ...readGradient(params) }
  if (path === '/library') {
    return {
      screen: 'library', invalid: false, query: params.get('q') ?? '',
      family: FAMILIES.find((family) => family === params.get('f')) ?? null,
    }
  }
  return { screen: 'color', ...readColor(params, 'c', DEFAULT_COLOR) }
}

// Links never contain `#`, because browsers would treat the rest as a page position.
const digits = (hex: Hex) => hex.slice(1).toLowerCase()

export const colorUrl = (hex: Hex) => `${BASE}/?c=${digits(hex)}`
export const contrastUrl = (text: Hex, background: Hex) => `${BASE}/contrast?t=${digits(text)}&b=${digits(background)}`
export const imageUrl = (hex: Hex) => `${BASE}/image?c=${digits(hex)}`

/** Leaves out what is as usual, so most links stay short. */
export function gradientsUrl({ colors, kind, angle, smooth }: Gradient): string {
  return `${BASE}/gradients?c=${colors.map(digits).join('-')}${kind === 'linear' ? '' : `&g=${kind}`}${angle === 90 ? '' : `&a=${angle}`}${smooth ? '' : '&m=classic'}`
}

export function libraryUrl(query = '', family: Family | null = null): string {
  const params = new URLSearchParams()
  if (query) params.set('q', query)
  if (family) params.set('f', family)
  return params.size > 0 ? `${BASE}/library?${params}` : `${BASE}/library`
}

function routeUrl(route: Route): string {
  if (route.screen === 'color') return colorUrl(route.hex)
  if (route.screen === 'contrast') return contrastUrl(route.text, route.background)
  if (route.screen === 'image') return imageUrl(route.hex)
  if (route.screen === 'gradients') return gradientsUrl(route.gradient)
  return libraryUrl(route.query, route.family)
}

/** Opens `url` in a new browser history entry, or in the current one, unless it already shows the same thing. */
export function navigate(url: string, { replace = false } = {}): void {
  const current = readRoute(location.pathname, location.search)
  if (!current.invalid && routeUrl(current) === url) return
  if (replace) history.replaceState(null, '', url)
  else history.pushState(null, '', url)
  window.dispatchEvent(new Event(CHANGE_EVENT))
}

function subscribe(listener: () => void): () => void {
  window.addEventListener('popstate', listener)
  window.addEventListener(CHANGE_EVENT, listener)
  return () => {
    window.removeEventListener('popstate', listener)
    window.removeEventListener(CHANGE_EVENT, listener)
  }
}

/** The current link, which is the single source of truth for the colours. */
export function useLink(): string {
  return useSyncExternalStore(subscribe, () => location.pathname + location.search)
}

/**
 * Holds a picker drag until it is committed or the link changes.
 * Clear it on commit: otherwise Back would return to the link it started from and show it again.
 */
export function usePreview<T>(link: string) {
  const [preview, setPreview] = useState<{ value: T; link: string } | null>(null)
  return {
    value: preview?.link === link ? preview.value : null,
    show: (value: T) => setPreview({ value, link }),
    clear: () => setPreview(null),
  }
}
