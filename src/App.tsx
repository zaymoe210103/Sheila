import { useCallback, useEffect, useState } from 'react'
import { copy, products, type Key, type Locale, type Product } from './catalog'
import { Auth, Bag, Confirmation, Profile, type Receipt } from './Commerce'
import { Detail, Home, Purchase, Shop } from './Shopping'
import { Contact, Faq, Footer, Header, Support } from './Site'
import { button, container, Context, Empty, Link, Modal, read, useStored, useT, type Address, type Line, type User } from './store'

const locationHere = () => ({ path: window.location.pathname.replace(/\/+$/, '') || '/', query: window.location.search })
function initialLocale(): Locale { try { return localStorage.getItem('sheila.locale') === 'my' ? 'my' : 'en' } catch { return 'en' } }
export default function App() {
  const [loc, setLoc] = useState(locationHere)
  const [locale, setLocale] = useState(initialLocale)
  const [cart, setCart] = useStored<Line[]>('cart', [])
  const [wish, setWish] = useStored<number[]>('wishlist', [])
  const [addr, setAddr] = useStored<Address[]>('addresses', [])
  const [receipt, setReceipt] = useStored<Receipt | null>('receipt', null)
  const [user, assignUser] = useState<User | null>(() => read('session', null))
  const [remember, setRemember] = useState(() => !!read('session', null))
  const [pending, setPending] = useState<number | null>(null)
  const [quick, setQuick] = useState<{ p: Product; color: number } | null>(null)
  const [toast, setToast] = useState<{ key: Key; id: number } | null>(null)
  const notice = (key: Key) => setToast({ key, id: Date.now() })
  useEffect(() => { if (!toast) return; const timer = window.setTimeout(() => setToast(null), 3750); return () => window.clearTimeout(timer) }, [toast])
  useEffect(() => { document.documentElement.lang = locale; try { localStorage.setItem('sheila.locale', locale) } catch { /* Storage is optional. */ } }, [locale])
  useEffect(() => { try { if (user && remember) localStorage.setItem('sheila.session', JSON.stringify(user)); else localStorage.removeItem('sheila.session') } catch { /* Storage is optional. */ } }, [user, remember])
  useEffect(() => { const pop = () => { setLoc(locationHere()); setQuick(null) }; window.addEventListener('popstate', pop); return () => window.removeEventListener('popstate', pop) }, [])
  const go = useCallback((url: string, replace = false, keepScroll = false) => {
    if (url !== window.location.pathname + window.location.search) { window.history[replace ? 'replaceState' : 'pushState'](null, '', url); setLoc(locationHere()) }
    if (!keepScroll) { setQuick(null); window.scrollTo(0, 0) }
  }, [])
  const { path, query } = loc
  const protectedRoute = path === '/checkout' || ['/profile','/profile/addresses','/profile/wishlist','/profile/security'].includes(path)
  const authRoute = ['/login','/register','/forgot-password'].includes(path)
  useEffect(() => {
    if (protectedRoute && !user) go(`/login?returnTo=${encodeURIComponent(path)}`, true)
    else if (authRoute && user) go('/profile', true)
  }, [path, protectedRoute, authRoute, user, go])
  function setUser(u: User | null, r?: boolean) {
    assignUser(u)
    if (r !== undefined || !u) setRemember(!!r)
    if (u && pending !== null) { setWish(xs => xs.includes(pending) ? xs : [...xs, pending]); setPending(null); queueMicrotask(() => notice('wishSaved')) }
  }
  function toggleWish(p: Product) {
    if (!user) { setPending(p.id); go(`/login?returnTo=${encodeURIComponent(path.startsWith('/products/') ? path : '/profile/wishlist')}`); return }
    const saved = wish.includes(p.id)
    setWish(xs => saved ? xs.filter(id => id !== p.id) : [...xs, p.id]); notice(saved ? 'wishRemoved' : 'wishSaved')
  }
  const p = path.startsWith('/products/') ? products.find(x => path === `/products/${x.slug}`) : undefined
  const view = path === '/' ? <Home /> : path === '/shop' ? <Shop /> : p ? <Detail key={p.id} p={p} /> : path === '/cart' ? <Bag key="cart" onOrder={setReceipt} /> : path === '/checkout' && user ? <Bag key="checkout" checkout onOrder={setReceipt} /> : path === '/order-confirmation' ? <Confirmation receipt={receipt} /> : path === '/contact' ? <Contact /> : path === '/faq' ? <Faq /> : path.startsWith('/profile') && protectedRoute && user ? <Profile key={path} /> : (authRoute || protectedRoute) && !user ? <Auth key={path} mode={path === '/register' ? 'register' : path === '/forgot-password' ? 'forgot' : 'login'} /> : authRoute && user ? <Profile /> : <NotFound />
  return <Context.Provider value={{ locale, setLocale, path, query, go, user, setUser, cart, setCart, wish, toggleWish, addr, setAddr, notice, quick: (product, color) => setQuick({ p: product, color }) }}>
    <Header key={path} />{view}<Footer /><Support />
    {quick && <Quick p={quick.p} initial={quick.color} close={() => setQuick(null)} />}
    <div role="status" aria-live="polite" className={`pointer-events-none fixed right-4 bottom-21 left-4 z-50 text-sm sm:right-7 sm:left-auto sm:max-w-md ${toast ? 'rounded-sm bg-ink px-4 py-3 text-white shadow-md' : ''}`}>{toast ? copy[toast.key][locale] : ''}</div>
  </Context.Provider>
}
function Quick({ p, initial, close }: { p: Product; initial: number; close: () => void }) {
  const t = useT()
  const [color, setColor] = useState(initial)
  return <Modal label={t('quick')} onClose={close}><p className="mb-4 font-semibold">{p.name}</p><Purchase p={p} color={color} changeColor={setColor} added={close} /></Modal>
}
function NotFound() {
  const t = useT()
  return <main className={`${container} py-14`}><Empty label={t('notFound')} icon="search"><Link className={button} href="/">{t('home')}</Link></Empty></main>
}
