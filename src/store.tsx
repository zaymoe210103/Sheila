import { createContext, useContext, useEffect, useState, type ComponentProps, type ReactNode } from 'react'
import { copy, type Key, type Locale, type Product } from './catalog'

export type Line = { id: number; color: number; size: string; qty: number }
export type User = { name: string; email: string; photo?: string }
export type Address = { id: string; name: string; address: string; phone1: string; phone2: string; main: boolean }
export const lineKey = (a: Line) => `${a.id}:${a.color}:${a.size}`
export const read = <T,>(key: string, fallback: T): T => { try { return JSON.parse(localStorage.getItem(`sheila.${key}`) ?? 'null') ?? fallback } catch { return fallback } }
export function useStored<T>(key: string, initial: T) {
  const [value, set] = useState(() => read(key, initial))
  useEffect(() => { try { localStorage.setItem(`sheila.${key}`, JSON.stringify(value)) } catch { /* Storage is optional. */ } }, [key, value])
  return [value, set] as const
}
export type Store = {
  locale: Locale; setLocale: (x: Locale) => void; path: string; query: string; go: (url: string, replace?: boolean, keepScroll?: boolean) => void
  user: User | null; setUser: (user: User | null, remember?: boolean) => void
  cart: Line[]; setCart: React.Dispatch<React.SetStateAction<Line[]>>
  wish: number[]; toggleWish: (p: Product) => void
  addr: Address[]; setAddr: React.Dispatch<React.SetStateAction<Address[]>>
  notice: (key: Key) => void; quick: (p: Product, color: number) => void
}
export const Context = createContext<Store | null>(null)
export const useStore = () => useContext(Context)!
export const useT = () => {
  const { locale } = useStore()
  return (key: Key, values: Record<string, string | number> = {}) => (copy[key][locale] || copy[key].en).replace(/\{(\w+)\}/g, (_, name: string) => String(values[name] ?? ''))
}

