import { useLayoutEffect, useRef, useState } from 'react'
import type { Hex } from '../engine'
import { closeGuide, type GuideId } from '../state/guide'
import { DropperIcon } from './icons'

interface Step {
  /** The element with this `data-guide`. */
  target: string
  title: string
  text: string
}

const GUIDES: Record<GuideId, readonly Step[]> = {
  color: [
    { target: 'code', title: 'Welcome to ColorStudio', text: 'This is your color. Press the large code to copy it.' },
    { target: 'field', title: 'Type a color', text: 'Enter a code or a name, such as #3366CC or Coral.' },
    { target: 'adjust', title: 'Or find one by eye', text: 'Drag on the wheel, then fine-tune with the sliders. CMYK is here too.' },
    { target: 'ramps', title: 'Lighter, darker, softer', text: 'Pick any step to use it. Related colors that go well together are below.' },
    { target: 'screens', title: 'More to explore', text: 'Tools checks if text is easy to read, picks colors from an image and makes gradients. Library has thousands of named colors.' },
    { target: 'menu', title: 'Take it with you', text: 'Export your colors, copy a link to them, or open the guide of any screen again.' },
  ],
  contrast: [
    { target: 'pair', title: 'Can people read it?', text: 'Choose a text color and a background. The top of the page shows them together.' },
    { target: 'goal', title: 'What is the text for?', text: 'Large headings need less contrast. Extra clear text needs more.' },
    { target: 'result', title: 'Fix it in one press', text: 'When the text is hard to read, press Auto adjust. Undo brings your colors back.' },
    { target: 'lightness', title: 'See why it works', text: 'Drag the circle. Text is clear in a green zone, and too close to the background in the red one.' },
  ],
  image: [
    { target: 'choose', title: 'Start with an image', text: 'Choose a photo, a screenshot or a logo to pick colors from. It stays on your device.' },
  ],
  picture: [
    { target: 'photo', title: 'Press anywhere to pick', text: 'Press or drag on the image to pick the color there.' },
    { target: 'palette', title: 'Its main colors', text: 'These are found for you. Press one to use it.' },
    { target: 'picked', title: 'Take the color with you', text: 'Copy any of its codes, or open it in Color to find shades and related colors.' },
  ],
  gradients: [
    { target: 'gradient-colors', title: 'Start with your colors', text: 'Type a color, or press its circle for the wheel. A gradient can have up to five. Random picks them for you.' },
    { target: 'ready-made', title: 'Or take one that is ready', text: 'Press one to use it. The last six are made from your first color.' },
    { target: 'gradient-style', title: 'Change how it flows', text: 'Choose a type, turn it with Angle, and compare the two blends.' },
    { target: 'gradient-code', title: 'Take it with you', text: 'Press Copy CSS, then paste it into your code.' },
  ],
  library: [
    { target: 'search', title: 'Search by name or code', text: 'Type a name such as Coral. Type a code to see the names closest to it.' },
    { target: 'families', title: 'Or browse a family', text: 'Each family is sorted from light to dark tones.' },
    { target: 'tile', title: 'Press to copy', text: 'Press any color to copy its code.' },
  ],
}

/** Between the bubble and the edges of the window, in pixels. */
const GAP = 12
/** Between the lit area and the bubble. The tail of the bubble fills most of it. */
const TAIL = 16
/** How far the lit area reaches past its element. */
const PAD = 8

const clamp = (value: number, max: number) => Math.max(GAP, Math.min(value, max))

interface Props {
  id: GuideId
  /** The colour at the top edge of the page, which the guide dims. */
  topColor: Hex
}

