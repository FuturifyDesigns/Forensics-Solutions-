import React,{useEffect,useMemo,useState} from 'react';
import {ArrowRight} from 'lucide-react';
import {services} from './data';

export const PRACTICE_EMAIL='mogojwa@forensicssolutions.co.bw';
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

export function ContactDetails(){
  return <div className="contact-details">
    <h3>Contact</h3>
    <p>Based in Gaborone</p>
    <p><a href="tel:+26771334464">+267 71334464</a></p>
    <p><a href={'mailto:'+PRACTICE_EMAIL}>{PRACTICE_EMAIL}</a></p>
  </div>;
}

export default function Contact({service}){
  const initialService=serviceNames.includes(service)?service:'General enquiry';
  const [errors,setErrors]=useState({});
  const [notice,setNotice]=useState('');
  const [sending,setSending]=useState(false);
  const [serviceValue,setServiceValue]=useState(initialService);
  const [messageValue,setMessageValue]=useState(draftMessage(initialService));
  const prefilled=useMemo(()=>draftMessage(serviceValue),[serviceValue]);

  useEffect(()=>{
    setServiceValue(initialService);
    setMessageValue(draftMessage(initialService));
  },[initialService]);

  function check(field){
    const error=fieldError(field.name,field.value);
    setErrors(previous=>({...previous,[field.name]:error}));
  }
  function attributes(name){
    return {id:'enquiry-'+name,name,required:name!=='org',maxLength:limits[name],
      'aria-invalid':Boolean(errors[name]),'aria-describedby':errors[name]?'error-'+name:undefined,
      onBlur:e=>check(e.currentTarget),onChange:e=>{setNotice('');if(errors[name])check(e.currentTarget)}};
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
    if(first){setNotice('Please check the highlighted fields.');form.elements.namedItem(first)?.focus();return}

    const subject='Enquiry — '+values.service;
    const body=['Name: '+values.name,'Email: '+values.email,'Organisation: '+(values.org||'—'),'Service: '+values.service,'',values.message].join('\n');
    setSending(true);
    setNotice('Sending your enquiry…');
    try{
      const response=await fetch('/api/enquiry',{
        method:'POST',
        headers:{'content-type':'application/json'},
        body:JSON.stringify({...values,subject,body,to:PRACTICE_EMAIL})
      });
      if(response.ok){
        setNotice('Your enquiry has been sent to '+PRACTICE_EMAIL+'.');
        form.reset();
        setServiceValue('General enquiry');
        setMessageValue(draftMessage('General enquiry'));
        setSending(false);
        return;
      }
    }catch{
      // Fall through to mailto
    }
    location.href='mailto:'+PRACTICE_EMAIL+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body);
    setNotice('Opening your email app to send to '+PRACTICE_EMAIL+'.');
    setSending(false);
  }
  return <section className="section contact reveal"><div><div className="eyebrow dark"><i/>Service enquiries</div><h2>Contact our team.</h2>
    <ContactDetails/>
    <p>Use the form to send an enquiry directly to <a href={'mailto:'+PRACTICE_EMAIL}>{PRACTICE_EMAIL}</a>.</p>
    <p>Please share only a brief overview. Keep case evidence and sensitive personal details for a private consultation.</p></div>
    <form noValidate onSubmit={submit}><div className="fields">
      {field('name',<input autoComplete="name" {...attributes('name')}/>)}
      {field('email',<input type="email" autoComplete="email" {...attributes('email')}/>)}</div>
      {field('org',<input autoComplete="organization" {...attributes('org')}/>)}
      {field('service',<select {...attributes('service')} value={serviceValue} onChange={e=>{const next=e.currentTarget.value;setServiceValue(next);setMessageValue(draftMessage(next));setNotice('');if(errors.service)check(e.currentTarget);}}>{serviceNames.map(n=><option key={n}>{n}</option>)}</select>)}
      {field('message',<textarea rows="5" {...attributes('message')} value={messageValue} onChange={e=>{setMessageValue(e.currentTarget.value);setNotice('');if(errors.message)check(e.currentTarget);}} placeholder={prefilled}/>)}
      <button className="button" disabled={sending}>{sending?'Sending…':'Send enquiry'}<ArrowRight size={16}/></button><div role="status">{notice}</div>
    </form></section>;
}
