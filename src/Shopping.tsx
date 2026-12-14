import { useRef, useState, type ReactNode } from 'react'
import { brands, campaigns, categories, match, money, products, stock, type Category, type Key, type Product } from './catalog'
import { button, container, Crumb, Empty, Icon, IconButton, input, Link, Modal, outline, Photo, title, useStore, useT } from './store'

const productLink = (p: Product) => `/products/${p.slug}`
const galleryPhotos = (variant: Product['colors'][number]) => [variant.photo, variant.detailPhoto]
export const grid = 'grid grid-cols-1 gap-x-4 gap-y-8 min-[350px]:grid-cols-2 md:gap-x-6 lg:grid-cols-4'
export function Price({ p }: { p: Product }) {
  return <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1 text-sm"><strong className={p.sale ? 'text-mark' : ''}>{money(p.price)}</strong>{!!p.original && <s className="text-muted">{money(p.original)}</s>}</div>
}
function Swatches({ p, color, change }: { p: Product; color: number; change: (i: number) => void }) {
  const { locale } = useStore()
  const t = useT()
  return <div className="-ml-1 flex flex-wrap" role="group" aria-label={t('color')}>{p.colors.map((v, i) => <button type="button" key={v.id} aria-pressed={i === color} aria-label={v.label[locale]} title={v.label[locale]} onClick={() => change(i)} className="grid size-11 place-items-center"><span className={`size-5 rounded-full border border-black/20 ${i === color ? 'outline-1 outline-offset-3 outline-ink' : ''}`} style={{ backgroundColor: v.hex }} /></button>)}</div>
}
function useSwipe(change: (delta: number) => void) {
  const start = useRef<number | null>(null)
  return { onTouchStart: (e: React.TouchEvent) => { start.current = e.touches[0].clientX }, onTouchEnd: (e: React.TouchEvent) => { if (start.current !== null) { const d = e.changedTouches[0].clientX - start.current; if (Math.abs(d) > 55) change(d < 0 ? 1 : -1); start.current = null } } }
}
function Gallery({ p, color, photo, setPhoto, detail = false }: { p: Product; color: number; photo: number; setPhoto: (n: number) => void; detail?: boolean }) {
  const t = useT()
  const { locale, wish, toggleWish, quick } = useStore()
  const saved = wish.includes(p.id)
  const variant = p.colors[color]
  const pictures = galleryPhotos(variant)
  const change = (delta: number) => setPhoto((photo + delta + pictures.length) % pictures.length)
  const swipe = useSwipe(change)
  const picture = <Photo src={pictures[photo]} alt={`${p.name} · ${variant.label[locale]}${photo === 1 ? ` · ${t('closeUp')}` : ''}`} className="h-full w-full object-cover" />
  return <div {...swipe} className="group relative isolate aspect-[3/4] overflow-hidden rounded-[4px] bg-warm">
    {detail ? picture : <Link href={productLink(p)} className="absolute inset-0 block">{picture}</Link>}
    {!detail && <>{(p.sale || p.fresh || p.best) && <span className="pointer-events-none absolute top-2 left-2 max-w-[calc(100%-54px)] rounded-sm bg-white px-2 py-1 text-xs font-semibold sm:top-3 sm:left-3">{p.sale ? <span className="text-mark">−{Math.round((1 - p.price / p.original) * 100)}%</span> : p.fresh ? t('badgeNew') : t('badgeBest')}</span>}<IconButton name="heart" fill={saved} aria-pressed={saved} label={t(saved ? 'removeWish' : 'saveWish')} className={`absolute top-1 right-1 !rounded-full bg-white/95 hover:!bg-white ${saved ? 'text-mark' : 'text-ink'}`} onClick={() => toggleWish(p)} /><IconButton name="bag" label={t('quick')} onClick={() => quick(p, color)} className="absolute right-1 bottom-1 !rounded-full bg-white/95 hover:!bg-white" /></>}
    <div className={`pointer-events-none absolute inset-x-1 top-1/2 flex -translate-y-1/2 justify-between ${detail ? '' : '[@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:opacity-100 [@media(hover:hover)]:group-focus-within:opacity-100'}`}>
      {([-1, 1] as const).map(d => <IconButton key={d} name={d < 0 ? 'left' : 'right'} label={t(d < 0 ? 'previous' : 'next')} onClick={() => change(d)} className="pointer-events-auto !rounded-full bg-white/95 hover:!bg-white" />)}
    </div>
    <span className={`pointer-events-none absolute bottom-3 rounded-sm bg-white px-2 py-1 text-xs ${detail ? 'right-3' : 'left-3'}`} aria-live="polite" aria-atomic="true">{photo + 1} / {pictures.length}</span>
  </div>
}
export function ProductCard({ p }: { p: Product }) {
  const { locale } = useStore()
  const [color, setColor] = useState(0), [photo, setPhoto] = useState(0)
  return <article className="min-w-0">
    <Gallery p={p} color={color} photo={photo} setPhoto={setPhoto} />
    <div className="mt-3 grid gap-1"><p className="text-sm text-muted">{p.brand.name}</p><Link href={productLink(p)} className="font-semibold hover:underline">{p.name}</Link><p className="line-clamp-2 text-sm text-muted">{p.short[locale]}</p><Price p={p} /></div>
    <Swatches p={p} color={color} change={i => { setColor(i); setPhoto(0) }} />
  </article>
}
export function ProductGrid({ items }: { items: Product[] }) { return <div className={grid}>{items.map(p => <ProductCard key={p.id} p={p} />)}</div> }

