import { useState, type FormEvent, type ReactNode } from 'react'
import { money, products, stock, type Key } from './catalog'
import { button, container, Crumb, Empty, Icon, input, lineKey, Link, Modal, outline, Photo, title, useStore, useT, type Address, type Line } from './store'
import { ProductGrid, Stepper } from './Shopping'

type FieldSpec = { key: Key; type?: string; optional?: boolean; options?: Key[]; textarea?: boolean }
export function Fields({ specs, initial = {}, submit, onSubmit, after }: { specs: FieldSpec[]; initial?: Partial<Record<Key,string>>; submit: Key; onSubmit: (values: Partial<Record<Key,string>>, form: HTMLFormElement) => void; after?: ReactNode }) {
  const t = useT()
  const [errors, setErrors] = useState<Partial<Record<Key, Key>>>({})
  const [visible, setVisible] = useState<Partial<Record<Key, boolean>>>({})
  function validate(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget, values: Partial<Record<Key, string>> = {}, fails: Partial<Record<Key, Key>> = {}
    for (const s of specs) {
      const raw = String(new FormData(form).get(s.key) ?? '')
      const v = s.type === 'password' ? raw : raw.trim()
      values[s.key] = v
      if (!v && !s.optional) fails[s.key] = 'required'
      else if (s.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) fails[s.key] = 'emailError'
      else if (s.type === 'password' && s.key !== 'currentPassword' && v.length < 6) fails[s.key] = 'passwordHint'
      if (s.key === 'confirm' && !fails[s.key] && v !== (values.newPassword ?? values.password)) fails[s.key] = 'mismatch'
    }
    setErrors(fails)
    const first = Object.keys(fails)[0]
    if (first) { (form.elements.namedItem(first) as HTMLElement | null)?.focus(); return }
    onSubmit(values, form)
  }
  return <form noValidate className="grid gap-4" onSubmit={validate}>{specs.map(s => {
    const err = errors[s.key]
    const props = { name: s.key, id: `field-${s.key}`, defaultValue: initial[s.key] ?? '', required: !s.optional, 'aria-invalid': !!err, 'aria-describedby': err ? `error-${s.key}` : undefined, className: input }
    return <div key={s.key} className="grid gap-1"><label htmlFor={props.id} className="text-sm font-semibold">{t(s.key)}</label>{s.options ? <select {...props}><option value="">{t('subject')}</option>{s.options.map(k => <option key={k} value={k}>{t(k)}</option>)}</select> : s.textarea ? <textarea {...props} rows={4} /> : s.type === 'password' ? <div className="flex flex-wrap gap-2 sm:flex-nowrap"><input {...props} type={visible[s.key] ? 'text' : 'password'} autoComplete={s.key === 'currentPassword' ? 'current-password' : 'new-password'} /><button type="button" className={outline} onClick={() => setVisible(v => ({ ...v, [s.key]: !v[s.key] }))}>{t(visible[s.key] ? 'hide' : 'show')}</button></div> : <input {...props} type={s.type ?? 'text'} />}{err && <p id={`error-${s.key}`} className="text-sm text-mark" role="alert">{t(err)}</p>}</div>
  })}{after}<button className={button} type="submit">{t(submit)}</button></form>
}
const identity: FieldSpec[] = [{ key: 'name' }, { key: 'email', type: 'email' }]
export function Auth({ mode }: { mode: 'login' | 'register' | 'forgot' }) {
  const t = useT(), { query, go, setUser, notice } = useStore()
  const next = new URLSearchParams(query)
  const returnTo = next.get('returnTo') ?? ''
  const suffix = query
  const [done, setDone] = useState(false)
  const heading = mode === 'forgot' ? 'forgot' : mode
  return <main className={`${container} py-10 lg:py-16`}><div className="mx-auto grid max-w-5xl overflow-hidden rounded-sm border border-line lg:grid-cols-[.85fr_1fr]"><div className="relative hidden min-h-[560px] overflow-hidden bg-warm lg:block"><Photo src="/sheila/0-0.webp" alt="" eager className="absolute h-full w-full object-cover" /></div><section className="p-5 sm:p-9 lg:p-12"><div className="mb-6 grid gap-3"><h1 className={title}>{t(heading)}</h1><p className="text-sm text-muted">{t('authDemo')}</p>{returnTo && <p className="text-sm text-muted">{t('authReturn')}</p>}</div>
    {done ? <p role="status" className="mb-5 bg-warm p-4">{t('resetDone')}</p> : <Fields specs={mode === 'forgot' ? identity.slice(1) : [...(mode === 'login' ? identity.slice(1) : identity), { key: 'password', type: 'password' }, ...(mode === 'register' ? [{ key: 'confirm', type: 'password' } as const] : [])]} submit={mode === 'forgot' ? 'reset' : mode} after={mode === 'login' && <label className="flex min-h-11 items-center gap-2 text-sm"><input type="checkbox" name="remember" className="size-4 accent-mark" />{t('remember')}</label>} onSubmit={(v, form) => {
      if (mode === 'forgot') { setDone(true); return }
      setUser({ name: v.name || v.email!.split('@')[0], email: v.email! }, mode === 'register' || new FormData(form).has('remember'))
      notice('signed')
      go(/^\/(?:checkout|profile(?:\/wishlist|\/addresses|\/security)?|products\/[a-z0-9-]+)$/.test(returnTo) ? returnTo : '/profile', true)
    }} />}
    <div className="mt-5 flex flex-wrap gap-x-5 text-sm">{mode !== 'login' && <Link className="inline-flex min-h-11 items-center underline" href={`/login${suffix}`}>{t('login')}</Link>}{mode !== 'register' && <Link className="inline-flex min-h-11 items-center underline" href={`/register${suffix}`}>{t('register')}</Link>}{mode === 'login' && <Link className="inline-flex min-h-11 items-center underline" href={`/forgot-password${suffix}`}>{t('forgot')}</Link>}</div>
  </section></div></main>
}

