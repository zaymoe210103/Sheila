import { useEffect, useRef, useState } from 'react'
import { brands, categories, faq, match, products, type Key } from './catalog'
import { Accord, Price } from './Shopping'
import { Fields } from './Commerce'
import { button, container, Crumb, Icon, IconButton, iconBox, input, Language, Link, Modal, outline, Photo, title, useStore, useT } from './store'

const nav = [{ key: 'home', href: '/' }, { key: 'products', href: '/shop' }, { key: 'brands', href: '/shop?brand=sheila-atelier' }, { key: 'sale', href: '/shop?sale=true' }, { key: 'contact', href: '/contact' }] as const
type Menu = 'products' | 'brands' | 'sale'
function Wordmark() {
  return <Link className="inline-flex min-h-11 items-center gap-[3px] font-editorial text-[2.65rem] leading-none font-bold tracking-[-.075em]" href="/" lang="en">Sheila<span aria-hidden="true" className="mt-[.48em] size-[5px] rounded-full bg-[#ff00fe]" /></Link>
}
function MenuContent({ kind, close }: { kind: Menu; close: () => void }) {
  const t = useT(), { locale } = useStore()
  const groups = kind === 'brands' ? brands.map(b => ({ label: b.name, href: `/shop?brand=${b.id}`, items: products.filter(p => p.brand.id === b.id).slice(0, 3) })) :
    Object.entries(categories).flatMap(([key, value]) => {
      const items = products.filter(p => p.category === key && (kind !== 'sale' || p.sale))
      return items.length ? [{ label: value[locale], href: `/shop?${kind === 'sale' ? 'sale=true&' : ''}category=${key}`, items: items.slice(0, 2) }] : []
    })
  return <div><Link href={kind === 'sale' ? '/shop?sale=true' : '/shop'} onClick={close} className="inline-flex min-h-11 items-center gap-2 text-sm font-bold text-mark">{t(kind === 'sale' ? 'shopSale' : 'allProducts')} <Icon name="arrow" /></Link><div className="grid grid-cols-1 gap-x-5 gap-y-2 min-[415px]:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5">{groups.map(g => <div key={g.href} className="border-t border-line pt-1"><Link href={g.href} onClick={close} className="flex min-h-11 items-center font-bold hover:text-mark">{g.label}</Link>{g.items.map(p => <Link key={p.id} href={`/products/${p.slug}`} onClick={close} className="flex min-h-11 items-center text-sm text-muted hover:text-mark">{p.name}</Link>)}</div>)}</div></div>
}
function SearchPanel({ close }: { close: () => void }) {
  const t = useT(), { go, locale, query } = useStore()
  const [value, set] = useState(new URLSearchParams(query).get('q') ?? '')
  const results = value.trim() ? products.filter(p => match(p, value)).slice(0, 5) : []
  const href = `/shop${value.trim() ? `?q=${encodeURIComponent(value.trim())}` : ''}`
  const list = useRef<HTMLDivElement>(null)
  return <Modal label={t('search')} onClose={close}><form className="flex flex-wrap gap-2" onSubmit={e => { e.preventDefault(); close(); go(href) }}><input autoFocus className={`${input} flex-1`} type="search" aria-label={t('search')} placeholder={t('searchHint')} value={value} onChange={e => set(e.target.value)} onKeyDown={e => { if (e.key === 'ArrowDown') { e.preventDefault(); list.current?.querySelector('a')?.focus() } }} /><button className={button} type="submit"><Icon name="search" /><span className="sr-only">{t('search')}</span></button></form>
    <div ref={list} className="mt-3" onKeyDown={e => { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { const nodes = Array.from(e.currentTarget.querySelectorAll('a')); const i = nodes.indexOf(document.activeElement as HTMLAnchorElement); const next = i + (e.key === 'ArrowDown' ? 1 : -1); if (nodes[next]) { e.preventDefault(); nodes[next].focus() } } }}>
      {results.map(p => <Link key={p.id} onClick={close} href={`/products/${p.slug}`} className="grid grid-cols-[48px_minmax(0,1fr)] gap-3 border-b border-line p-2 hover:bg-paper"><Photo src={p.colors[0].photo} alt="" className="aspect-[3/4] w-full object-cover" /><span><strong>{p.name}</strong><span className="block text-sm text-muted">{p.brand.name} · {p.short[locale]}</span><Price p={p} /></span></Link>)}
      {value.trim() && !results.length && <p className="p-3 text-sm" aria-live="polite">{t('noResults')}</p>}
      <Link onClick={close} href={href} className="mt-2 inline-flex min-h-11 items-center gap-2 text-sm font-bold text-mark">{t('allResults')} <Icon name="arrow" /></Link>
    </div>
  </Modal>
}
export function Header() {
  const t = useT(), { path, query, cart } = useStore()
  const [menu, setMenu] = useState<Menu | null>(null), [mobile, setMobile] = useState(false), [search, setSearch] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined), navRef = useRef<HTMLElement>(null)
  const lastMenuButton = useRef<HTMLButtonElement | null>(null)
  const close = () => { clearTimeout(timer.current); setMenu(null) }
  useEffect(() => {
    const outside = (e: PointerEvent) => { if (!navRef.current?.contains(e.target as Node)) setMenu(null) }
    document.addEventListener('pointerdown', outside)
    return () => document.removeEventListener('pointerdown', outside)
  }, [])
  const count = cart.reduce((acc, line) => acc + line.qty, 0)
  const shop = new URLSearchParams(query)
  const active = (k: Key) => k === 'home' ? path === '/' : k === 'contact' ? path === '/contact' : path === '/shop' && (k === 'sale' ? shop.has('sale') : k === 'brands' ? shop.has('brand') && !shop.has('sale') : !shop.has('brand') && !shop.has('sale'))
  return <>
    <div className="bg-ink px-3 text-center text-sm text-white"><Link href="/shop?new=true" className="inline-flex min-h-11 flex-wrap items-center justify-center gap-x-2 py-2"><span aria-hidden="true" className="text-[#ff80e3]">✦</span>{t('announcement')}<span className="hidden text-[#e9c9dd] sm:inline">·</span><span className="hidden underline decoration-white/70 underline-offset-4 sm:inline">{t('discover')}</span><Icon name="arrow" className="!size-4" /></Link></div>
    <header className="sticky top-0 z-30 border-b border-line bg-white">
      <div className={`${container} relative flex min-h-[68px] items-center justify-between gap-0 sm:min-h-[74px] sm:gap-4`}>
        <div className="flex items-center gap-1"><IconButton name="menu" label={t('menu')} onClick={() => setMobile(true)} className="-ml-2 lg:hidden" /><Wordmark /></div>
        <nav ref={navRef} className="hidden self-stretch lg:flex lg:items-center lg:gap-4 xl:gap-6" onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget as Node)) close() }} onKeyDown={e => { if (e.key === 'Escape' && menu) { e.preventDefault(); lastMenuButton.current?.focus(); close() } }}>
          {nav.map(n => {
            const base = `relative inline-flex min-h-11 items-center gap-1 text-sm font-semibold hover:text-mark ${active(n.key) ? 'text-mark after:absolute after:inset-x-0 after:bottom-1 after:h-0.5 after:bg-[#ff00fe]' : ''}`
            return n.key === 'home' || n.key === 'contact' ? <Link key={n.key} href={n.href} aria-current={active(n.key) ? 'page' : undefined} className={base} onClick={close}>{t(n.key)}</Link> :
              <div key={n.key} className="flex h-full items-center" onPointerEnter={e => { if (e.pointerType === 'mouse') { clearTimeout(timer.current); setMenu(n.key as Menu) } }} onPointerLeave={() => { timer.current = setTimeout(close, 200) }}>
                <button type="button" className={base} aria-expanded={menu === n.key} aria-controls={`menu-${n.key}`} onFocus={e => { lastMenuButton.current = e.currentTarget }} onClick={() => { clearTimeout(timer.current); setMenu(m => m === n.key ? null : n.key as Menu) }} onKeyDown={e => { if (e.key === 'ArrowDown') { e.preventDefault(); setMenu(n.key as Menu); requestAnimationFrame(() => document.querySelector<HTMLAnchorElement>(`#menu-${n.key} a`)?.focus()) } }}>{t(n.key)} <Icon name="down" className="!size-3" /></button>
                {menu === n.key && <div id={`menu-${n.key}`} className="absolute inset-x-8 top-full max-h-[72dvh] overflow-auto rounded-b-md border border-line bg-white p-5 shadow-lg xl:inset-x-12"><MenuContent kind={menu} close={close} /></div>}
              </div>
          })}
        </nav>
        <div className="flex items-center gap-0"><div className="hidden sm:block"><Language /></div><span className="mx-2 hidden h-5 w-px bg-line sm:block" /><button type="button" onClick={() => setSearch(true)} className="hidden min-h-11 items-center gap-2 px-3 text-sm hover:bg-paper sm:flex"><Icon name="search" />{t('search')}</button><IconButton name="search" label={t('search')} onClick={() => setSearch(true)} className="sm:hidden" />
          <Link href="/profile/wishlist" aria-label={t('wishlist')} title={t('wishlist')} className={`${iconBox} !hidden sm:!inline-grid`}><Icon name="heart" /></Link>
          <Link href="/profile" aria-label={t('account')} title={t('account')} className={`${iconBox} !hidden min-[395px]:!inline-grid`}><Icon name="user" /></Link>
          <Link href="/cart" aria-label={`${t('bag')} (${count})`} title={t('bag')} className={`relative ${iconBox}`}><Icon name="bag" /><span className="absolute top-0 right-0 grid min-h-[17px] min-w-[17px] place-items-center rounded-full bg-[#f8ddef] px-1 text-xs leading-4 font-bold text-mark">{count}</span></Link>
        </div>
      </div>
    </header>
    {search && <SearchPanel close={() => setSearch(false)} />}
    {mobile && <Modal label={t('menu')} onClose={() => setMobile(false)}><Language /><nav className="grid"><Link className="flex min-h-11 items-center border-b border-line font-semibold" href="/" onClick={() => setMobile(false)}>{t('home')}</Link>{(['products','brands','sale'] as const).map(n => <Accord key={n} heading={t(n)}><MenuContent kind={n} close={() => setMobile(false)} /></Accord>)}{(['contact','wishlist','account'] as const).map((k, i) => <Link key={k} href={['/contact','/profile/wishlist','/profile'][i]} onClick={() => setMobile(false)} className="flex min-h-11 items-center border-b border-line font-semibold">{t(k)}</Link>)}</nav></Modal>}
  </>
}
export function Footer() {
  const t = useT()
  return <footer className="border-t border-line bg-paper"><div className={`${container} grid gap-8 py-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr] lg:py-13`}>
    <div><Wordmark /><p className="mt-2 font-editorial text-xl font-semibold" lang="en">Lady's Life, Lady's Choice</p><p className="mt-3 max-w-xs text-sm text-muted">{t('footerAbout')}</p></div>
    <section><h2 className="mb-1 font-semibold">{t('quickLinks')}</h2><div className="grid grid-cols-2">{[...nav, { key: 'faq' as const, href: '/faq' }].map(n => <Link key={n.key} className="flex min-h-11 items-center text-sm text-muted hover:underline" href={n.href}>{t(n.key)}</Link>)}</div></section>
    <section><h2 className="mb-3 font-semibold">{t('contact')}</h2><dl className="grid gap-2 text-sm text-muted">{(['email','phone','location'] as const).map(k => <div key={k}><dt className="font-semibold">{t(k)}</dt><dd>{t('coming')}</dd></div>)}</dl></section>
    <section><h2 className="mb-3 font-semibold">{t('socials')}</h2><p className="text-sm text-muted">Facebook · TikTok · Telegram</p><p className="mt-1 text-sm text-muted">{t('coming')}</p></section>
  </div><div className="border-t border-line"><div className={`${container} flex flex-wrap justify-between gap-x-3 gap-y-2 py-5 pr-22 text-sm text-muted`}>{t('copyright')}<span>{t('demo')}</span></div></div></footer>
}
export function Contact() {
  const t = useT(), { notice } = useStore()
  return <main className={`${container} pt-4 pb-16`}><Crumb label={t('contact')} /><div className="mb-8 rounded-sm bg-warm px-6 py-10 sm:px-9"><h1 className={title}>{t('contact')}</h1><p className="mt-3 text-muted">{t('contactIntro')}</p></div>
    <div className="grid gap-8 lg:grid-cols-2"><section><div className="grid gap-3 min-[400px]:grid-cols-2">{(['location','phone','email','hours','socials'] as const).map(k => <div key={k} className="rounded-sm border border-line p-4"><h2 className="font-semibold">{t(k)}</h2><p className="text-sm text-muted">{t('coming')}</p>{k === 'socials' && <p className="text-sm text-muted">Facebook · TikTok · Telegram</p>}</div>)}</div><div className="mt-4 grid min-h-40 place-content-center justify-items-center gap-2 rounded-sm bg-warm p-4 text-center"><Icon name="pin" /><p className="text-sm text-muted">{t('map')}</p></div><div className="mt-5"><h2 className="font-editorial text-3xl font-semibold">{t('help')}</h2><p className="text-muted">{t('noAgent')}</p><Link href="/faq" className={`${outline} mt-3`}>{t('faq')}</Link></div></section>
      <section className="rounded-sm border border-line p-5 sm:p-7"><h2 className="mb-5 font-editorial text-3xl font-semibold">{t('message')}</h2><Fields specs={[{key:'name'},{key:'email',type:'email'},{key:'phone',type:'tel',optional:true},{key:'subject',options:['products','orders','delivery','returns']},{key:'message',textarea:true}]} submit="send" onSubmit={(_, form) => { form.reset(); notice('sent') }} /></section>
    </div></main>
}
export function Faq() {
  const t = useT(), { locale } = useStore()
  return <main className={`${container} pt-4 pb-16`}><Crumb label={t('faq')} /><div className="mx-auto max-w-3xl"><h1 className={title}>{t('faq')}</h1><p className="my-5 text-muted">{t('sample')}</p><div className="grid gap-6">{faq.map(f => <section key={f.group}><h2 className="text-sm font-bold text-mark">{t(f.group)}</h2><Accord heading={f.q[locale]}>{f.a[locale]}</Accord></section>)}</div></div></main>
}
type Message = { text: string } | { question: number } | { reply: number } | { key: Key }
export function Support() {
  const t = useT(), { locale } = useStore()
  const [open, setOpen] = useState(false), [mode, setMode] = useState<'ai' | 'human'>('ai'), [text, setText] = useState({ ai: '', human: '' })
  const [messages, setMessages] = useState<{ ai: Message[]; human: Message[] }>({ ai: [], human: [] })
  const tail = useRef<HTMLDivElement>(null)
  useEffect(() => { if (open && messages[mode].length && tail.current) tail.current.scrollIntoView({ block: 'nearest' }) }, [messages, open, mode])
  const append = (...msgs: Message[]) => setMessages(m => ({ ...m, [mode]: [...m[mode], ...msgs] }))
  return <><button type="button" aria-label={t('support')} title={t('support')} aria-expanded={open} onClick={() => setOpen(true)} className="fixed right-4 bottom-4 z-40 grid size-13 place-items-center rounded-full bg-ink text-white shadow-md hover:bg-mark sm:right-7 sm:bottom-6"><Icon name="chat" className="!size-6" /></button>
  {open && <Modal label={t('support')} onClose={() => setOpen(false)}><div className="mb-4 flex flex-wrap gap-2" role="group" aria-label={t('support')}>{(['ai','human'] as const).map(m => <button key={m} type="button" aria-pressed={mode === m} className={mode === m ? button : outline} onClick={() => setMode(m)}>{t(m)}</button>)}</div><div className="max-h-[40dvh] overflow-auto rounded-sm bg-paper p-3"><p className="text-sm text-muted">{t(mode === 'ai' ? 'scripted' : 'noAgent')}</p>
  {mode === 'ai' && <div className="my-2 flex flex-wrap gap-2">{faq.slice(0,5).map((f,i) => <button key={f.group} className={`${outline} bg-white !text-left`} onClick={() => append({ question: i }, { reply: i })}>{f.q[locale]}</button>)}</div>}
  {mode === 'human' && <Link className="inline-flex min-h-11 items-center text-sm underline" href="/contact" onClick={() => setOpen(false)}>{t('contact')}</Link>}
  <div aria-live="polite">{messages[mode].map((msg,i) => <p key={i} className={`my-2 w-fit max-w-[95%] rounded-sm px-3 py-2 text-sm break-words ${'text' in msg || 'question' in msg ? 'ml-auto bg-warm' : 'border border-line bg-white'}`}>{'text' in msg ? msg.text : 'question' in msg ? faq[msg.question].q[locale] : 'reply' in msg ? faq[msg.reply].a[locale] : t(msg.key)}</p>)}</div><div ref={tail} /></div>
  <form className="mt-3 flex flex-wrap gap-2" onSubmit={e => { e.preventDefault(); if (text[mode].trim()) { append({ text: text[mode] }, { key: mode === 'human' ? 'noAgent' : 'scripted' }); setText(x => ({ ...x, [mode]: '' })) } }}><input aria-label={t('message')} placeholder={t('typeMessage')} className={`${input} flex-1`} value={text[mode]} onChange={e => setText(x => ({ ...x, [mode]: e.target.value }))} /><button className={button} disabled={!text[mode].trim()}>{t('send')}</button></form></Modal>}</>
}
