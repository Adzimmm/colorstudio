import { useEffect, useRef, useState } from 'react'
import { openImage, type OpenedImage } from './openImage'

export type ImageStatus = 'ready' | 'opening' | 'failed' | 'empty'

/** Opens images that are chosen, dropped or pasted while the Image screen is showing. */
export function useImageFiles(onOpen: (image: OpenedImage) => void) {
  const [status, setStatus] = useState<ImageStatus>('ready')
  /** True while a file is held over the page. */
  const [dropping, setDropping] = useState(false)
  /** Counts the files, so a slow one never replaces a newer one, or opens after the screen has gone. */
  const latest = useRef(0)

  const open = async (file: Blob) => {
    const turn = ++latest.current
    setStatus('opening')
    const image = await openImage(file).catch(() => null)
    const usable = image !== null && image.palette.length > 0
    const current = turn === latest.current
    if (image && !(usable && current)) URL.revokeObjectURL(image.url)
    if (!current) return
    setStatus(usable ? 'ready' : image ? 'empty' : 'failed')
    if (usable) handlers.current.onOpen(image)
    // The problem is shown at the top.
    else window.scrollTo(0, 0)
  }

  const handlers = useRef({ open, onOpen })
  useEffect(() => {
    handlers.current = { open, onOpen }
  })

  useEffect(() => {
    const hasFile = (event: DragEvent) => event.dataTransfer?.types.includes('Files') ?? false
    const over = (event: DragEvent) => {
      if (!hasFile(event)) return
      // Without this the browser would leave the app and show the file itself.
      event.preventDefault()
      setDropping(true)
    }
    const leave = (event: DragEvent) => {
      if (event.relatedTarget === null) setDropping(false)
    }
    const drop = (event: DragEvent) => {
      if (!hasFile(event)) return
      event.preventDefault()
      setDropping(false)
      const file = event.dataTransfer?.files[0]
      if (file) handlers.current.open(file)
    }
    const paste = (event: ClipboardEvent) => {
      const file = event.clipboardData?.files[0]
      if (file) handlers.current.open(file)
    }
    window.addEventListener('dragover', over)
    window.addEventListener('dragleave', leave)
    window.addEventListener('drop', drop)
    window.addEventListener('paste', paste)
    return () => {
      latest.current++
      window.removeEventListener('dragover', over)
      window.removeEventListener('dragleave', leave)
      window.removeEventListener('drop', drop)
      window.removeEventListener('paste', paste)
    }
  }, [])

  return { status, dropping, open }
}
