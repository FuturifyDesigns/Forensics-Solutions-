import React,{useState} from 'react';
import {ArrowRight} from 'lucide-react';
import {services} from './data';

const serviceNames=['General enquiry',...services.map(s=>s.name)];
const limits={name:120,email:200,org:180,message:1500};
const labels={name:'Full name',email:'Email address',org:'Organisation',service:'Service of interest',message:'How can we help?'};
const emailPattern=/^[^\s@]+@[^\s@]+\.[^\s@]+$/u;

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
  return <div className="contact-details"><h3>Contact</h3><p>+267 71334464</p></div>;
}
export default function Contact({service,inbox}){
  const [errors,setErrors]=useState({});
  const [notice,setNotice]=useState('');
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
  function submit(event){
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
    if(inbox && emailPattern.test(inbox)){
      location.href='mailto:'+inbox+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body);
      setNotice('Continue in your email app to send your enquiry.');return;
    }
    const url=URL.createObjectURL(new Blob([subject+'\n\n'+body],{type:'text/plain;charset=utf-8'}));
    const link=document.createElement('a');link.href=url;link.download='ALM-SFS-enquiry.txt';link.click();
    setTimeout(()=>URL.revokeObjectURL(url),1000);setNotice('Your enquiry draft has been downloaded. It has not been sent to the practice.');
  }
  return <section className="section contact reveal"><div><div className="eyebrow dark"><i/>Service enquiries</div><h2>Contact our team.</h2>
    <ContactDetails/><p>{inbox&&emailPattern.test(inbox)?'Use the form to prepare an email enquiry.':'Call us to discuss a service. You can also download a draft for your conversation.'}</p>
    <p>Please share only a brief overview. Keep case evidence and sensitive personal details for a private consultation.</p></div>
    <form noValidate onSubmit={submit}><div className="fields">
      {field('name',<input autoComplete="name" {...attributes('name')}/>)}
      {field('email',<input type="email" autoComplete="email" {...attributes('email')}/>)}</div>
      {field('org',<input autoComplete="organization" {...attributes('org')}/>)}
      {field('service',<select {...attributes('service')} defaultValue={serviceNames.includes(service)?service:'General enquiry'}>{serviceNames.map(n=><option key={n}>{n}</option>)}</select>)}
      {field('message',<textarea rows="5" {...attributes('message')}/>)}
      <button className="button">{inbox&&emailPattern.test(inbox)?'Continue to email':'Download enquiry draft'}<ArrowRight size={16}/></button><div role="status">{notice}</div>
    </form></section>;
}
