import type { Hex } from '../../engine'

/**
 * The pair in use, filling the top of the screen. The sample text says what contrast is for, and shows it at the same time.
 * On phones it is no taller than it has to be, so that Auto adjust can be reached without scrolling.
 */
export function PairHero({ text, background }: { text: Hex; background: Hex }) {
  return (
    <section aria-label="Preview" data-sample style={{ color: text }}
      className="flex flex-col justify-end pt-3 pb-7 sm:min-h-[min(17rem,44svh)] sm:pt-6 sm:pb-8">
      <p className="text-[clamp(1.75rem,9vw,4rem)] leading-[1.05] font-bold tracking-[-0.035em]">Can you read this?</p>
      <p className="mt-3 max-w-[60ch] text-sm text-balance sm:text-base">
        Good contrast keeps text clear for everyone: in bright sun, on an old screen or with tired eyes.
      </p>
      <div className="mt-4 flex flex-wrap items-center gap-3 text-sm font-medium">
        <span className="rounded-full px-5 py-2.5" style={{ background: text, color: background }}>Filled button</span>
        <span className="rounded-full border-[1.5px] border-current px-5 py-2">Button</span>
        <svg aria-hidden="true" viewBox="0 0 24 24" className="size-7" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round">
          <path d="M12 3l2.8 5.7 6.2.9-4.5 4.4 1.1 6.200L12 17.300l-5.600 2.900 1.100-6.200L3 9.600l6.200-.900z" />
        </svg>
      </div>
    </section>
  )
}
