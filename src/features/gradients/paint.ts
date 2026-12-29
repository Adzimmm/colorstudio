import { gradientImage, type Gradient } from '../../engine'

const MIXES = CSS.supports('background-image', 'linear-gradient(in oklab, red, blue)')

/** The gradient as this browser can show it, the same way as the copied code. */
export const paint = (gradient: Gradient) => gradientImage(MIXES ? gradient : { ...gradient, smooth: false })
