import React, { useEffect, useState, useRef, createContext, useContext } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route, Link, NavLink, useParams, useLocation, useNavigate } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { motion, useReducedMotion } from 'motion/react';
import { Eye, EyeOff, ArrowLeft, ArrowRight, Inbox, Clock, MessageCircle, CircleCheck, LayoutDashboard, Building2, Users, MessagesSquare, Globe, LogOut, PanelLeftClose, PanelLeftOpen, ShieldCheck, ArrowUpRight, Menu, Info, Mail, UserRound, ChevronDown, Heart, X } from 'lucide-react';
import './style.css';
gsap.registerPlugin(ScrollTrigger);
const Account = createContext(null);
const fallbackPhoto = 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1600&q=85';
async function api(path, options = {}) {
    const response = await fetch('/api/' + path, {
        credentials: 'include',
        ...options,
        headers: { 'Content-Type': 'application/json' }
    });
    if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.error || (response.status===429?"Too many requests. Please wait before trying again.":response.status===401?"Invalid credentials or session expired.":`Request failed: ${response.status}`));
    }
    return response.json();
}
const post = (path, data, method = 'POST') => api(path, { method, body: JSON.stringify(data) });
const money = n => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);
// Custom filter excludes the currently selected option from its menu.
function Filter({ label, value, set, options }) {
    return <details className="filter-menu"><summary>{options.find(o => o[0] === value)?.[1] || label}</summary><div>{options.filter(o => o[0] !== value).map(([v,t]) => <button key={v} onClick={e => { set(v); e.currentTarget.closest('details').open = false; }}>{t}</button>)}</div></details>;
}
function Destinations({ properties, all = false }) {
    const cities = [...new Set(properties.map(p => p.location))].sort();
    return <section className="reveal"><small>THE DESTINATION EDIT</small><h1>Places to belong.</h1><div className="destinations">{(all ? cities : cities.slice(0,6)).map(city => <Link key={city} to={'/properties?city='+encodeURIComponent(city)}><img src={properties.find(p=>p.location===city)?.image_url || fallbackPhoto} alt="Illustrative architecture" loading="lazy"/><div><h2>{city}</h2><span>{properties.filter(p=>p.location===city).length} residences ↗</span></div></Link>)}</div>{!all && <Link className="cta" to="/destinations">Explore all destinations ↗</Link>}</section>;
}
// Reusable property cards.
function Cards({ items, saved, toggle }) {
    const reduce = useReducedMotion();
    return (<div className="cards">
      {!items.length && <div className="empty-state"><span>⌕</span><h2>No matching residences</h2><p>Try a different destination or broaden your filters.</p></div>}
      {items.map(p => (<motion.article key={p.id} whileHover={reduce ? {} : { y: -5 }} className="property-card">
          <Link className="visual" to={'/property/' + p.id}>
            <img src={p.image_url || fallbackPhoto} alt={p.title} loading="lazy" onError={e => { e.currentTarget.style.display = 'none'; }}/>
            <b>{p.listing_type}</b>
          </Link>
          <div className="card-body">
            <small>{p.location} · {p.category}</small>
            <h2>{p.title}</h2>
            <p>{money(p.price)}{p.listing_type === 'Rent' ? ' / month' : ''}</p>
            <p className="muted">{Number(p.beds)===0?"Studio / 1 RK":`${p.beds} BHK`} · {p.baths} baths · {p.area} sq ft</p>
            <div className="actions">
              <Link to={'/property/' + p.id}>View residence →</Link>
              <button className="outline" onClick={() => toggle(p.id)}>{saved.includes(p.id) ? 'Remove saved' : 'Save property'}</button>
            </div>
          </div>
        </motion.article>))}
    </div>);
}
function Home({ properties, saved, toggle }) {
    const navigate = useNavigate();
    const [query, setQuery] = useState('');
    const [slide,setSlide]=useState(0);
    const photos=[fallbackPhoto,...properties.map(p=>p.image_url).filter(Boolean)];
    const slides=[...new Set(photos)].slice(0,4);
    useEffect(()=>{if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;const timer=setInterval(()=>setSlide(n=>(n+1)%slides.length),6500);return ()=>clearInterval(timer);},[slides.length]);
    return (<>
      <div className="hero">
        <div className="hero-art" aria-hidden="true">{slides.map((url,i)=><div key={url} className={i===slide?"hero-slide active":"hero-slide"} style={{backgroundImage:`url(${url})`}}/>)}</div>
        <div className="hero-content">
          <small>THE ART OF LIVING / EST. DEMO</small>
          <h1>
    <span>Exceptional spaces.</span>
    <span>Extraordinary living.</span>
    </h1>
          <p>Rooted in heritage. Crafted for modern living.</p>
          <Link className="cta" to="/properties">Explore the collection ↗</Link>
        </div>
        <div className="hero-index">{String(slide+1).padStart(2,"0")} / THE VIRASAT COLLECTION {slides.map((_,i)=><button key={i} aria-label={`Slide ${i+1}`} aria-pressed={i===slide} onClick={()=>setSlide(i)}>•</button>)}</div>
      </div>
      <section className="search-strip">
        <div>
    <small>YOUR NEXT CHAPTER</small>
    <h2>Find your space.</h2>
    </div>
        <form onSubmit={e => { e.preventDefault(); navigate('/properties?city=' + encodeURIComponent(query)); }}>
          <select aria-label="Destination" value={query} onChange={e => setQuery(e.target.value)}><option value="">All destinations</option>{[...new Set(properties.map(p=>p.location))].sort().map(c=><option key={c}>{c}</option>)}</select>
          <button>Search residences →</button>
        </form>
      </section>
      <section className="collection reveal">
        <small>01 / THE COLLECTION</small>
        <div className="section-heading">
    <h1>Distinctive<br />residences.</h1>
    <Link to="/properties">View all properties ↗</Link>
    </div>
        <Cards items={properties.slice(0,6)} saved={saved} toggle={toggle}/>
      </section>
      <Destinations properties={properties}/><section className="editorial reveal">
        <div className="architecture" aria-hidden="true"/>
        <div>
    <small>02 / OUR PHILOSOPHY</small>
    <h1>Spaces with<br />a point of view.</h1>
    <p>Thoughtful architecture. Exceptional locations. A collection shaped by the art of living.</p>
    <Link className="cta" to="/about">Discover VIRASAT ↗</Link>
    </div>
      </section>
      <section className="reveal">
        <small>03 / EXPLORE</small>
    <h1>Make it yours.</h1>
        <div className="choices">
    <Link to="/properties?type=Buy">Buy a residence ↗</Link>
    <Link to="/properties?type=Rent">Rent a residence ↗</Link>
    </div>
      </section>
      <section className="closing reveal">
        <small>04 / GET IN TOUCH</small>
    <h1>Every home begins<br />with a conversation.</h1>
    <Link className="cta" to="/contact">Contact VIRASAT ↗</Link>
      </section>
    </>);
}
function Listing({ properties, saved, toggle }) {
    const location = useLocation();
    const navigate = useNavigate();
    const params = new URLSearchParams(location.search);
    const city = params.get('city') || '';
    const type = params.get('type') || '';
    const category = params.get('category') || '';
    const budget = params.get('budget') || '';
    const beds = params.get('beds') || '';
    const sort = params.get('sort') || '';
    const bedMatch=p=>!beds||(beds==='4plus'?Number(p.beds)>=4:Number(p.beds)===Number(beds));
    function change(key, value) {
        const next = new URLSearchParams(location.search);
        if (value) next.set(key, value); else next.delete(key);
        if (key === 'type') next.delete('budget');
        navigate({search: next.toString()}, {replace:true});
    }
    const cities = [...new Set(properties.map(p=>p.location))].sort();
    const norm = v => String(v ?? '').trim().toLowerCase();
    const available = properties.filter(p => norm(p.availability) === 'available');
    const same = (a,b) => norm(a) === norm(b);
    const matches = p => (!city || same(p.location,city)) && (!type || same(p.listing_type,type)) && (!budget || Number(p.price)<=Number(budget)) && bedMatch(p);
    const categories = [...new Set([...['Apartments','Villas','Penthouses','Duplexes','Bungalows','Farmhouses'], ...properties.map(p=>p.category).filter(Boolean)])].sort();
    const items = available.filter(p=>matches(p)&&(!category||same(p.category,category)));
    if(sort) items.sort((a,b)=>sort==='asc'?a.price-b.price:b.price-a.price);
    const alternatives = available.filter(p=>(!type||same(p.listing_type,type))&&bedMatch(p)&&(!category||same(p.category,category))&&(!budget||Number(p.price)<=Number(budget)*1.2)).sort((a,b)=>Number(same(b.location,city))-Number(same(a.location,city))||Number(Number(a.price)>Number(budget))-Number(Number(b.price)>Number(budget))||Number(a.price)-Number(b.price)).slice(0,6);
    const requestText = `Looking for: ${type||'Buy or Rent'}; location: ${city||'Any'}; property type: ${category||'Any'}; budget: ${budget?money(Number(budget)):'Flexible'}; bedrooms: ${beds==='0'?'Studio / 1 RK':beds==='4plus'?'4+ BHK':beds?beds+' BHK':'Any'}. Please suggest suitable properties.`;
    const budgets = type==='Rent' ? [[5000,'₹5,000'],[7500,'₹7,500'],[10000,'₹10,000'],[15000,'₹15,000'],[20000,'₹20,000'],[25000,'₹25,000'],[50000,'₹50,000'],[100000,'₹1 lakh'],[200000,'₹2 lakh']] : [[2500000,'₹25 lakh'],[5000000,'₹50 lakh'],[7500000,'₹75 lakh'],[10000000,'₹1 Cr'],[30000000,'₹3 Cr'],[50000000,'₹5 Cr'],[100000000,'₹10 Cr']];
    return <section className="listing-v7"><small>THE COLLECTION</small><h1>{city ? `Residences in ${city}.` : 'Find your space.'}</h1>
      <div className="filter-panel"><div className="filter-title"><strong>Discover your next home</strong><button className="text-button" onClick={()=>navigate('/properties',{replace:true})}>Clear all filters</button></div>
      <div className="mode-switch" aria-label="Listing type">{[['','All homes'],['Buy','Buy'],['Rent','Rent']].map(([v,t])=><button key={v} aria-pressed={type===v} className={type===v?'active':''} onClick={()=>{const next=new URLSearchParams(location.search);next.delete('budget');next.delete('category');if(v)next.set('type',v);else next.delete('type');navigate({search:next.toString()},{replace:true});}}>{t}</button>)}</div>
      <div className="filters">
        <label className="filter-field">Location<select value={city} onChange={e=>{const next=new URLSearchParams(location.search);next.delete('category');if(e.target.value)next.set('city',e.target.value);else next.delete('city');navigate({search:next.toString()},{replace:true});}}><option value="">All destinations</option>{cities.map(c=><option key={c}>{c}</option>)}</select></label>
        <label className="filter-field">Property type<select value={category} onChange={e=>change('category',e.target.value)}><option value="">All types</option>{categories.map(c=><option key={c} value={c}>{c} ({available.filter(p=>matches(p)&&same(p.category,c)).length})</option>)}</select></label>
        <label className="filter-field">{type==='Rent'?'Monthly rent':'Maximum budget'}<select disabled={!type} value={budget} onChange={e=>change('budget',e.target.value)}><option value="">{type?'Any budget':'Choose Buy or Rent'}</option>{budgets.map(([v,t])=><option key={v} value={v}>Up to {t}</option>)}</select></label>
        <label className="filter-field">Bedrooms<select value={beds} onChange={e=>change('beds',e.target.value)}><option value="">Any bedrooms</option>{[[0,"Studio / 1 RK"],[1,"1 BHK"],[2,"2 BHK"],[3,"3 BHK"],["4plus","4+ BHK"]].map(([n,t])=><option key={n} value={n}>{t}</option>)}</select></label>
      </div></div><div className="results-toolbar"><p>{items.length} residences found</p><label>Sort by <select value={sort} onChange={e=>change('sort',e.target.value)}><option value="">Recommended</option><option value="asc">Price: low to high</option><option value="desc">Price: high to low</option></select></label></div>
      {!items.length&&<div className="property-request"><h2>No exact matches yet.</h2><p>Tell our team what you need, or adjust your filters.</p><div className="actions"><Link className="cta" to={'/contact?request='+encodeURIComponent(requestText)}>Request a property →</Link><button className="outline" onClick={()=>navigate('/properties',{replace:true})}>Clear filters</button></div></div>}{items.length>0&&<Cards items={items} saved={saved} toggle={toggle}/>} {!items.length&&alternatives.length>0&&<div className="recommendations"><small>CURATED ALTERNATIVES</small><h2>Similar residences.</h2><p>Same selected bedroom and property category. Location may differ; prices may be up to 20% above your budget.</p><Cards items={alternatives} saved={saved} toggle={toggle}/></div>}<Destinations properties={properties}/></section>;
}
function Gallery({property:p}) {
 const [active,setActive]=useState(0);
 const photos=[...new Set([p.image_url||fallbackPhoto,...(Array.isArray(p.gallery)?p.gallery:[])])];
 return <div><div className="visual"><img src={photos[active]||photos[0]} alt={p.title}/></div><div className="gallery-thumbs">{photos.map((url,i)=><button key={url} aria-label={`Photo ${i+1}`} aria-pressed={active===i} onClick={()=>setActive(i)}><img src={url} alt=""/></button>)}</div></div>;
}
function Detail({ properties, saved, toggle }) {
    const { id } = useParams();
    const p = properties.find(x => String(x.id) === id);
    if (!p)
        return <section>Property unavailable or loading.</section>;
    return (<section>
      <Link to="/properties">← Back to collection</Link><p><small>{p.location} / {p.category}</small></p>
    <h1>{p.title}</h1>
      <div className="detail-grid">
        <Gallery key={p.id} property={p}/>
        <div>
    <h2>{money(p.price)}</h2>
    <p>{p.description}</p>
    <div className="specs"><span>{p.area} sq ft</span><span>{p.beds} bedrooms</span><span>{p.baths} bathrooms</span></div>
    <p>{p.availability}</p>
    <button onClick={() => toggle(p.id)}>{saved.includes(p.id) ? 'Remove saved' : 'Save property'}</button>
    </div>
      </div>
      <div className="amenities"><small>THE LIFESTYLE</small><h2>Considered details.</h2><p>{p.category === "Villas" || p.category === "Bungalows" || p.category === "Farmhouses" ? "Private outdoor space · Landscaped garden · Parking" : "Elevator access · Resident lounge · Parking"} · Illustrative amenities</p></div><h2>Schedule a visit / Express interest</h2>
    <Enquiry id={Number(p.id)}/><h2>More to discover</h2><Cards items={properties.filter(x=>x.id!==p.id && x.location===p.location).slice(0,3)} saved={saved} toggle={toggle}/>
    </section>);
}
// Customer authentication and return-to-property navigation.
function AccountForm({ register = false }) {
    const { setUser } = useContext(Account);
    const navigate = useNavigate();
    const location = useLocation();
    const [message, setMessage] = useState('');
    const [busy, setBusy] = useState(false);
    const [showPassword,setShowPassword] = useState(false);
    const [showConfirm,setShowConfirm] = useState(false);
    const [stage,setStage]=useState('');
    const [email,setEmail]=useState('');
    const [password,setPassword]=useState('');
    const [cooldown,setCooldown]=useState(0);
    useEffect(()=>{if(!cooldown)return;const t=setTimeout(()=>setCooldown(c=>c-1),1000);return()=>clearTimeout(t)},[cooldown]);
    async function sendCode(purpose){setBusy(true);setMessage('');try{await post('auth/send-code',{email,purpose});setStage(purpose);setCooldown(60);setMessage('If the account is eligible, a code has been sent.');}catch(e){setMessage(e.message)}finally{setBusy(false)}}
    async function submit(e) {
        e.preventDefault();
        const data = Object.fromEntries(new FormData(e.currentTarget));
        setBusy(true);
        try {
            if(stage){if(stage==='reset'&&data.password!==data.confirm)throw Error('Passwords do not match');await post('auth/confirm-code',{email,purpose:stage,code:data.code,...(stage==='reset'?{password:data.password}:{})});setStage('');setPassword('');setMessage('Success! Please sign in.');navigate('/login',{replace:true});return;}
            if(register){if(data.password!==data.confirm)throw Error('Passwords do not match');await post('register',data);setStage('verify');setCooldown(60);setMessage('Enter the code sent to your email.');return;}
            setUser(await post('user/login', data));
            const next = location.state?.from;
            navigate(typeof next === 'string' && /^\/(?!\/)/.test(next) ? next : '/properties', { replace: true });
        }
        catch (error) {
            setMessage(error.message);
        }
        finally {
            setBusy(false);
        }
    }
    return <div className="auth-scene"><Link className="brand auth-brand" to="/"><img className="brand-mark" src="/virasat.svg" alt=""/>VIRASAT<small>ESTATES</small></Link><div className="auth-backdrop" aria-hidden="true"/><div className="auth-copy"><small>THE VIRASAT EXPERIENCE</small><h1>Rooted in heritage.<br/>Crafted for modern living.</h1><p>Your private collection awaits.</p></div><motion.div key={`${register}-${stage}`} className="auth-glass" initial={{opacity:0,x:register?35:-35}} animate={{opacity:1,x:0}} transition={{duration:.55}}>
      <small>YOUR PRIVATE COLLECTION</small><h2>{stage==='verify'?'Verify your email.':stage==='reset'?'Reset your password.':register?'Create your account.':'Welcome back.'}</h2><p>Discover, save and explore exceptional residences.</p>
      <form onSubmit={submit} className="auth-form"><p className="demo-note">Portfolio demo — use fictional details and a unique demo password.</p>
      {register&&!stage&&<label className="floating"><input name="name" placeholder=" " required maxLength={80}/><span>Name</span></label>}
      <label className="floating"><input name="email" value={email} onChange={e=>setEmail(e.target.value)} readOnly={!!stage} type="email" placeholder=" " required autoComplete="email" maxLength={254}/><span>Email address</span></label>
      {stage&&<label className="floating"><input name="code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required placeholder=" "/><span>Six-digit code</span></label>}{stage!=='verify'&&<div className="password-wrap"><label className="floating"><input name="password" value={password} onChange={e=>setPassword(e.target.value)} type={showPassword?'text':'password'} placeholder=" " required minLength={register||stage==='reset'?10:1} maxLength={72} autoComplete={register?'new-password':'current-password'}/><span>Password</span></label><button type="button" className="password-toggle" aria-label={showPassword?"Hide password":"Show password"} aria-pressed={showPassword} onClick={()=>setShowPassword(v=>!v)}>{showPassword?<EyeOff size={19}/>:<Eye size={19}/>}</button></div>}
      {((register&&!stage)||stage==='reset')&&<><div className="password-wrap"><label className="floating"><input name="confirm" type={showConfirm?"text":"password"} required placeholder=" " autoComplete="new-password"/><span>Confirm password</span></label><button type="button" className="password-toggle" aria-label={showConfirm?"Hide confirmation":"Show confirmation"} aria-pressed={showConfirm} onClick={()=>setShowConfirm(v=>!v)}>{showConfirm?<EyeOff size={19}/>:<Eye size={19}/>}</button></div><meter min={0} max={4} value={[password.length>=10,/[a-z]/.test(password),/[A-Z]/.test(password),/[0-9]/.test(password)].filter(Boolean).length}/><small className="password-hint">10+ characters · uppercase · lowercase · number</small></>}
      <button disabled={busy}>{busy?'Please wait…':stage?'Confirm code →':register?'Create account →':'Sign in →'}</button>{message&&<motion.p role="alert" initial={{opacity:0,y:-5}} animate={{opacity:1,y:0}}>{message}</motion.p>}
      </form>{stage?<button disabled={busy||cooldown>0} onClick={()=>sendCode(stage)}>{cooldown?`Resend in ${cooldown}s`:"Resend code"}</button>:<div className="auth-help">{!register&&<><button disabled={busy||!email} onClick={()=>sendCode("verify")}>Verify existing email</button><button disabled={busy||!email} onClick={()=>sendCode("reset")}>Forgot password?</button></>}</div>}<Link className="auth-switch" to={register?'/login':'/register'} state={location.state}><span>{register?'Already registered?':'New to VIRASAT?'}</span><strong>{register?'Sign in':'Register'} <ArrowRight size={16}/></strong></Link><Link className="auth-return" to="/"><ArrowLeft size={17}/> Return to website</Link></motion.div></div>;

}
function Enquiry({ id = null }) {
    const { user, checking, setUser } = useContext(Account);
    const location = useLocation();
    const [message, setMessage] = useState('');
    const [busy, setBusy] = useState(false);
    const [success, setSuccess] = useState(false);
    if (checking) return <p>Checking session…</p>;
    if (!user) return <div className="enquiry guest-enquiry"><h2>Let’s connect.</h2><p>Please sign in to submit an enquiry.</p><Link className="cta" to="/login" state={{from:location.pathname+location.search}}>Sign in to continue</Link></div>;
    async function submit(e) {
        e.preventDefault(); if(busy)return;
        const form=e.currentTarget; setBusy(true);setMessage('');setSuccess(false);
        try { await post('enquiries',{message:new FormData(form).get('message'),property_id:id}); form.reset();setSuccess(true); }
        catch(error){setMessage(error.message);if(error.message.includes('401'))setUser(null);}
        finally{setBusy(false);}
    }
    return <form className="enquiry crm-form" onSubmit={submit}>
      <p>Enquiring as {user.name}</p><small>Portfolio demonstration · Please use fictional details.</small>
      <label>Your message<textarea data-lenis-prevent="" name="message" defaultValue={(new URLSearchParams(location.search).get("request")||"").slice(0,500)} required maxLength={500} placeholder="Tell us what you are looking for…" onChange={()=>setSuccess(false)}/></label>
      <button disabled={busy}>{busy?'Submitting…':'Submit enquiry →'}</button>
      {message&&<p role="alert">{message}</p>}
      {success&&<motion.div className="crm-success" role="status" initial={{opacity:0,y:8}} animate={{opacity:1,y:0}}><strong>✓ Enquiry submitted successfully!</strong><p>Thank you for your interest in VIRASAT Estates.</p><Link to="/my-enquiries">Track your enquiry →</Link><button type="button" className="outline" onClick={()=>setSuccess(false)}>Dismiss</button></motion.div>}
    </form>;
}
function ReplyHistory({replies=[]}) {
 return <div className="crm-history">{replies.map(r=><article key={r.id}><small>{r.sender==='user'?'Customer':'VIRASAT'} · {new Date(r.created_at).toLocaleString()}</small><p>{r.message}</p></article>)}</div>;
}
function AdminReply({enquiry,refresh}) {
 const [busy,setBusy]=useState(false),[error,setError]=useState('');
 async function send(e){e.preventDefault();if(busy)return;const form=e.currentTarget;setBusy(true);setError('');try{await post('admin/enquiries/'+enquiry.id+'/replies',{message:new FormData(form).get('reply')});form.reset();await refresh();}catch(err){setError(err.message);}finally{setBusy(false);}}
 return <><ReplyHistory replies={enquiry.replies}/>{enquiry.user_id?<form className="crm-form" onSubmit={send}><label>Reply to customer<textarea data-lenis-prevent="" name="reply" required maxLength={2000}/></label><button disabled={busy}>{busy?'Sending…':'Send reply →'}</button><p role="status">{error}</p></form>:<p>No linked customer account.</p>}</>;
}
function CustomerReply({enquiry,refresh}) {
 const [busy,setBusy]=useState(false),[error,setError]=useState('');
 return <form className="crm-form" onSubmit={async e=>{e.preventDefault();if(busy)return;const form=e.currentTarget;setBusy(true);setError('');try{await post('user/enquiries/'+enquiry.id+'/replies',{message:new FormData(form).get('message')});form.reset();await refresh();}catch(err){setError(err.message);}finally{setBusy(false);}}}><label>Continue conversation<textarea name="message" data-lenis-prevent="" required maxLength={2000}/></label><button disabled={busy}>{busy?'Sending…':'Send message'}</button><p role="status">{error}</p></form>;
}
function overdue(e){return ['New','Awaiting reply'].includes(e.status)&&Date.now()-new Date(e.activity_at||e.created_at).getTime()>=86400000;}
function MyEnquiries(){
 const {user,checking}=useContext(Account);const [items,setItems]=useState([]),[error,setError]=useState(''),[loading,setLoading]=useState(true);
 const refresh=()=>api('user/enquiries').then(setItems).catch(e=>setError(e.message)).finally(()=>setLoading(false));
 useEffect(()=>{setItems([]);if(user){setLoading(true);refresh();}},[user]);
 if(checking)return <section>Checking session…</section>;
 if(!user)return <section><h1>My enquiries</h1><Link to="/login">Sign in →</Link></section>;
 return <section className="crm-inbox"><small>PRIVATE CLIENT EXPERIENCE</small><h1>My enquiries.</h1><button className="outline" onClick={refresh}>Refresh inbox</button>{error&&<p role="alert">{error}</p>}{loading?<p>Loading…</p>:!items.length?<p>No enquiries yet. <Link to="/contact">Start a conversation →</Link></p>:items.map(e=><article className="enquiry-record" key={e.id}><small>{new Date(e.created_at).toLocaleDateString()} · {e.status}</small><h2>Enquiry #{e.id}</h2><p>{e.message}</p><ReplyHistory replies={e.replies}/><CustomerReply enquiry={e} refresh={refresh}/>{!e.replies.length&&<p>Awaiting a response.</p>}{e.replies.some(r=>r.sender!=='user'&&!r.read_at)&&<button onClick={async()=>{try{await post('user/enquiries/'+e.id+'/read',{});await refresh();}catch(err){setError(err.message);}}}>New reply · Mark as read</button>}</article>)}</section>;
}
// Admin workspace is not linked from the public navigation.
function PropertyEditor({property,close,refresh}) {
 const [categories,setCategories]=useState([]);const [error,setError]=useState('');const [busy,setBusy]=useState(false);
 useEffect(()=>{api('categories').then(setCategories).catch(e=>setError(e.message));},[]);
 async function submit(e){e.preventDefault();setBusy(true);const data=Object.fromEntries(new FormData(e.currentTarget));data.gallery=data.gallery.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);try{await post('admin/properties'+(property.id?'/'+property.id:''),data,property.id?'PUT':'POST');await refresh();close();}catch(e){setError(e.message);}finally{setBusy(false);}}
 return <form className="property-editor" onSubmit={submit}><h2>{property.id?'Edit property':'Add property'}</h2><div className="editor-fields">{[['title','Title'],['location','Location'],['price','Price (₹)'],['area','Area (sq ft)'],['beds','Bedrooms'],['baths','Bathrooms'],['image_url','Cover photo URL']].map(([key,label])=><label key={key}>{label}<input name={key} defaultValue={property[key]??''} type={['price','area','beds','baths'].includes(key)?'number':key==='image_url'?'url':'text'} required={key!=='image_url'} min="0"/></label>)}<label>Category<select name="category" defaultValue={property.category||''} required><option value="">Select category</option>{categories.map(c=><option key={c.id}>{c.name}</option>)}</select></label><label>Listing<select name="listing_type" defaultValue={property.listing_type||'Buy'}><option>Buy</option><option>Rent</option></select></label><label>Status<select name="availability" defaultValue={property.availability||'Available'}>{['Available','Sold','Rented'].map(x=><option key={x}>{x}</option>)}</select></label>{[["furnishing",["Furnished","Semi-furnished","Unfurnished"]],["occupancy",["Bachelor-friendly","Family-friendly"]]].map(([key,opts])=><label key={key}>{key}<select name={key} defaultValue={property[key]||""}><option value="">Not specified</option>{opts.map(v=><option key={v}>{v}</option>)}</select></label>)}</div><label>Description<textarea name="description" defaultValue={property.description||''}/></label><label>Gallery photo URLs (one HTTPS URL per line)<textarea name="gallery" defaultValue={(property.gallery||[]).join('\n')}/></label><p role="alert">{error}</p><button disabled={busy}>{busy?'Saving…':'Save property'}</button> <button type="button" className="outline" onClick={close}>Cancel</button></form>;
}
function Admin({ properties, refresh }) {
    const [logged, setLogged] = useState(false);
    const [adminShow,setAdminShow]=useState(false),[adminBusy,setAdminBusy]=useState(false);
    const [editing,setEditing]=useState(null);
    const [tab, setTab] = useState("Overview");
    const [sidebarCompact,setSidebarCompact]=useState(false),[sidebarOpen,setSidebarOpen]=useState(false);
    const [search, setSearch] = useState("");
    const [page,setPage]=useState(0);
    const [userSearch,setUserSearch]=useState("");
    const filtered=properties.filter(p=>(p.title+" "+p.location).toLowerCase().includes(search.toLowerCase()));
    const pageCount=Math.max(1,Math.ceil(filtered.length/10));
    const currentPage=Math.min(page,pageCount-1);
    const [enquiries, setEnquiries] = useState([]);
    const [crmSearch,setCrmSearch]=useState(''),[crmFilter,setCrmFilter]=useState('All');
    useEffect(()=>{if(!logged)return;const timer=setInterval(()=>api('admin/enquiries').then(setEnquiries).catch(()=>{}),15000);return ()=>clearInterval(timer);},[logged]);
    const crmMatches=(e,filter)=>filter==='All'||(filter==='Pending'?['New','Awaiting reply'].includes(e.status):filter==='In progress'?['Contacted','Scheduled'].includes(e.status):filter==='Resolved'?e.status==='Closed':filter==='Overdue'?overdue(e):e.status===filter);
    const crmItems=enquiries.filter(e=>crmMatches(e,crmFilter)&&(`${e.name} ${e.message}`).toLowerCase().includes(crmSearch.toLowerCase()));
    const [users,setUsers]=useState([]);
    useEffect(()=>{if(logged)api("admin/users").then(setUsers).catch(e=>setMessage(e.message));},[logged]);
    const [message, setMessage] = useState('');
    useEffect(() => { api('admin/enquiries').then(data => { setEnquiries(data); setLogged(true); }).catch(() => { }); }, []);
    async function login(e) {
        e.preventDefault();
        if(adminBusy)return;setAdminBusy(true);
        try {
            await post('login', Object.fromEntries(new FormData(e.currentTarget)));
            setEnquiries(await api('admin/enquiries'));
            setLogged(true);
            setMessage('');
        }
        catch (error) {
            setMessage(error.message);
        } finally {setAdminBusy(false);}
    }
    async function logout() {
        try {
            await post('logout', {});
            setLogged(false);
            setEnquiries([]);
        }
        catch (error) {
            setMessage(error.message);
        }
    }
    async function update(id, availability) {
        try {
            await post('admin/properties/' + id, { availability }, 'PATCH');
            refresh();
        }
        catch (error) {
            setMessage(error.message);
        }
    }
    if (!logged) return <div className="admin-login"><div className="admin-photo"><Link className="brand" to="/"><img className="brand-mark" src="/virasat.svg" alt=""/>VIRASAT<small>ESTATES</small></Link><h1>Exceptional spaces.<br/>Effortless management.</h1><p>Private administration portal</p></div><div className="admin-signin"><small>SECURE WORKSPACE</small><h2>Welcome back.</h2><p>Sign in with your administrator account.</p><form className="enquiry" onSubmit={login}><label>Email address<input name="email" type="email" required/></label><label>Password<span className="v15-password"><input name="password" type={adminShow?"text":"password"} required/><button type="button" aria-label={adminShow?"Hide password":"Show password"} onClick={()=>setAdminShow(!adminShow)}>{adminShow?<EyeOff size={19}/>:<Eye size={19}/>}</button></span></label><button disabled={adminBusy}>{adminBusy?"Signing in…":"Sign in →"}</button></form><p role="status">{message}</p><Link to="/">← Return to website</Link></div></div>;
    return <div className={'admin-shell premium-shell'+(sidebarCompact?' sidebar-compact':'')+(sidebarOpen?' sidebar-open':'')}><button className="sidebar-mobile-toggle" aria-label="Toggle navigation" aria-expanded={sidebarOpen} onClick={()=>setSidebarOpen(v=>!v)}><Menu size={22}/></button>{sidebarOpen&&<button className="sidebar-backdrop" aria-label="Close navigation" onClick={()=>setSidebarOpen(false)}/>}<aside className="premium-sidebar"><div className="sidebar-brand-row"><Link className="sidebar-brand" to="/" aria-label="VIRASAT Estates"><img src="/virasat.svg" alt=""/><span className="sidebar-label">VIRASAT<small>ESTATES / ADMIN</small></span></Link><button className="sidebar-collapse" aria-label={sidebarCompact?'Expand sidebar':'Collapse sidebar'} onClick={()=>setSidebarCompact(v=>!v)}>{sidebarCompact?<PanelLeftOpen size={18}/>:<PanelLeftClose size={18}/>}</button></div><div className="sidebar-workspace"><ShieldCheck size={22}/><span className="sidebar-label">Admin workspace<small>Management portal</small></span></div><small className="sidebar-section sidebar-label">MANAGEMENT</small><nav aria-label="Admin navigation">{[['Overview',LayoutDashboard],['Properties',Building2],['Users',Users],['Enquiries',MessagesSquare]].map(([t,Icon])=><button key={t} title={t} aria-label={t} aria-current={tab===t?'page':undefined} className={'sidebar-nav '+(tab===t?'selected':'')} onClick={()=>{setTab(t);setSidebarOpen(false)}}>{tab===t&&<motion.span layoutId="admin-active-nav" className="sidebar-active" transition={{duration:.2}}/>}<Icon size={20}/><span className="sidebar-label">{t}</span></button>)}</nav><div className="sidebar-bottom"><Link className="sidebar-nav" to="/" title="View website"><Globe size={20}/><span className="sidebar-label">View website</span><ArrowUpRight className="sidebar-label sidebar-external" size={15}/></Link><button className="sidebar-nav" title="Sign out" onClick={logout}><LogOut size={20}/><span className="sidebar-label">Sign out</span></button><div className="sidebar-profile"><span className="sidebar-avatar">A</span><span className="sidebar-label">Administrator<small>Admin account</small></span></div></div></aside><div className="admin-content"><small>MANAGEMENT / {tab.toUpperCase()}</small><h1>{tab}</h1><p role="status">{message}</p>{tab==='Overview'&&<><div className="admin-metrics">{[['Properties',properties.length],['Available',properties.filter(p=>p.availability==='Available').length],['Enquiries',enquiries.length],['Users',users.length]].map(([k,v])=><article key={k}><span className="metric-icon" aria-hidden="true">{{Properties:"⌂",Available:"✓",Enquiries:"✉",Users:"♙"}[k]}</span><small>{k}</small><motion.h2 initial={{opacity:0,y:8}} animate={{opacity:1,y:0}}>{v}</motion.h2></article>)}</div><div className="overview-grid"><div className="admin-table"><small>LISTING MIX</small><h2>Portfolio breakdown</h2><div className="donut-layout"><div className="portfolio-donut" style={{background: `conic-gradient(#244b3e 0 ${properties.filter(p=>p.listing_type==='Buy').length/Math.max(1,properties.length)*100}%, #c5a66b 0 100%)`}}><div><strong>{properties.length}</strong><small>Listings</small></div></div><div>{['Buy','Rent'].map(t=><p key={t}><span className={'legend-dot '+t.toLowerCase()}/>{t} · {properties.filter(p=>p.listing_type===t).length}</p>)}</div></div><div className="v15-analytics"><h3>Bedroom distribution</h3>{[0,1,2,3,4].map(n=>{const count=properties.filter(p=>n===4?Number(p.beds)>=4:Number(p.beds)===n).length;return <div className="v15-bar" key={n}><span>{n===0?"Studio / RK":n===4?"4+ BHK":`${n} BHK`}</span><div><motion.i initial={{width:0}} animate={{width:`${count/Math.max(1,properties.length)*100}%`}}/></div><strong>{count}</strong></div>})}<h3>Top locations</h3>{[...new Set(properties.map(p=>p.location))].map(city=>[city,properties.filter(p=>p.location===city).length]).sort((a,b)=>b[1]-a[1]).slice(0,5).map(([city,count])=><div className="v15-bar" key={city}><span>{city}</span><div><i style={{width:`${count/Math.max(1,properties.length)*100}%`}}/></div><strong>{count}</strong></div>)}</div></div><div className="admin-table recent-enquiries"><small>CLIENT ACTIVITY</small><h2>Recent enquiries</h2>{enquiries.length?enquiries.slice(0,4).map(e=><article className="v15-recent" key={e.id}><div className="v15-recent-head"><span className="client-avatar">{e.name.trim().split(/\s+/).slice(0,2).map(x=>x[0]).join("").toUpperCase()}</span><div><strong>{e.name}</strong><small>{e.created_at?new Date(e.created_at).toLocaleString("en-IN"):""}</small></div><span className="v15-status" data-status={e.status}>{e.status}</span></div><p>{e.message}</p><button className="v15-conversation" onClick={()=>{setCrmFilter("All");setCrmSearch(e.name);setTab("Enquiries");}}>View conversation →</button></article>):<p>No enquiries yet.</p>}<button onClick={()=>setTab('Enquiries')}>View enquiries →</button></div></div></>}{tab==='Properties'&&<div className="admin-table"><div className="admin-tools"><button onClick={()=>setEditing({})}>+ Add property</button><input aria-label="Search properties" placeholder="Search properties" value={search} onChange={e=>{setSearch(e.target.value);setPage(0);}}/></div>{editing&&<PropertyEditor key={editing.id||'new'} property={editing} close={()=>setEditing(null)} refresh={refresh}/>}<table><thead><tr><th>Property</th><th>Location</th><th>Status</th><th>Actions</th></tr></thead><tbody>{filtered.slice(currentPage*10,currentPage*10+10).map(p=><tr key={p.id}><td><div className="admin-property"><img src={p.image_url||fallbackPhoto} alt="" loading="lazy"/><div><strong>{p.title}</strong><small>{p.category} · {p.listing_type}</small></div></div></td><td>{p.location}</td><td><select value={p.availability} onChange={e=>update(p.id,e.target.value)}>{['Available','Sold','Rented'].map(v=><option key={v}>{v}</option>)}</select></td><td><button onClick={()=>setEditing(p)}>Edit</button> <button className="outline" onClick={async()=>{if(!confirm('Delete this property?'))return;try{await api('admin/properties/'+p.id,{method:'DELETE'});await refresh();setEditing(null);}catch(e){setMessage(e.message);}}}>Delete</button></td></tr>)}</tbody></table><div className="admin-pagination"><span>{filtered.length} properties · Page {currentPage+1} of {pageCount}</span><button disabled={!currentPage} onClick={()=>setPage(currentPage-1)}>Previous</button><button disabled={currentPage+1>=pageCount} onClick={()=>setPage(currentPage+1)}>Next</button></div></div>}{tab==='Users'&&<div className="admin-table"><div className="admin-tools"><h2>Registered clients · {users.length}</h2><input placeholder="Search clients" aria-label="Search clients" value={userSearch} onChange={e=>setUserSearch(e.target.value)}/></div><table><thead><tr><th>Name</th><th>Email</th></tr></thead><tbody>{users.filter(u=>(u.name+" "+u.email).toLowerCase().includes(userSearch.toLowerCase())).map(u=><tr key={u.id}><td><span className="client-avatar">{u.name.slice(0,2).toUpperCase()}</span> {u.name}</td><td>{u.email}</td></tr>)}</tbody></table>{!users.length&&<div className="admin-empty"><span>♙</span><h2>No registered clients yet</h2><p>New customer accounts will appear here.</p></div>}</div>}{tab==='Enquiries'&&<div className="admin-table"><div className="enquiry-metrics crm-summary">{[{filter:'All',label:'Total enquiries',desc:'All customer enquiries',Icon:Inbox},{filter:'Pending',label:'Pending',desc:'Requires admin response',Icon:Clock},{filter:'In progress',label:'In progress',desc:'Active conversations and visits',Icon:MessageCircle},{filter:'Resolved',label:'Resolved',desc:'Completed enquiries',Icon:CircleCheck}].map(({filter,label,desc,Icon})=><button type="button" key={filter} className="crm-summary-card" aria-pressed={crmFilter===filter} onClick={()=>{setCrmSearch('');setCrmFilter(filter);}}><span className="crm-summary-head"><span>{label}</span><Icon size={20} aria-hidden="true"/></span><span className="crm-summary-count">{enquiries.filter(e=>crmMatches(e,filter)).length}</span><span className="crm-summary-desc">{desc}</span></button>)}</div><div className="admin-tools crm-search-only"><input aria-label="Search enquiries" placeholder="Search enquiries" value={crmSearch} onChange={e=>setCrmSearch(e.target.value)}/></div>{crmItems.length?crmItems.map(e=><article className="enquiry-record" key={e.id}><strong>{e.name}</strong><small>{e.created_at?new Date(e.created_at).toLocaleDateString():""}</small><p>{e.message}</p><div className="crm-actions"><strong>{e.status}</strong>{overdue(e)&&<span className="crm-overdue">Follow-up overdue · 24h+</span>}{['Closed','Scheduled'].filter(s=>s!==e.status&&e.status!=='Closed').map(s=><button className="outline" key={s} onClick={async()=>{if(!confirm(s==='Scheduled'?'Confirm viewing has been arranged?':'Close this enquiry?'))return;try{await post('admin/enquiries/'+e.id,{status:s},'PATCH');setEnquiries(await api('admin/enquiries'));}catch(err){setMessage(err.message);}}}>{s==='Closed'?'Close enquiry':'Confirm viewing'}</button>)}</div><AdminReply enquiry={e} refresh={async()=>setEnquiries(await api('admin/enquiries'))}/></article>):<div className="admin-empty"><span>✉</span><h2>Your inbox is clear</h2><p>New customer enquiries will appear here.</p></div>}</div>}</div></div>;
}

function App() {
    const [properties, setProperties] = useState([]);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(true);
    const [saved, setSaved] = useState([]);
    const [menu, setMenu] = useState(false);
    const [user, setUser] = useState(null);
    const [checking, setChecking] = useState(true);
    const location = useLocation();
    const navigate = useNavigate();
    const root = useRef(null);
    const lenisRef = useRef(null);
    const refresh = () => api('properties').then(p => { setProperties(p); setError(''); }).catch(e => setError(e.message)).finally(() => setLoading(false));
    useEffect(() => {
        refresh();
        api('user/me').then(setUser).catch(() => { }).finally(() => setChecking(false));
        if (matchMedia('(prefers-reduced-motion: reduce)').matches)
            return;
        const lenis = new Lenis({ autoRaf: true, prevent: node => node instanceof HTMLTextAreaElement || node.hasAttribute?.("data-lenis-prevent") });
        lenisRef.current = lenis;
        lenis.on('scroll', ScrollTrigger.update);
        return () => { lenis.destroy(); lenisRef.current = null; };
    }, []);
    useEffect(() => {
        setMenu(false);
        if (lenisRef.current)
            lenisRef.current.scrollTo(0, { immediate: true });
        else
            window.scrollTo(0, 0);
        if (matchMedia('(prefers-reduced-motion: reduce)').matches)
            return;
        const ctx = gsap.context(() => {
            if (location.pathname === '/') {
                gsap.fromTo('.hero-art', { scale: 1.08 }, { scale: 1, duration: 2.2, ease: 'power2.out' });
                gsap.to('.hero-art', { yPercent: 12, scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
                gsap.from('.hero h1 span', { y: 35, opacity: 0, stagger: .18, duration: 1, ease: 'power3.out' });
                gsap.utils.toArray('.reveal').forEach(el => gsap.from(el, { y: 35, opacity: 0, duration: .8, scrollTrigger: { trigger: el, start: 'top 90%', once: true } }));
            }
        }, root);
        return () => ctx.revert();
    }, [location.pathname]);
    useEffect(() => { ScrollTrigger.refresh(); }, [properties]);
    useEffect(() => {
        let active = true;
        setSaved([]);
        if (user) api('wishlist').then(ids => { if(active) setSaved(ids); }).catch(e => { if(active) setError(e.message); });
        return () => { active = false; };
    }, [user]);
    async function toggle(id) {
        if (!user) { navigate('/login', {state:{from:location.pathname+location.search}}); return; }
        try { setSaved(await post('wishlist/'+id, {}, saved.includes(id) ? 'DELETE' : 'PUT')); }
        catch(e) { setError(e.message); }
    }
    async function logout() {
        try {
            await post('user/logout', {});
            setUser(null);
        }
        catch (e) {
            setError(e.message);
        }
    }
    const props = { properties, saved, toggle };
    const standalone = ['/admin', '/login', '/register'].includes(location.pathname);
    const [scrolled, setScrolled] = useState(false);
    useEffect(() => {
        const update = () => setScrolled(window.scrollY > 350);
        window.addEventListener('scroll', update, { passive: true });
        update();
        return () => window.removeEventListener('scroll', update);
    }, []);
    return (<Account.Provider value={{ user, setUser, checking }}>
      <div ref={root}>
        <div className="intro" aria-hidden="true">
    <span><img className="brand-mark" src="/virasat.svg" alt=""/>VIRASAT<small>ESTATES</small>
    </span>
    </div>
        {!standalone && <div className="signature-nav-shell"><header className="signature-nav">
          <Link className="brand" to="/" aria-label="Virasat Estates home" onClick={()=>{setMenu(false);window.scrollTo(0,0)}}><img className="brand-mark" src="/virasat.svg" alt=""/>VIRASAT<small>ESTATES</small></Link>
          <button className="signature-toggle" aria-label={menu?'Close navigation':'Open navigation'} aria-controls="signature-links" aria-expanded={menu} onClick={()=>setMenu(!menu)}>{menu?<X/>:<Menu/>}</button>
          <nav id="signature-links" aria-label="Main navigation" className={menu?'open':''}>
            <div className="signature-primary">{[["/properties","Properties",Building2],["/about","About",Info],["/contact","Contact",Mail]].map(([to,label,Icon])=><NavLink key={to} to={to} end={to==='/'} onClick={()=>setMenu(false)}><Icon size={17}/><span>{label}</span></NavLink>)}</div>
            {!checking && <div className="signature-account">{user?<details key={location.pathname+location.search} className="signature-profile"><summary><UserRound size={19}/><span>{user.name}</span><ChevronDown size={16}/></summary><div className="signature-pop"><Link to="/wishlist" onClick={e=>{e.currentTarget.closest('details').open=false;setMenu(false)}}><Heart size={17}/> Wishlist ({saved.length})</Link><Link to="/my-enquiries" onClick={e=>{e.currentTarget.closest('details').open=false;setMenu(false)}}><MessageCircle size={17}/> My enquiries</Link><button onClick={()=>{setMenu(false);logout()}}><LogOut size={17}/> Logout</button></div></details>:<><Link className="signature-login" to="/login"><UserRound size={17}/> Login</Link><Link className="signature-register" to="/register">Register <ArrowUpRight size={17}/></Link></>}</div>}
          </nav>
        </header></div>}
        {error && <p className="error" role="alert">{error} <button onClick={refresh}>Retry</button>
        </p>}
        {loading && <p role="status" className="loading">Loading collection…</p>}
        <motion.main key={location.pathname} initial={{opacity:0,y:12}} animate={{opacity:1,y:0}} transition={{duration:.45}}><Routes>
          <Route path="/" element={<Home {...props}/>}/>
          <Route path="/properties" element={<Listing {...props}/>}/>
          <Route path="/property/:id" element={<Detail {...props}/>}/>
          <Route path="/destinations" element={<Destinations properties={properties} all/>}/><Route path="/wishlist" element={!user ? <section><h1>Private collection.</h1><Link to="/login">Sign in to view your wishlist →</Link></section> : <section>
        <h1>Saved residences.</h1>
        <Cards items={properties.filter(p => saved.includes(p.id))} saved={saved} toggle={toggle}/>
        </section>}/>
          <Route path="/about" element={<section>
        <small>OUR STORY</small>
        <h1>Beyond expectations.</h1>
        <p>VIRASAT is a fictional luxury real estate portfolio demonstration.</p>
        <div className="editorial reveal"><div className="architecture"/><div><small>01 / DESIGN FIRST</small><h2>Architecture with intention.</h2><p>Explore spaces through light, texture and thoughtful proportions.</p></div></div><h2>Our vision</h2>
        <p>To make discovering exceptional spaces a thoughtful, intuitive experience.</p><div className="specs"><span>20 destinations</span><span>Buy & Rent</span><span>Curated residences</span></div><Link className="cta" to="/destinations">Discover the collection</Link>
        </section>}/>
          <Route path="/contact" element={<section className="contact-page">
        <div className="contact-banner"><small>PRIVATE CLIENT EXPERIENCE</small><h1>Start a conversation.</h1><p>Find your next chapter with VIRASAT.</p></div><div className="detail-grid"><div><h2>How can we help?</h2><p>Property discovery · Viewing requests · General enquiries</p><p>Portfolio demonstration only. No real brokerage or appointments.</p><details><summary>Can I browse without registering?</summary><p>Yes. Sign in only to save or enquire.</p></details><details><summary>Are these real listings?</summary><p>No, all listings are fictional.</p></details></div><Enquiry /></div>
        </section>}/>
          <Route path="/my-enquiries" element={<MyEnquiries/>}/><Route path="/login" element={<AccountForm key="login"/>}/>
          <Route path="/register" element={<AccountForm key="register" register/>}/>
          <Route path="/admin" element={<Admin properties={properties} refresh={refresh}/>}/>
          <Route path="*" element={<section>
        <h1>Page not found.</h1>
        <Link to="/">Return home</Link>
        </section>}/>
        </Routes></motion.main>
        {!standalone && <footer>
          <Link className="brand" to="/"><img className="brand-mark" src="/virasat.svg" alt=""/>VIRASAT<small>ESTATES</small>
    </Link>
    <p>Rooted in heritage. Crafted for modern living.</p>
          <div className="footer-links">
    <div>
    <small>Explore</small>
    <Link to="/properties">Collection</Link>
    {user && <Link to="/wishlist">Wishlist</Link>}<Link to="/destinations">Destinations</Link>
    </div>
    <div>
    <small>VIRASAT</small>
    <Link to="/about">Our story</Link>
    <Link to="/contact">Contact</Link>
    </div>
    <div>
    <small>Portfolio</small>
    <p>Fictional demonstration · No real listings</p>
    </div>
    </div>
        </footer>}
        {!standalone && scrolled && <button className="back-top" aria-label="Back to top" title="Back to top" onClick={()=>lenisRef.current ? lenisRef.current.scrollTo(0) : window.scrollTo({top:0,behavior:"smooth"})}>↑</button>}
      </div>
    </Account.Provider>);
}
createRoot(document.getElementById('root')).render(<BrowserRouter>
<App />
</BrowserRouter>);
