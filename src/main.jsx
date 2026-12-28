// Trigger fresh Vercel build after Supabase environment configuration
import React, { useMemo, useState } from 'react'
import { createClient } from '@supabase/supabase-js'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Link, Route, Routes, useNavigate, useParams } from 'react-router-dom'
import { ArrowRight, ArrowUpRight, Search, ShoppingBag, Menu, X, Play, Image as ImageIcon, SlidersHorizontal, ChevronDown, Check, ShieldCheck, Package, LayoutDashboard, Boxes, Tags, ClipboardList, CreditCard, MessageCircle, Megaphone, Settings, LogOut, Plus, MoreHorizontal, Eye, Pencil, Trash2, TrendingUp, Clock3, CircleDollarSign } from 'lucide-react'
import './style.css'
import AdminWorkspace, { paymentVisuals } from './admin.jsx'
const supabaseUrl=import.meta.env.VITE_SUPABASE_URL
const supabaseKey=import.meta.env.VITE_SUPABASE_ANON_KEY
const supabase=supabaseUrl&&supabaseKey?createClient(supabaseUrl,supabaseKey):null

const currencySymbols = { USD:'
const resetOldDemoData = () => { try { if(localStorage.getItem('bs_empty_catalog_reset_v3')!=='done') { localStorage.removeItem('bs_products'); localStorage.removeItem('bs_orders'); localStorage.setItem('bs_empty_catalog_reset_v3','done') } } catch {} }
const readProducts = () => { resetOldDemoData(); try { const saved=JSON.parse(localStorage.getItem('bs_products')||'[]'); return Array.isArray(saved)?saved:[] } catch { return [] } }
const readPromotions = () => { try { const saved=JSON.parse(localStorage.getItem('bs_promos')||'[]'); return Array.isArray(saved)?saved:[] } catch { return [] } }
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
      {p.coverType==='video' ? <video src={p.cover} muted playsInline loop autoPlay preload="metadata"/> : <img src={p.cover} alt={p.name}/>}
      {p.fileCount && <span className="catalog-tag">{p.fileCount}</span>}
    </button>
    <div className="catalog-card-body">
      <h3>{p.name}</h3><p className="catalog-description">{p.description}</p>
      <div className="catalog-badges"><span>{p.category}</span><span>{p.size}</span></div>
      <div className="catalog-price">{p.promotionDiscount>0&&<del>{money(p.originalPrice,p.currency)}</del>} {money(p.price,p.currency)}</div>
      <div className="catalog-actions"><button className="preview-button" onClick={()=>onPreview(p)}>Preview</button><button className="buy-button" type="button" onClick={()=>onBuy(p)}>Buy now <small>{money(p.price,p.currency)}</small></button></div>
    </div>
  </article>
}
function PreviewModal({product, close, onBuy}) {
  if (!product) return null
  return <div className="modal-backdrop" onClick={close}><section className="preview-modal" onClick={e => e.stopPropagation()}><button className="modal-close" onClick={close}><X size={19}/></button>{product.previewType==='video'?<video className="preview-media-video" src={product.preview} poster={product.cover||undefined} controls playsInline preload="metadata" aria-label={product.name+' video preview'}><source src={product.preview} type={/\.webm($|\?)/i.test(product.preview)?'video/webm':'video/mp4'}/>Your browser cannot play this video. Please use an MP4 encoded with H.264 or a WebM video.</video>:<img src={product.preview} alt={product.name + ' preview'}/>}<div className="preview-copy"><span className="eyebrow">{product.category} / PREVIEW</span><h2>{product.name}</h2><p>{product.description}</p><div className="preview-details"><span>Content size <b>{product.size}</b></span><strong>{money(product.price,product.currency)}</strong></div><button className="button button-dark full" type="button" onClick={()=>onBuy(product)}>Buy now <ArrowRight size={17}/></button></div></section></div>
}
function PaymentChoiceModal({product, close, onSelect, methods}) {
  if(!product) return null
  return <div className="checkout-backdrop" onClick={close}>
    <section className="checkout-card" role="dialog" aria-modal="true" aria-labelledby="checkout-title" onClick={event=>event.stopPropagation()}>
      <button className="checkout-close" type="button" onClick={close} aria-label="Close payment options"><X size={19}/></button>
      <span className="eyebrow">SECURE ORDER ENQUIRY</span>
      <h2 id="checkout-title">Choose how to pay</h2>
      <p className="checkout-product-name">{product.name}</p>
      <div className="checkout-product-total"><span>Order total</span><strong>{money(product.price,product.currency)}</strong></div>
      <div className="checkout-method-heading">AVAILABLE PAYMENT METHODS</div>
      {methods.length ? <div className="checkout-method-list">{methods.map(method=>{const meta=paymentVisuals[method];return <button type="button" className="checkout-method-option" key={method} onClick={()=>onSelect(product,method)}><span className="payment-brand-icon checkout-brand-icon" style={{'--brand':meta.color,'--brand-ink':meta.ink}}>{meta.logo&&<img src={meta.logo} alt="" loading="lazy" onError={e=>{e.currentTarget.style.display='none';e.currentTarget.parentElement.querySelector('.payment-icon-fallback').style.display='grid'}}/>}<span className="payment-icon-fallback" style={{display:meta.logo?'none':'grid'}}>{meta.fallback}</span></span><span>{method}</span><ArrowRight size={17}/></button>})}</div> : <div className="checkout-no-methods">No payment methods are available right now. Please contact the store.</div>}
      <p className="checkout-footnote">Selecting a method opens our Telegram chat with your order details ready to send.</p>
    </section>
  </div>
}
function Catalog() {
  const [items,setItems] = useState([]);
  const [promotions,setPromotions] = useState([]);
  const [paymentMethods,setPaymentMethods] = useState([]);
  const [channels,setChannels] = useState([]);
  const [loading,setLoading] = useState(true);
  const [query,setQuery] = useState('');
  const [filter,setFilter] = useState('All collections');
  const [preview,setPreview] = useState(null);
  const [checkout,setCheckout] = useState(null);
  React.useEffect(()=>{
    let alive=true;
    if(!supabase){setLoading(false);return ()=>{alive=false}};
    supabase.from('storefront_config').select('data').eq('id',1).maybeSingle().then(({data,error})=>{
      if(!alive)return;
      if(error) console.error('Unable to load storefront data:',error.message);
      const config=data?.data||{};
      setItems(Array.isArray(config.products)?config.products:[]);
      setPromotions(Array.isArray(config.promos)?config.promos:[]);
      setPaymentMethods(Array.isArray(config.payments)?config.payments.filter(x=>paymentVisuals[x]):[]);
      setChannels(Array.isArray(config.channels)?config.channels.filter(x=>x&&x.enabled!==false&&x.url):[]);
      setLoading(false);
    });
    return ()=>{alive=false};
  },[]);
  const [clock,setClock] = useState(Date.now());
  React.useEffect(()=>{const timer=setInterval(()=>setClock(Date.now()),1000);return()=>clearInterval(timer)},[]);
  const productCategories = [...new Set(items.map(p => (p.category||'').trim()).filter(Boolean))].sort((a,b)=>a.localeCompare(b));
  const filters = ['All collections', ...productCategories];
  const shown = useMemo(() => items.filter(p => {
    const text = (p.name+' '+p.description+' '+(p.category||'')).toLowerCase();
    return text.includes(query.toLowerCase()) && (filter==='All collections' || (p.category||'').trim()===filter) && p.status!=='draft';
  }),[items,query,filter]);
  const livePromotion=promotions.find(p=>clock>=new Date(p.startAt||0).getTime()&&clock<new Date(p.endAt||0).getTime());
  const upcomingPromotion=promotions.filter(p=>clock<new Date(p.startAt||0).getTime()&&new Date(p.endAt||0).getTime()>clock).sort((x,y)=>new Date(x.startAt)-new Date(y.startAt))[0];
  const featuredPromotion=livePromotion||upcomingPromotion;
  const featuredProductIds=featuredPromotion?(featuredPromotion.productIds||(featuredPromotion.productId?[featuredPromotion.productId]:[])).map(String):[];const promotionProducts=items.filter(p=>featuredProductIds.includes(String(p.id)));const promotionProduct=promotionProducts[0]||null;
  const promotionTarget=featuredPromotion?(livePromotion?new Date(featuredPromotion.endAt).getTime():new Date(featuredPromotion.startAt).getTime()):0;
  const promotionRemaining=Math.max(0,promotionTarget-clock);
  const promotionHours=String(Math.floor(promotionRemaining/3600000)).padStart(2,'0');
  const promotionMinutes=String(Math.floor(promotionRemaining%3600000/60000)).padStart(2,'0');
  const promotionSeconds=String(Math.floor(promotionRemaining%60000/1000)).padStart(2,'0');
  const beginCheckout = product => { setPreview(null); setCheckout(product); };
  const closeCheckout = () => setCheckout(null);
  const completeOrder = async (product, method) => {
    if(!supabase){setCheckout(null);window.alert('The store is temporarily unavailable. Please try again later.');return;}
    const message = 'Hello! I would like to purchase "'+product.name+'" for '+money(product.price,product.currency)+'. Preferred payment method: '+method+'. Please send me the instructions to complete my order.';
    const reference='BS-'+Date.now().toString(36).toUpperCase();
    const {error:orderError}=await supabase.from('orders').insert({reference,product_name:product.name,payment_method:method,amount:Number(product.price),status:'Pending'});
    if(orderError){console.error('Order enquiry could not be saved:',orderError.message);setCheckout(null);window.alert('We could not record your order enquiry. Please try again.');return;}
    const channel=[...channels].reverse().find(c=>{try{const host=new URL(/^https?:\/\//i.test(c.url)?c.url:'https://'+c.url).hostname.toLowerCase().replace(/^www[.]/,'');return host==='t.me'||host==='telegram.me'||host==='wa.me'||host.endsWith('whatsapp.com')}catch{return false}});
    if(!channel){setCheckout(null);window.alert('The store has not configured an active Telegram or WhatsApp contact channel yet. Please contact the store.');return;}
    try{
      const url=new URL(/^https?:\/\//i.test(channel.url)?channel.url:'https://'+channel.url);
      const host=url.hostname.toLowerCase().replace(/^www[.]/,'');
      if(host==='t.me'||host==='telegram.me'){const username=url.pathname.split('/').filter(Boolean)[0];if(!username)throw new Error('Telegram username is missing');const telegram=new URL('https://t.me/'+encodeURIComponent(username));telegram.searchParams.set('text',message);window.location.assign(telegram.toString());}
      else if(host==='wa.me'||host.endsWith('whatsapp.com')){url.searchParams.set('text',message);window.location.assign(url.toString());}
    }catch{window.alert('The configured contact channel link is invalid.');}
  };
  return <><Header/><main className="catalog-page">
    {featuredPromotion&&promotionProducts.length>0&&<section className={"live-promotion shop-promotion "+(livePromotion?"promotion-active":"promotion-waiting")} aria-label="Featured store promotion"><div className="live-promotion-copy"><span className="live-promotion-kicker">{livePromotion?"LIMITED-TIME PROMOTION":"COMING SOON"}</span><h2>{featuredPromotion.title}</h2><p>{promotionProducts.map(p=>p.name).join(", ")}{featuredPromotion.discount?" · "+featuredPromotion.discount+"% off":""}{featuredPromotion.code?" · Use code "+featuredPromotion.code:""}</p><button onClick={()=>beginCheckout(promotionProduct)}>{livePromotion?"Shop promotion":"Preview featured product"} <ArrowRight size={16}/></button></div><div className="live-promotion-timer"><small>{livePromotion?"PROMOTION ENDS IN":"PROMOTION STARTS IN"}</small><strong>{promotionHours}:{promotionMinutes}:{promotionSeconds}</strong><span>HOURS&nbsp;&nbsp; MIN&nbsp;&nbsp; SEC</span></div></section>}
    <section className="offer-banner"><div><span className="offer-kicker"><i/> THE BEST SELLER EDIT</span><h2>Explore the latest collections</h2><p>Find useful digital products and choose your next favourite.</p></div><div className="offer-side"><span>FRESH FINDS</span><strong>NEW<br/>DROPS</strong></div></section>
    <section className="catalog-heading"><span className="eyebrow">THE COLLECTION</span><h1>Find your next <em>favourite.</em></h1></section>
    <div className="catalog-search-wrap"><label htmlFor="catalog-search">Search collections</label><div className="catalog-search"><input id="catalog-search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search collections..."/><Search size={21}/></div></div>
    <div className="catalog-filters">{filters.map(f=><button key={f} className={filter===f?'selected':''} onClick={()=>setFilter(f)}>{f}</button>)}</div>
    <div className="catalog-results"><span>{shown.length} products</span><span>Curated digital collections</span></div>
    {loading?<div className="empty-state"><p>Loading the collection…</p></div>:shown.length?<div className="catalog-grid">{shown.map(p=>{const promo=promotions.find(x=>clock>=new Date(x.startAt||0).getTime()&&clock<new Date(x.endAt||0).getTime()&&(x.productIds||(x.productId?[x.productId]:[])).map(String).includes(String(p.id)));const percent=Math.min(100,Math.max(0,Number(promo?.discount)||0));const finalPrice=percent?Number((Number(p.price)*(1-percent/100)).toFixed(2)):Number(p.price);return <ProductCard key={p.id} p={{...p,originalPrice:p.price,price:finalPrice,promotionDiscount:percent}} onPreview={setPreview} onBuy={beginCheckout}/>})}</div>:<div className="empty-state"><Search size={25}/><h3>{query||filter!=='All collections'?'No products found':'The collection is being prepared'}</h3><p>{query||filter!=='All collections'?'Try another search or choose a different collection.':'New digital collections will appear here as soon as they are published.'}</p>{(query||filter!=='All collections')&&<button className="quiet-link" onClick={()=>{setQuery('');setFilter('All collections')}}>Clear filters <ArrowRight size={15}/></button>}</div>}
  </main><Footer/><PreviewModal product={preview} close={()=>setPreview(null)} onBuy={beginCheckout}/><PaymentChoiceModal product={checkout} close={closeCheckout} onSelect={completeOrder} methods={paymentMethods}/></>;
}
function ProductDetail() {
 const {id}=useParams(),[items,setItems]=useState([]),[methods,setMethods]=useState([]),[channels,setChannels]=useState([]),[promotions,setPromotions]=useState([]),[loading,setLoading]=useState(true),[method,setMethod]=useState(''),[notice,setNotice]=useState('')
 React.useEffect(()=>{let alive=true;supabase.from('storefront_config').select('data').eq('id',1).maybeSingle().then(({data,error})=>{if(!alive)return;const config=data?.data||{};setItems(Array.isArray(config.products)?config.products:[]);setPromotions(Array.isArray(config.promos)?config.promos:[]);setMethods(Array.isArray(config.payments)?config.payments.filter(x=>paymentVisuals[x]):[]);setChannels(Array.isArray(config.channels)?config.channels.filter(c=>c&&c.enabled!==false&&c.url):[]);if(error)setNotice('Unable to load this product right now.');setLoading(false)});return()=>{alive=false}},[])
 const baseProduct=items.find(x=>String(x.id)===String(id));const activeProductPromo=promotions.find(x=>Date.now()>=new Date(x.startAt||0).getTime()&&Date.now()<new Date(x.endAt||0).getTime()&&(x.productIds||(x.productId?[x.productId]:[])).map(String).includes(String(id)));const productDiscount=Math.min(100,Math.max(0,Number(activeProductPromo?.discount)||0));const p=baseProduct?{...baseProduct,originalPrice:baseProduct.price,price:productDiscount?Number((Number(baseProduct.price)*(1-productDiscount/100)).toFixed(2)):baseProduct.price,promotionDiscount:productDiscount}:null
 React.useEffect(()=>{if(!method&&methods.length)setMethod(methods[0])},[methods,method])
 if(loading)return <><Header/><main className="detail-page"><div className="empty-state">Loading product…</div></main><Footer/></>
 if(!p)return <><Header/><div className="empty-state"><h2>Product not found</h2><Link to="/shop">Back to shop</Link></div><Footer/></>
 const buy=async()=>{if(!methods.includes(method)){setNotice('No payment methods are currently enabled. Please contact the store.');return}const message='Hello! I would like to purchase "'+p.name+'" for '+money(p.price,p.currency)+'. Preferred payment method: '+method+'. Please send me the instructions to complete my order.';const reference='BS-'+Date.now().toString(36).toUpperCase();const {error}=await supabase.from('orders').insert({reference,product_name:p.name,payment_method:method,amount:Number(p.price),status:'Pending'});if(error){setNotice('We could not record your order enquiry. Please try again.');return}const channel=[...channels].reverse().find(c=>{try{const host=new URL(c.url).hostname.toLowerCase().replace(/^www[.]/,'');return host==='t.me'||host==='telegram.me'||host==='wa.me'||host.endsWith('whatsapp.com')}catch{return false}});if(!channel){setNotice('Your enquiry was saved, but the store has not configured an active Telegram or WhatsApp channel.');return}try{const url=new URL(channel.url),host=url.hostname.toLowerCase().replace(/^www[.]/,'');if(host==='t.me'||host==='telegram.me'){const username=url.pathname.split('/').filter(Boolean)[0];if(!username)throw new Error();const telegram=new URL('https://t.me/'+encodeURIComponent(username));telegram.searchParams.set('text',message);window.location.assign(telegram.toString())}else if(host==='wa.me'||host.endsWith('whatsapp.com')){url.searchParams.set('text',message);window.location.assign(url.toString())}}catch{setNotice('The store contact link is invalid. Please contact the store directly.')}}
 return <><Header/><main className="detail-page"><Link to="/shop" className="back-link">← Back to collection</Link><div className="detail-layout"><div className="detail-image">{p.previewType==='video'?<video src={p.preview} poster={p.coverType==='image'?p.cover:undefined} controls playsInline preload="metadata"/>:<img src={p.preview} alt={p.name+' preview'}/>}<span>PRODUCT PREVIEW</span></div><div className="detail-copy"><span className="eyebrow">{p.category} / DIGITAL COLLECTION</span><h1>{p.name}</h1><p>{p.description}</p><div className="detail-size"><span>Content size</span><b>{p.size}</b></div>{p.fileCount&&<div className="detail-size"><span>Number of files</span><b>{p.fileCount}</b></div>}<div className="detail-price">{p.promotionDiscount>0&&<del>{money(p.originalPrice,p.currency)}</del>} {money(p.price,p.currency)}</div><label className="field-label" htmlFor="detail-payment">Choose an enabled payment method</label><select id="detail-payment" className="detail-select" value={method} onChange={e=>setMethod(e.target.value)} disabled={!methods.length}>{methods.map(m=><option key={m} value={m}>{m==='Master card'?'Mastercard':m}</option>)}</select><button className="button button-dark full" onClick={buy} disabled={!methods.length}>Continue to order <ArrowRight size={17}/></button><div className="secure-note"><ShieldCheck size={17}/> Your order enquiry is recorded securely. No account needed.</div>{notice&&<p className="notice" role="status">{notice}</p>}</div></div></main><Footer/></>
}
const adminNav=[['Overview',LayoutDashboard],['Products',Boxes],['Categories',Tags],['Orders',ClipboardList],['Payment Methods',CreditCard],['Contact Channels',MessageCircle],['Promotions',Megaphone],['Website Settings',Settings]]
function AdminLogin(){
 const [email,setEmail]=useState(''),[password,setPassword]=useState(''),[newPassword,setNewPassword]=useState(''),[confirmPassword,setConfirmPassword]=useState(''),[show,setShow]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState(''),[notice,setNotice]=useState(''),[mode,setMode]=useState('signin');
 const navigate=useNavigate();
 React.useEffect(()=>{if(!supabase)return;const {data:{subscription}}=supabase.auth.onAuthStateChange(event=>{if(event==='PASSWORD_RECOVERY'){setMode('reset');setError('');setNotice('Choose a new password for your admin account.')}});return()=>subscription.unsubscribe()},[]);
 const signIn=async e=>{e.preventDefault();setError('');setNotice('');if(!supabase){setError('Admin sign-in is not configured. Check the Supabase environment variables in Vercel.');return}setBusy(true);try{const {error:authError}=await supabase.auth.signInWithPassword({email:email.trim(),password});if(authError)throw authError;navigate('/admin',{replace:true})}catch(err){setError(err.message||'Unable to sign in. Check your details and try again.')}finally{setBusy(false)}};
 const sendReset=async e=>{e.preventDefault();setError('');setNotice('');if(!supabase){setError('Password recovery is not configured. Check the Supabase environment variables in Vercel.');return}setBusy(true);try{const {error:resetError}=await supabase.auth.resetPasswordForEmail(email.trim(),{redirectTo:window.location.origin+'/admin/login'});if(resetError)throw resetError;setNotice('If an account exists for this email, a password reset link has been sent. Check your inbox.')}catch(err){setError(err.message||'Unable to send a reset email. Please try again.')}finally{setBusy(false)}};
 const saveNewPassword=async e=>{e.preventDefault();setError('');setNotice('');if(newPassword.length<6){setError('Your new password must be at least 6 characters.');return}if(newPassword!==confirmPassword){setError('The passwords do not match.');return}setBusy(true);try{const {error:updateError}=await supabase.auth.updateUser({password:newPassword});if(updateError)throw updateError;setNotice('Your password has been updated. You can now continue to the admin dashboard.');setMode('signin');setPassword('');setNewPassword('');setConfirmPassword('')}catch(err){setError(err.message||'Unable to update your password. Request a new reset link and try again.')}finally{setBusy(false)}};
 const backToSignIn=()=>{setMode('signin');setError('');setNotice('')};
 return <div className="login-page"><Link to="/" className="wordmark"><span className="mark">B.</span><span>BEST SELLER</span></Link><div className="login-card"><span className="eyebrow">PRIVATE ADMIN AREA</span><h1>{mode==='forgot'?<>Reset your <em>password.</em></>:mode==='reset'?<>Choose a <em>new password.</em></>:<>Welcome <em>back.</em></>}</h1><p>{mode==='forgot'?'Enter the email address linked to your administrator account. We’ll send you a secure reset link.':mode==='reset'?'Create a new password for your administrator account.':'Sign in to manage your store and collections.'}</p>
 {mode==='signin'&&<form onSubmit={signIn}><label>Email address</label><input type="email" autoComplete="username" placeholder="you@yourstore.com" value={email} onChange={e=>setEmail(e.target.value)} required/><label>Password</label><div className="password-field"><input type={show?'text':'password'} autoComplete="current-password" placeholder="Enter your password" value={password} onChange={e=>setPassword(e.target.value)} required/><button type="button" onClick={()=>setShow(!show)}>{show?'Hide':'Show'}</button></div><div className="login-options"><span></span><button className="forgot" type="button" onClick={()=>{setMode('forgot');setError('');setNotice('')}}>Forgot password?</button></div>{error&&<p className="login-error" role="alert">{error}</p>}{notice&&<p className="login-success" role="status">{notice}</p>}<button className="button button-dark full" type="submit" disabled={busy}>{busy?'Signing in…':'Sign in'} <ArrowRight size={17}/></button></form>}
 {mode==='forgot'&&<form onSubmit={sendReset}><label>Email address</label><input type="email" autoComplete="email" placeholder="you@yourstore.com" value={email} onChange={e=>setEmail(e.target.value)} required/>{error&&<p className="login-error" role="alert">{error}</p>}{notice&&<p className="login-success" role="status">{notice}</p>}<button className="button button-dark full" type="submit" disabled={busy}>{busy?'Sending link…':'Send reset link'} <ArrowRight size={17}/></button><button className="login-text-button" type="button" onClick={backToSignIn}>← Back to sign in</button></form>}
 {mode==='reset'&&<form onSubmit={saveNewPassword}><label>New password</label><div className="password-field"><input type={show?'text':'password'} autoComplete="new-password" placeholder="At least 6 characters" value={newPassword} onChange={e=>setNewPassword(e.target.value)} required/><button type="button" onClick={()=>setShow(!show)}>{show?'Hide':'Show'}</button></div><label>Confirm new password</label><input type={show?'text':'password'} autoComplete="new-password" placeholder="Enter it again" value={confirmPassword} onChange={e=>setConfirmPassword(e.target.value)} required/>{error&&<p className="login-error" role="alert">{error}</p>}{notice&&<p className="login-success" role="status">{notice}</p>}<button className="button button-dark full" type="submit" disabled={busy}>{busy?'Updating password…':'Update password'} <ArrowRight size={17}/></button></form>}
 {mode==='signin'&&<div className="login-foot"><ShieldCheck size={16}/> Protected by Supabase Auth. No public registration.</div>}</div><Link className="login-back" to="/">← Return to storefront</Link></div>
}
function AdminShell(){const [active,setActive]=useState('Overview');const [menu,setMenu]=useState(false);const Icon=adminNav.find(n=>n[0]===active)?.[1]||LayoutDashboard;return <div className="admin-layout"><aside className={menu?'admin-sidebar show':'admin-sidebar'}><Link to="/" className="wordmark"><span className="mark">B.</span><span>BEST SELLER</span></Link><div className="admin-label">WORKSPACE</div><nav>{adminNav.map(([name,I])=><button key={name} className={active===name?'active':''} onClick={()=>{setActive(name);setMenu(false)}}><I size={17}/>{name}</button>)}</nav><div className="sidebar-bottom"><div className="admin-avatar">BS</div><div><b>Store owner</b><small>Administrator</small></div><button aria-label="Sign out" onClick={()=>location.href='/admin/login'}><LogOut size={17}/></button></div></aside><main className="admin-main"><header className="admin-topbar"><button className="mobile-menu" onClick={()=>setMenu(!menu)}><Menu/></button><div><span className="eyebrow">BEST SELLER / ADMIN</span><h1>{active}</h1></div><Link to="/" className="view-store">View storefront <ArrowUpRight size={15}/></Link></header>{active==='Overview'?<div className="admin-content"><div className="welcome-row"><div><h2>Good morning.</h2><p>Here’s what’s happening with your store.</p></div><span className="date-chip">Store overview · Today</span></div><div className="stats-grid">{[['Total products','24',Boxes],['Published products','18',Package],['Total orders','126',ClipboardList],['Verified revenue','$842,500',CircleDollarSign]].map(([l,v,I])=><div className="stat-card" key={l}><div><span>{l}</span><I size={18}/></div><strong>{v}</strong><small><TrendingUp size={13}/> Store data preview</small></div>)}</div><div className="admin-panels"><section className="admin-panel"><div className="panel-heading"><div><h3>Recent orders</h3><p>Your latest customer enquiries</p></div><button onClick={()=>setActive('Orders')}>View all <ArrowRight size={14}/></button></div><div className="orders-table"><div className="table-head"><span>ORDER</span><span>PRODUCT</span><span>AMOUNT</span><span>STATUS</span></div>{[['BS-000126','The Creator Toolkit','$8,500','Pending'],['BS-000125','Studio Preset Collection','$6,200','Payment received'],['BS-000124','Business Planner','$4,800','Completed'],['BS-000123','Motion Design Essentials','$12,500','Processing']].map(o=><div className="table-row" key={o[0]}><b>{o[0]}</b><span>{o[1]}</span><strong>{o[2]}</strong><i className={'status '+o[3].toLowerCase().replace(' ','-')}>{o[3]}</i></div>)}</div></section><section className="admin-panel quick-panel"><div className="panel-heading"><div><h3>Quick actions</h3><p>Keep your shop up to date</p></div></div>{[['Add a product',Boxes,'Products'],['Review orders',ClipboardList,'Orders'],['Edit payment methods',CreditCard,'Payment Methods'],['Update storefront',Settings,'Website Settings']].map(([t,I,n])=><button className="quick-action" key={t} onClick={()=>setActive(n)}><span><I size={17}/>{t}</span><ArrowUpRight size={16}/></button>)}</section></div><div className="setup-note"><ShieldCheck size={19}/><div><b>Preview workspace</b><p>This is the first interface build. Secure admin authentication, database records and live store metrics will be connected in the next development phase.</p></div></div></div>:<div className="admin-content placeholder-admin"><div className="placeholder-icon"><Icon size={25}/></div><span className="eyebrow">WORKSPACE SECTION</span><h2>{active}</h2><p>The {active.toLowerCase()} workspace is mapped into the admin navigation. Its management tools will be built next, following the agreed store workflow.</p><button className="button button-dark" onClick={()=>setActive('Overview')}>Back to overview <ArrowRight size={16}/></button></div>}</main></div>}
function App(){return <BrowserRouter><Routes><Route path="/" element={<Catalog/>}/><Route path="/shop" element={<Catalog/>}/><Route path="/product/:id" element={<ProductDetail/>}/><Route path="/admin/login" element={<AdminLogin/>}/><Route path="/admin" element={<AdminWorkspace/>}/></Routes></BrowserRouter>}
createRoot(document.getElementById('root')).render(<React.StrictMode><App/></React.StrictMode>)
, EUR:'€' }
const money = (n,currency='USD') => (currencySymbols[currency]||'
const resetOldDemoData = () => { try { if(localStorage.getItem('bs_empty_catalog_reset_v3')!=='done') { localStorage.removeItem('bs_products'); localStorage.removeItem('bs_orders'); localStorage.setItem('bs_empty_catalog_reset_v3','done') } } catch {} }
const readProducts = () => { resetOldDemoData(); try { const saved=JSON.parse(localStorage.getItem('bs_products')||'[]'); return Array.isArray(saved)?saved:[] } catch { return [] } }
const readPromotions = () => { try { const saved=JSON.parse(localStorage.getItem('bs_promos')||'[]'); return Array.isArray(saved)?saved:[] } catch { return [] } }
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
      {p.coverType==='video' ? <video src={p.cover} muted playsInline loop autoPlay preload="metadata"/> : <img src={p.cover} alt={p.name}/>}
      {p.fileCount && <span className="catalog-tag">{p.fileCount}</span>}
    </button>
    <div className="catalog-card-body">
      <h3>{p.name}</h3><p className="catalog-description">{p.description}</p>
      <div className="catalog-badges"><span>{p.category}</span><span>{p.size}</span></div>
      <div className="catalog-price">{p.promotionDiscount>0&&<del>{money(p.originalPrice,p.currency)}</del>} {money(p.price,p.currency)}</div>
      <div className="catalog-actions"><button className="preview-button" onClick={()=>onPreview(p)}>Preview</button><button className="buy-button" type="button" onClick={()=>onBuy(p)}>Buy now <small>{money(p.price,p.currency)}</small></button></div>
    </div>
  </article>
}
function PreviewModal({product, close, onBuy}) {
  if (!product) return null
  return <div className="modal-backdrop" onClick={close}><section className="preview-modal" onClick={e => e.stopPropagation()}><button className="modal-close" onClick={close}><X size={19}/></button>{product.previewType==='video'?<video className="preview-media-video" src={product.preview} poster={product.cover||undefined} controls playsInline preload="metadata" aria-label={product.name+' video preview'}><source src={product.preview} type={/\.webm($|\?)/i.test(product.preview)?'video/webm':'video/mp4'}/>Your browser cannot play this video. Please use an MP4 encoded with H.264 or a WebM video.</video>:<img src={product.preview} alt={product.name + ' preview'}/>}<div className="preview-copy"><span className="eyebrow">{product.category} / PREVIEW</span><h2>{product.name}</h2><p>{product.description}</p><div className="preview-details"><span>Content size <b>{product.size}</b></span><strong>{money(product.price,product.currency)}</strong></div><button className="button button-dark full" type="button" onClick={()=>onBuy(product)}>Buy now <ArrowRight size={17}/></button></div></section></div>
}
function PaymentChoiceModal({product, close, onSelect, methods}) {
  if(!product) return null
  return <div className="checkout-backdrop" onClick={close}>
    <section className="checkout-card" role="dialog" aria-modal="true" aria-labelledby="checkout-title" onClick={event=>event.stopPropagation()}>
      <button className="checkout-close" type="button" onClick={close} aria-label="Close payment options"><X size={19}/></button>
      <span className="eyebrow">SECURE ORDER ENQUIRY</span>
      <h2 id="checkout-title">Choose how to pay</h2>
      <p className="checkout-product-name">{product.name}</p>
      <div className="checkout-product-total"><span>Order total</span><strong>{money(product.price,product.currency)}</strong></div>
      <div className="checkout-method-heading">AVAILABLE PAYMENT METHODS</div>
      {methods.length ? <div className="checkout-method-list">{methods.map(method=>{const meta=paymentVisuals[method];return <button type="button" className="checkout-method-option" key={method} onClick={()=>onSelect(product,method)}><span className="payment-brand-icon checkout-brand-icon" style={{'--brand':meta.color,'--brand-ink':meta.ink}}>{meta.logo&&<img src={meta.logo} alt="" loading="lazy" onError={e=>{e.currentTarget.style.display='none';e.currentTarget.parentElement.querySelector('.payment-icon-fallback').style.display='grid'}}/>}<span className="payment-icon-fallback" style={{display:meta.logo?'none':'grid'}}>{meta.fallback}</span></span><span>{method}</span><ArrowRight size={17}/></button>})}</div> : <div className="checkout-no-methods">No payment methods are available right now. Please contact the store.</div>}
      <p className="checkout-footnote">Selecting a method opens our Telegram chat with your order details ready to send.</p>
    </section>
  </div>
}
function Catalog() {
  const [items,setItems] = useState([]);
  const [promotions,setPromotions] = useState([]);
  const [paymentMethods,setPaymentMethods] = useState([]);
  const [channels,setChannels] = useState([]);
  const [loading,setLoading] = useState(true);
  const [query,setQuery] = useState('');
  const [filter,setFilter] = useState('All collections');
  const [preview,setPreview] = useState(null);
  const [checkout,setCheckout] = useState(null);
  React.useEffect(()=>{
    let alive=true;
    if(!supabase){setLoading(false);return ()=>{alive=false}};
    supabase.from('storefront_config').select('data').eq('id',1).maybeSingle().then(({data,error})=>{
      if(!alive)return;
      if(error) console.error('Unable to load storefront data:',error.message);
      const config=data?.data||{};
      setItems(Array.isArray(config.products)?config.products:[]);
      setPromotions(Array.isArray(config.promos)?config.promos:[]);
      setPaymentMethods(Array.isArray(config.payments)?config.payments.filter(x=>paymentVisuals[x]):[]);
      setChannels(Array.isArray(config.channels)?config.channels.filter(x=>x&&x.enabled!==false&&x.url):[]);
      setLoading(false);
    });
    return ()=>{alive=false};
  },[]);
  const [clock,setClock] = useState(Date.now());
  React.useEffect(()=>{const timer=setInterval(()=>setClock(Date.now()),1000);return()=>clearInterval(timer)},[]);
  const productCategories = [...new Set(items.map(p => (p.category||'').trim()).filter(Boolean))].sort((a,b)=>a.localeCompare(b));
  const filters = ['All collections', ...productCategories];
  const shown = useMemo(() => items.filter(p => {
    const text = (p.name+' '+p.description+' '+(p.category||'')).toLowerCase();
    return text.includes(query.toLowerCase()) && (filter==='All collections' || (p.category||'').trim()===filter) && p.status!=='draft';
  }),[items,query,filter]);
  const livePromotion=promotions.find(p=>clock>=new Date(p.startAt||0).getTime()&&clock<new Date(p.endAt||0).getTime());
  const upcomingPromotion=promotions.filter(p=>clock<new Date(p.startAt||0).getTime()&&new Date(p.endAt||0).getTime()>clock).sort((x,y)=>new Date(x.startAt)-new Date(y.startAt))[0];
  const featuredPromotion=livePromotion||upcomingPromotion;
  const featuredProductIds=featuredPromotion?(featuredPromotion.productIds||(featuredPromotion.productId?[featuredPromotion.productId]:[])).map(String):[];const promotionProducts=items.filter(p=>featuredProductIds.includes(String(p.id)));const promotionProduct=promotionProducts[0]||null;
  const promotionTarget=featuredPromotion?(livePromotion?new Date(featuredPromotion.endAt).getTime():new Date(featuredPromotion.startAt).getTime()):0;
  const promotionRemaining=Math.max(0,promotionTarget-clock);
  const promotionHours=String(Math.floor(promotionRemaining/3600000)).padStart(2,'0');
  const promotionMinutes=String(Math.floor(promotionRemaining%3600000/60000)).padStart(2,'0');
  const promotionSeconds=String(Math.floor(promotionRemaining%60000/1000)).padStart(2,'0');
  const beginCheckout = product => { setPreview(null); setCheckout(product); };
  const closeCheckout = () => setCheckout(null);
  const completeOrder = async (product, method) => {
    if(!supabase){setCheckout(null);window.alert('The store is temporarily unavailable. Please try again later.');return;}
    const message = 'Hello! I would like to purchase "'+product.name+'" for '+money(product.price,product.currency)+'. Preferred payment method: '+method+'. Please send me the instructions to complete my order.';
    const reference='BS-'+Date.now().toString(36).toUpperCase();
    const {error:orderError}=await supabase.from('orders').insert({reference,product_name:product.name,payment_method:method,amount:Number(product.price),status:'Pending'});
    if(orderError){console.error('Order enquiry could not be saved:',orderError.message);setCheckout(null);window.alert('We could not record your order enquiry. Please try again.');return;}
    const channel=[...channels].reverse().find(c=>{try{const host=new URL(/^https?:\/\//i.test(c.url)?c.url:'https://'+c.url).hostname.toLowerCase().replace(/^www[.]/,'');return host==='t.me'||host==='telegram.me'||host==='wa.me'||host.endsWith('whatsapp.com')}catch{return false}});
    if(!channel){setCheckout(null);window.alert('The store has not configured an active Telegram or WhatsApp contact channel yet. Please contact the store.');return;}
    try{
      const url=new URL(/^https?:\/\//i.test(channel.url)?channel.url:'https://'+channel.url);
      const host=url.hostname.toLowerCase().replace(/^www[.]/,'');
      if(host==='t.me'||host==='telegram.me'){const username=url.pathname.split('/').filter(Boolean)[0];if(!username)throw new Error('Telegram username is missing');const telegram=new URL('https://t.me/'+encodeURIComponent(username));telegram.searchParams.set('text',message);window.location.assign(telegram.toString());}
      else if(host==='wa.me'||host.endsWith('whatsapp.com')){url.searchParams.set('text',message);window.location.assign(url.toString());}
    }catch{window.alert('The configured contact channel link is invalid.');}
  };
  return <><Header/><main className="catalog-page">
    {featuredPromotion&&promotionProducts.length>0&&<section className={"live-promotion shop-promotion "+(livePromotion?"promotion-active":"promotion-waiting")} aria-label="Featured store promotion"><div className="live-promotion-copy"><span className="live-promotion-kicker">{livePromotion?"LIMITED-TIME PROMOTION":"COMING SOON"}</span><h2>{featuredPromotion.title}</h2><p>{promotionProducts.map(p=>p.name).join(", ")}{featuredPromotion.discount?" · "+featuredPromotion.discount+"% off":""}{featuredPromotion.code?" · Use code "+featuredPromotion.code:""}</p><button onClick={()=>beginCheckout(promotionProduct)}>{livePromotion?"Shop promotion":"Preview featured product"} <ArrowRight size={16}/></button></div><div className="live-promotion-timer"><small>{livePromotion?"PROMOTION ENDS IN":"PROMOTION STARTS IN"}</small><strong>{promotionHours}:{promotionMinutes}:{promotionSeconds}</strong><span>HOURS&nbsp;&nbsp; MIN&nbsp;&nbsp; SEC</span></div></section>}
    <section className="offer-banner"><div><span className="offer-kicker"><i/> THE BEST SELLER EDIT</span><h2>Explore the latest collections</h2><p>Find useful digital products and choose your next favourite.</p></div><div className="offer-side"><span>FRESH FINDS</span><strong>NEW<br/>DROPS</strong></div></section>
    <section className="catalog-heading"><span className="eyebrow">THE COLLECTION</span><h1>Find your next <em>favourite.</em></h1></section>
    <div className="catalog-search-wrap"><label htmlFor="catalog-search">Search collections</label><div className="catalog-search"><input id="catalog-search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search collections..."/><Search size={21}/></div></div>
    <div className="catalog-filters">{filters.map(f=><button key={f} className={filter===f?'selected':''} onClick={()=>setFilter(f)}>{f}</button>)}</div>
    <div className="catalog-results"><span>{shown.length} products</span><span>Curated digital collections</span></div>
    {loading?<div className="empty-state"><p>Loading the collection…</p></div>:shown.length?<div className="catalog-grid">{shown.map(p=>{const promo=promotions.find(x=>clock>=new Date(x.startAt||0).getTime()&&clock<new Date(x.endAt||0).getTime()&&(x.productIds||(x.productId?[x.productId]:[])).map(String).includes(String(p.id)));const percent=Math.min(100,Math.max(0,Number(promo?.discount)||0));const finalPrice=percent?Number((Number(p.price)*(1-percent/100)).toFixed(2)):Number(p.price);return <ProductCard key={p.id} p={{...p,originalPrice:p.price,price:finalPrice,promotionDiscount:percent}} onPreview={setPreview} onBuy={beginCheckout}/>})}</div>:<div className="empty-state"><Search size={25}/><h3>{query||filter!=='All collections'?'No products found':'The collection is being prepared'}</h3><p>{query||filter!=='All collections'?'Try another search or choose a different collection.':'New digital collections will appear here as soon as they are published.'}</p>{(query||filter!=='All collections')&&<button className="quiet-link" onClick={()=>{setQuery('');setFilter('All collections')}}>Clear filters <ArrowRight size={15}/></button>}</div>}
  </main><Footer/><PreviewModal product={preview} close={()=>setPreview(null)} onBuy={beginCheckout}/><PaymentChoiceModal product={checkout} close={closeCheckout} onSelect={completeOrder} methods={paymentMethods}/></>;
}
function ProductDetail() {
 const {id}=useParams(),[items,setItems]=useState([]),[methods,setMethods]=useState([]),[channels,setChannels]=useState([]),[promotions,setPromotions]=useState([]),[loading,setLoading]=useState(true),[method,setMethod]=useState(''),[notice,setNotice]=useState('')
 React.useEffect(()=>{let alive=true;supabase.from('storefront_config').select('data').eq('id',1).maybeSingle().then(({data,error})=>{if(!alive)return;const config=data?.data||{};setItems(Array.isArray(config.products)?config.products:[]);setPromotions(Array.isArray(config.promos)?config.promos:[]);setMethods(Array.isArray(config.payments)?config.payments.filter(x=>paymentVisuals[x]):[]);setChannels(Array.isArray(config.channels)?config.channels.filter(c=>c&&c.enabled!==false&&c.url):[]);if(error)setNotice('Unable to load this product right now.');setLoading(false)});return()=>{alive=false}},[])
 const baseProduct=items.find(x=>String(x.id)===String(id));const activeProductPromo=promotions.find(x=>Date.now()>=new Date(x.startAt||0).getTime()&&Date.now()<new Date(x.endAt||0).getTime()&&(x.productIds||(x.productId?[x.productId]:[])).map(String).includes(String(id)));const productDiscount=Math.min(100,Math.max(0,Number(activeProductPromo?.discount)||0));const p=baseProduct?{...baseProduct,originalPrice:baseProduct.price,price:productDiscount?Number((Number(baseProduct.price)*(1-productDiscount/100)).toFixed(2)):baseProduct.price,promotionDiscount:productDiscount}:null
 React.useEffect(()=>{if(!method&&methods.length)setMethod(methods[0])},[methods,method])
 if(loading)return <><Header/><main className="detail-page"><div className="empty-state">Loading product…</div></main><Footer/></>
 if(!p)return <><Header/><div className="empty-state"><h2>Product not found</h2><Link to="/shop">Back to shop</Link></div><Footer/></>
 const buy=async()=>{if(!methods.includes(method)){setNotice('No payment methods are currently enabled. Please contact the store.');return}const message='Hello! I would like to purchase "'+p.name+'" for '+money(p.price,p.currency)+'. Preferred payment method: '+method+'. Please send me the instructions to complete my order.';const reference='BS-'+Date.now().toString(36).toUpperCase();const {error}=await supabase.from('orders').insert({reference,product_name:p.name,payment_method:method,amount:Number(p.price),status:'Pending'});if(error){setNotice('We could not record your order enquiry. Please try again.');return}const channel=[...channels].reverse().find(c=>{try{const host=new URL(c.url).hostname.toLowerCase().replace(/^www[.]/,'');return host==='t.me'||host==='telegram.me'||host==='wa.me'||host.endsWith('whatsapp.com')}catch{return false}});if(!channel){setNotice('Your enquiry was saved, but the store has not configured an active Telegram or WhatsApp channel.');return}try{const url=new URL(channel.url),host=url.hostname.toLowerCase().replace(/^www[.]/,'');if(host==='t.me'||host==='telegram.me'){const username=url.pathname.split('/').filter(Boolean)[0];if(!username)throw new Error();const telegram=new URL('https://t.me/'+encodeURIComponent(username));telegram.searchParams.set('text',message);window.location.assign(telegram.toString())}else if(host==='wa.me'||host.endsWith('whatsapp.com')){url.searchParams.set('text',message);window.location.assign(url.toString())}}catch{setNotice('The store contact link is invalid. Please contact the store directly.')}}
 return <><Header/><main className="detail-page"><Link to="/shop" className="back-link">← Back to collection</Link><div className="detail-layout"><div className="detail-image">{p.previewType==='video'?<video src={p.preview} poster={p.coverType==='image'?p.cover:undefined} controls playsInline preload="metadata"/>:<img src={p.preview} alt={p.name+' preview'}/>}<span>PRODUCT PREVIEW</span></div><div className="detail-copy"><span className="eyebrow">{p.category} / DIGITAL COLLECTION</span><h1>{p.name}</h1><p>{p.description}</p><div className="detail-size"><span>Content size</span><b>{p.size}</b></div>{p.fileCount&&<div className="detail-size"><span>Number of files</span><b>{p.fileCount}</b></div>}<div className="detail-price">{p.promotionDiscount>0&&<del>{money(p.originalPrice,p.currency)}</del>} {money(p.price,p.currency)}</div><label className="field-label" htmlFor="detail-payment">Choose an enabled payment method</label><select id="detail-payment" className="detail-select" value={method} onChange={e=>setMethod(e.target.value)} disabled={!methods.length}>{methods.map(m=><option key={m} value={m}>{m==='Master card'?'Mastercard':m}</option>)}</select><button className="button button-dark full" onClick={buy} disabled={!methods.length}>Continue to order <ArrowRight size={17}/></button><div className="secure-note"><ShieldCheck size={17}/> Your order enquiry is recorded securely. No account needed.</div>{notice&&<p className="notice" role="status">{notice}</p>}</div></div></main><Footer/></>
}
const adminNav=[['Overview',LayoutDashboard],['Products',Boxes],['Categories',Tags],['Orders',ClipboardList],['Payment Methods',CreditCard],['Contact Channels',MessageCircle],['Promotions',Megaphone],['Website Settings',Settings]]
function AdminLogin(){
 const [email,setEmail]=useState(''),[password,setPassword]=useState(''),[newPassword,setNewPassword]=useState(''),[confirmPassword,setConfirmPassword]=useState(''),[show,setShow]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState(''),[notice,setNotice]=useState(''),[mode,setMode]=useState('signin');
 const navigate=useNavigate();
 React.useEffect(()=>{if(!supabase)return;const {data:{subscription}}=supabase.auth.onAuthStateChange(event=>{if(event==='PASSWORD_RECOVERY'){setMode('reset');setError('');setNotice('Choose a new password for your admin account.')}});return()=>subscription.unsubscribe()},[]);
 const signIn=async e=>{e.preventDefault();setError('');setNotice('');if(!supabase){setError('Admin sign-in is not configured. Check the Supabase environment variables in Vercel.');return}setBusy(true);try{const {error:authError}=await supabase.auth.signInWithPassword({email:email.trim(),password});if(authError)throw authError;navigate('/admin',{replace:true})}catch(err){setError(err.message||'Unable to sign in. Check your details and try again.')}finally{setBusy(false)}};
 const sendReset=async e=>{e.preventDefault();setError('');setNotice('');if(!supabase){setError('Password recovery is not configured. Check the Supabase environment variables in Vercel.');return}setBusy(true);try{const {error:resetError}=await supabase.auth.resetPasswordForEmail(email.trim(),{redirectTo:window.location.origin+'/admin/login'});if(resetError)throw resetError;setNotice('If an account exists for this email, a password reset link has been sent. Check your inbox.')}catch(err){setError(err.message||'Unable to send a reset email. Please try again.')}finally{setBusy(false)}};
 const saveNewPassword=async e=>{e.preventDefault();setError('');setNotice('');if(newPassword.length<6){setError('Your new password must be at least 6 characters.');return}if(newPassword!==confirmPassword){setError('The passwords do not match.');return}setBusy(true);try{const {error:updateError}=await supabase.auth.updateUser({password:newPassword});if(updateError)throw updateError;setNotice('Your password has been updated. You can now continue to the admin dashboard.');setMode('signin');setPassword('');setNewPassword('');setConfirmPassword('')}catch(err){setError(err.message||'Unable to update your password. Request a new reset link and try again.')}finally{setBusy(false)}};
 const backToSignIn=()=>{setMode('signin');setError('');setNotice('')};
 return <div className="login-page"><Link to="/" className="wordmark"><span className="mark">B.</span><span>BEST SELLER</span></Link><div className="login-card"><span className="eyebrow">PRIVATE ADMIN AREA</span><h1>{mode==='forgot'?<>Reset your <em>password.</em></>:mode==='reset'?<>Choose a <em>new password.</em></>:<>Welcome <em>back.</em></>}</h1><p>{mode==='forgot'?'Enter the email address linked to your administrator account. We’ll send you a secure reset link.':mode==='reset'?'Create a new password for your administrator account.':'Sign in to manage your store and collections.'}</p>
 {mode==='signin'&&<form onSubmit={signIn}><label>Email address</label><input type="email" autoComplete="username" placeholder="you@yourstore.com" value={email} onChange={e=>setEmail(e.target.value)} required/><label>Password</label><div className="password-field"><input type={show?'text':'password'} autoComplete="current-password" placeholder="Enter your password" value={password} onChange={e=>setPassword(e.target.value)} required/><button type="button" onClick={()=>setShow(!show)}>{show?'Hide':'Show'}</button></div><div className="login-options"><span></span><button className="forgot" type="button" onClick={()=>{setMode('forgot');setError('');setNotice('')}}>Forgot password?</button></div>{error&&<p className="login-error" role="alert">{error}</p>}{notice&&<p className="login-success" role="status">{notice}</p>}<button className="button button-dark full" type="submit" disabled={busy}>{busy?'Signing in…':'Sign in'} <ArrowRight size={17}/></button></form>}
 {mode==='forgot'&&<form onSubmit={sendReset}><label>Email address</label><input type="email" autoComplete="email" placeholder="you@yourstore.com" value={email} onChange={e=>setEmail(e.target.value)} required/>{error&&<p className="login-error" role="alert">{error}</p>}{notice&&<p className="login-success" role="status">{notice}</p>}<button className="button button-dark full" type="submit" disabled={busy}>{busy?'Sending link…':'Send reset link'} <ArrowRight size={17}/></button><button className="login-text-button" type="button" onClick={backToSignIn}>← Back to sign in</button></form>}
 {mode==='reset'&&<form onSubmit={saveNewPassword}><label>New password</label><div className="password-field"><input type={show?'text':'password'} autoComplete="new-password" placeholder="At least 6 characters" value={newPassword} onChange={e=>setNewPassword(e.target.value)} required/><button type="button" onClick={()=>setShow(!show)}>{show?'Hide':'Show'}</button></div><label>Confirm new password</label><input type={show?'text':'password'} autoComplete="new-password" placeholder="Enter it again" value={confirmPassword} onChange={e=>setConfirmPassword(e.target.value)} required/>{error&&<p className="login-error" role="alert">{error}</p>}{notice&&<p className="login-success" role="status">{notice}</p>}<button className="button button-dark full" type="submit" disabled={busy}>{busy?'Updating password…':'Update password'} <ArrowRight size={17}/></button></form>}
 {mode==='signin'&&<div className="login-foot"><ShieldCheck size={16}/> Protected by Supabase Auth. No public registration.</div>}</div><Link className="login-back" to="/">← Return to storefront</Link></div>
}
function AdminShell(){const [active,setActive]=useState('Overview');const [menu,setMenu]=useState(false);const Icon=adminNav.find(n=>n[0]===active)?.[1]||LayoutDashboard;return <div className="admin-layout"><aside className={menu?'admin-sidebar show':'admin-sidebar'}><Link to="/" className="wordmark"><span className="mark">B.</span><span>BEST SELLER</span></Link><div className="admin-label">WORKSPACE</div><nav>{adminNav.map(([name,I])=><button key={name} className={active===name?'active':''} onClick={()=>{setActive(name);setMenu(false)}}><I size={17}/>{name}</button>)}</nav><div className="sidebar-bottom"><div className="admin-avatar">BS</div><div><b>Store owner</b><small>Administrator</small></div><button aria-label="Sign out" onClick={()=>location.href='/admin/login'}><LogOut size={17}/></button></div></aside><main className="admin-main"><header className="admin-topbar"><button className="mobile-menu" onClick={()=>setMenu(!menu)}><Menu/></button><div><span className="eyebrow">BEST SELLER / ADMIN</span><h1>{active}</h1></div><Link to="/" className="view-store">View storefront <ArrowUpRight size={15}/></Link></header>{active==='Overview'?<div className="admin-content"><div className="welcome-row"><div><h2>Good morning.</h2><p>Here’s what’s happening with your store.</p></div><span className="date-chip">Store overview · Today</span></div><div className="stats-grid">{[['Total products','24',Boxes],['Published products','18',Package],['Total orders','126',ClipboardList],['Verified revenue','$842,500',CircleDollarSign]].map(([l,v,I])=><div className="stat-card" key={l}><div><span>{l}</span><I size={18}/></div><strong>{v}</strong><small><TrendingUp size={13}/> Store data preview</small></div>)}</div><div className="admin-panels"><section className="admin-panel"><div className="panel-heading"><div><h3>Recent orders</h3><p>Your latest customer enquiries</p></div><button onClick={()=>setActive('Orders')}>View all <ArrowRight size={14}/></button></div><div className="orders-table"><div className="table-head"><span>ORDER</span><span>PRODUCT</span><span>AMOUNT</span><span>STATUS</span></div>{[['BS-000126','The Creator Toolkit','$8,500','Pending'],['BS-000125','Studio Preset Collection','$6,200','Payment received'],['BS-000124','Business Planner','$4,800','Completed'],['BS-000123','Motion Design Essentials','$12,500','Processing']].map(o=><div className="table-row" key={o[0]}><b>{o[0]}</b><span>{o[1]}</span><strong>{o[2]}</strong><i className={'status '+o[3].toLowerCase().replace(' ','-')}>{o[3]}</i></div>)}</div></section><section className="admin-panel quick-panel"><div className="panel-heading"><div><h3>Quick actions</h3><p>Keep your shop up to date</p></div></div>{[['Add a product',Boxes,'Products'],['Review orders',ClipboardList,'Orders'],['Edit payment methods',CreditCard,'Payment Methods'],['Update storefront',Settings,'Website Settings']].map(([t,I,n])=><button className="quick-action" key={t} onClick={()=>setActive(n)}><span><I size={17}/>{t}</span><ArrowUpRight size={16}/></button>)}</section></div><div className="setup-note"><ShieldCheck size={19}/><div><b>Preview workspace</b><p>This is the first interface build. Secure admin authentication, database records and live store metrics will be connected in the next development phase.</p></div></div></div>:<div className="admin-content placeholder-admin"><div className="placeholder-icon"><Icon size={25}/></div><span className="eyebrow">WORKSPACE SECTION</span><h2>{active}</h2><p>The {active.toLowerCase()} workspace is mapped into the admin navigation. Its management tools will be built next, following the agreed store workflow.</p><button className="button button-dark" onClick={()=>setActive('Overview')}>Back to overview <ArrowRight size={16}/></button></div>}</main></div>}
function App(){return <BrowserRouter><Routes><Route path="/" element={<Catalog/>}/><Route path="/shop" element={<Catalog/>}/><Route path="/product/:id" element={<ProductDetail/>}/><Route path="/admin/login" element={<AdminLogin/>}/><Route path="/admin" element={<AdminWorkspace/>}/></Routes></BrowserRouter>}
createRoot(document.getElementById('root')).render(<React.StrictMode><App/></React.StrictMode>)
) + Number(n||0).toLocaleString('en-US')
const resetOldDemoData = () => { try { if(localStorage.getItem('bs_empty_catalog_reset_v3')!=='done') { localStorage.removeItem('bs_products'); localStorage.removeItem('bs_orders'); localStorage.setItem('bs_empty_catalog_reset_v3','done') } } catch {} }
const readProducts = () => { resetOldDemoData(); try { const saved=JSON.parse(localStorage.getItem('bs_products')||'[]'); return Array.isArray(saved)?saved:[] } catch { return [] } }
const readPromotions = () => { try { const saved=JSON.parse(localStorage.getItem('bs_promos')||'[]'); return Array.isArray(saved)?saved:[] } catch { return [] } }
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
      {p.coverType==='video' ? <video src={p.cover} muted playsInline loop autoPlay preload="metadata"/> : <img src={p.cover} alt={p.name}/>}
      {p.fileCount && <span className="catalog-tag">{p.fileCount}</span>}
    </button>
    <div className="catalog-card-body">
      <h3>{p.name}</h3><p className="catalog-description">{p.description}</p>
      <div className="catalog-badges"><span>{p.category}</span><span>{p.size}</span></div>
      <div className="catalog-price">{p.promotionDiscount>0&&<del>{money(p.originalPrice,p.currency)}</del>} {money(p.price,p.currency)}</div>
      <div className="catalog-actions"><button className="preview-button" onClick={()=>onPreview(p)}>Preview</button><button className="buy-button" type="button" onClick={()=>onBuy(p)}>Buy now <small>{money(p.price,p.currency)}</small></button></div>
    </div>
  </article>
}
function PreviewModal({product, close, onBuy}) {
  if (!product) return null
  return <div className="modal-backdrop" onClick={close}><section className="preview-modal" onClick={e => e.stopPropagation()}><button className="modal-close" onClick={close}><X size={19}/></button>{product.previewType==='video'?<video className="preview-media-video" src={product.preview} poster={product.cover||undefined} controls playsInline preload="metadata" aria-label={product.name+' video preview'}><source src={product.preview} type={/\.webm($|\?)/i.test(product.preview)?'video/webm':'video/mp4'}/>Your browser cannot play this video. Please use an MP4 encoded with H.264 or a WebM video.</video>:<img src={product.preview} alt={product.name + ' preview'}/>}<div className="preview-copy"><span className="eyebrow">{product.category} / PREVIEW</span><h2>{product.name}</h2><p>{product.description}</p><div className="preview-details"><span>Content size <b>{product.size}</b></span><strong>{money(product.price,product.currency)}</strong></div><button className="button button-dark full" type="button" onClick={()=>onBuy(product)}>Buy now <ArrowRight size={17}/></button></div></section></div>
}
function PaymentChoiceModal({product, close, onSelect, methods}) {
  if(!product) return null
  return <div className="checkout-backdrop" onClick={close}>
    <section className="checkout-card" role="dialog" aria-modal="true" aria-labelledby="checkout-title" onClick={event=>event.stopPropagation()}>
      <button className="checkout-close" type="button" onClick={close} aria-label="Close payment options"><X size={19}/></button>
      <span className="eyebrow">SECURE ORDER ENQUIRY</span>
      <h2 id="checkout-title">Choose how to pay</h2>
      <p className="checkout-product-name">{product.name}</p>
      <div className="checkout-product-total"><span>Order total</span><strong>{money(product.price,product.currency)}</strong></div>
      <div className="checkout-method-heading">AVAILABLE PAYMENT METHODS</div>
      {methods.length ? <div className="checkout-method-list">{methods.map(method=>{const meta=paymentVisuals[method];return <button type="button" className="checkout-method-option" key={method} onClick={()=>onSelect(product,method)}><span className="payment-brand-icon checkout-brand-icon" style={{'--brand':meta.color,'--brand-ink':meta.ink}}>{meta.logo&&<img src={meta.logo} alt="" loading="lazy" onError={e=>{e.currentTarget.style.display='none';e.currentTarget.parentElement.querySelector('.payment-icon-fallback').style.display='grid'}}/>}<span className="payment-icon-fallback" style={{display:meta.logo?'none':'grid'}}>{meta.fallback}</span></span><span>{method}</span><ArrowRight size={17}/></button>})}</div> : <div className="checkout-no-methods">No payment methods are available right now. Please contact the store.</div>}
      <p className="checkout-footnote">Selecting a method opens our Telegram chat with your order details ready to send.</p>
    </section>
  </div>
}
function Catalog() {
  const [items,setItems] = useState([]);
  const [promotions,setPromotions] = useState([]);
  const [paymentMethods,setPaymentMethods] = useState([]);
  const [channels,setChannels] = useState([]);
  const [loading,setLoading] = useState(true);
  const [query,setQuery] = useState('');
  const [filter,setFilter] = useState('All collections');
  const [preview,setPreview] = useState(null);
  const [checkout,setCheckout] = useState(null);
  React.useEffect(()=>{
    let alive=true;
    if(!supabase){setLoading(false);return ()=>{alive=false}};
    supabase.from('storefront_config').select('data').eq('id',1).maybeSingle().then(({data,error})=>{
      if(!alive)return;
      if(error) console.error('Unable to load storefront data:',error.message);
      const config=data?.data||{};
      setItems(Array.isArray(config.products)?config.products:[]);
      setPromotions(Array.isArray(config.promos)?config.promos:[]);
      setPaymentMethods(Array.isArray(config.payments)?config.payments.filter(x=>paymentVisuals[x]):[]);
      setChannels(Array.isArray(config.channels)?config.channels.filter(x=>x&&x.enabled!==false&&x.url):[]);
      setLoading(false);
    });
    return ()=>{alive=false};
  },[]);
  const [clock,setClock] = useState(Date.now());
  React.useEffect(()=>{const timer=setInterval(()=>setClock(Date.now()),1000);return()=>clearInterval(timer)},[]);
  const productCategories = [...new Set(items.map(p => (p.category||'').trim()).filter(Boolean))].sort((a,b)=>a.localeCompare(b));
  const filters = ['All collections', ...productCategories];
  const shown = useMemo(() => items.filter(p => {
    const text = (p.name+' '+p.description+' '+(p.category||'')).toLowerCase();
    return text.includes(query.toLowerCase()) && (filter==='All collections' || (p.category||'').trim()===filter) && p.status!=='draft';
  }),[items,query,filter]);
  const livePromotion=promotions.find(p=>clock>=new Date(p.startAt||0).getTime()&&clock<new Date(p.endAt||0).getTime());
  const upcomingPromotion=promotions.filter(p=>clock<new Date(p.startAt||0).getTime()&&new Date(p.endAt||0).getTime()>clock).sort((x,y)=>new Date(x.startAt)-new Date(y.startAt))[0];
  const featuredPromotion=livePromotion||upcomingPromotion;
  const featuredProductIds=featuredPromotion?(featuredPromotion.productIds||(featuredPromotion.productId?[featuredPromotion.productId]:[])).map(String):[];const promotionProducts=items.filter(p=>featuredProductIds.includes(String(p.id)));const promotionProduct=promotionProducts[0]||null;
  const promotionTarget=featuredPromotion?(livePromotion?new Date(featuredPromotion.endAt).getTime():new Date(featuredPromotion.startAt).getTime()):0;
  const promotionRemaining=Math.max(0,promotionTarget-clock);
  const promotionHours=String(Math.floor(promotionRemaining/3600000)).padStart(2,'0');
  const promotionMinutes=String(Math.floor(promotionRemaining%3600000/60000)).padStart(2,'0');
  const promotionSeconds=String(Math.floor(promotionRemaining%60000/1000)).padStart(2,'0');
  const beginCheckout = product => { setPreview(null); setCheckout(product); };
  const closeCheckout = () => setCheckout(null);
  const completeOrder = async (product, method) => {
    if(!supabase){setCheckout(null);window.alert('The store is temporarily unavailable. Please try again later.');return;}
    const message = 'Hello! I would like to purchase "'+product.name+'" for '+money(product.price,product.currency)+'. Preferred payment method: '+method+'. Please send me the instructions to complete my order.';
    const reference='BS-'+Date.now().toString(36).toUpperCase();
    const {error:orderError}=await supabase.from('orders').insert({reference,product_name:product.name,payment_method:method,amount:Number(product.price),status:'Pending'});
    if(orderError){console.error('Order enquiry could not be saved:',orderError.message);setCheckout(null);window.alert('We could not record your order enquiry. Please try again.');return;}
    const channel=[...channels].reverse().find(c=>{try{const host=new URL(/^https?:\/\//i.test(c.url)?c.url:'https://'+c.url).hostname.toLowerCase().replace(/^www[.]/,'');return host==='t.me'||host==='telegram.me'||host==='wa.me'||host.endsWith('whatsapp.com')}catch{return false}});
    if(!channel){setCheckout(null);window.alert('The store has not configured an active Telegram or WhatsApp contact channel yet. Please contact the store.');return;}
    try{
      const url=new URL(/^https?:\/\//i.test(channel.url)?channel.url:'https://'+channel.url);
      const host=url.hostname.toLowerCase().replace(/^www[.]/,'');
      if(host==='t.me'||host==='telegram.me'){const username=url.pathname.split('/').filter(Boolean)[0];if(!username)throw new Error('Telegram username is missing');const telegram=new URL('https://t.me/'+encodeURIComponent(username));telegram.searchParams.set('text',message);window.location.assign(telegram.toString());}
      else if(host==='wa.me'||host.endsWith('whatsapp.com')){url.searchParams.set('text',message);window.location.assign(url.toString());}
    }catch{window.alert('The configured contact channel link is invalid.');}
  };
  return <><Header/><main className="catalog-page">
    {featuredPromotion&&promotionProducts.length>0&&<section className={"live-promotion shop-promotion "+(livePromotion?"promotion-active":"promotion-waiting")} aria-label="Featured store promotion"><div className="live-promotion-copy"><span className="live-promotion-kicker">{livePromotion?"LIMITED-TIME PROMOTION":"COMING SOON"}</span><h2>{featuredPromotion.title}</h2><p>{promotionProducts.map(p=>p.name).join(", ")}{featuredPromotion.discount?" · "+featuredPromotion.discount+"% off":""}{featuredPromotion.code?" · Use code "+featuredPromotion.code:""}</p><button onClick={()=>beginCheckout(promotionProduct)}>{livePromotion?"Shop promotion":"Preview featured product"} <ArrowRight size={16}/></button></div><div className="live-promotion-timer"><small>{livePromotion?"PROMOTION ENDS IN":"PROMOTION STARTS IN"}</small><strong>{promotionHours}:{promotionMinutes}:{promotionSeconds}</strong><span>HOURS&nbsp;&nbsp; MIN&nbsp;&nbsp; SEC</span></div></section>}
    <section className="offer-banner"><div><span className="offer-kicker"><i/> THE BEST SELLER EDIT</span><h2>Explore the latest collections</h2><p>Find useful digital products and choose your next favourite.</p></div><div className="offer-side"><span>FRESH FINDS</span><strong>NEW<br/>DROPS</strong></div></section>
    <section className="catalog-heading"><span className="eyebrow">THE COLLECTION</span><h1>Find your next <em>favourite.</em></h1></section>
    <div className="catalog-search-wrap"><label htmlFor="catalog-search">Search collections</label><div className="catalog-search"><input id="catalog-search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search collections..."/><Search size={21}/></div></div>
    <div className="catalog-filters">{filters.map(f=><button key={f} className={filter===f?'selected':''} onClick={()=>setFilter(f)}>{f}</button>)}</div>
    <div className="catalog-results"><span>{shown.length} products</span><span>Curated digital collections</span></div>
    {loading?<div className="empty-state"><p>Loading the collection…</p></div>:shown.length?<div className="catalog-grid">{shown.map(p=>{const promo=promotions.find(x=>clock>=new Date(x.startAt||0).getTime()&&clock<new Date(x.endAt||0).getTime()&&(x.productIds||(x.productId?[x.productId]:[])).map(String).includes(String(p.id)));const percent=Math.min(100,Math.max(0,Number(promo?.discount)||0));const finalPrice=percent?Number((Number(p.price)*(1-percent/100)).toFixed(2)):Number(p.price);return <ProductCard key={p.id} p={{...p,originalPrice:p.price,price:finalPrice,promotionDiscount:percent}} onPreview={setPreview} onBuy={beginCheckout}/>})}</div>:<div className="empty-state"><Search size={25}/><h3>{query||filter!=='All collections'?'No products found':'The collection is being prepared'}</h3><p>{query||filter!=='All collections'?'Try another search or choose a different collection.':'New digital collections will appear here as soon as they are published.'}</p>{(query||filter!=='All collections')&&<button className="quiet-link" onClick={()=>{setQuery('');setFilter('All collections')}}>Clear filters <ArrowRight size={15}/></button>}</div>}
  </main><Footer/><PreviewModal product={preview} close={()=>setPreview(null)} onBuy={beginCheckout}/><PaymentChoiceModal product={checkout} close={closeCheckout} onSelect={completeOrder} methods={paymentMethods}/></>;
}
function ProductDetail() {
 const {id}=useParams(),[items,setItems]=useState([]),[methods,setMethods]=useState([]),[channels,setChannels]=useState([]),[promotions,setPromotions]=useState([]),[loading,setLoading]=useState(true),[method,setMethod]=useState(''),[notice,setNotice]=useState('')
 React.useEffect(()=>{let alive=true;supabase.from('storefront_config').select('data').eq('id',1).maybeSingle().then(({data,error})=>{if(!alive)return;const config=data?.data||{};setItems(Array.isArray(config.products)?config.products:[]);setPromotions(Array.isArray(config.promos)?config.promos:[]);setMethods(Array.isArray(config.payments)?config.payments.filter(x=>paymentVisuals[x]):[]);setChannels(Array.isArray(config.channels)?config.channels.filter(c=>c&&c.enabled!==false&&c.url):[]);if(error)setNotice('Unable to load this product right now.');setLoading(false)});return()=>{alive=false}},[])
 const baseProduct=items.find(x=>String(x.id)===String(id));const activeProductPromo=promotions.find(x=>Date.now()>=new Date(x.startAt||0).getTime()&&Date.now()<new Date(x.endAt||0).getTime()&&(x.productIds||(x.productId?[x.productId]:[])).map(String).includes(String(id)));const productDiscount=Math.min(100,Math.max(0,Number(activeProductPromo?.discount)||0));const p=baseProduct?{...baseProduct,originalPrice:baseProduct.price,price:productDiscount?Number((Number(baseProduct.price)*(1-productDiscount/100)).toFixed(2)):baseProduct.price,promotionDiscount:productDiscount}:null
 React.useEffect(()=>{if(!method&&methods.length)setMethod(methods[0])},[methods,method])
 if(loading)return <><Header/><main className="detail-page"><div className="empty-state">Loading product…</div></main><Footer/></>
 if(!p)return <><Header/><div className="empty-state"><h2>Product not found</h2><Link to="/shop">Back to shop</Link></div><Footer/></>
 const buy=async()=>{if(!methods.includes(method)){setNotice('No payment methods are currently enabled. Please contact the store.');return}const message='Hello! I would like to purchase "'+p.name+'" for '+money(p.price,p.currency)+'. Preferred payment method: '+method+'. Please send me the instructions to complete my order.';const reference='BS-'+Date.now().toString(36).toUpperCase();const {error}=await supabase.from('orders').insert({reference,product_name:p.name,payment_method:method,amount:Number(p.price),status:'Pending'});if(error){setNotice('We could not record your order enquiry. Please try again.');return}const channel=[...channels].reverse().find(c=>{try{const host=new URL(c.url).hostname.toLowerCase().replace(/^www[.]/,'');return host==='t.me'||host==='telegram.me'||host==='wa.me'||host.endsWith('whatsapp.com')}catch{return false}});if(!channel){setNotice('Your enquiry was saved, but the store has not configured an active Telegram or WhatsApp channel.');return}try{const url=new URL(channel.url),host=url.hostname.toLowerCase().replace(/^www[.]/,'');if(host==='t.me'||host==='telegram.me'){const username=url.pathname.split('/').filter(Boolean)[0];if(!username)throw new Error();const telegram=new URL('https://t.me/'+encodeURIComponent(username));telegram.searchParams.set('text',message);window.location.assign(telegram.toString())}else if(host==='wa.me'||host.endsWith('whatsapp.com')){url.searchParams.set('text',message);window.location.assign(url.toString())}}catch{setNotice('The store contact link is invalid. Please contact the store directly.')}}
 return <><Header/><main className="detail-page"><Link to="/shop" className="back-link">← Back to collection</Link><div className="detail-layout"><div className="detail-image">{p.previewType==='video'?<video src={p.preview} poster={p.coverType==='image'?p.cover:undefined} controls playsInline preload="metadata"/>:<img src={p.preview} alt={p.name+' preview'}/>}<span>PRODUCT PREVIEW</span></div><div className="detail-copy"><span className="eyebrow">{p.category} / DIGITAL COLLECTION</span><h1>{p.name}</h1><p>{p.description}</p><div className="detail-size"><span>Content size</span><b>{p.size}</b></div>{p.fileCount&&<div className="detail-size"><span>Number of files</span><b>{p.fileCount}</b></div>}<div className="detail-price">{p.promotionDiscount>0&&<del>{money(p.originalPrice,p.currency)}</del>} {money(p.price,p.currency)}</div><label className="field-label" htmlFor="detail-payment">Choose an enabled payment method</label><select id="detail-payment" className="detail-select" value={method} onChange={e=>setMethod(e.target.value)} disabled={!methods.length}>{methods.map(m=><option key={m} value={m}>{m==='Master card'?'Mastercard':m}</option>)}</select><button className="button button-dark full" onClick={buy} disabled={!methods.length}>Continue to order <ArrowRight size={17}/></button><div className="secure-note"><ShieldCheck size={17}/> Your order enquiry is recorded securely. No account needed.</div>{notice&&<p className="notice" role="status">{notice}</p>}</div></div></main><Footer/></>
}
const adminNav=[['Overview',LayoutDashboard],['Products',Boxes],['Categories',Tags],['Orders',ClipboardList],['Payment Methods',CreditCard],['Contact Channels',MessageCircle],['Promotions',Megaphone],['Website Settings',Settings]]
function AdminLogin(){
 const [email,setEmail]=useState(''),[password,setPassword]=useState(''),[newPassword,setNewPassword]=useState(''),[confirmPassword,setConfirmPassword]=useState(''),[show,setShow]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState(''),[notice,setNotice]=useState(''),[mode,setMode]=useState('signin');
 const navigate=useNavigate();
 React.useEffect(()=>{if(!supabase)return;const {data:{subscription}}=supabase.auth.onAuthStateChange(event=>{if(event==='PASSWORD_RECOVERY'){setMode('reset');setError('');setNotice('Choose a new password for your admin account.')}});return()=>subscription.unsubscribe()},[]);
 const signIn=async e=>{e.preventDefault();setError('');setNotice('');if(!supabase){setError('Admin sign-in is not configured. Check the Supabase environment variables in Vercel.');return}setBusy(true);try{const {error:authError}=await supabase.auth.signInWithPassword({email:email.trim(),password});if(authError)throw authError;navigate('/admin',{replace:true})}catch(err){setError(err.message||'Unable to sign in. Check your details and try again.')}finally{setBusy(false)}};
 const sendReset=async e=>{e.preventDefault();setError('');setNotice('');if(!supabase){setError('Password recovery is not configured. Check the Supabase environment variables in Vercel.');return}setBusy(true);try{const {error:resetError}=await supabase.auth.resetPasswordForEmail(email.trim(),{redirectTo:window.location.origin+'/admin/login'});if(resetError)throw resetError;setNotice('If an account exists for this email, a password reset link has been sent. Check your inbox.')}catch(err){setError(err.message||'Unable to send a reset email. Please try again.')}finally{setBusy(false)}};
 const saveNewPassword=async e=>{e.preventDefault();setError('');setNotice('');if(newPassword.length<6){setError('Your new password must be at least 6 characters.');return}if(newPassword!==confirmPassword){setError('The passwords do not match.');return}setBusy(true);try{const {error:updateError}=await supabase.auth.updateUser({password:newPassword});if(updateError)throw updateError;setNotice('Your password has been updated. You can now continue to the admin dashboard.');setMode('signin');setPassword('');setNewPassword('');setConfirmPassword('')}catch(err){setError(err.message||'Unable to update your password. Request a new reset link and try again.')}finally{setBusy(false)}};
 const backToSignIn=()=>{setMode('signin');setError('');setNotice('')};
 return <div className="login-page"><Link to="/" className="wordmark"><span className="mark">B.</span><span>BEST SELLER</span></Link><div className="login-card"><span className="eyebrow">PRIVATE ADMIN AREA</span><h1>{mode==='forgot'?<>Reset your <em>password.</em></>:mode==='reset'?<>Choose a <em>new password.</em></>:<>Welcome <em>back.</em></>}</h1><p>{mode==='forgot'?'Enter the email address linked to your administrator account. We’ll send you a secure reset link.':mode==='reset'?'Create a new password for your administrator account.':'Sign in to manage your store and collections.'}</p>
 {mode==='signin'&&<form onSubmit={signIn}><label>Email address</label><input type="email" autoComplete="username" placeholder="you@yourstore.com" value={email} onChange={e=>setEmail(e.target.value)} required/><label>Password</label><div className="password-field"><input type={show?'text':'password'} autoComplete="current-password" placeholder="Enter your password" value={password} onChange={e=>setPassword(e.target.value)} required/><button type="button" onClick={()=>setShow(!show)}>{show?'Hide':'Show'}</button></div><div className="login-options"><span></span><button className="forgot" type="button" onClick={()=>{setMode('forgot');setError('');setNotice('')}}>Forgot password?</button></div>{error&&<p className="login-error" role="alert">{error}</p>}{notice&&<p className="login-success" role="status">{notice}</p>}<button className="button button-dark full" type="submit" disabled={busy}>{busy?'Signing in…':'Sign in'} <ArrowRight size={17}/></button></form>}
 {mode==='forgot'&&<form onSubmit={sendReset}><label>Email address</label><input type="email" autoComplete="email" placeholder="you@yourstore.com" value={email} onChange={e=>setEmail(e.target.value)} required/>{error&&<p className="login-error" role="alert">{error}</p>}{notice&&<p className="login-success" role="status">{notice}</p>}<button className="button button-dark full" type="submit" disabled={busy}>{busy?'Sending link…':'Send reset link'} <ArrowRight size={17}/></button><button className="login-text-button" type="button" onClick={backToSignIn}>← Back to sign in</button></form>}
 {mode==='reset'&&<form onSubmit={saveNewPassword}><label>New password</label><div className="password-field"><input type={show?'text':'password'} autoComplete="new-password" placeholder="At least 6 characters" value={newPassword} onChange={e=>setNewPassword(e.target.value)} required/><button type="button" onClick={()=>setShow(!show)}>{show?'Hide':'Show'}</button></div><label>Confirm new password</label><input type={show?'text':'password'} autoComplete="new-password" placeholder="Enter it again" value={confirmPassword} onChange={e=>setConfirmPassword(e.target.value)} required/>{error&&<p className="login-error" role="alert">{error}</p>}{notice&&<p className="login-success" role="status">{notice}</p>}<button className="button button-dark full" type="submit" disabled={busy}>{busy?'Updating password…':'Update password'} <ArrowRight size={17}/></button></form>}
 {mode==='signin'&&<div className="login-foot"><ShieldCheck size={16}/> Protected by Supabase Auth. No public registration.</div>}</div><Link className="login-back" to="/">← Return to storefront</Link></div>
}
function AdminShell(){const [active,setActive]=useState('Overview');const [menu,setMenu]=useState(false);const Icon=adminNav.find(n=>n[0]===active)?.[1]||LayoutDashboard;return <div className="admin-layout"><aside className={menu?'admin-sidebar show':'admin-sidebar'}><Link to="/" className="wordmark"><span className="mark">B.</span><span>BEST SELLER</span></Link><div className="admin-label">WORKSPACE</div><nav>{adminNav.map(([name,I])=><button key={name} className={active===name?'active':''} onClick={()=>{setActive(name);setMenu(false)}}><I size={17}/>{name}</button>)}</nav><div className="sidebar-bottom"><div className="admin-avatar">BS</div><div><b>Store owner</b><small>Administrator</small></div><button aria-label="Sign out" onClick={()=>location.href='/admin/login'}><LogOut size={17}/></button></div></aside><main className="admin-main"><header className="admin-topbar"><button className="mobile-menu" onClick={()=>setMenu(!menu)}><Menu/></button><div><span className="eyebrow">BEST SELLER / ADMIN</span><h1>{active}</h1></div><Link to="/" className="view-store">View storefront <ArrowUpRight size={15}/></Link></header>{active==='Overview'?<div className="admin-content"><div className="welcome-row"><div><h2>Good morning.</h2><p>Here’s what’s happening with your store.</p></div><span className="date-chip">Store overview · Today</span></div><div className="stats-grid">{[['Total products','24',Boxes],['Published products','18',Package],['Total orders','126',ClipboardList],['Verified revenue','$842,500',CircleDollarSign]].map(([l,v,I])=><div className="stat-card" key={l}><div><span>{l}</span><I size={18}/></div><strong>{v}</strong><small><TrendingUp size={13}/> Store data preview</small></div>)}</div><div className="admin-panels"><section className="admin-panel"><div className="panel-heading"><div><h3>Recent orders</h3><p>Your latest customer enquiries</p></div><button onClick={()=>setActive('Orders')}>View all <ArrowRight size={14}/></button></div><div className="orders-table"><div className="table-head"><span>ORDER</span><span>PRODUCT</span><span>AMOUNT</span><span>STATUS</span></div>{[['BS-000126','The Creator Toolkit','$8,500','Pending'],['BS-000125','Studio Preset Collection','$6,200','Payment received'],['BS-000124','Business Planner','$4,800','Completed'],['BS-000123','Motion Design Essentials','$12,500','Processing']].map(o=><div className="table-row" key={o[0]}><b>{o[0]}</b><span>{o[1]}</span><strong>{o[2]}</strong><i className={'status '+o[3].toLowerCase().replace(' ','-')}>{o[3]}</i></div>)}</div></section><section className="admin-panel quick-panel"><div className="panel-heading"><div><h3>Quick actions</h3><p>Keep your shop up to date</p></div></div>{[['Add a product',Boxes,'Products'],['Review orders',ClipboardList,'Orders'],['Edit payment methods',CreditCard,'Payment Methods'],['Update storefront',Settings,'Website Settings']].map(([t,I,n])=><button className="quick-action" key={t} onClick={()=>setActive(n)}><span><I size={17}/>{t}</span><ArrowUpRight size={16}/></button>)}</section></div><div className="setup-note"><ShieldCheck size={19}/><div><b>Preview workspace</b><p>This is the first interface build. Secure admin authentication, database records and live store metrics will be connected in the next development phase.</p></div></div></div>:<div className="admin-content placeholder-admin"><div className="placeholder-icon"><Icon size={25}/></div><span className="eyebrow">WORKSPACE SECTION</span><h2>{active}</h2><p>The {active.toLowerCase()} workspace is mapped into the admin navigation. Its management tools will be built next, following the agreed store workflow.</p><button className="button button-dark" onClick={()=>setActive('Overview')}>Back to overview <ArrowRight size={16}/></button></div>}</main></div>}
function App(){return <BrowserRouter><Routes><Route path="/" element={<Catalog/>}/><Route path="/shop" element={<Catalog/>}/><Route path="/product/:id" element={<ProductDetail/>}/><Route path="/admin/login" element={<AdminLogin/>}/><Route path="/admin" element={<AdminWorkspace/>}/></Routes></BrowserRouter>}
createRoot(document.getElementById('root')).render(<React.StrictMode><App/></React.StrictMode>)