const icons = {
  search: 'M21 21l-4.4-4.4M18.5 10.5a8 8 0 1 1-16 0 8 8 0 0 1 16 0Z', heart: 'M20.8 8.6c0 4.3-8.8 9.9-8.8 9.9s-8.8-5.6-8.8-9.9A4.4 4.4 0 0 1 12 7a4.4 4.4 0 0 1 8.8 1.6Z',
  bag: 'M5 7h14l1.5 14h-17L5 7Zm4 2V6a3 3 0 0 1 6 0v3', user: 'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2m12-13a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z',
  left: 'm14.5 5-7 7 7 7', right: 'm9.5 5 7 7-7 7', arrow: 'M3 12h17m-6-6 6 6-6 6', down: 'm6 9 6 6 6-6', close: 'm6 6 12 12M18 6 6 18', menu: 'M3 6h18M3 12h18M3 18h18',
  plus: 'M12 5v14M5 12h14', minus: 'M5 12h14', chat: 'M21 11.5a8.5 8.5 0 1 1-4.5-7.5 8.5 8.5 0 0 1 4.5 7.5ZM7 18.5l-3.5 2 1-4', check: 'm5 12 4 4L19 6', filter: 'M3 6h18M6 12h12m-9 6h6', pin: 'M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Zm-4.5 0a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0Z',
}
export type IconName = keyof typeof icons
export function Icon({ name, className = '', fill = false }: { name: IconName; className?: string; fill?: boolean }) {
  return <svg aria-hidden="true" className={`size-5 shrink-0 ${className}`} viewBox="0 0 24 24" fill={fill ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" strokeLinejoin="round"><path d={icons[name]} /></svg>
}
export const container = 'mx-auto w-full max-w-[1440px] px-4 sm:px-8 xl:px-12'
export const button = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-sm bg-ink px-5 py-2.5 text-center text-sm font-semibold text-white transition-colors hover:bg-[#4e4148] disabled:cursor-not-allowed disabled:bg-[#665e64]'
export const outline = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-sm border border-ink/30 px-4 py-2 text-center text-sm font-semibold transition-colors hover:bg-paper disabled:cursor-not-allowed disabled:text-muted'
export const input = 'w-full min-w-0 rounded-sm border border-[#92898e] bg-white px-3 py-2.5 text-sm text-ink placeholder:text-muted'
export const iconBox = 'inline-grid min-h-11 min-w-11 shrink-0 place-items-center rounded-sm hover:bg-ink/5'
export const title = 'font-editorial text-[clamp(2.5rem,5vw,3.75rem)] font-semibold leading-[1.02] tracking-[-0.025em]'
export function Link({ href, onClick, ...props }: ComponentProps<'a'> & { href: string }) {
  const { go } = useStore()
  return <a {...props} href={href} onClick={e => {
    onClick?.(e)
    if (!e.defaultPrevented && e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) { e.preventDefault(); go(href) }
  }} />
}
export function IconButton({ name, label, className = '', fill, ...props }: ComponentProps<'button'> & { name: IconName; label: string; fill?: boolean }) {
  return <button type="button" aria-label={label} title={label} className={`${iconBox} ${className}`} {...props}><Icon name={name} fill={fill} /></button>
}
export function Photo({ src, alt, className = '', eager = false }: { src: string; alt: string; className?: string; eager?: boolean }) {
  return <PhotoSource key={src} src={src} alt={alt} className={className} eager={eager} />
}
function PhotoSource({ src, alt, className, eager }: { src: string; alt: string; className: string; eager: boolean }) {
  const [failed, set] = useState(false)
  const t = useT()
  return failed ? <div className={`grid place-items-center bg-warm p-3 text-center text-sm text-ink ${className}`}>{t('imageUnavailable')}</div> : <img src={src} alt={alt} className={className} loading={eager ? 'eager' : 'lazy'} onError={() => set(true)} />
}
export function Modal({ label, onClose, children, wide = false }: { label: string; onClose: () => void; children: ReactNode; wide?: boolean }) {
  const [el, set] = useState<HTMLDialogElement | null>(null)
  const t = useT()
  useEffect(() => { if (el && !el.open) el.showModal(); return () => { if (el?.open) el.close() } }, [el])
  return <dialog ref={set} aria-label={label} onCancel={e => { e.preventDefault(); onClose() }} onClick={e => { if (e.target === e.currentTarget) { const r = e.currentTarget.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) onClose() } }} className={`fixed inset-0 m-auto max-h-[88dvh] w-[calc(100%-2rem)] overflow-auto rounded-xl bg-white p-5 text-ink sm:p-7 ${wide ? 'max-w-3xl' : 'max-w-lg'}`}>
    <div className="mb-4 flex items-start justify-between gap-3"><h2 className="font-editorial text-3xl font-semibold">{label}</h2><IconButton name="close" label={t('close')} onClick={onClose} /></div>{label !== t('menu') && <div className="mb-3"><Language /></div>}{children}
  </dialog>
}
export function Language() {
  const { locale, setLocale } = useStore()
  const t = useT()
  return <div className="flex shrink-0 items-center gap-1 text-sm" role="group" aria-label={t('language')}><button type="button" aria-pressed={locale === 'en'} onClick={() => setLocale('en')} lang="en" aria-label="English" className={`min-h-11 min-w-11 ${locale === 'en' ? 'font-bold text-mark underline decoration-[#ff00fe] underline-offset-4' : 'text-muted'}`}>EN</button><span className="text-muted" aria-hidden="true">|</span><button type="button" aria-pressed={locale === 'my'} onClick={() => setLocale('my')} lang="my" className={`min-h-11 min-w-11 px-1 font-['Noto_Sans_Myanmar'] ${locale === 'my' ? 'font-bold text-mark underline decoration-[#ff00fe] underline-offset-4' : 'text-muted'}`}>မြန်မာ</button></div>
}
export function Crumb({ label, middle }: { label: string; middle?: { href: string; label: string } }) {
  const t = useT()
  return <div className="mb-5 flex flex-wrap items-center gap-2 text-sm text-muted"><Link className="inline-flex min-h-11 items-center hover:underline" href="/">{t('home')}</Link><Icon name="right" className="!size-3" />{middle && <><Link className="inline-flex min-h-11 items-center hover:underline" href={middle.href}>{middle.label}</Link><Icon name="right" className="!size-3" /></>}<span aria-current="page">{label}</span></div>
}
export function Empty({ label, children, icon = 'bag' }: { label: string; children?: ReactNode; icon?: IconName }) {
  return <div className="grid justify-items-center gap-5 rounded-sm bg-paper px-4 py-16 text-center"><Icon name={icon} className="!size-8" /><p className="font-editorial text-3xl font-semibold">{label}</p>{children}</div>
}