const addrSpecs: FieldSpec[] = [{ key: 'name' }, { key: 'address', textarea: true }, { key: 'phone1', type: 'tel' }, { key: 'phone2', type: 'tel', optional: true }]
function AddressEdit({ editing, close }: { editing: Address | null; close: () => void }) {
  const t = useT(), { setAddr, notice } = useStore()
  return <Modal label={t(editing ? 'edit' : 'addAddress')} onClose={close}><Fields specs={addrSpecs} initial={editing ?? {}} submit="save" after={<label className="flex min-h-11 items-center gap-2 text-sm"><input className="size-4 accent-mark" type="checkbox" name="main" defaultChecked={editing?.main} />{t('setDefault')}</label>} onSubmit={(v, form) => {
    const main = new FormData(form).has('main')
    const entry = { id: editing?.id ?? crypto.randomUUID(), name: v.name!, address: v.address!, phone1: v.phone1!, phone2: v.phone2 ?? '', main }
    setAddr(xs => {
      if (!editing && xs.length >= 3) return xs
      entry.main = main || !xs.length || !!editing?.main
      return (editing ? xs.map(x => x.id === entry.id ? entry : x) : [...xs, entry]).map(x => x.id !== entry.id && entry.main ? { ...x, main: false } : x)
    }); notice('saved'); close()
  }} /><button type="button" className={`${outline} mt-3 w-full`} onClick={close}>{t('cancel')}</button></Modal>
}
function AddressText({ a }: { a: Address }) {
  const t = useT()
  return <div className="min-w-0 break-words"><p className="font-semibold">{a.name}</p><p className="whitespace-pre-line text-muted">{a.address}</p><p className="text-sm text-muted">{a.phone1}{a.phone2 && ` · ${a.phone2}`}</p>{a.main && <span className="mt-2 inline-block rounded-sm bg-[#e7f3ec] px-2 py-1 text-xs font-semibold text-[#14633c]">{t('default')}</span>}</div>
}
function Addresses() {
  const t = useT(), { addr, setAddr, notice } = useStore()
  const [edit, setEdit] = useState<Address | null | undefined>(undefined), [del, setDel] = useState<Address | null>(null)
  return <div className="grid gap-4"><p className="text-muted">{t('maxAddresses')}</p>{!addr.length && <p>{t('noAddresses')}</p>}{addr.map(a => <div key={a.id} className="rounded-sm border border-line p-4"><AddressText a={a} /><div className="mt-3 flex flex-wrap gap-2"><button className={outline} onClick={() => setEdit(a)}>{t('edit')}</button><button className={outline} onClick={() => setDel(a)}>{t('delete')}</button>{!a.main && <button className={outline} onClick={() => { setAddr(xs => xs.map(x => ({ ...x, main: x.id === a.id }))); notice('saved') }}>{t('setDefault')}</button>}</div></div>)}<button className={`${button} justify-self-start`} disabled={addr.length >= 3} onClick={() => setEdit(null)}>{t('addAddress')}</button>
    {edit !== undefined && <AddressEdit editing={edit} close={() => setEdit(undefined)} />}{del && <Modal label={t('deleteAddress')} onClose={() => setDel(null)}><p className="mb-4">{del.name}</p><div className="flex gap-2"><button className={outline} onClick={() => setDel(null)}>{t('cancel')}</button><button className={button} onClick={() => { setAddr(xs => { const rest = xs.filter(x => x.id !== del.id); return del.main ? rest.map((x, i) => ({ ...x, main: i === 0 })) : rest }); setDel(null); notice('saved') }}>{t('delete')}</button></div></Modal>}
  </div>
}
export function Profile() {
  const t = useT(), { path, user, setUser, notice, wish, go } = useStore()
  const [editing, setEditing] = useState(false)
  const tabs = [['/profile', 'profile'], ['/profile/addresses', 'addresses'], ['/profile/wishlist', 'wishlist'], ['/profile/security', 'changePassword']] as const
  const heading = tabs.find(([href]) => href === path)?.[1] ?? 'profile'
  const u = user!
  return <main className={`${container} pt-4 pb-16`}><Crumb label={t('account')} /><div className="grid gap-7 lg:grid-cols-[225px_minmax(0,1fr)]"><aside className="self-start rounded-sm bg-paper p-3"><nav className="grid gap-1 sm:grid-cols-2 lg:grid-cols-1">{tabs.map(([url, k]) => <Link key={url} aria-current={path === url ? 'page' : undefined} className={`flex min-h-11 items-center rounded-sm px-3 py-2 text-sm font-semibold ${path === url ? 'bg-white text-mark' : 'hover:bg-white'}`} href={url}>{t(k)}</Link>)}</nav><button className="min-h-11 px-3 text-sm underline" onClick={() => { setUser(null); go('/') }}>{t('logout')}</button></aside>
    <section className="min-w-0"><h1 className={`${title} mb-4`}>{t(heading)}</h1><p className="mb-6 text-sm text-muted">{t('demo')}</p>
      {heading === 'addresses' ? <Addresses /> : heading === 'wishlist' ? wish.length ? <ProductGrid items={products.filter(p => wish.includes(p.id))} /> : <Empty label={t('emptyWish')} icon="heart"><Link className={button} href="/shop">{t('continue')}</Link></Empty> : heading === 'changePassword' ? <div className="max-w-lg"><p className="mb-5 text-muted">{t('authDemo')}</p><Fields specs={[{ key: 'currentPassword', type: 'password' }, { key: 'newPassword', type: 'password' }, { key: 'confirm', type: 'password' }]} submit="changePassword" onSubmit={(_, f) => { f.reset(); notice('changed') }} /></div> : <div className="grid max-w-lg gap-4"><div className="flex flex-wrap items-center gap-3">{u.photo ? <Photo src={u.photo} alt="" className="size-16 rounded-full object-cover" /> : <span className="grid size-16 place-items-center rounded-full bg-warm text-xl">{u.name.slice(0, 1).toUpperCase()}</span>}{editing && <label className="grid gap-1 text-sm">{t('photo')}<input type="file" accept="image/*" className="min-h-11 w-full" onChange={e => { const f = e.target.files?.[0]; if (f && f.size <= 2_000_000) { const reader = new FileReader(); reader.onload = () => setUser({ ...u, photo: String(reader.result) }); reader.readAsDataURL(f) } }} /></label>}</div>
      {editing ? <><Fields specs={identity} initial={u} submit="save" onSubmit={v => { setUser({ ...u, name: v.name!, email: v.email! }); setEditing(false); notice('saved') }} /><button className={outline} onClick={() => setEditing(false)}>{t('cancel')}</button></> : <><p><strong>{t('name')}:</strong> {u.name}</p><p className="break-all"><strong>{t('email')}:</strong> {u.email}</p><button className={`${outline} justify-self-start`} onClick={() => setEditing(true)}>{t('edit')}</button></>}</div>}
    </section></div></main>
}

