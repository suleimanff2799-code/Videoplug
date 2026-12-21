import React, { useMemo, useState } from 'react'
import { createClient } from '@supabase/supabase-js'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Link, Route, Routes, useNavigate, useParams } from 'react-router-dom'
import { ArrowRight, ArrowUpRight, Search, ShoppingBag, Menu, X, Play, Image as ImageIcon, SlidersHorizontal, ChevronDown, Check, ShieldCheck, Package, LayoutDashboard, Boxes, Tags, ClipboardList, CreditCard, MessageCircle, Megaphone, Settings, Users, LogOut, Plus, MoreHorizontal, Eye, Pencil, Trash2, TrendingUp, Clock3, CircleDollarSign } from 'lucide-react'
import './style.css'
import AdminWorkspace from './admin.jsx'
const supabaseUrl=import.meta.env.VITE_SUPABASE_URL
const supabaseKey=import.meta.env.VITE_SUPABASE_ANON_KEY
const supabase=supabaseUrl&&supabaseKey?createClient(supabaseUrl,supabaseKey):null

const currencySymbols = { USD:'$', EUR:'€', NGN:'₦', JPY:'¥' }
const money = (n,currency='NGN') => (currencySymbols[currency]||'₦') + Number(n||0).toLocaleString('en-US')
const resetOldDemoData = () => { try { if(localStorage.getItem('bs_empty_catalog_reset_v3')!=='done') { localStorage.removeItem('bs_products'); localStorage.removeItem('bs_orders'); localStorage.setItem('bs_empty_catalog_reset_v3','done') } } catch {} }
const readProducts = () => { resetOldDemoData(); try { const saved=JSON.parse(localStorage.getItem('bs_products')||'[]'); return Array.isArray(saved)?saved:[] } catch { return [] } }
const categories = ['All collections', 'Creative', 'Photography', 'Business', 'Career']

