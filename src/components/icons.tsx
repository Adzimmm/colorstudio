import type { SVGProps } from 'react'

/** Drawn for this app, because Apple's own symbols may not be used on the web. Sized by the text beside it. */
function Icon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"
      aria-hidden="true" {...props} className={`shrink-0 ${props.className ?? 'size-[1.2em]'}`} />
  )
}

type Props = { className?: string }
type TabProps = Props & { filled: boolean }

export const DropIcon = ({ filled, ...props }: TabProps) => (
  <Icon {...props} fill={filled ? 'currentColor' : 'none'}><path d="M12 3.25s6.25 6.4 6.25 10.9a6.25 6.25 0 0 1-12.5 0c0-4.500 6.250-10.900 6.250-10.900z" /></Icon>
)
export const ContrastIcon = ({ filled, ...props }: TabProps) => filled ? (
  <Icon {...props} fill="currentColor" stroke="none"><path fillRule="evenodd" d="M12 2.875a9.125 9.125 0 1 0 0 18.250 9.125 9.125 0 0 0 0-18.250zM12 6.250a5.750 5.750 0 0 0 0 11.500z" /></Icon>
) : (
  <Icon {...props}><circle cx="12" cy="12" r="8.250" /><path fill="currentColor" stroke="none" d="M12 6.250a5.750 5.750 0 0 1 0 11.500z" /></Icon>
)
export const BookIcon = ({ filled, ...props }: TabProps) => filled ? (
  <Icon {...props} fill="currentColor" stroke="none">
    <path d="M7 2.875h10.750A1.375 1.375 0 0 1 19.125 4.250v11.250H7c-.8 0-1.500.2-2.125.6V5A2.125 2.125 0 0 1 7 2.875z" />
    <path d="M7 17.250h12.125v2.500a1.375 1.375 0 0 1-1.375 1.375H7a1.937 1.937 0 0 1 0-3.875z" />
  </Icon>
) : (
  <Icon {...props}><path d="M18.250 16.250V3.750H7.250a2 2 0 0 0-2 2v12.500a2 2 0 0 0 2 2h11v-4h-11a2 2 0 0 0-2 2" /></Icon>
)
export const ShareIcon = (props: Props) => (
  <Icon {...props}><path d="M12 14.250V3.250M8.250 6.750 12 3.250l3.750 3.500M8.250 9.750H7a2 2 0 0 0-2 2v6.750a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6.750a2 2 0 0 0-2-2h-1.250" /></Icon>
)
export const CodeIcon = (props: Props) => <Icon {...props}><path d="M7.750 7.500 3.250 12l4.500 4.500M16.250 7.500l4.500 4.500-4.500 4.500M13.750 5l-3.500 14" /></Icon>
export const CopyIcon = (props: Props) => (
  <Icon {...props}><rect x="8.750" y="8.750" width="11" height="11" rx="2.750" /><path d="M15.250 8.750V7A2.750 2.750 0 0 0 12.500 4.250H7A2.750 2.750 0 0 0 4.250 7v5.500A2.750 2.750 0 0 0 7 15.250h1.750" /></Icon>
)
export const CheckIcon = (props: Props) => <Icon strokeWidth="2.250" {...props}><path d="M5 12.750 9.750 17.500 19 7" /></Icon>
export const CrossIcon = (props: Props) => <Icon strokeWidth="2.250" {...props}><path d="m6.500 6.500 11 11M17.500 6.500l-11 11" /></Icon>
export const WarnIcon = (props: Props) => <Icon strokeWidth="2.250" {...props}><path d="M12 5v8.500M12 18.500v.010" /></Icon>
export const SwapIcon = (props: Props) => <Icon {...props}><path d="M5 8.500h13M14.500 5 18 8.500 14.500 12M19 15.500H6M9.500 12 6 15.500 9.500 19" /></Icon>
export const SearchIcon = (props: Props) => <Icon {...props}><circle cx="10.750" cy="10.750" r="6" /><path d="m15.250 15.250 4.500 4.500" /></Icon>
export const ChevronIcon = (props: Props) => <Icon {...props}><path d="m9.500 6 6 6-6 6" /></Icon>