function SectionHead({ tag, heading, intro, href }: { tag?: Key; heading: Key; intro: Key; href?: string }) {
  const t = useT()
  return <div className="relative mb-7 grid justify-items-center gap-2 text-center sm:mb-9">
    {tag && <div className="flex items-center gap-2 text-sm font-semibold tracking-[.17em] text-mark"><span className="h-px w-5 bg-[#ff00fe]" />{t(tag)}<span className="h-px w-5 bg-[#ff00fe]" /></div>}
    <h2 className="font-editorial text-[clamp(2.5rem,5vw,3.4rem)] font-semibold leading-[1.05] tracking-[-.025em]">{t(heading)}</h2><p className="text-muted">{t(intro)}</p>
    {href && <Link href={href} className="inline-flex min-h-11 items-center gap-2 border-b border-ink text-sm font-semibold hover:text-mark sm:absolute sm:right-0 sm:bottom-0">{t('viewAll')} <Icon name="arrow" className="!size-4" /></Link>}
  </div>
}
export function Home() {
  const t = useT(), { locale } = useStore()
  const [slide, setSlide] = useState(0), [review, setReview] = useState(0)
  const campaign = campaigns[slide]
  const move = (d: number) => setSlide((slide + d + campaigns.length) % campaigns.length)
  const swipe = useSwipe(move)
  const reviews = [
    ['“The linen shirt feels beautifully made. It’s the piece I reach for when I want to look put together without thinking about it.”', 'Amara L.', 'AL'],
    ['“I love pieces that can go from a morning meeting to dinner. The wrap dress does exactly that.”', 'Nora W.', 'NW'],
    ['“The Everyday Tote is quietly elegant, with room for everything I carry.”', 'Sophie T.', 'ST'],
  ]
  return <main>
    <section className={`${container} pt-4 sm:pt-6`} aria-label={t('discover')}>
      <div {...swipe} onKeyDown={e => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); move(e.key === 'ArrowRight' ? 1 : -1) } }} className="relative isolate flex min-h-[540px] items-end overflow-hidden rounded-[5px] bg-[#392e25] text-white sm:min-h-[510px] lg:min-h-[560px]">
        <Photo src={`/sheila/${campaign.image}.webp`} alt="" eager className="absolute inset-0 -z-20 h-full w-full object-cover object-[65%_45%] sm:object-[center_44%]" />
        <div className="absolute inset-0 -z-10 bg-[linear-gradient(0deg,rgba(24,17,13,.92),rgba(24,17,13,.22)_62%,transparent)] sm:bg-[linear-gradient(90deg,rgba(24,17,13,.65),rgba(24,17,13,.18)_55%,transparent_75%)]" />
        <div className="w-full px-6 pt-36 pb-27 sm:max-w-[70%] sm:px-12 sm:pt-18 sm:pb-25 lg:px-17 lg:pb-24">
          <p className="mb-5 flex items-center gap-3 text-sm font-semibold tracking-[.18em] [html:lang(my)_&]:tracking-normal"><span className="h-px w-7 shrink-0 bg-[#ff72db]" />{campaign.tag[locale]}</p>
          <h1 className="mb-4 font-editorial text-[clamp(3.4rem,6.2vw,6rem)] leading-[.82] font-semibold tracking-[-.038em] [html:lang(my)_&]:text-[clamp(1.8rem,4vw,3.25rem)]">{campaign.title[locale]}<br/><em className="font-medium text-[#f5dfcd] [html:lang(my)_&]:not-italic">{campaign.accent[locale]}</em></h1>
          <p className="mt-5 mb-6 max-w-[345px] text-base leading-relaxed text-white">{campaign.text[locale]}</p>
          <Link href={campaign.link} className="inline-flex min-h-12 items-center justify-between gap-4 rounded-sm bg-white px-5 py-3 text-sm font-bold text-ink hover:bg-[#f5dfcd]">{t('discover')} <Icon name="arrow" className="!size-4" /></Link>
        </div>
        <div className="absolute bottom-4 left-6 flex sm:bottom-5 sm:left-12 lg:left-17">{campaigns.map((c, i) => <button key={c.image} type="button" aria-label={t('slide', { count: i + 1 })} aria-pressed={i === slide} onClick={() => setSlide(i)} className="grid h-11 w-11 place-items-center"><span className={`rounded-full ${i === slide ? 'h-1.5 w-6 bg-white' : 'size-1.5 bg-[#dec5b7]'}`} /></button>)}</div>
        <div className="absolute right-4 bottom-16 flex gap-2 sm:right-7 sm:bottom-19"><IconButton name="left" label={t('previous')} onClick={() => move(-1)} className="!rounded-full border border-white/75 bg-black/30 hover:!bg-black/65" /><IconButton name="right" label={t('next')} onClick={() => move(1)} className="!rounded-full border border-white/75 bg-black/30 hover:!bg-black/65" /></div>
      </div>
    </section>
    <section className={`${container} py-14 lg:py-[72px]`}><SectionHead tag="loved" heading="best" intro="bestIntro" href="/shop?sort=best" /><ProductGrid items={products.filter(p => p.best)} /></section>
    <section className={container}><div className="relative isolate overflow-hidden rounded-[4px] bg-[#332c20] text-white"><Photo src="/sheila/accessory.webp" alt="" className="absolute inset-0 -z-20 h-full w-full object-cover object-[65%_50%]" /><div className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(21,18,15,.92),rgba(21,18,15,.55)_68%,transparent)]" /><div className="max-w-xl px-6 py-14 sm:px-12 lg:px-16 lg:py-19"><p className="text-sm font-semibold text-[#f5dfcd]">{t('promo')}</p><h2 className="mt-2 font-editorial text-5xl font-semibold">{t('promoTitle')}</h2><p className="my-3">{t('promoBody')}</p><p className="mb-5 text-sm">{t('promoDate')}</p><Link href="/shop?sale=true" className={`${button} !bg-white !text-ink hover:!bg-warm`}>{t('shopSale')} <Icon name="arrow" /></Link></div></div></section>
    <section className={`${container} py-14 lg:py-[72px]`}><SectionHead heading="new" intro="newIntro" href="/shop?new=true" /><ProductGrid items={products.filter(p => p.fresh).slice(0, 4)} /></section>
    <section className="bg-paper py-14 lg:py-[72px]"><div className={container}><SectionHead heading="featuredBrands" intro="brandIntro" /><div className="grid gap-3 min-[380px]:grid-cols-2 lg:grid-cols-4">{brands.map((b, i) => <Link key={b.id} href={`/shop?brand=${b.id}`} className={`grid min-h-32 place-content-center px-4 text-center font-editorial text-3xl font-semibold hover:underline ${['bg-[#eee6dc]','bg-[#e8e9e1]','bg-[#eee6e7]','bg-[#ebe5e0]'][i]}`} lang="en">{b.name}</Link>)}</div></div></section>
    <section className={`${container} py-14 lg:py-[72px]`}><SectionHead heading="testimonials" intro="testimonialsIntro" /><div className="mx-auto grid max-w-2xl justify-items-center gap-4 rounded-sm border border-line px-5 py-8 text-center"><span className="grid size-12 place-items-center rounded-full bg-warm font-semibold">{reviews[review][2]}</span><div className="text-mark" aria-label="5 / 5">★★★★★</div><blockquote className="font-editorial text-3xl leading-tight" lang="en">{reviews[review][0]}</blockquote><p className="text-sm font-semibold">{reviews[review][1]}</p><div className="flex gap-2"><IconButton name="left" label={t('previous')} onClick={() => setReview((review + 2) % 3)} /><IconButton name="right" label={t('next')} onClick={() => setReview((review + 1) % 3)} /></div></div></section>
  </main>
}

