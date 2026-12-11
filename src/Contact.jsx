import React,{useEffect,useMemo,useState} from 'react';
import {ArrowRight,CheckCircle2,Mail,MapPin,Phone} from 'lucide-react';
import {services} from './data';

export const PRACTICE_EMAIL='mogojwa@forensicssolutions.co.bw';
const PRACTICE_PHONE='+267 71334464';
const serviceNames=['General enquiry',...services.map(s=>s.name)];
const limits={name:120,email:200,org:180,message:1500};
const labels={name:'Full name',email:'Email address',org:'Organisation',service:'Service of interest',message:'How can we help?'};
const emailPattern=/^[^\s@]+@[^\s@]+\.[^\s@]+$/u;

function draftMessage(service){
  if(!service || service==='General enquiry'){
    return 'I would like to discuss how ALM-SFS can assist our organisation.';
  }
  return 'I would like to enquire about '+service+'. Please advise on the next steps for an initial consultation.';
}

function fieldError(name,raw){
  const value=raw.trim();
  if(!value && name!=='org') return name==='service'?'Choose a service.':'Please complete this field.';
  if(limits[name] && raw.length>limits[name]) return 'Use '+limits[name]+' characters or fewer.';
  if(name==='name' && !/\p{L}/u.test(value)) return 'Enter a name containing at least one letter.';
  if(name==='email' && !emailPattern.test(value)) return 'Enter an email address such as name@example.com.';
  if(name==='service' && !serviceNames.includes(value)) return 'Choose a service from the list.';
  return '';
}

export function ContactDetails({compact=false}){
  return <div className={'contact-details'+(compact?' contact-details-compact':'')}>
    {!compact && <h3>Get in touch</h3>}
    {compact && <h3>Contact</h3>}
    <ul className="contact-list">
      <li>
        <span className="contact-icon" aria-hidden="true"><MapPin size={18}/></span>
        <div>
          <strong>Location</strong>
          <p>Based in Gaborone, Botswana</p>
        </div>
      </li>
      <li>
        <span className="contact-icon" aria-hidden="true"><Phone size={18}/></span>
        <div>
          <strong>Phone</strong>
          <p><a href={'tel:'+PRACTICE_PHONE.replace(/\s/g,'')}>{PRACTICE_PHONE}</a></p>
        </div>
      </li>
      <li>
        <span className="contact-icon" aria-hidden="true"><Mail size={18}/></span>
        <div>
          <strong>Email</strong>
          <p><a href={'mailto:'+PRACTICE_EMAIL}>{PRACTICE_EMAIL}</a></p>
        </div>
      </li>
    </ul>
  </div>;
}

export default function Contact({service}){
  const initialService=serviceNames.includes(service)?service:'General enquiry';
  const [errors,setErrors]=useState({});
  const [notice,setNotice]=useState('');
  const [noticeTone,setNoticeTone]=useState('');
  const [sending,setSending]=useState(false);
  const [serviceValue,setServiceValue]=useState(initialService);
  const [messageValue,setMessageValue]=useState(draftMessage(initialService));
  const prefilled=useMemo(()=>draftMessage(serviceValue),[serviceValue]);

  useEffect(()=>{
    setServiceValue(initialService);
    setMessageValue(draftMessage(initialService));
  },[initialService]);

  function showNotice(message,tone=''){
    setNotice(message);
    setNoticeTone(tone);
  }

  function check(field){
    const error=fieldError(field.name,field.value);
    setErrors(previous=>({...previous,[field.name]:error}));
  }
  function attributes(name){
    return {id:'enquiry-'+name,name,required:name!=='org',maxLength:limits[name],
      'aria-invalid':Boolean(errors[name]),'aria-describedby':errors[name]?'error-'+name:undefined,
      onBlur:e=>check(e.currentTarget),onChange:e=>{showNotice('','');if(errors[name])check(e.currentTarget)}};
  }
  function field(name,control){
    return <div className="form-field"><label htmlFor={'enquiry-'+name}>{labels[name]} {name==='org'&&<small>(optional)</small>}</label>
      {control}{errors[name]&&<span className="field-error" id={'error-'+name}>{errors[name]}</span>}</div>;
  }
  async function submit(event){
    event.preventDefault();
    const form=event.currentTarget;
    const values=Object.fromEntries(new FormData(form));
    const invalid={};
    for(const name of Object.keys(labels)){
      const raw=String(values[name]??'');
      const error=fieldError(name,raw);
      if(error)invalid[name]=error;
      values[name]=raw.trim();
    }
    setErrors(invalid);
    const first=Object.keys(invalid)[0];
    if(first){showNotice('Please check the highlighted fields.','error');form.elements.namedItem(first)?.focus();return}

    const subject='Website enquiry — '+values.service;
    const body=['Name: '+values.name,'Email: '+values.email,'Organisation: '+(values.org||'—'),'Service: '+values.service,'',values.message].join('\n');
    setSending(true);
    showNotice('Sending your enquiry…','pending');
    const controller=new AbortController();
    const timeout=setTimeout(()=>controller.abort(),8000);
    try{
      const response=await fetch('/api/enquiry',{
        method:'POST',
        headers:{'content-type':'application/json'},
        body:JSON.stringify({name:values.name,email:values.email,org:values.org,service:values.service,message:values.message,subject}),
        signal:controller.signal
      });
      clearTimeout(timeout);
      if(response.ok){
        showNotice('Enquiry sent. We have received your message at '+PRACTICE_EMAIL+'.','success');
        form.reset();
        setServiceValue('General enquiry');
        setMessageValue(draftMessage('General enquiry'));
        setSending(false);
        return;
      }
    }catch{
      clearTimeout(timeout);
      // Fall through to mailto
    }
    location.href='mailto:'+PRACTICE_EMAIL+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body);
    showNotice('Opening your email app to finish sending to '+PRACTICE_EMAIL+'.','pending');
    setSending(false);
  }
  return <section className="section contact reveal">
    <div className="contact-intro">
      <div className="eyebrow dark"><i/>Service enquiries</div>
      <h2>Contact our team.</h2>
      <p className="contact-lead">Send a short enquiry and we will follow up from the practice inbox.</p>
      <ContactDetails/>
      <p className="contact-note">Please share only a brief overview. Keep case evidence and sensitive personal details for a private consultation.</p>
    </div>
    <form className="contact-form" noValidate onSubmit={submit}>
      <div className="fields">
        {field('name',<input autoComplete="name" {...attributes('name')}/>)}
        {field('email',<input type="email" autoComplete="email" {...attributes('email')}/>)}
      </div>
      {field('org',<input autoComplete="organization" {...attributes('org')}/>)}
      {field('service',<select {...attributes('service')} value={serviceValue} onChange={e=>{const next=e.currentTarget.value;setServiceValue(next);setMessageValue(draftMessage(next));showNotice('','');if(errors.service)check(e.currentTarget);}}>{serviceNames.map(n=><option key={n}>{n}</option>)}</select>)}
      {field('message',<textarea rows="5" {...attributes('message')} value={messageValue} onChange={e=>{setMessageValue(e.currentTarget.value);showNotice('','');if(errors.message)check(e.currentTarget);}} placeholder={prefilled}/>)}
      <button className="button" disabled={sending}>{sending?'Sending…':'Send enquiry'}<ArrowRight size={16}/></button>
      {notice && <div className={'form-notice'+(noticeTone?' form-notice-'+noticeTone:'')} role="status">
        {noticeTone==='success' && <CheckCircle2 size={20} aria-hidden="true"/>}
        <span>{notice}</span>
      </div>}
    </form>
  </section>;
}
