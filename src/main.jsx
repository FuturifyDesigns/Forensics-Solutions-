import React,{useEffect,useLayoutEffect,useRef,useState} from 'react';
import {createRoot} from 'react-dom/client';
import gsap from 'gsap';
import {ArrowRight,ArrowUpRight,BookOpen,Menu,Minus,Phone,Plus,X} from 'lucide-react';
import {pages,services,stages} from './data';
import './style.css';

const base=import.meta.env.BASE_URL;
const inbox=(import.meta.env.VITE_ENQUIRY_EMAIL || '').trim();
const href=(page,service)=>'#/'+(page==='home'?'':page)+(service?'?service='+encodeURIComponent(service):'');
function readRoute(){
  const [path,query]=location.hash.slice(1).replace(/^\//,'').split('?');
  return {page:path||'home',service:new URLSearchParams(query).get('service')||''};
}
function Brand(){return <a className="brand" href={href('home')} aria-label="Forensics Solutions home"><img src={base+'mark.svg'} alt=""/><span>Forensics<small>Solutions</small></span></a>}
function LinkButton({page,service,children,light=false}){
  return <a className={'button '+(light?'light':'')} href={href(page,service)}>{children}<ArrowUpRight size={17}/></a>
}
function Header({page}){const [open,set]=useState(false);
return <header><div className="navwrap"><Brand/><nav aria-label="Main navigation" id="main-nav" className={open?'open':''}>{Object.entries(pages).map(([key,p])=><a key={key} href={href(key)} aria-current={key===page?'page':undefined} onClick={()=>set(false)}>{p.label}</a>)}</nav><a className="navcta" href={href('contact')}>Make an enquiry <ArrowUpRight size={16}/></a><button aria-expanded={open} aria-controls="main-nav" aria-label={open?'Close menu':'Open menu'} className="menu" onClick={()=>set(!open)}>{open?<X/>:<Menu/>}</button></div></header>}
function Hero({page}){const data=pages[page], [slide,set]=useState(0);
useEffect(()=>{const media=matchMedia('(prefers-reduced-motion: reduce)');let timer;const sync=()=>{clearInterval(timer);if(!media.matches&&!document.hidden)timer=setInterval(()=>set(i=>(i+1)%data.images.length),6200)};sync();media.addEventListener('change',sync);document.addEventListener('visibilitychange',sync);return()=>{clearInterval(timer);media.removeEventListener('change',sync);document.removeEventListener('visibilitychange',sync)}},[data]);
return <section className={'hero hero-'+page}><div className="hero-copy"><span className="eyebrow"><i/>{data.tag}</span><h1>{data.title[0]}<br/><span className="hero-accent">{data.title[1]}</span></h1><p>{data.intro}</p>{page==='home'?<div className="actions"><LinkButton page="services" light>Explore services</LinkButton><a className="underlink" href={href('about')}>About the firm <ArrowRight size={16}/></a></div>:page==='services'?<LinkButton page="contact" light>Make an enquiry</LinkButton>:null}</div><figure className="hero-photo">{data.images.map((image,i)=><img key={image} className={slide===i?'current':''} src={base+'images/'+image+'.webp'} alt="" fetchPriority={i===0?'high':'auto'}/>)}<figcaption><span className="photo-line"/>{data.captions[slide]}</figcaption></figure></section>}
function SectionTitle({tag,title,children}){return <div className="section-head"><div><div className="eyebrow dark"><i/>{tag}</div><h2>{title}</h2></div>{children}</div>}
function ServiceCards({all=false}) {
  const visible = all ? services : services.slice(0,3);
  return <section className="section reveal">
    <SectionTitle tag="Areas of practice" title={all?'Find the right service.':'How we can help.'}>
      {!all && <a className="textlink" href={href('services')}>View all services <ArrowRight size={17}/></a>}
    </SectionTitle>
    <div className="grid">{visible.map(service =>
      <article className="card" key={service.name}>
        <img className="service-photo" loading="lazy" decoding="async" src={base+'images/'+(all?service.image:service.previewImage)+'.webp'} alt={all?service.alt:service.previewAlt}/>
        <div className="card-copy">
          <h3>{service.name}</h3><p>{service.summary}</p>
          {all && <ul>{service.items.map(item=><li key={item}>{item}</li>)}</ul>}
          <a href={href('contact',service.name)} aria-label={'Enquire about '+service.name}>Enquire about this service <ArrowUpRight size={16}/></a>
        </div>
      </article>)}</div>
  </section>
}
function Method() {
  const [active,setActive]=useState(0);
  return <section className="section reveal method">
    <SectionTitle tag="Our methodology" title="From concern to conclusion."/>
    <ol className="method-steps">{stages.map(([title,copy,image,alt,question],i)=>{
      const expanded=active===i;
      return <li className="method-step" key={title}>
        <h3><button type="button" id={'stage-'+i} aria-expanded={expanded} aria-controls={'stage-detail-'+i}
          onClick={()=>setActive(expanded?null:i)}>
          <span className="step-index">{String(i+1).padStart(2,'0')}</span>
          <span>{title}</span>{expanded?<Minus size={18}/>:<Plus size={18}/>}
        </button></h3>
        <div className="stage-detail" id={'stage-detail-'+i} role="region" aria-labelledby={'stage-'+i} hidden={!expanded}>
          <div><p className="stage-question">{question}</p><p>{copy}</p></div>
          {expanded&&<img src={base+'images/'+image+'.webp'} alt={alt} decoding="async"/>}
        </div>
      </li>
    })}</ol>
  </section>
}
function Cta(){return <aside className="cta reveal"><div><div className="eyebrow"><i/>Engage the practice</div><h2>Discuss your concern.</h2></div><LinkButton page="contact" light>Make an enquiry</LinkButton></aside>}
function Home(){return <><ServiceCards/><section className="split section reveal"><img loading="lazy" src={base+'images/courtyard.webp'} alt="Two professionals in conversation in an office courtyard"/><div><div className="eyebrow dark"><i/>About ALM-SFS</div><h2>The people behind the evidence.</h2><p>Led by founder and senior partner Alec Lopang Mogojwa, ALM-SFS brings public and private sector experience to fraud investigations, corporate risk and due diligence.</p><a className="textlink" href={href('about')}>Meet the practice <ArrowRight size={17}/></a></div></section><Cta/></>}
const branches=[['Our roots','Why the firm exists','ALM-SFS was founded to address a gap in specialist financial crime knowledge. We help organisations establish facts, prevent losses and protect their reputation.'],['Our leadership','Alec Lopang Mogojwa','Founder and Senior Partner · LLB, MA (I&S), CFE. Alec brings experience in fraud and corruption investigations, particularly tendering fraud, as well as background research and intelligence analysis.'],['Our approach','How we work','We examine documents, interview relevant people and trace gaps between policy and practice. Our findings give management a documented basis for decisions.'],['Our engagements','Working with your organisation','Assignments reflect your operating environment, industry and investigative needs. Engage the practice for a defined project, an ongoing retainer or rapid-response advisory.']];
function About() {
  return <><section className="section reveal">
    <SectionTitle tag="The practice tree" title="Inside ALM-SFS."/>
    <div className="practice-layout">
      <div className="tree"><strong className="root">ALM-SFS</strong>
        {branches.map(([name,title,copy],i)=><details key={name} open={i===0||undefined}>
          <summary><span><small>{name}</small>{title}</span><Plus className="plus"/><Minus className="minus"/></summary>
          <p>{copy}</p>
        </details>)}
      </div>
      <div className="practice-photos">
        <img src={base+'images/practice-team.webp'} loading="lazy" alt="Colleagues reviewing documents together at an office table"/>
        <img src={base+'images/practice-office.webp'} loading="lazy" alt="A tree-lined office exterior in Botswana"/>
      </div>
    </div>
  </section><Cta/></>
}
function Articles(){return <section className="section reveal journal"><BookOpen size={36} strokeWidth={1}/><div><div className="eyebrow dark"><i/>Editorial desk</div><h2>Articles are on the way.</h2><p>The practice’s first articles will appear here. In the meantime, explore the investigations and advisory services our team provides.</p><LinkButton page="services">Explore services</LinkButton></div></section>}
function PhoneLink(){return <a className="phone-link" href="tel:+26771334464" aria-label="Call Forensics Solutions on +267 71334464"><Phone size={16} aria-hidden="true"/>+267 71334464</a>}
function Contact({service}){const [notice,setNotice]=useState('');function submit(e){e.preventDefault();const form=new FormData(e.currentTarget);const subject='Enquiry — '+form.get('service');const body=['Name: '+form.get('name'),'Email: '+form.get('email'),'Organisation: '+(form.get('org')||'—'),'Service: '+form.get('service'),'',form.get('message')].join('\n');
if(inbox){location.href='mailto:'+inbox+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body);setNotice('Your email draft is ready in your mail app. Send it there to contact the practice.');return}
const url=URL.createObjectURL(new Blob([subject+'\n\n'+body],{type:'text/plain;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='ALM-SFS-enquiry.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);setNotice('Your enquiry draft has been downloaded. It has not been sent to the practice.')}
return <section className="section contact reveal"><div><div className="eyebrow dark"><i/>Service enquiries</div><h2>Contact our team.</h2><PhoneLink/><p>{inbox?'Tell us briefly how we can help. Your email app will open with the details ready to send.':'Call us to discuss a service. You can also use the form to download a draft for your conversation.'}</p><p>Please share only a brief overview. Keep case evidence and sensitive personal details for a private consultation.</p></div><form onSubmit={submit}><div className="fields"><label>Full name<input required name="name" autoComplete="name" maxLength="120"/></label><label>Email address<input required type="email" name="email" autoComplete="email" maxLength="200"/></label></div><label>Organisation <small>(optional)</small><input name="org" autoComplete="organization" maxLength="180"/></label><label>Service of interest<select name="service" defaultValue={services.some(s=>s.name===service)?service:'General enquiry'}>{['General enquiry',...services.map(s=>s.name)].map(n=><option key={n}>{n}</option>)}</select></label><label>How can we help?<textarea name="message" required rows="5" maxLength="1500"/></label><button className="button">{inbox?'Continue to email':'Download enquiry draft'}<ArrowRight size={16}/></button><div role="status">{notice}</div></form></section>}
function Footer() {
  return <footer className="site-footer">
    <div className="footer-main">
      <div className="footer-identity"><Brand/><p>ALM-SFS · Financial crime investigations, due diligence and risk advisory.</p><PhoneLink/></div>
      <nav className="footer-nav" aria-label="Quick links">
        <h2>Quick links</h2>
        <ul>{Object.entries(pages).map(([key,p])=><li key={key}><a href={href(key)}>{p.label}</a></li>)}</ul>
      </nav>
    </div>
    <div className="footer-bottom">
      <span>© {new Date().getFullYear()} Forensics Solutions</span>
      <a href="https://futurifydesigns.com">Built by Futurify Designs <ArrowUpRight size={14} aria-hidden="true"/></a>
    </div>
  </footer>
}
function App(){const [route,set]=useState(readRoute);const main=useRef();useEffect(()=>{const change=()=>{set(readRoute());window.scrollTo(0,0);main.current?.focus({preventScroll:true})};window.addEventListener('hashchange',change);return()=>window.removeEventListener('hashchange',change)},[]);
const {page,service}=route;useLayoutEffect(()=>{document.title=(pages[page]?.label||'Page unavailable')+' | Forensics Solutions';const media=gsap.matchMedia();media.add('(prefers-reduced-motion: no-preference)',()=>{gsap.from('.hero-copy > *',{y:15,opacity:0,stagger:.07,duration:.6,clearProps:'all'});const ctx=gsap.context(()=>{},main);const watcher=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){ctx.add(()=>gsap.from(entry.target,{y:18,duration:.6,clearProps:'transform'}));watcher.unobserve(entry.target)}}));main.current.querySelectorAll('.reveal').forEach(el=>watcher.observe(el));return()=>{watcher.disconnect();ctx.revert()}});return()=>media.revert()},[route]);
return <><a className="skip" href="#main" onClick={e=>{e.preventDefault();main.current.focus()}}>Skip to content</a><Header key={page} page={page}/><main id="main" ref={main} tabIndex="-1">{Object.hasOwn(pages,page)?<><Hero key={page} page={page}/>{page==='home'?<Home/>:page==='about'?<About/>:page==='services'?<><ServiceCards all/><Method/><Cta/></>:page==='articles'?<Articles/>:<Contact key={service} service={service}/>}</>:<section className="section"><h1>Page unavailable</h1><LinkButton page="home">Return home</LinkButton></section>}</main><Footer/></>}
createRoot(document.getElementById('root')).render(<App/>);