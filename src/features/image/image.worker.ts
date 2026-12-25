import { readImage } from './readImage'

/** Opens images away from the page, which would otherwise stand still while a large photo is read. */
addEventListener('message', async ({ data: file }: MessageEvent<Blob>) => {
  try {
    if (!(await readsExactly())) return postMessage(null)
    const bitmap = await createImageBitmap(file)
    const result = readImage(bitmap, bitmap.width, bitmap.height, new OffscreenCanvas(1, 1))
    postMessage(result, { transfer: [result.pixels.data.buffer] })
  } catch {
    postMessage(null)
  }
})

/** Private windows in Safari change what a worker reads by a few steps, against tracking. A canvas on the page stays exact. */
async function readsExactly() {
  // No two pixels side by side are the same, because plain areas are never changed.
  const sent = new ImageData(16, 16)
  for (let i = 0; i < sent.data.length; i++) sent.data[i] = i % 4 === 3 ? 255 : (i * 37) % 256
  const context = new OffscreenCanvas(16, 16).getContext('2d')!
  context.drawImage(await createImageBitmap(sent), 0, 0)
  return context.getImageData(0, 0, 16, 16).data.every((part, i) => part === sent.data[i])
}
