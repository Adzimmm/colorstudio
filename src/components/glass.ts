/**
 * Bends the page behind a glass element near its edge, the way a thick rounded pane does.
 *
 * Only Chromium can apply an SVG filter to what is behind an element. Other browsers show the same
 * glass without the bend: `--refraction` stays unset and index.css skips it.
 */
const CAN_REFRACT = typeof navigator !== 'undefined' && 'userAgentData' in navigator

const SVG = 'http://www.w3.org/2000/svg'
const GLASS_INDEX = 1.5
/** How far in from the edge the surface is curved, in pixels. */
const BEZEL = 18

/** Sideways shift of a ray, by distance from the edge: 0 at the edge, 1 where the surface turns flat. */
const SHIFT = Array.from({ length: 64 }, (_, i) => {
  const t = (i + 0.5) / 64
  // The surface height is a quarter of a squircle, which starts steep and ends flat.
  const height = (1 - (1 - t) ** 4) ** 0.25
  const slope = (1 - t) ** 3 / height ** 3
  const incoming = Math.atan(slope)
  const bent = Math.asin(Math.sin(incoming) / GLASS_INDEX)
  return height * Math.tan(incoming - bent)
})
const MAX_SHIFT = Math.max(...SHIFT)

/** Draws the shift for every pixel: red moves sideways, green moves up and down, 128 is no move. */
function drawMap(width: number, height: number, radius: number, bezel: number): string {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const context = canvas.getContext('2d')!
  const image = context.createImageData(width, height)
  const [halfWidth, halfHeight] = [width / 2, height / 2]
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const [dx, dy] = [x + 0.5 - halfWidth, y + 0.5 - halfHeight]
      // Distance from the corner circle's centre, or from the straight side when there is no corner here.
      const cornerX = Math.max(Math.abs(dx) - (halfWidth - radius), 0)
      const cornerY = Math.max(Math.abs(dy) - (halfHeight - radius), 0)
      const fromCentre = Math.hypot(cornerX, cornerY)
      const inside = radius - fromCentre
      let [red, green] = [128, 128]
      if (inside > 0 && inside < bezel && fromCentre > 0) {
        const amount = SHIFT[Math.floor((inside / bezel) * SHIFT.length)]! / MAX_SHIFT
        red -= Math.sign(dx) * (cornerX / fromCentre) * amount * 127
        green -= Math.sign(dy) * (cornerY / fromCentre) * amount * 127
      }
      image.data.set([red, green, 128, 255], (y * width + x) * 4)
    }
  }
  context.putImageData(image, 0, 0)
  return canvas.toDataURL()
}

let created = 0

/** Drawing the map is slow, so glass that keeps changing size waits this long, and only blurs meanwhile. */
const SETTLE_DELAY = 150

/** Use as a ref on a glass element. */
export function refract(element: HTMLElement | null): (() => void) | undefined {
  if (!element || !CAN_REFRACT) return
  const id = `refraction-${++created}`
  const svg = document.createElementNS(SVG, 'svg')
  svg.setAttribute('aria-hidden', 'true')
  svg.style.cssText = 'position:absolute;width:0;height:0'
  document.body.append(svg)

  const draw = () => {
    const { offsetWidth: width, offsetHeight: height } = element
    if (width === 0 || height === 0) return
    const radius = Math.min(Number.parseFloat(getComputedStyle(element).borderTopLeftRadius) || 0, width / 2, height / 2)
    const bezel = Math.min(BEZEL, radius)
    if (bezel < 1) return
    svg.innerHTML = `<filter id="${id}" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
      <feImage href="${drawMap(width, height, radius, bezel)}" x="0" y="0" width="${width}" height="${height}" result="map"/>
      <feDisplacementMap in="SourceGraphic" in2="map" scale="${2 * MAX_SHIFT * bezel}" xChannelSelector="R" yChannelSelector="G"/>
    </filter>`
    element.style.setProperty('--refraction', `url(#${id})`)
  }
  let drawn = false
  let timer: ReturnType<typeof setTimeout> | undefined
  const observer = new ResizeObserver(() => {
    clearTimeout(timer)
    if (!drawn) {
      drawn = true
      return draw()
    }
    // The old map would bend the light in the wrong places.
    element.style.removeProperty('--refraction')
    timer = setTimeout(draw, SETTLE_DELAY)
  })
  observer.observe(element)
  return () => {
    clearTimeout(timer)
    observer.disconnect()
    svg.remove()
  }
}
