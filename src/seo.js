const SITE='https://forensicssolutions.co.bw';
const BRAND='ALM-SFS Strategic Forensic Solutions';
const DEFAULT_IMAGE=SITE+'/og-image.png';
const DEFAULT_DESCRIPTION='ALM-SFS Strategic Forensic Solutions provides specialist financial crime consulting, due diligence, background verification and risk advisory in Gaborone, Botswana.';

const pageSeo={
  home:{
    title:BRAND+' | Financial crime consulting in Botswana',
    description:DEFAULT_DESCRIPTION,
    path:'/'
  },
  about:{
    title:'About us | '+BRAND,
    description:'Meet ALM-SFS, a Gaborone-based practice led by Alec Lopang Mogojwa, specialising in financial crime consulting, due diligence and corporate risk.',
    path:'/about'
  },
  services:{
    title:'Services | '+BRAND,
    description:'Explore ALM-SFS services including financial crime consulting, due diligence and vetting, workplace consulting, field inquiry and asset tracing, background verification and risk advisory.',
    path:'/services'
  },
  articles:{
    title:'Articles | '+BRAND,
    description:'Notes and perspectives from ALM-SFS on financial crime consulting, due diligence and corporate risk advisory.',
    path:'/articles'
  },
  contact:{
    title:'Contact | '+BRAND,
    description:'Contact ALM-SFS Strategic Forensic Solutions in Gaborone. Call +267 71334464 or email mogojwa@forensicssolutions.co.bw.',
    path:'/contact'
  }
};

function upsertMeta(selector, attributes){
  let el=document.head.querySelector(selector);
  if(!el){
    el=document.createElement(attributes.property||attributes.name?'meta':'link');
    document.head.appendChild(el);
  }
  Object.entries(attributes).forEach(([key,value])=>{
    if(value==null) el.removeAttribute(key);
    else el.setAttribute(key,value);
  });
  return el;
}

function upsertJsonLd(id,data){
  let el=document.getElementById(id);
  if(!el){
    el=document.createElement('script');
    el.type='application/ld+json';
    el.id=id;
    document.head.appendChild(el);
  }
  el.textContent=JSON.stringify(data);
}

export function applySeo(page='home'){
  const seo=pageSeo[page]||pageSeo.home;
  const url=SITE+seo.path;
  document.title=seo.title;

  upsertMeta('meta[name="description"]',{name:'description',content:seo.description});
  upsertMeta('meta[name="robots"]',{name:'robots',content:'index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1'});
  upsertMeta('meta[name="googlebot"]',{name:'googlebot',content:'index,follow'});
  upsertMeta('meta[name="author"]',{name:'author',content:BRAND});
  upsertMeta('meta[name="geo.region"]',{name:'geo.region',content:'BW-G'});
  upsertMeta('meta[name="geo.placename"]',{name:'geo.placename',content:'Gaborone'});
  upsertMeta('link[rel="canonical"]',{rel:'canonical',href:url});

  upsertMeta('meta[property="og:type"]',{property:'og:type',content:page==='articles'?'article':'website'});
  upsertMeta('meta[property="og:site_name"]',{property:'og:site_name',content:BRAND});
  upsertMeta('meta[property="og:locale"]',{property:'og:locale',content:'en_BW'});
  upsertMeta('meta[property="og:title"]',{property:'og:title',content:seo.title});
  upsertMeta('meta[property="og:description"]',{property:'og:description',content:seo.description});
  upsertMeta('meta[property="og:url"]',{property:'og:url',content:url});
  upsertMeta('meta[property="og:image"]',{property:'og:image',content:DEFAULT_IMAGE});
  upsertMeta('meta[property="og:image:alt"]',{property:'og:image:alt',content:BRAND+' logo'});

  upsertMeta('meta[name="twitter:card"]',{name:'twitter:card',content:'summary_large_image'});
  upsertMeta('meta[name="twitter:title"]',{name:'twitter:title',content:seo.title});
  upsertMeta('meta[name="twitter:description"]',{name:'twitter:description',content:seo.description});
  upsertMeta('meta[name="twitter:image"]',{name:'twitter:image',content:DEFAULT_IMAGE});

  upsertJsonLd('seo-organization',{
    '@context':'https://schema.org',
    '@type':['ProfessionalService','LocalBusiness'],
    '@id':SITE+'/#organization',
    name:BRAND,
    alternateName:['ALM-SFS','Strategic Forensic Solutions'],
    url:SITE,
    logo:SITE+'/favicon-512.png',
    image:DEFAULT_IMAGE,
    description:DEFAULT_DESCRIPTION,
    email:'mogojwa@forensicssolutions.co.bw',
    telephone:'+26771334464',
    address:{
      '@type':'PostalAddress',
      addressLocality:'Gaborone',
      addressCountry:'BW'
    },
    areaServed:{
      '@type':'Country',
      name:'Botswana'
    },
    founder:{
      '@type':'Person',
      name:'Alec Lopang Mogojwa'
    },
    sameAs:[],
    contactPoint:[{
      '@type':'ContactPoint',
      contactType:'customer service',
      email:'mogojwa@forensicssolutions.co.bw',
      telephone:'+26771334464',
      areaServed:'BW',
      availableLanguage:['en']
    }]
  });

  upsertJsonLd('seo-webpage',{
    '@context':'https://schema.org',
    '@type':'WebPage',
    '@id':url+'#webpage',
    url,
    name:seo.title,
    description:seo.description,
    isPartOf:{'@id':SITE+'/#website'},
    about:{'@id':SITE+'/#organization'},
    inLanguage:'en'
  });

  upsertJsonLd('seo-website',{
    '@context':'https://schema.org',
    '@type':'WebSite',
    '@id':SITE+'/#website',
    url:SITE,
    name:BRAND,
    publisher:{'@id':SITE+'/#organization'},
    inLanguage:'en'
  });
}

export {pageSeo,SITE};
