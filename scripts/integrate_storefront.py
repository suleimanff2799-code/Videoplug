import pathlib, zipfile, re
root = pathlib.Path(".")
archive = root / "best-seller-redesigned.zip"
with zipfile.ZipFile(archive) as z:
    prefix = "Videoplug-main/"
    code = z.read(prefix + "src/main.jsx").decode("utf-8")
    (root / "src/shop.css").write_bytes(z.read(prefix + "src/shop.css"))

# Keep the existing shared Supabase admin and its styles; only import the new storefront stylesheet.
code = code.replace("import './style.css'", "import './style.css'\nimport './shop.css'")
code = code.replace("import AdminWorkspace, { paymentVisuals } from './admin.jsx'", "import AdminWorkspace, { paymentVisuals } from './admin.jsx'")

# The header must use the contact channels published from the admin workspace, not browser-local data.
start = code.index("function Header()")
end = code.index("\nfunction Footer()", start)
code = code[:start] + r'''function Header({channels=[]}) {
 const contact=[...channels].reverse().find(c=>{try{const h=new URL(c.url).hostname.toLowerCase().replace(/^www[.]/,'');return h==='t.me'||h==='telegram.me'||h==='wa.me'||h.endsWith('whatsapp.com')}catch{return false}})
 return <header className="sf-header"><div><Link to="/" className="sf-brand">BEST SELLER</Link>{contact&&<a className="sf-dm" href={contact.url} target="_blank" rel="noreferrer"><ArrowUpRight size={15}/> Contact us</a>}</div></header>
}''' + code[end:]

# Product cards support either image or video covers.
code = code.replace('{p.cover&&<img src={p.cover} alt="" loading="lazy"/>}',
'''{p.cover&&(p.coverType==='video'?<video src={p.cover} muted playsInline loop autoPlay preload="metadata" aria-hidden="true"/>:<img src={p.cover} alt="" loading="lazy"/>)}''')

# Replace the payment popup so it only shows methods enabled in the admin workspace.
start = code.index("function PaymentChoiceModal(")
end = code.index("\nfunction Catalog()", start)
code = code[:start] + r'''function PaymentChoiceModal({product,close,onSelect,methods=[]}) {
 if(!product)return null
 return <div className="checkout-backdrop" onClick={close}><section className="checkout-card" role="dialog" aria-modal="true" onClick={e=>e.stopPropagation()}>
 <button className="checkout-close" type="button" onClick={close} aria-label="Close"><X size={19}/></button>
 <span className="eyebrow">SECURE ORDER ENQUIRY</span><h2>Choose how to pay</h2><p className="checkout-product-name">{product.name}</p>
 <div className="checkout-product-total"><span>Order total</span><strong>{money(product.price,product.currency)}</strong></div>
 <div className="checkout-method-heading">AVAILABLE PAYMENT METHODS</div>
 {methods.length?<div className="checkout-method-list">{methods.map(m=>{const meta=paymentVisuals[m];return <button type="button" className="checkout-method-option" key={m} onClick={()=>onSelect(product,m)}><span className="payment-brand-icon checkout-brand-icon" style={{'--brand':meta.color,'--brand-ink':meta.ink}}>{meta.logo&&<img src={meta.logo} alt="" onError={e=>{e.currentTarget.style.display='none'}}/>}<span className="payment-icon-fallback">{meta.fallback}</span></span><span>{m}</span><ArrowRight size={17}/></button>})}</div>:<div className="checkout-no-methods">No payment methods are available right now. Please contact the store.</div>}
 <p className="checkout-footnote">Selecting a method opens the store contact channel with your order details ready.</p>
 </section></div>
}''' + code[end:]

