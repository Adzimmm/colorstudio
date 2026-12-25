import { readImage, type ReadImage } from './readImage'

export interface OpenedImage extends ReadImage {
  /** Shows the file itself. Release it with URL.revokeObjectURL. */
  url: string
}

/** Drawings have no pixels of their own, so they are drawn this large. */
const DRAWING_SIZE = 1200

/** Reads an image file. Nothing leaves the device. Rejects when the browser cannot open it. */
export async function openImage(file: Blob): Promise<OpenedImage> {
  const url = URL.createObjectURL(file)
  try {
    const image = new Image()
    image.src = url
    // The page also shows the image, so this waits until it can appear at once.
    const [read] = await Promise.all([readInWorker(file), image.decode()])
    return { ...(read ?? readOnPage(image, file.type)), url }
  } catch (error) {
    URL.revokeObjectURL(url)
    throw error
  }
}

function readInWorker(file: Blob): Promise<ReadImage | null> {
  return new Promise((resolve) => {
    const worker = new Worker(new URL('./image.worker.ts', import.meta.url), { type: 'module' })
    const finish = (image: ReadImage | null) => {
      worker.terminate()
      resolve(image)
    }
    worker.onmessage = ({ data }: MessageEvent<ReadImage | null>) => finish(data)
    worker.onerror = () => finish(null)
    worker.postMessage(file)
  })
}

/** The page stands still for a moment, but this also opens SVG drawings, and works where workers cannot draw or read exact colours. */
function readOnPage(image: HTMLImageElement, type: string): ReadImage {
  const { naturalWidth: width, naturalHeight: height } = image
  const scale = type === 'image/svg+xml' ? DRAWING_SIZE / Math.max(width, height) : 1
  return readImage(image, width * scale, height * scale, document.createElement('canvas'))
}
