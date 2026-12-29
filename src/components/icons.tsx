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

/** The app's mark, the same eyedropper as the app icon. The tube is filled in the text colour. */
export const DropperIcon = (props: Props) => (
  <Icon {...props}>
    <g transform="rotate(45 12 12)">
      <path fill="currentColor" d="M10 5.750V3.250a2 2 0 0 1 4 0v2.500z" />
      <path strokeWidth="2.250" d="M7.750 7.250h8.500" />
      <path d="M9.250 8.500v8.250c0 1.500 1.500 2 2 3.500l.75 2 .75-2c.5-1.500 2-2 2-3.500V8.500" />
      <path fill="currentColor" stroke="none" d="M9.250 13h5.500v3.750c0 1.500-1.500 2-2 3.500l-.75 2-.75-2c-.5-1.500-2-2-2-3.500z" />
    </g>
  </Icon>
)
export const CupIcon = (props: Props) => (
  <Icon {...props}>
    <path d="M4.75 9h11.5v5.250a4.500 4.500 0 0 1-4.500 4.500h-2.500a4.500 4.500 0 0 1-4.500-4.500z" />
    <path d="M16.250 10.500h1.250a2.500 2.500 0 0 1 0 5h-1.400M8.500 3.750v2M12.500 3.750v2" />
  </Icon>
)
export const DropIcon = ({ filled, ...props }: TabProps) => (
  <Icon {...props} fill={filled ? 'currentColor' : 'none'}><path d="M12 3.25s6.25 6.4 6.25 10.9a6.25 6.25 0 0 1-12.5 0c0-4.500 6.250-10.900 6.250-10.900z" /></Icon>
)
export const ContrastIcon = ({ filled, ...props }: TabProps) => filled ? (
  <Icon {...props} fill="currentColor" stroke="none"><path fillRule="evenodd" d="M12 2.875a9.125 9.125 0 1 0 0 18.250 9.125 9.125 0 0 0 0-18.250zM12 6.250a5.750 5.750 0 0 0 0 11.500z" /></Icon>
) : (
  <Icon {...props}><circle cx="12" cy="12" r="8.250" /><path fill="currentColor" stroke="none" d="M12 6.250a5.750 5.750 0 0 1 0 11.500z" /></Icon>
)
export const ImageIcon = ({ filled, ...props }: TabProps) => filled ? (
  <Icon {...props} fill="currentColor" stroke="none">
    <path fillRule="evenodd" d="M2.875 15.3V8.25A3.875 3.875 0 0 1 6.75 4.375h10.5a3.875 3.875 0 0 1 3.875 3.875v6.88l-4.09-3.93a2.475 2.475 0 0 0-3.46.04l-2.4 2.4-1.14-1.03a2.475 2.475 0 0 0-3.09-.19zM8.375 7.375a1.75 1.75 0 1 0 0 3.5 1.75 1.75 0 0 0 0-3.5z" />
    <path d="M3.17 17.23l4.79-3.38a.725.725 0 0 1 .9.06l2.37 2.15 3.58-3.58a.725.725 0 0 1 1.02-.01l4.99 4.79a3.875 3.875 0 0 1-3.57 2.365H6.75a3.875 3.875 0 0 1-3.58-2.395z" />
  </Icon>
) : (
  <Icon {...props}>
    <rect x="3.75" y="5.25" width="16.5" height="13.5" rx="3" />
    <circle cx="8.375" cy="9.125" r="1.625" fill="currentColor" stroke="none" />
    <path d="M4 15.58l3.45-2.44a1.6 1.6 0 0 1 2 .12l1.75 1.59 2.99-2.99a1.6 1.6 0 0 1 2.24-.02l3.57 3.42" />
  </Icon>
)
export const GradientIcon = ({ filled, ...props }: TabProps) => (
  <Icon {...props}>
    <rect x="3.750" y="5.250" width="16.500" height="13.500" rx="3" />
    {filled ? (
      <g fill="currentColor" stroke="none"><path d="M6.750 5.250H9.500v13.500H6.750a3 3 0 0 1-3-3v-7.500a3 3 0 0 1 3-3z" /><path opacity="0.6" d="M9.500 5.250h3v13.500h-3z" /><path opacity="0.3" d="M12.500 5.250h3v13.500h-3z" /></g>
    ) : (
      <><path strokeWidth="2.750" d="M8 9v6" /><path strokeWidth="1.750" d="M12 9v6" /><path strokeWidth="1" d="M15.750 9v6" /></>
    )}
  </Icon>
)
export const ToolsIcon = ({ filled, ...props }: TabProps) => (
  <Icon {...props}>
    <path d="M3.750 8h6M16.250 8h4M3.750 16h4M14.250 16h6" />
    <g fill={filled ? 'currentColor' : 'none'}><circle cx="13" cy="8" r="2.750" /><circle cx="11" cy="16" r="2.750" /></g>
  </Icon>
)
export const BookIcon = ({ filled, ...props }: TabProps) => filled ? (
  <Icon {...props} fill="currentColor" stroke="none">
    <path d="M7 2.875h10.750A1.375 1.375 0 0 1 19.125 4.250v11.250H7c-.8 0-1.500.2-2.125.6V5A2.125 2.125 0 0 1 7 2.875z" />
    <path d="M7 17.250h12.125v2.500a1.375 1.375 0 0 1-1.375 1.375H7a1.937 1.937 0 0 1 0-3.875z" />
  </Icon>
) : (
  <Icon {...props}><path d="M18.250 16.250V3.750H7.250a2 2 0 0 0-2 2v12.500a2 2 0 0 0 2 2h11v-4h-11a2 2 0 0 0-2 2" /></Icon>
)
export const LinkIcon = (props: Props) => (
  <Icon {...props}><path d="M10 14a4 4 0 0 0 5.660 0l3.200-3.200a4 4 0 0 0-5.660-5.660L12 6.350M14 10a4 4 0 0 0-5.660 0l-3.200 3.200a4 4 0 0 0 5.660 5.660L12 17.650" /></Icon>
)
export const MenuIcon = (props: Props) => <Icon {...props}><path d="M4.500 7h15M4.500 12h15M4.500 17h15" /></Icon>
export const HelpIcon = (props: Props) => <Icon {...props}><circle cx="12" cy="12" r="8.250" /><path d="M9.750 9.750a2.250 2.250 0 1 1 3.400 1.950c-.700.400-1.150.900-1.150 1.700M12 16.250v.010" /></Icon>
export const CodeIcon = (props: Props) => <Icon {...props}><path d="M7.750 7.500 3.250 12l4.500 4.500M16.250 7.500l4.500 4.500-4.500 4.500M13.750 5l-3.500 14" /></Icon>
export const CopyIcon = (props: Props) => (
  <Icon {...props}><rect x="8.750" y="8.750" width="11" height="11" rx="2.750" /><path d="M15.250 8.750V7A2.750 2.750 0 0 0 12.500 4.250H7A2.750 2.750 0 0 0 4.250 7v5.500A2.750 2.750 0 0 0 7 15.250h1.750" /></Icon>
)
export const CheckIcon = (props: Props) => <Icon strokeWidth="2.250" {...props}><path d="M5 12.750 9.750 17.500 19 7" /></Icon>
export const PlusIcon = (props: Props) => <Icon strokeWidth="2.250" {...props}><path d="M12 5.500v13M5.500 12h13" /></Icon>
export const CrossIcon = (props: Props) => <Icon strokeWidth="2.250" {...props}><path d="m6.500 6.500 11 11M17.500 6.500l-11 11" /></Icon>
export const WarnIcon = (props: Props) => <Icon strokeWidth="2" {...props}><circle cx="12" cy="12" r="8" /><path d="M12 8v4.500M12 15.750v.010" /></Icon>
export const SwapIcon = (props: Props) => <Icon {...props}><path d="M5 8.500h13M14.500 5 18 8.500 14.500 12M19 15.500H6M9.500 12 6 15.500 9.500 19" /></Icon>
export const ResetIcon = (props: Props) => <Icon {...props}><path d="M4.750 4.750v4.500h4.500M5.250 9a7.500 7.500 0 1 1-.6 4.500" /></Icon>
export const ShuffleIcon = (props: Props) => <Icon {...props}><path d="M4 7.500h2.500c4.500 0 6 9 10.500 9h3M4 16.500h2.500c1.600 0 2.800-1.100 3.800-2.600M13.200 10.100c1-1.500 2.200-2.600 3.800-2.600h3M17.250 4.750 20 7.500l-2.750 2.750M17.250 13.750 20 16.500l-2.750 2.750" /></Icon>
export const SearchIcon = (props: Props) => <Icon {...props}><circle cx="10.750" cy="10.750" r="6" /><path d="m15.250 15.250 4.500 4.500" /></Icon>
export const ChevronIcon = (props: Props) => <Icon {...props}><path d="m9.500 6 6 6-6 6" /></Icon>