/** A short tour of one screen: dims the page except for one part, and explains it. Mount it to open it. */
export function Guide({ id, topColor }: Props) {
  const steps = GUIDES[id]
  const onClose = () => closeGuide(id)
  const dialog = useRef<HTMLDialogElement>(null)
  const light = useRef<HTMLDivElement>(null)
  const bubble = useRef<HTMLDivElement>(null)
  const title = useRef<HTMLHeadingElement>(null)
  const [index, setIndex] = useState(0)
  const step = steps[index]!
  const last = index === steps.length - 1

  useLayoutEffect(() => {
    const element = dialog.current!
    element.showModal()
    title.current!.focus()
    return () => {
      element.close()
      window.scrollTo(0, 0)
    }
  }, [])

  useLayoutEffect(() => {
    // The tabs are on the page twice, for phones and for wider windows.
    const find = () => [...document.querySelectorAll<HTMLElement>(`[data-guide="${step.target}"]`)].find((element) => element.getClientRects().length > 0)

    const place = () => {
      const target = find()
      const { clientWidth: width, clientHeight: height } = document.documentElement
      const { offsetWidth: bubbleWidth, offsetHeight: bubbleHeight } = bubble.current!
      light.current!.hidden = !target
      // A search without results has no families or colours to point at.
      if (!target) {
        delete bubble.current!.dataset.side
        Object.assign(bubble.current!.style, { left: `${(width - bubbleWidth) / 2}px`, top: `${(height - bubbleHeight) / 2}px` })
        return
      }
      const box = target.getBoundingClientRect()
      // Some parts reach the sides of the window. The outline stays in view.
      const [top, left, right, bottom] = [box.top - PAD, Math.max(box.left - PAD, 4), Math.min(box.right + PAD, width - 4), box.bottom + PAD]
      Object.assign(light.current!.style, {
        top: `${top}px`, left: `${left}px`, width: `${right - left}px`, height: `${bottom - top}px`,
        borderRadius: `${Math.min((Number.parseFloat(getComputedStyle(target).borderTopLeftRadius) || 16) + PAD, (bottom - top) / 2)}px`,
      })

      const middle = clamp((left + right - bubbleWidth) / 2, width - bubbleWidth - GAP)
      const beside = clamp(top, height - bubbleHeight - GAP)
      // `side` is the side of the bubble that has the tail.
      const [side, x, y] = bottom + TAIL + bubbleHeight + GAP <= height ? ['top', middle, bottom + TAIL] as const
        : right + TAIL + bubbleWidth + GAP <= width ? ['left', right + TAIL, beside] as const
        : left - TAIL - bubbleWidth - GAP >= 0 ? ['right', left - TAIL - bubbleWidth, beside] as const
        : top - TAIL - bubbleHeight - GAP >= 0 ? ['bottom', middle, top - TAIL - bubbleHeight] as const
        // No room anywhere, so it covers the lower part.
        : ['top', middle, height - bubbleHeight - GAP] as const
      Object.assign(bubble.current!.style, { left: `${x}px`, top: `${y}px` })
      bubble.current!.dataset.side = side
      // Points at the middle of the part, or as near to it as the round corners allow.
      const across = side === 'top' || side === 'bottom'
      const [aim, length] = across ? [(left + right) / 2 - x, bubbleWidth] : [(Math.max(top, 0) + Math.min(bottom, height)) / 2 - y, bubbleHeight]
      bubble.current!.style.setProperty('--tail', `${Math.max(32, Math.min(aim, length - 32))}px`)
    }

    const show = () => {
      window.scrollTo(0, 0)
      const target = find()
      if (target && !target.closest('header, .screen-tabs, .dock')) {
        const { top, bottom } = target.getBoundingClientRect()
        const header = document.querySelector('header')!.offsetHeight
        if (bottom + PAD + TAIL + bubble.current!.offsetHeight + GAP > document.documentElement.clientHeight) {
          window.scrollTo(0, top - header - PAD - GAP)
        }
      }
      place()
    }

    show()
    const observer = new ResizeObserver(show)
    observer.observe(document.body)
    observer.observe(bubble.current!)
    window.addEventListener('resize', show)
    // The browser can still restore its own scroll position after a reload.
    window.addEventListener('scroll', place, { passive: true })
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', show)
      window.removeEventListener('scroll', place)
    }
  }, [step])

  const go = (next: number) => {
    setIndex(next)
    // The Back button disappears, and the focus with it.
    if (next === 0) title.current!.focus()
  }

  return (
    <dialog ref={dialog} aria-labelledby="guide-title" className="guide"
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}>
      <div aria-hidden="true" className="status-bar" style={{ backgroundColor: `color-mix(in srgb, ${topColor}, #000 50%)` }} />
      <div ref={light} aria-hidden="true" className="guide-light" />
      <div ref={bubble} className="guide-bubble">
        <div className="flex items-start gap-3">
          {/* Who is speaking: the mark of the app. */}
          <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-full bg-ink text-white"><DropperIcon className="size-5" /></span>
          {/* The focus stays on Next, so each new step has to be read out. */}
          <div aria-live="polite" className="min-w-0 flex-1">
            <h2 ref={title} id="guide-title" tabIndex={-1} className="font-semibold">{step.title}</h2>
            <p className="mt-1 text-sm text-soft">{step.text}</p>
            {steps.length > 1 && <p className="mt-2 text-xs text-soft tabular-nums">{index + 1} of {steps.length}</p>}
          </div>
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-end gap-2">
          {!last && <button type="button" onClick={onClose} className="mr-auto -ml-3 min-h-11 rounded-full px-3 text-sm font-medium text-soft hover:text-ink">Skip</button>}
          {index > 0 && <button type="button" onClick={() => go(index - 1)} className="button">Back</button>}
          <button type="button" onClick={() => (last ? onClose() : go(index + 1))} className="button button-primary">{last ? 'Done' : 'Next'}</button>
        </div>
      </div>
    </dialog>
  )
}
