import { useLayoutEffect, useRef, useState } from 'react'
import { Choice } from '../../components/Choice'
import { CheckIcon, CrossIcon } from '../../components/icons'
import type { Hex } from '../../engine'
import { FORMATS, formatTokens, type Format, type TokenGroup } from './tokens'

interface Props {
  groups: TokenGroup[]
  /** The colour at the top edge of the page, which the panel dims. */
  topColor: Hex
  onClose: () => void
}

/** A floating glass panel: at the side on wide screens, at the bottom on phones. Mount it to open it. */
export function ExportPanel({ groups, topColor, onClose }: Props) {
  const dialog = useRef<HTMLDialogElement>(null)
  const title = useRef<HTMLHeadingElement>(null)
  const code = useRef<HTMLElement>(null)
  const [format, setFormat] = useState<Format>('css')
  const [hidden, setHidden] = useState<ReadonlySet<string>>(new Set())
  /** The text last copied, so the confirmation disappears when the code changes. */
  const [copied, setCopied] = useState<string | null>(null)
  const [blocked, setBlocked] = useState<string | null>(null)

  // A layout effect, because its cleanup still runs while the dialog is on the page.
  useLayoutEffect(() => {
    const element = dialog.current!
    element.showModal()
    // Otherwise it goes to the Close button, which Safari then shows with a focus ring even after a tap.
    title.current!.focus()
    // Closing before React removes the element returns focus to the menu button.
    return () => element.close()
  }, [])

  const included = groups.filter((group) => !hidden.has(group.id))
  const output = included.length > 0 ? formatTokens(included, format) : ''

  const toggle = (id: string) => {
    const next = new Set(hidden)
    if (!next.delete(id)) next.add(id)
    setHidden(next)
  }

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(output)
      setBlocked(null)
      setCopied(output)
    } catch {
      setCopied(null)
      setBlocked(output)
      window.getSelection()?.selectAllChildren(code.current!)
    }
  }

  const status = copied === output ? 'Copied' : blocked === output ? 'Press Ctrl+C or ⌘C to copy' : ''

  return (
    <dialog
      ref={dialog} aria-labelledby="export-title"
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      onClick={(event) => {
        if (event.target === dialog.current) onClose()
      }}
      className="export-panel glass fixed inset-2 top-auto m-0 max-h-[min(85dvh,44rem)] w-auto max-w-none rounded-[2.25rem] backdrop:bg-black/20 open:flex sm:inset-3 sm:left-auto sm:max-h-none sm:h-auto sm:w-[26rem]"
    >
      <div aria-hidden="true" className="status-bar" style={{ backgroundColor: `color-mix(in srgb, ${topColor}, #000 20%)` }} />
      <div className="flex min-w-0 flex-1 flex-col gap-5 overflow-auto rounded-[inherit] p-5 pb-[max(1.25rem,calc(env(safe-area-inset-bottom)-0.5rem))] sm:p-6">
        <div className="flex items-center justify-between">
          <h2 ref={title} id="export-title" tabIndex={-1} className="text-lg font-bold tracking-tight">Export</h2>
          <button type="button" title="Close" onClick={onClose} className="grid size-11 place-items-center rounded-full bg-black/6 hover:bg-black/10">
            <CrossIcon /><span className="sr-only">Close</span>
          </button>
        </div>

        <Choice legend="Format" name="format" options={FORMATS} value={format} onChange={setFormat} />

        <fieldset className="min-w-0">
          <legend className="mb-2 pl-3 text-xs text-soft">Include</legend>
          <div className="flex flex-wrap gap-2">
            {groups.map((group) => (
              <label key={group.id} className="group focus-host flex min-h-9.5 items-center gap-1.5 rounded-full bg-black/6 px-3.5 text-sm has-checked:bg-ink has-checked:font-medium has-checked:text-white">
                <input type="checkbox" className="sr-only" checked={!hidden.has(group.id)} onChange={() => toggle(group.id)} />
                <CheckIcon className="hidden size-[1.1em] group-has-checked:block" />
                {group.label}
              </label>
            ))}
          </div>
        </fieldset>

        {output ? (
          <>
            <pre tabIndex={0} aria-label="Code preview" className="min-h-28 flex-1 overflow-auto rounded-3xl bg-white/80 p-4 font-mono text-xs">
              <code ref={code}><WithSamples text={output} /></code>
            </pre>
            <button type="button" onClick={copy} className="button button-primary min-h-12.5 shrink-0">
              {status === 'Copied' ? <><CheckIcon />Copied</> : 'Copy'}
            </button>
          </>
        ) : (
          <p className="text-sm">Choose at least one group to export.</p>
        )}
        {/* The button already shows "Copied"; screen readers need to hear it too. */}
        <p aria-live="polite" className={output && status !== 'Copied' && status ? 'text-center text-sm' : 'sr-only'}>{output && status}</p>
      </div>
    </dialog>
  )
}

/** Shows each colour next to its code. The samples hold no text, so selecting the code still copies only the code. */
export const WithSamples = ({ text }: { text: string }) =>
  text.split(/(#[0-9A-F]{6})/).map((part, i) =>
    i % 2 === 0 ? part : (
      // The sample stays with its code where a long line wraps.
      <span key={i} className="whitespace-nowrap">
        <span aria-hidden="true" className="mr-1.5 inline-block size-[1em] rounded-[0.25em] align-[-0.125em] ring-1 ring-black/20 ring-inset" style={{ background: part }} />
        {part}
      </span>
    ))