const sorts: Record<string, Key> = { featured: 'featured', newest: 'newest', low: 'lowHigh', high: 'highLow', best: 'best' }
export function Shop() {
  const t = useT(), { locale, query, go } = useStore()
  const [mobile, setMobile] = useState(false)
  const params = new URLSearchParams(query)
  const cats = params.getAll('category'), bs = params.getAll('brand'), sale = params.get('sale') === 'true', fresh = params.get('new') === 'true'
  const q = params.get('q') ?? '', sort = params.get('sort') ?? 'featured'
  const min = Math.max(0, Number(params.get('min')) || 0), max = params.has('max') ? Math.max(min, Number(params.get('max')) || 0) : Infinity
  const update = (k: string, v: string, multi = false, replace = false) => {
    const next = new URLSearchParams(query)
    if (multi) { const vals = next.getAll(k); next.delete(k); for (const val of vals.includes(v) ? vals.filter(x => x !== v) : [...vals, v]) next.append(k, val) }
    else if (v) next.set(k, v); else next.delete(k)
    if (next.has('min') && next.has('max') && Number(next.get('min')) > Number(next.get('max'))) next.set(k === 'min' ? 'max' : 'min', v)
    go(`/shop${next.size ? `?${next}` : ''}`, replace, true)
  }
  const filtered = products.filter(p => (!cats.length || cats.includes(p.category)) && (!bs.length || bs.includes(p.brand.id)) && (!sale || p.sale) && (!fresh || p.fresh) && p.price >= min && p.price <= max && match(p, q))
  if (sort === 'newest') filtered.sort((a, b) => Number(b.fresh) - Number(a.fresh) || b.id - a.id)
  if (sort === 'best') filtered.sort((a, b) => Number(b.best) - Number(a.best) || a.edition - b.edition)
  if (sort === 'low' || sort === 'high') filtered.sort((a, b) => (sort === 'low' ? 1 : -1) * (a.price - b.price))
  const chip = (k: string, v: string) => k === 'category' ? categories[v as Category]?.[locale] ?? v : k === 'brand' ? brands.find(b => b.id === v)?.name ?? v : k === 'sale' ? t('sale') : k === 'new' ? t('new') : k === 'min' || k === 'max' ? `${t(k)}: ${money(Number(v))}` : v
  const checks = (label: string, rows: { key: string; value: string; name: string; checked: boolean; multi?: boolean }[]) => <fieldset className="border-b border-line pb-3"><legend className="mb-1 font-semibold">{label}</legend>{rows.map(r => <label key={r.key + r.value} className="flex min-h-11 cursor-pointer items-center gap-2 text-sm"><input type="checkbox" className="size-4 accent-mark" checked={r.checked} onChange={() => update(r.key, r.multi ? r.value : r.checked ? '' : r.value, r.multi)} />{r.name}</label>)}</fieldset>
  const sortInput = <label className="grid gap-1 text-sm sm:flex sm:items-center sm:gap-3">{t('sort')}<select value={sort} onChange={e => update('sort', e.target.value === 'featured' ? '' : e.target.value)} className={`${input} !w-auto`}>{Object.entries(sorts).map(([k, v]) => <option key={k} value={k}>{t(v)}</option>)}</select></label>
  const filters = <div className="grid gap-4">{checks(t('filters'), [{ key: 'sale', value: 'true', name: t('sale'), checked: sale }, { key: 'new', value: 'true', name: t('new'), checked: fresh }])}{checks(t('category'), Object.entries(categories).map(([key, names]) => ({ key: 'category', value: key, name: names[locale], checked: cats.includes(key), multi: true })))}{checks(t('brands'), brands.map(b => ({ key: 'brand', value: b.id, name: b.name, checked: bs.includes(b.id), multi: true })))}<fieldset><legend className="mb-2 font-semibold">{t('priceRange')} · MMK</legend><div className="grid grid-cols-2 gap-2">{(['min','max'] as const).map(k => <label key={k} className="grid gap-1 text-sm">{t(k)}<input type="number" min={0} className={input} value={params.get(k) ?? ''} onChange={e => update(k, e.target.value, false, true)} /></label>)}</div></fieldset><button className={outline} onClick={() => go('/shop', false, true)}>{t('clear')}</button></div>
  const chips = [...params].filter(([k]) => ['q','category','brand','new','sale','min','max'].includes(k))
  return <main className={`${container} pb-18 pt-4`}><Crumb label={t('products')} /><header className="mb-7 rounded-sm bg-warm px-6 py-9 sm:px-9"><h1 className={title}>{t('products')}</h1><p className="mt-3 text-muted">{t('shopIntro')}</p></header>
    <div className="mb-4 flex flex-wrap items-center justify-between gap-3"><p className="text-sm font-semibold" aria-live="polite">{t('result', { count: filtered.length })}</p><div className="flex flex-wrap items-center gap-3"><label className="relative"><Icon name="search" className="absolute top-3 left-3" /><input type="search" aria-label={t('search')} placeholder={t('searchHint')} className={`${input} pl-10`} value={q} onChange={e => update('q', e.target.value, false, true)} /></label><div className="hidden lg:block">{sortInput}</div><button className={`${outline} lg:hidden`} onClick={() => setMobile(true)}><Icon name="filter" />{t('filterSort')}</button></div></div>
    {!!chips.length && <div className="mb-5 flex flex-wrap gap-2">{chips.map(([k, v], i) => <button key={`${k}-${v}-${i}`} className="inline-flex min-h-11 items-center gap-2 rounded-sm bg-paper px-3 text-sm hover:bg-warm" onClick={() => update(k, ['category','brand'].includes(k) ? v : '', ['category','brand'].includes(k))}>{chip(k,v)}<Icon name="close" className="!size-4" /></button>)}<button className="min-h-11 px-2 text-sm underline" onClick={() => go('/shop', false, true)}>{t('clear')}</button></div>}
    <div className="grid gap-8 lg:grid-cols-[190px_minmax(0,1fr)] xl:grid-cols-[220px_minmax(0,1fr)]"><aside className="hidden lg:block">{filters}</aside><div>{filtered.length ? <ProductGrid items={filtered} /> : <Empty label={t('noResults')} icon="search"><p className="text-muted">{t('resetFilters')}</p><button className={button} onClick={() => go('/shop', false, true)}>{t('clear')}</button></Empty>}</div></div>
    {mobile && <Modal label={t('filterSort')} onClose={() => setMobile(false)}><div className="mb-5">{sortInput}</div>{filters}<button className={`${button} mt-4 w-full`} onClick={() => setMobile(false)}>{t('apply')}</button></Modal>}
  </main>
}