export type Receipt = { total: number; count: number }
export function Bag({ checkout = false, onOrder }: { checkout?: boolean; onOrder: (receipt: Receipt) => void }) {
  const t = useT(), { locale, cart, addr, setCart, notice, go } = useStore()
  const [selected, setSelected] = useState(''), [add, setAdd] = useState(false)
  const addrId = addr.find(a => a.id === selected)?.id ?? addr.find(a => a.main)?.id
  const lines = cart.flatMap(line => { const p = products.find(x => line.id === x.id); return p?.colors[line.color] ? [{ line, p }] : [] })
  const total = lines.reduce((acc, { line, p }) => acc + line.qty * p.price, 0)
  const adjust = (line: Line, qty: number) => setCart(xs => xs.flatMap(x => lineKey(x) === lineKey(line) ? qty ? [{ ...x, qty }] : [] : [x]))
  const heading = t(checkout ? 'checkout' : 'bag')
  return <main className={`${container} pt-4 pb-16`}><Crumb label={heading} middle={checkout ? { href: '/cart', label: t('bag') } : undefined}/><h1 className={`${title} mb-7`}>{heading}</h1>{!lines.length ? <Empty label={t('emptyCart')}><Link href="/shop" className={button}>{t('continue')}</Link></Empty> : <div className="grid gap-8 lg:grid-cols-[1fr_370px]">
    <section className="min-w-0">
      {checkout && <div className="mb-7 grid gap-3"><h2 className="font-editorial text-3xl font-semibold">{t('shippingAddress')}</h2>{!addr.length && <p>{t('noAddresses')}</p>}{addr.map(a => <label key={a.id} className="flex cursor-pointer items-start gap-3 rounded-sm border border-line p-4"><input type="radio" name="shipping" checked={a.id === addrId} onChange={() => setSelected(a.id)} className="mt-1 size-4 shrink-0 accent-mark" /><AddressText a={a} /></label>)}<button disabled={addr.length >= 3} className={`${outline} justify-self-start`} onClick={() => setAdd(true)}>{t('addAddress')}</button>{addr.length >= 3 && <p className="text-sm text-muted">{t('maxAddresses')}</p>}</div>}
      <div className="grid border-t border-line">{lines.map(({ line, p }) => <article key={lineKey(line)} className="grid grid-cols-[68px_minmax(0,1fr)] gap-4 border-b border-line py-4 sm:grid-cols-[88px_minmax(0,1fr)]">
        <Link href={`/products/${p.slug}`}><Photo src={p.colors[line.color].photo} alt={p.name} className="aspect-[3/4] w-full rounded-sm object-cover" /></Link>
        <div className="grid gap-1 sm:grid-cols-[1fr_auto]"><div className="min-w-0"><p className="text-sm text-muted">{p.brand.name}</p><Link href={`/products/${p.slug}`} className="font-semibold hover:underline">{p.name}</Link><p className="text-sm text-muted">{p.colors[line.color].label[locale]} · {line.size === 'one' ? t('one') : line.size}</p><p className="text-sm">{money(p.price)}</p></div><strong className="text-sm sm:justify-self-end">{money(p.price * line.qty)}</strong>{checkout ? <p className="text-sm text-muted">{t('qty')}: {line.qty}</p> : <div className="flex flex-wrap items-center gap-2"><Stepper value={line.qty} max={stock(p, line.color, line.size)} change={n => adjust(line, n)} /><button className="min-h-11 px-2 text-sm underline" onClick={() => { adjust(line, 0); notice('removed') }}>{t('remove')}</button></div>}</div>
      </article>)}</div>{!checkout && <Link href="/shop" className={`${outline} mt-5`}>{t('continue')}</Link>}
    </section>
    <aside className="grid h-fit gap-4 rounded-sm bg-warm p-5 lg:sticky lg:top-28 lg:p-7"><h2 className="font-editorial text-3xl font-semibold">{t('summary')}</h2><dl className="grid gap-3 text-sm">{([['subtotal',money(total)], ['shipping',t('pending')], ['total', money(total)]] as [Key,string][]).map(([k, val]) => <div key={k} className={`flex flex-wrap justify-between gap-1 ${k === 'total' ? 'border-t border-ink/20 pt-3 font-bold' : ''}`}><dt>{t(k)}</dt><dd>{val}</dd></div>)}</dl>
    {checkout ? <><p className="text-sm text-muted">{t('orderNotice')}</p><button className={button} disabled={!addrId || lines.some(({p,line}) => stock(p,line.color,line.size) < line.qty)} onClick={() => { onOrder({ total, count: lines.reduce((a, x) => a + x.line.qty, 0) }); setCart([]); go('/order-confirmation') }}>{t('place')}</button></> : <Link className={button} href="/checkout">{t('proceed')}<Icon name="arrow" /></Link>}</aside>
  </div>}{add && <AddressEdit editing={null} close={() => setAdd(false)} />}</main>
}

export function Confirmation({ receipt }: { receipt: Receipt | null }) {
  const t = useT()
  return <main className={`${container} py-14`}><Empty label={t('orderDone')} icon="check"><p className="max-w-lg">{t('orderNotice')}</p>{receipt && <p className="font-semibold">{t('total')}: {money(receipt.total)}</p>}<Link className={button} href="/shop">{t('continue')}</Link><Link className={outline} href="/">{t('home')}</Link></Empty></main>
}
