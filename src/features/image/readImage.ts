import { imagePalette, type Pixels, type Spot } from '../../engine'

export interface ReadImage {
  pixels: Pixels
  /** The main colours, largest area first. Empty when the whole image is transparent. */
  palette: Spot[]
}

/** A 4K screenshot still fits, so its pixels are read as they are. Larger images are made smaller, to save memory. */
const MAX_PIXELS = 2 ** 23

/** Runs in the worker, and on the page for files that a worker cannot open. */
export function readImage(source: CanvasImageSource, width: number, height: number, canvas: HTMLCanvasElement | OffscreenCanvas): ReadImage {
  const scale = Math.min(1, Math.sqrt(MAX_PIXELS / (width * height)))
  canvas.width = Math.max(1, Math.round(width * scale))
  canvas.height = Math.max(1, Math.round(height * scale))
  // Without `willReadFrequently`, which is for many small reads. With it, one photo takes two to five times as long.
  const context = canvas.getContext('2d') as OffscreenCanvasRenderingContext2D
  context.drawImage(source, 0, 0, canvas.width, canvas.height)
  const { data } = context.getImageData(0, 0, canvas.width, canvas.height)
  const pixels = { width: canvas.width, height: canvas.height, data }
  // Safari keeps the memory of an unused canvas for a while, unless it is empty.
  canvas.width = canvas.height = 0
  return { pixels, palette: imagePalette(pixels) }
}