function Header() {
  return <header className="site-header catalog-header"><div className="header-inner">
    <Link to="/" className="wordmark"><span className="brand-name">BESTSELLER</span></Link>
    <a className="contact-pill" href="#contact"><MessageCircle size={16}/> Contact us <ArrowUpRight size={14}/></a>
  </div></header>
}
function Footer() {
  return <footer className="footer catalog-footer" id="contact"><div className="footer-top"><div><Link to="/" className="wordmark light"><span className="brand-name">BESTSELLER</span></Link><p>Good finds. Carefully selected.</p></div><div className="footer-links"><a href="mailto:hello@bestseller.store">Email us</a><Link to="/admin/login">Admin</Link></div></div><div className="footer-bottom"><span>© {new Date().getFullYear()} BEST SELLER</span><span>Thank you for shopping with us.</span></div></footer>
}
function ProductCard({p, onPreview, onBuy}) {
  return <article className="catalog-card">
    <button className="catalog-media" onClick={() => onPreview(p)} aria-label={'Preview '+p.name}>
      <img src={p.cover} alt={p.name}/>
      {p.tag && <span className="catalog-tag">{p.tag}</span>}
    </button>
    <div className="catalog-card-body">
      <h3>{p.name}</h3><p className="catalog-description">{p.description}</p>
      <div className="catalog-badges"><span>{p.category}</span><span>{p.size}</span></div>
      <div className="catalog-price">{money(p.price,p.currency)}</div>
      <div className="catalog-actions"><button className="preview-button" onClick={()=>onPreview(p)}>Preview</button><button className="buy-button" type="button" onClick={()=>onBuy(p)}>Buy now <small>{money(p.price,p.currency)}</small></button></div>
    </div>
  </article>
}
function PreviewModal({product, close, onBuy}) {
  if (!product) return null
  return <div className="modal-backdrop" onClick={close}><section className="preview-modal" onClick={e => e.stopPropagation()}><button className="modal-close" onClick={close}><X size={19}/></button><img src={product.preview} alt={product.name + ' preview'}/><div className="preview-copy"><span className="eyebrow">{product.category} / PREVIEW</span><h2>{product.name}</h2><p>{product.description}</p><div className="preview-details"><span>Content size <b>{product.size}</b></span><strong>{money(product.price,product.currency)}</strong></div><button className="button button-dark full" type="button" onClick={()=>onBuy(product)}>Buy now <ArrowRight size={17}/></button></div></section></div>
}
function PaymentChoiceModal({product, close, onSelect}) {
  const [methods] = useState(() => {
    const allowed=['Venmo','Cash App','Apple Pay','Crypto','Binance','Gift Card','PayPal','Chime','Master card']
    try {
      const saved=JSON.parse(localStorage.getItem('bs_payments')||'[]')
      return Array.isArray(saved)?allowed.filter(method=>saved.includes(method)):[]
    } catch { return [] }
  })
  if(!product) return null
  return <div className="checkout-backdrop" onClick={close}>
    <section className="checkout-card" role="dialog" aria-modal="true" aria-labelledby="checkout-title" onClick={event=>event.stopPropagation()}>
      <button className="checkout-close" type="button" onClick={close} aria-label="Close payment options"><X size={19}/></button>
      <span className="eyebrow">SECURE ORDER ENQUIRY</span>
      <h2 id="checkout-title">Choose how to pay</h2>
      <p className="checkout-product-name">{product.name}</p>
      <div className="checkout-product-total"><span>Order total</span><strong>{money(product.price,product.currency)}</strong></div>
      <div className="checkout-method-heading">AVAILABLE PAYMENT METHODS</div>
      {methods.length ? <div className="checkout-method-list">{methods.map((method,index)=><button type="button" className="checkout-method-option" key={method} onClick={()=>onSelect(product,method)}><span className="checkout-method-mark">{({'Venmo':'V','Cash App':'
  const [items] = useState(readProducts)
  const [query,setQuery] = useState('')
  const [filter,setFilter] = useState('All collections')
  const [preview,setPreview] = useState(null)
  const [checkout,setCheckout] = useState(null)
  const filters = ['All collections','Popular','New arrivals','Offers']
  const shown = useMemo(() => items.filter(p => {
    const text = (p.name+' '+p.description+' '+p.category).toLowerCase()
    const matchesText = text.includes(query.toLowerCase())
    const tag = (p.tag||'').toLowerCase()
    const matchesFilter = filter==='All collections' ||
      (filter==='Popular' && (tag.includes('popular') || tag.includes('best'))) ||
      (filter==='New arrivals' && tag.includes('new')) ||
      (filter==='Offers' && (p.discount || p.originalPrice))
    return matchesText && matchesFilter && p.status!=='draft'
  }),[items,query,filter])
  const beginCheckout = product => { setPreview(null); setCheckout(product) }
  const closeCheckout = () => setCheckout(null)
  const completeOrder = (product, method) => {
    const message = 'Hello! I would like to purchase "'+product.name+'" for '+money(product.price,product.currency)+'. Preferred payment method: '+method+'. Please send me the instructions to complete my order.'
    let channels=[]
    try { channels=JSON.parse(localStorage.getItem('bs_channels')||'[]') } catch {}
    const telegramChannel=[...channels].reverse().find(channel=>{
      if(!channel || channel.enabled===false || !channel.url) return false
      try { const host=new URL(channel.url).hostname.toLowerCase().replace(/^www\\./,''); return host==='t.me'||host==='telegram.me' } catch { return false }
    })
    const destination=(telegramChannel?.url||'https://t.me/Pink_panther2806').trim()
    try {
      const url=new URL(destination)
      const username=url.pathname.split('/').filter(Boolean)[0]
      if(!username) throw new Error('Telegram username is missing')
      const telegram=new URL('https://t.me/'+encodeURIComponent(username))
      telegram.searchParams.set('text',message)
      window.location.assign(telegram.toString())
    } catch {
      window.location.assign('https://t.me/Pink_panther2806?text='+encodeURIComponent(message))
    }
  }
  return <><Header/><main className="catalog-page">
    <section className="offer-banner"><div><span className="offer-kicker"><i/> THE BEST SELLER EDIT</span><h2>Explore the latest collections</h2><p>Find useful digital products and choose your next favourite.</p></div><div className="offer-side"><span>FRESH FINDS</span><strong>NEW<br/>DROPS</strong></div></section>
    <section className="catalog-heading"><span className="eyebrow">THE COLLECTION</span><h1>Find your next <em>favourite.</em></h1></section>
    <div className="catalog-search-wrap"><label htmlFor="catalog-search">Search collections</label><div className="catalog-search"><input id="catalog-search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search collections..."/><Search size={21}/></div></div>
    <div className="catalog-filters">{filters.map(f=><button key={f} className={filter===f?'selected':''} onClick={()=>setFilter(f)}>{f}</button>)}</div>
    <div className="catalog-results"><span>{shown.length} products</span><span>Curated digital collections</span></div>
    {shown.length ? <div className="catalog-grid">{shown.map(p=><ProductCard key={p.id} p={p} onPreview={setPreview} onBuy={beginCheckout}/>)}</div> : <div className="empty-state"><Search size={25}/><h3>No products found</h3><p>Try another search or choose a different collection.</p><button className="quiet-link" onClick={()=>{setQuery('');setFilter('All collections')}}>Clear filters <ArrowRight size={15}/></button></div>}
  </main><Footer/><PreviewModal product={preview} close={()=>setPreview(null)} onBuy={beginCheckout}/><PaymentChoiceModal product={checkout} close={closeCheckout} onSelect={completeOrder}/></>
}
function ProductDetail() {
 const {id}=useParams(), [items]=useState(readProducts), p=items.find(x=>x.id===Number(id)), [method,setMethod]=useState('Venmo'), [notice,setNotice]=useState(false)
 if(!p)return <><Header/><div className="empty-state"><h2>Product not found</h2><Link to="/shop">Back to shop</Link></div><Footer/></>
 const buy=()=>{const message='Hello! I would like to purchase "'+p.name+'" for '+money(p.price,p.currency)+'. Preferred payment method: '+method+'. Please send me the instructions to complete my order.';let channels=[];try{channels=JSON.parse(localStorage.getItem('bs_channels')||'[]')}catch{}const channel=[...channels].reverse().find(c=>c&&c.enabled!==false&&c.url);if(!channel){setNotice(true);return}let destination=channel.url.trim();try{const url=new URL(destination);const host=url.hostname.toLowerCase().replace(/^www\\./,'');if(host==='t.me'||host==='telegram.me'){const username=url.pathname.split('/').filter(Boolean)[0];if(username){const telegram=new URL('https://t.me/'+encodeURIComponent(username));telegram.searchParams.set('text',message);destination=telegram.toString()}}else if(host==='wa.me'||host.endsWith('whatsapp.com')){url.searchParams.set('text',message);destination=url.toString()}}catch{}setNotice(true);window.location.assign(destination)}
 return <><Header/><main className="detail-page"><Link to="/shop" className="back-link">← Back to collection</Link><div className="detail-layout"><div className="detail-image"><img src={p.preview} alt={p.name+' preview'}/><span>PRODUCT PREVIEW</span></div><div className="detail-copy"><span className="eyebrow">{p.category} / DIGITAL COLLECTION</span><h1>{p.name}</h1><p>{p.description}</p><div className="detail-size"><span>Content size</span><b>{p.size}</b></div><div className="detail-price">{money(p.price,p.currency)}</div><label className="field-label">Choose a payment method</label><select className="detail-select" value={method} onChange={e=>setMethod(e.target.value)}><option>Venmo</option><option>Cash App</option><option>Apple Pay</option><option>Crypto</option><option>Binance</option><option>Gift Card</option><option>PayPal</option><option>Chime</option><option>Mastercard</option></select><button className="button button-dark full" onClick={buy}>Continue to order <ArrowRight size={17}/></button><div className="secure-note"><ShieldCheck size={17}/> Your order enquiry opens through your selected contact channel. No account needed.</div>{notice&&<p className="notice">Your order message is ready. If no contact channel opened, add and enable one in Admin → Contact Channels.</p>}</div></div></main><Footer/></>
}
const adminNav=[['Overview',LayoutDashboard],['Products',Boxes],['Categories',Tags],['Orders',ClipboardList],['Payment Methods',CreditCard],['Contact Channels',MessageCircle],['Promotions',Megaphone],['Website Settings',Settings],['Admin Management',Users]]
function AdminLogin(){const [email,setEmail]=useState(''),[password,setPassword]=useState(''),[show,setShow]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState('');const navigate=useNavigate();const signIn=async e=>{e.preventDefault();setError('');if(!supabase){setError('Admin sign-in is not configured. Check the Supabase environment variables in Vercel.');return}setBusy(true);try{const {error:authError}=await supabase.auth.signInWithPassword({email:email.trim(),password});if(authError)throw authError;navigate('/admin',{replace:true})}catch(err){setError(err.message||'Unable to sign in. Check your details and try again.')}finally{setBusy(false)}};return <div className="login-page"><Link to="/" className="wordmark"><span className="mark">B.</span><span>BEST SELLER</span></Link><div className="login-card"><span className="eyebrow">PRIVATE ADMIN AREA</span><h1>Welcome <em>back.</em></h1><p>Sign in to manage your store and collections.</p><form onSubmit={signIn}><label>Email address</label><input type="email" autoComplete="username" placeholder="you@yourstore.com" value={email} onChange={e=>setEmail(e.target.value)} required/><label>Password</label><div className="password-field"><input type={show?'text':'password'} autoComplete="current-password" placeholder="Enter your password" value={password} onChange={e=>setPassword(e.target.value)} required/><button type="button" onClick={()=>setShow(!show)}>{show?'Hide':'Show'}</button></div>{error&&<p className="login-error" role="alert">{error}</p>}<button className="button button-dark full" type="submit" disabled={busy}>{busy?'Signing in…':'Sign in'} <ArrowRight size={17}/></button></form><div className="login-foot"><ShieldCheck size={16}/> Protected by Supabase Auth. No public registration.</div></div><Link className="login-back" to="/">← Return to storefront</Link></div>}
function AdminShell(){const [active,setActive]=useState('Overview');const [menu,setMenu]=useState(false);const Icon=adminNav.find(n=>n[0]===active)?.[1]||LayoutDashboard;return <div className="admin-layout"><aside className={menu?'admin-sidebar show':'admin-sidebar'}><Link to="/" className="wordmark"><span className="mark">B.</span><span>BEST SELLER</span></Link><div className="admin-label">WORKSPACE</div><nav>{adminNav.map(([name,I])=><button key={name} className={active===name?'active':''} onClick={()=>{setActive(name);setMenu(false)}}><I size={17}/>{name}</button>)}</nav><div className="sidebar-bottom"><div className="admin-avatar">BS</div><div><b>Store owner</b><small>Administrator</small></div><button aria-label="Sign out" onClick={()=>location.href='/admin/login'}><LogOut size={17}/></button></div></aside><main className="admin-main"><header className="admin-topbar"><button className="mobile-menu" onClick={()=>setMenu(!menu)}><Menu/></button><div><span className="eyebrow">BEST SELLER / ADMIN</span><h1>{active}</h1></div><Link to="/" className="view-store">View storefront <ArrowUpRight size={15}/></Link></header>{active==='Overview'?<div className="admin-content"><div className="welcome-row"><div><h2>Good morning.</h2><p>Here’s what’s happening with your store.</p></div><span className="date-chip">Store overview · Today</span></div><div className="stats-grid">{[['Total products','24',Boxes],['Published products','18',Package],['Total orders','126',ClipboardList],['Verified revenue','₦842,500',CircleDollarSign]].map(([l,v,I])=><div className="stat-card" key={l}><div><span>{l}</span><I size={18}/></div><strong>{v}</strong><small><TrendingUp size={13}/> Store data preview</small></div>)}</div><div className="admin-panels"><section className="admin-panel"><div className="panel-heading"><div><h3>Recent orders</h3><p>Your latest customer enquiries</p></div><button onClick={()=>setActive('Orders')}>View all <ArrowRight size={14}/></button></div><div className="orders-table"><div className="table-head"><span>ORDER</span><span>PRODUCT</span><span>AMOUNT</span><span>STATUS</span></div>{[['BS-000126','The Creator Toolkit','₦8,500','Pending'],['BS-000125','Studio Preset Collection','₦6,200','Payment received'],['BS-000124','Business Planner','₦4,800','Completed'],['BS-000123','Motion Design Essentials','₦12,500','Processing']].map(o=><div className="table-row" key={o[0]}><b>{o[0]}</b><span>{o[1]}</span><strong>{o[2]}</strong><i className={'status '+o[3].toLowerCase().replace(' ','-')}>{o[3]}</i></div>)}</div></section><section className="admin-panel quick-panel"><div className="panel-heading"><div><h3>Quick actions</h3><p>Keep your shop up to date</p></div></div>{[['Add a product',Boxes,'Products'],['Review orders',ClipboardList,'Orders'],['Edit payment methods',CreditCard,'Payment Methods'],['Update storefront',Settings,'Website Settings']].map(([t,I,n])=><button className="quick-action" key={t} onClick={()=>setActive(n)}><span><I size={17}/>{t}</span><ArrowUpRight size={16}/></button>)}</section></div><div className="setup-note"><ShieldCheck size={19}/><div><b>Preview workspace</b><p>This is the first interface build. Secure admin authentication, database records and live store metrics will be connected in the next development phase.</p></div></div></div>:<div className="admin-content placeholder-admin"><div className="placeholder-icon"><Icon size={25}/></div><span className="eyebrow">WORKSPACE SECTION</span><h2>{active}</h2><p>The {active.toLowerCase()} workspace is mapped into the admin navigation. Its management tools will be built next, following the agreed store workflow.</p><button className="button button-dark" onClick={()=>setActive('Overview')}>Back to overview <ArrowRight size={16}/></button></div>}</main></div>}
function App(){return <BrowserRouter><Routes><Route path="/" element={<Catalog/>}/><Route path="/shop" element={<Catalog/>}/><Route path="/product/:id" element={<ProductDetail/>}/><Route path="/admin/login" element={<AdminLogin/>}/><Route path="/admin" element={<AdminWorkspace/>}/></Routes></BrowserRouter>}
createRoot(document.getElementById('root')).render(<React.StrictMode><App/></React.StrictMode>)
,'Apple Pay':'','Crypto':'₿','Binance':'B','Gift Card':'GC','PayPal':'P','Chime':'C','Master card':'MC'})[method]}</span><span>{method}</span><ArrowRight size={17}/></button>)}</div> : <div className="checkout-no-methods">No payment methods are available right now. Please contact the store.</div>}
      <p className="checkout-footnote">Selecting a method opens our Telegram chat with your order details ready to send.</p>
    </section>
  </div>
}
function Catalog() {
  const [items] = useState(readProducts)
  const [query,setQuery] = useState('')
  const [filter,setFilter] = useState('All collections')
  const [preview,setPreview] = useState(null)
  const [checkout,setCheckout] = useState(null)
  const filters = ['All collections','Popular','New arrivals','Offers']
  const shown = useMemo(() => items.filter(p => {
    const text = (p.name+' '+p.description+' '+p.category).toLowerCase()
    const matchesText = text.includes(query.toLowerCase())
    const tag = (p.tag||'').toLowerCase()
    const matchesFilter = filter==='All collections' ||
      (filter==='Popular' && (tag.includes('popular') || tag.includes('best'))) ||
      (filter==='New arrivals' && tag.includes('new')) ||
      (filter==='Offers' && (p.discount || p.originalPrice))
    return matchesText && matchesFilter && p.status!=='draft'
  }),[items,query,filter])
  const beginCheckout = product => { setPreview(null); setCheckout(product) }
  const closeCheckout = () => setCheckout(null)
  const completeOrder = (product, method) => {
    const message = 'Hello! I would like to purchase "'+product.name+'" for '+money(product.price,product.currency)+'. Preferred payment method: '+method+'. Please send me the instructions to complete my order.'
    let channels=[]
    try { channels=JSON.parse(localStorage.getItem('bs_channels')||'[]') } catch {}
    const telegramChannel=[...channels].reverse().find(channel=>{
      if(!channel || channel.enabled===false || !channel.url) return false
      try { const host=new URL(channel.url).hostname.toLowerCase().replace(/^www\\./,''); return host==='t.me'||host==='telegram.me' } catch { return false }
    })
    const destination=(telegramChannel?.url||'https://t.me/Pink_panther2806').trim()
    try {
      const url=new URL(destination)
      const username=url.pathname.split('/').filter(Boolean)[0]
      if(!username) throw new Error('Telegram username is missing')
      const telegram=new URL('https://t.me/'+encodeURIComponent(username))
      telegram.searchParams.set('text',message)
      window.location.assign(telegram.toString())
    } catch {
      window.location.assign('https://t.me/Pink_panther2806?text='+encodeURIComponent(message))
    }
  }
  return <><Header/><main className="catalog-page">
    <section className="offer-banner"><div><span className="offer-kicker"><i/> THE BEST SELLER EDIT</span><h2>Explore the latest collections</h2><p>Find useful digital products and choose your next favourite.</p></div><div className="offer-side"><span>FRESH FINDS</span><strong>NEW<br/>DROPS</strong></div></section>
    <section className="catalog-heading"><span className="eyebrow">THE COLLECTION</span><h1>Find your next <em>favourite.</em></h1></section>
    <div className="catalog-search-wrap"><label htmlFor="catalog-search">Search collections</label><div className="catalog-search"><input id="catalog-search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search collections..."/><Search size={21}/></div></div>
    <div className="catalog-filters">{filters.map(f=><button key={f} className={filter===f?'selected':''} onClick={()=>setFilter(f)}>{f}</button>)}</div>
    <div className="catalog-results"><span>{shown.length} products</span><span>Curated digital collections</span></div>
    {shown.length ? <div className="catalog-grid">{shown.map(p=><ProductCard key={p.id} p={p} onPreview={setPreview} onBuy={beginCheckout}/>)}</div> : <div className="empty-state"><Search size={25}/><h3>No products found</h3><p>Try another search or choose a different collection.</p><button className="quiet-link" onClick={()=>{setQuery('');setFilter('All collections')}}>Clear filters <ArrowRight size={15}/></button></div>}
  </main><Footer/><PreviewModal product={preview} close={()=>setPreview(null)} onBuy={beginCheckout}/><PaymentChoiceModal product={checkout} close={closeCheckout} onSelect={completeOrder}/></>
}
function ProductDetail() {
 const {id}=useParams(), [items]=useState(readProducts), p=items.find(x=>x.id===Number(id)), [method,setMethod]=useState('Venmo'), [notice,setNotice]=useState(false)
 if(!p)return <><Header/><div className="empty-state"><h2>Product not found</h2><Link to="/shop">Back to shop</Link></div><Footer/></>
 const buy=()=>{const message='Hello! I would like to purchase "'+p.name+'" for '+money(p.price,p.currency)+'. Preferred payment method: '+method+'. Please send me the instructions to complete my order.';let channels=[];try{channels=JSON.parse(localStorage.getItem('bs_channels')||'[]')}catch{}const channel=[...channels].reverse().find(c=>c&&c.enabled!==false&&c.url);if(!channel){setNotice(true);return}let destination=channel.url.trim();try{const url=new URL(destination);const host=url.hostname.toLowerCase().replace(/^www\\./,'');if(host==='t.me'||host==='telegram.me'){const username=url.pathname.split('/').filter(Boolean)[0];if(username){const telegram=new URL('https://t.me/'+encodeURIComponent(username));telegram.searchParams.set('text',message);destination=telegram.toString()}}else if(host==='wa.me'||host.endsWith('whatsapp.com')){url.searchParams.set('text',message);destination=url.toString()}}catch{}setNotice(true);window.location.assign(destination)}
 return <><Header/><main className="detail-page"><Link to="/shop" className="back-link">← Back to collection</Link><div className="detail-layout"><div className="detail-image"><img src={p.preview} alt={p.name+' preview'}/><span>PRODUCT PREVIEW</span></div><div className="detail-copy"><span className="eyebrow">{p.category} / DIGITAL COLLECTION</span><h1>{p.name}</h1><p>{p.description}</p><div className="detail-size"><span>Content size</span><b>{p.size}</b></div><div className="detail-price">{money(p.price,p.currency)}</div><label className="field-label">Choose a payment method</label><select className="detail-select" value={method} onChange={e=>setMethod(e.target.value)}><option>Venmo</option><option>Cash App</option><option>Apple Pay</option><option>Crypto</option><option>Binance</option><option>Gift Card</option><option>PayPal</option><option>Chime</option><option>Mastercard</option></select><button className="button button-dark full" onClick={buy}>Continue to order <ArrowRight size={17}/></button><div className="secure-note"><ShieldCheck size={17}/> Your order enquiry opens through your selected contact channel. No account needed.</div>{notice&&<p className="notice">Your order message is ready. If no contact channel opened, add and enable one in Admin → Contact Channels.</p>}</div></div></main><Footer/></>
}
const adminNav=[['Overview',LayoutDashboard],['Products',Boxes],['Categories',Tags],['Orders',ClipboardList],['Payment Methods',CreditCard],['Contact Channels',MessageCircle],['Promotions',Megaphone],['Website Settings',Settings],['Admin Management',Users]]
function AdminLogin(){const [email,setEmail]=useState(''),[password,setPassword]=useState(''),[show,setShow]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState('');const navigate=useNavigate();const signIn=async e=>{e.preventDefault();setError('');if(!supabase){setError('Admin sign-in is not configured. Check the Supabase environment variables in Vercel.');return}setBusy(true);try{const {error:authError}=await supabase.auth.signInWithPassword({email:email.trim(),password});if(authError)throw authError;navigate('/admin',{replace:true})}catch(err){setError(err.message||'Unable to sign in. Check your details and try again.')}finally{setBusy(false)}};return <div className="login-page"><Link to="/" className="wordmark"><span className="mark">B.</span><span>BEST SELLER</span></Link><div className="login-card"><span className="eyebrow">PRIVATE ADMIN AREA</span><h1>Welcome <em>back.</em></h1><p>Sign in to manage your store and collections.</p><form onSubmit={signIn}><label>Email address</label><input type="email" autoComplete="username" placeholder="you@yourstore.com" value={email} onChange={e=>setEmail(e.target.value)} required/><label>Password</label><div className="password-field"><input type={show?'text':'password'} autoComplete="current-password" placeholder="Enter your password" value={password} onChange={e=>setPassword(e.target.value)} required/><button type="button" onClick={()=>setShow(!show)}>{show?'Hide':'Show'}</button></div>{error&&<p className="login-error" role="alert">{error}</p>}<button className="button button-dark full" type="submit" disabled={busy}>{busy?'Signing in…':'Sign in'} <ArrowRight size={17}/></button></form><div className="login-foot"><ShieldCheck size={16}/> Protected by Supabase Auth. No public registration.</div></div><Link className="login-back" to="/">← Return to storefront</Link></div>}
function AdminShell(){const [active,setActive]=useState('Overview');const [menu,setMenu]=useState(false);const Icon=adminNav.find(n=>n[0]===active)?.[1]||LayoutDashboard;return <div className="admin-layout"><aside className={menu?'admin-sidebar show':'admin-sidebar'}><Link to="/" className="wordmark"><span className="mark">B.</span><span>BEST SELLER</span></Link><div className="admin-label">WORKSPACE</div><nav>{adminNav.map(([name,I])=><button key={name} className={active===name?'active':''} onClick={()=>{setActive(name);setMenu(false)}}><I size={17}/>{name}</button>)}</nav><div className="sidebar-bottom"><div className="admin-avatar">BS</div><div><b>Store owner</b><small>Administrator</small></div><button aria-label="Sign out" onClick={()=>location.href='/admin/login'}><LogOut size={17}/></button></div></aside><main className="admin-main"><header className="admin-topbar"><button className="mobile-menu" onClick={()=>setMenu(!menu)}><Menu/></button><div><span className="eyebrow">BEST SELLER / ADMIN</span><h1>{active}</h1></div><Link to="/" className="view-store">View storefront <ArrowUpRight size={15}/></Link></header>{active==='Overview'?<div className="admin-content"><div className="welcome-row"><div><h2>Good morning.</h2><p>Here’s what’s happening with your store.</p></div><span className="date-chip">Store overview · Today</span></div><div className="stats-grid">{[['Total products','24',Boxes],['Published products','18',Package],['Total orders','126',ClipboardList],['Verified revenue','₦842,500',CircleDollarSign]].map(([l,v,I])=><div className="stat-card" key={l}><div><span>{l}</span><I size={18}/></div><strong>{v}</strong><small><TrendingUp size={13}/> Store data preview</small></div>)}</div><div className="admin-panels"><section className="admin-panel"><div className="panel-heading"><div><h3>Recent orders</h3><p>Your latest customer enquiries</p></div><button onClick={()=>setActive('Orders')}>View all <ArrowRight size={14}/></button></div><div className="orders-table"><div className="table-head"><span>ORDER</span><span>PRODUCT</span><span>AMOUNT</span><span>STATUS</span></div>{[['BS-000126','The Creator Toolkit','₦8,500','Pending'],['BS-000125','Studio Preset Collection','₦6,200','Payment received'],['BS-000124','Business Planner','₦4,800','Completed'],['BS-000123','Motion Design Essentials','₦12,500','Processing']].map(o=><div className="table-row" key={o[0]}><b>{o[0]}</b><span>{o[1]}</span><strong>{o[2]}</strong><i className={'status '+o[3].toLowerCase().replace(' ','-')}>{o[3]}</i></div>)}</div></section><section className="admin-panel quick-panel"><div className="panel-heading"><div><h3>Quick actions</h3><p>Keep your shop up to date</p></div></div>{[['Add a product',Boxes,'Products'],['Review orders',ClipboardList,'Orders'],['Edit payment methods',CreditCard,'Payment Methods'],['Update storefront',Settings,'Website Settings']].map(([t,I,n])=><button className="quick-action" key={t} onClick={()=>setActive(n)}><span><I size={17}/>{t}</span><ArrowUpRight size={16}/></button>)}</section></div><div className="setup-note"><ShieldCheck size={19}/><div><b>Preview workspace</b><p>This is the first interface build. Secure admin authentication, database records and live store metrics will be connected in the next development phase.</p></div></div></div>:<div className="admin-content placeholder-admin"><div className="placeholder-icon"><Icon size={25}/></div><span className="eyebrow">WORKSPACE SECTION</span><h2>{active}</h2><p>The {active.toLowerCase()} workspace is mapped into the admin navigation. Its management tools will be built next, following the agreed store workflow.</p><button className="button button-dark" onClick={()=>setActive('Overview')}>Back to overview <ArrowRight size={16}/></button></div>}</main></div>}
function App(){return <BrowserRouter><Routes><Route path="/" element={<Catalog/>}/><Route path="/shop" element={<Catalog/>}/><Route path="/product/:id" element={<ProductDetail/>}/><Route path="/admin/login" element={<AdminLogin/>}/><Route path="/admin" element={<AdminWorkspace/>}/></Routes></BrowserRouter>}
createRoot(document.getElementById('root')).render(<React.StrictMode><App/></React.StrictMode>)