export function Stepper({ value, max, change }: { value: number; max: number; change: (n: number) => void }) {
  const t = useT()
  return <div className="inline-flex items-center rounded-sm border border-line" role="group" aria-label={t('qty')}><IconButton name="minus" label={t('decrease')} disabled={value <= 1} className="disabled:text-muted" onClick={() => change(value - 1)} /><span className="min-w-8 text-center tabular-nums">{value}</span><IconButton name="plus" label={t('increase')} disabled={value >= max} className="disabled:text-muted" onClick={() => change(value + 1)} /></div>
}
export function Accord({ heading, children }: { heading: string; children: ReactNode }) {
  return <details className="group border-b border-line"><summary className="flex min-h-13 list-none items-center justify-between gap-3 py-3 font-semibold [&::-webkit-details-marker]:hidden">{heading}<Icon name="plus" className="group-open:hidden" /><Icon name="minus" className="hidden group-open:block" /></summary><div className="pb-4 text-muted">{children}</div></details>
}
export function Purchase({ p, color, changeColor, added, detail = false }: { p: Product; color: number; changeColor: (n: number) => void; added?: () => void; detail?: boolean }) {
  const t = useT(), { locale, cart, setCart, notice, wish, toggleWish } = useStore()
  const [choice, setChoice] = useState(''), [qty, setQty] = useState(1), [error, setError] = useState(false), [guide, setGuide] = useState(false)
  const size = p.sizes.length === 1 ? p.sizes[0] : choice
  const line = cart.find(x => x.id === p.id && x.color === color && x.size === size)
  const available = size ? stock(p, color, size) : Math.max(...p.sizes.map(s => stock(p, color, s)))
  const left = available - (line?.qty ?? 0)
  const count = Math.max(1, Math.min(qty, left))
  const saved = wish.includes(p.id)
  function add() {
    if (!size) { setError(true); return }
    if (left < count) { notice('limit'); return }
    setCart(xs => line ? xs.map(x => x === line ? { ...x, qty: x.qty + count } : x) : [...xs, { id: p.id, color, size, qty: count }])
    notice('added'); added?.()
  }
  return <div className="grid gap-4">
    <div><p className="text-sm font-semibold">{t('color')}: {p.colors[color].label[locale]}</p><Swatches p={p} color={color} change={i => { changeColor(i); setQty(1); setError(false); if (!stock(p, i, size)) setChoice('') }} /></div>
    {p.sizes.length > 1 && <div><div className="flex flex-wrap items-center justify-between gap-x-3"><p className="text-sm font-semibold">{t('size')}{size ? `: ${size}` : ''}</p><button className="min-h-11 px-1 text-sm underline" onClick={() => setGuide(true)}>{t('guide')}</button></div><div className="flex flex-wrap gap-2" role="group" aria-label={t('size')}>{p.sizes.map(s => <button key={s} disabled={!stock(p, color, s)} aria-pressed={s === size} className={`${outline} min-w-11 disabled:line-through ${s === size ? '!border-ink !bg-ink text-white' : ''}`} onClick={() => { setChoice(s); setQty(1); setError(false) }}>{s}</button>)}</div>{error && <p role="alert" className="mt-2 text-sm text-mark">{t('chooseSize')}</p>}</div>}
    <p className={`text-sm font-semibold ${available ? 'text-[#14633c]' : 'text-mark'}`}>{t(!available ? 'out' : size && available <= 2 ? 'lowStock' : 'inStock')}</p>
    <div className="flex flex-wrap gap-2"><Stepper value={count} max={left} change={setQty} /><button className={`${button} min-w-32 flex-1`} onClick={add} disabled={!!size && left <= 0}>{t(left <= 0 && size ? 'limit' : 'add')}</button>{detail && <IconButton name="heart" label={t(saved ? 'removeWish' : 'saveWish')} aria-pressed={saved} fill={saved} className="border border-line text-mark" onClick={() => toggleWish(p)} />}</div>
    {guide && <Modal label={t('guide')} onClose={() => setGuide(false)}><p>{t('sizing')}</p></Modal>}
  </div>
}
export function Detail({ p }: { p: Product }) {
  const t = useT(), { locale } = useStore()
  const [color, setColor] = useState(0), [photo, setPhoto] = useState(0)
  return <main className={`${container} pt-4 pb-16`}><Crumb label={p.name} middle={{ href: `/shop?category=${p.category}`, label: categories[p.category][locale] }} />
    <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:gap-14"><div className="grid content-start gap-3 sm:grid-cols-[60px_minmax(0,1fr)]"><div className="order-2 flex gap-2 sm:order-1 sm:flex-col">{galleryPhotos(p.colors[color]).map((src, i) => <button key={i} aria-label={t('slide', { count: i + 1 })} aria-pressed={i === photo} onClick={() => setPhoto(i)} className={`relative h-18 w-14 overflow-hidden rounded-sm border ${i === photo ? 'border-mark' : 'border-line'}`}><Photo src={src} alt="" className="h-full w-full object-cover" /></button>)}</div><div className="order-1 sm:order-2"><Gallery p={p} color={color} photo={photo} setPhoto={setPhoto} detail /></div></div>
      <div className="min-w-0 lg:py-5"><div className="mb-6 grid gap-4"><p className="text-sm font-semibold text-muted">{p.brand.name}</p><h1 className={title} lang="en">{p.name}</h1><Price p={p} /><p className="text-muted">{p.short[locale]}</p></div><Purchase p={p} color={color} changeColor={n => { setColor(n); setPhoto(0) }} detail /><div className="mt-7 border-t border-line">{([['description', p.long[locale]], ['materials', p.material[locale]], ['guide', t(p.sizes.length === 1 ? 'fitOne' : 'sizing')], ['care', t('careText')], ['delivery', t('deliveryText')], ['returns', t('returnsText')]] as [Key,string][]).map(([key, text]) => <Accord key={key} heading={t(key)}>{text}</Accord>)}</div></div>
    </div><section className="mt-14"><h2 className="mb-5 font-editorial text-4xl font-semibold">{t('related')}</h2><ProductGrid items={[...products.filter(x => x.category === p.category && x.id !== p.id), ...products.filter(x => x.category !== p.category)].slice(0, 4)} /></section>
  </main>
}
