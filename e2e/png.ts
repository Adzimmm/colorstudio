// The parts of Node used here, because its types are not installed.
declare const Buffer: { from(data: string | Uint8Array): Uint8Array }
declare const process: {
  getBuiltinModule(name: 'node:zlib'): { crc32(data: Uint8Array): number; deflateSync(data: Uint8Array): Uint8Array }
}

const { crc32, deflateSync } = process.getBuiltinModule('node:zlib')

/** A file for `setInputFiles`, which only accepts bytes in one of Node's own buffers. */
export const file = (name: string, mimeType: string, data: string | Uint8Array) => ({ name, mimeType, buffer: Buffer.from(data) })

/** A PNG image. `color` gives red, green, blue and, unless the pixel is solid, alpha. */
export function png(width: number, height: number, color: (x: number, y: number) => readonly number[]) {
  const row = width * 4 + 1
  const pixels = new Uint8Array(row * height).fill(255)
  for (let y = 0; y < height; y++) {
    // Every row starts with the number of its filter, and 0 means none.
    pixels[y * row] = 0
    for (let x = 0; x < width; x++) pixels.set(color(x, y), y * row + 1 + x * 4)
  }
  // 8 bits for each of the four parts of a colour, then the only compression and filter methods there are.
  const header = [...uint32(width), ...uint32(height), 8, 6, 0, 0, 0]
  const start = [0x89, ...bytes('PNG\r\n\x1a\n')]
  return file('image.png', 'image/png', new Uint8Array(
    [...start, ...chunk('IHDR', header), ...chunk('IDAT', deflateSync(pixels)), ...chunk('IEND', [])],
  ))
}

const bytes = (text: string) => new TextEncoder().encode(text)
const uint32 = (value: number) => [value >>> 24, (value >>> 16) & 255, (value >>> 8) & 255, value & 255]

function chunk(type: string, data: Iterable<number>): number[] {
  const content = [...bytes(type), ...data]
  return [...uint32(content.length - 4), ...content, ...uint32(crc32(new Uint8Array(content)))]
}