# Replace both storefront pages with Supabase-backed data, retaining the current admin component.
start = code.index("function Catalog()")
end = code.index("const adminNav=", start)
replacement = r'''
function Catalog(){
 const [items,setItems]=useState([]),[promotions,setPromotions]=useState([]),[paymentMethods,setPaymentMethods]=useState([]),[channels,setChannels]=useState([]),[loading,setLoading]=useState(true)
 const [clock,setClock]=useState(Date.now()),[query,setQuery]=useState(''),[filter,setFilter]=useState('All collections'),[preview,setPreview]=useState(null),[checkout,setCheckout]=useState(null)
 React.useEffect(()=>{const t=setInterval(()=>setClock(Date.now()),1000);return()=>clearInterval(t)},[])
 React.useEffect(()=>{let alive=true;if(!supabase){setLoading(false);return}
 supabase.from('storefront_config').select('data').eq('id',1).maybeSingle().then(({data,error})=>{if(!alive)return;if(error)console.error('Unable to load storefront:',error.message);const d=data?.data||{};setItems(Array.isArray(d.products)?d.products:[]);setPromotions(Array.isArray(d.promos)?d.promos:[]);setPaymentMethods(Array.isArray(d.payments)?d.payments.filter(x=>paymentVisuals[x]):[]);setChannels(Array.isArray(d.channels)?d.channels.filter(c=>c&&c.enabled!==false&&c.url):[]);setLoading(false)})
 return()=>{alive=false}},[])
 const filters=['All collections',...([...new Set(items.map(p=>(p.category||'').trim()).filter(Boolean))].sort((a,b)=>a.localeCompare(b)))]
 const shown=useMemo(()=>items.filter(p=>(p.name+' '+p.description+' '+(p.category||'')).toLowerCase().includes(query.toLowerCase())&&(filter==='All collections'||(p.category||'').trim()===filter)&&p.status!=='draft'),[items,query,filter])
 const live=promotions.find(p=>clock>=new Date(p.startAt||0).getTime()&&clock<new Date(p.endAt||0).getTime())
 const upcoming=promotions.filter(p=>clock<new Date(p.startAt||0).getTime()&&new Date(p.endAt||0).getTime()>clock).sort((a,b)=>new Date(a.startAt)-new Date(b.startAt))[0]
 const offer=live||upcoming,featured=offer?items.find(p=>String(p.id)===String(offer.productId)):null
 const target=offer?(live?new Date(offer.endAt).getTime():new Date(offer.startAt).getTime()):0,remaining=Math.max(0,target-clock)
 const countdown=[['Days',86400000,Infinity],['Hrs',3600000,24],['Min',60000,60],['Sec',1000,60]].map(([l,ms,mod])=>[l,String(Math.floor(remaining/ms)%mod).padStart(2,'0')])
 const beginCheckout=p=>{setPreview(null);setCheckout(p)}
 const completeOrder=async(p,method)=>{
  if(!supabase){window.alert('The store is not connected. Please contact the store.');return}
  const channel=[...channels].reverse().find(c=>{try{const h=new URL(c.url).hostname.toLowerCase().replace(/^www[.]/,'');return h==='t.me'||h==='telegram.me'||h==='wa.me'||h.endsWith('whatsapp.com')}catch{return false}})
  if(!channel){window.alert('The store has not configured an active Telegram or WhatsApp contact channel yet.');return}
  const message='Hello! I would like to purchase "'+p.name+'" for '+money(p.price,p.currency)+'. Preferred payment method: '+method+'. Please send me the instructions to complete my order.'
  const reference='BS-'+Date.now().toString(36).toUpperCase()
  const {error}=await supabase.from('orders').insert({reference,product_name:p.name,payment_method:method,amount:Number(p.price),status:'Pending'})
  if(error){console.error(error);window.alert('We could not record your order enquiry. Please try again.');return}
  try{const u=new URL(channel.url),h=u.hostname.toLowerCase().replace(/^www[.]/,'');if(h==='t.me'||h==='telegram.me'){const username=u.pathname.split('/').filter(Boolean)[0];if(!username)throw Error();const target=new URL('https://t.me/'+encodeURIComponent(username));target.searchParams.set('text',message);window.location.assign(target.toString())}else{u.searchParams.set('text',message);window.location.assign(u.toString())}}catch{window.alert('The configured contact link is invalid.')}
  setCheckout(null)
 }
 return <div className="sf"><Header channels={channels}/><main className="sf-main">
 {offer&&featured?<section className="sf-offer"><div><span className="sf-kicker">{live?'Limited offer':'Coming soon'}</span><h2>{offer.title}</h2><p>{[featured.name,offer.discount&&offer.discount+'% off',offer.code&&'Use code '+offer.code].filter(Boolean).join(', ')}</p><button type="button" onClick={()=>beginCheckout(featured)}>{live?'Shop promotion':'Preview featured product'}</button></div><div className="sf-timer"><small>{live?'Offer ends in':'Offer starts in'}</small><div>{countdown.map(([l,v])=><span key={l}><b>{v}</b>{l}</span>)}</div></div></section>:<section className="sf-offer"><div><span className="sf-kicker">The BEST SELLER edit</span><h2>Explore the latest collections</h2><p>Explore the collection and choose your favourite.</p></div></section>}
 <section className="sf-heading"><span className="sf-kicker">The collection</span><h1>Find your next <em>favourite.</em></h1></section>
 <div className="sf-search"><label htmlFor="catalog-search">Search collections</label><div><input id="catalog-search" type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search collections..."/><Search size={20}/></div></div>
 <div className="sf-filters">{filters.map(f=><button type="button" key={f} aria-pressed={filter===f} onClick={()=>setFilter(f)}>{f}</button>)}</div>
 {loading?<div className="sf-empty">Loading collections…</div>:shown.length?<div className="sf-grid">{shown.map(p=><ProductCard key={p.id} p={p} onPreview={setPreview} onBuy={beginCheckout}/>)}</div>:<div className="sf-empty"><h3>{items.length?'No products found':'The collection is being prepared'}</h3><p>{items.length?'Try another search or choose a different collection.':'New collections will appear here once the store publishes them.'}</p>{items.length>0&&<button type="button" onClick={()=>{setQuery('');setFilter('All collections')}}>Clear filters</button>}</div>}
 </main><Footer/><PreviewModal product={preview} close={()=>setPreview(null)} onBuy={beginCheckout}/><PaymentChoiceModal product={checkout} close={()=>setCheckout(null)} onSelect={completeOrder} methods={paymentMethods}/></div>
}
function ProductDetail(){
 const {id}=useParams(),[items,setItems]=useState([]),[methods,setMethods]=useState([]),[channels,setChannels]=useState([]),[loading,setLoading]=useState(true),[method,setMethod]=useState(''),[notice,setNotice]=useState('')
 React.useEffect(()=>{let alive=true;if(!supabase){setLoading(false);setNotice('The store is not connected right now.');return}
 supabase.from('storefront_config').select('data').eq('id',1).maybeSingle().then(({data,error})=>{if(!alive)return;const d=data?.data||{};setItems(Array.isArray(d.products)?d.products:[]);setMethods(Array.isArray(d.payments)?d.payments.filter(x=>paymentVisuals[x]):[]);setChannels(Array.isArray(d.channels)?d.channels.filter(c=>c&&c.enabled!==false&&c.url):[]);if(error)setNotice('Unable to load this product right now.');setLoading(false)})
 return()=>{alive=false}},[])
 const p=items.find(x=>String(x.id)===String(id))
 React.useEffect(()=>{if(!method&&methods.length)setMethod(methods[0])},[methods,method])
 if(loading)return <div className="sf"><Header channels={channels}/><main className="detail-page"><div className="sf-empty">Loading product…</div></main><Footer/></div>
 if(!p)return <div className="sf"><Header channels={channels}/><div className="sf-empty"><h2>Product not found</h2><Link to="/shop">Back to shop</Link></div><Footer/></div>
 const buy=async()=>{
  if(!methods.includes(method)){setNotice('No payment methods are currently enabled. Please contact the store.');return}
  const channel=[...channels].reverse().find(c=>{try{const h=new URL(c.url).hostname.toLowerCase().replace(/^www[.]/,'');return h==='t.me'||h==='telegram.me'||h==='wa.me'||h.endsWith('whatsapp.com')}catch{return false}})
  if(!channel){setNotice('The store has not configured an active Telegram or WhatsApp channel yet.');return}
  const message='Hello! I would like to purchase "'+p.name+'" for '+money(p.price,p.currency)+'. Preferred payment method: '+method+'. Please send me the instructions to complete my order.'
  const reference='BS-'+Date.now().toString(36).toUpperCase()
  const {error}=await supabase.from('orders').insert({reference,product_name:p.name,payment_method:method,amount:Number(p.price),status:'Pending'})
  if(error){setNotice('We could not record your order enquiry. Please try again.');return}
  try{const u=new URL(channel.url),h=u.hostname.toLowerCase().replace(/^www[.]/,'');if(h==='t.me'||h==='telegram.me'){const username=u.pathname.split('/').filter(Boolean)[0];if(!username)throw Error();const target=new URL('https://t.me/'+encodeURIComponent(username));target.searchParams.set('text',message);window.location.assign(target.toString())}else{u.searchParams.set('text',message);window.location.assign(u.toString())}}catch{setNotice('The store contact link is invalid.')}
 }
 return <div className="sf"><Header channels={channels}/><main className="detail-page"><Link to="/shop" className="back-link">← Back to collection</Link><div className="detail-layout"><div className="detail-image">{p.previewType==='video'?<video src={p.preview} poster={p.coverType==='image'?p.cover:undefined} controls playsInline preload="metadata"/>:<img src={p.preview} alt={p.name+' preview'}/>}<span>PRODUCT PREVIEW</span></div><div className="detail-copy"><span className="eyebrow">{p.category} / DIGITAL COLLECTION</span><h1>{p.name}</h1><p>{p.description}</p><div className="detail-size"><span>Content size</span><b>{p.size}</b></div><div className="detail-price">{money(p.price,p.currency)}</div><label className="field-label" htmlFor="detail-payment">Choose an enabled payment method</label><select id="detail-payment" className="detail-select" value={method} onChange={e=>setMethod(e.target.value)} disabled={!methods.length}>{methods.map(m=><option key={m} value={m}>{m==='Master card'?'Mastercard':m}</option>)}</select><button className="button button-dark full" onClick={buy} disabled={!methods.length}>Continue to order <ArrowRight size={17}/></button><div className="secure-note"><ShieldCheck size={17}/> Your order enquiry is recorded securely. No account needed.</div>{notice&&<p className="notice" role="status">{notice}</p>}</div></div></main><Footer/></div>
}
'''
code = code[:start] + replacement + "\n" + code[end:]

# The storefront component is the only shop route; keep the existing admin login and AdminWorkspace routes.
(root / "src/main.jsx").write_text(code, encoding="utf-8")
