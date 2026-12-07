(()=>{
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const cn=$('.counter .cn'),bar=$('.counter i');
const setCh=n=>{if(cn&&n)cn.textContent=n};
setCh(document.body.dataset.ch);
// Videos erst laden, wenn sie in die Nähe kommen
const vids=$$('video[data-src]');
const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;const v=e.target;if(!v.src){v.src=v.dataset.src;v.load()}
  if(v.hasAttribute('data-loop')&&!reduce)v.play().catch(()=>{});io.unobserve(v)}),{rootMargin:'100% 0px'});
vids.forEach(v=>{if(reduce){v.removeAttribute('autoplay');v.pause&&v.pause()}else io.observe(v)});
const onScroll=()=>{const h=document.documentElement,p=h.scrollTop/(h.scrollHeight-h.clientHeight||1);if(bar)bar.style.setProperty('--p',(p*100).toFixed(1)+'%')};
addEventListener('scroll',onScroll,{passive:true});onScroll();
// Vorher/Nachher-Regler (auch ohne Animation bedienbar)
$$('.cmp').forEach(c=>{const r=$('input',c);const set=v=>c.style.setProperty('--p',v+'%');r.addEventListener('input',()=>set(r.value));
  if(!reduce&&window.gsap){const o={v:88};c._st=o;gsap.to(o,{v:50,duration:1.4,ease:'power3.inOut',onUpdate:()=>{set(o.v.toFixed(1));r.value=o.v},scrollTrigger:{trigger:c,start:'top 75%'}})}});
// Techniken: Reiter
$$('.tq').forEach(w=>{const tabs=$$('[role=tab]',w),ps=$$('[role=tabpanel]',w);
  const sel=(i,f)=>{tabs.forEach((t,k)=>{t.setAttribute('aria-selected',k===i);t.tabIndex=k===i?0:-1});ps.forEach((p,k)=>p.hidden=k!==i);if(f)tabs[i].focus();const id=tabs[i].id.slice(4);history.replaceState(null,'','#'+id)};
  tabs.forEach((t,i)=>{t.addEventListener('click',()=>sel(i));t.addEventListener('keydown',e=>{const n=e.key==='ArrowRight'||e.key==='ArrowDown'?1:e.key==='ArrowLeft'||e.key==='ArrowUp'?-1:0;if(n){e.preventDefault();sel((i+n+tabs.length)%tabs.length,true)}})});
  const h=location.hash.slice(1),hi=tabs.findIndex(t=>t.id==='tab-'+h);sel(hi>=0?hi:0)});
// Kontaktformular: Prüfung im Browser. Vorschau ohne Versand; Livebetrieb: data-endpoint am <form> setzen (POST, FormData).
$$('form.kf').forEach(f=>{const wrap=f.parentElement,ok=$('.kf-ok',wrap),err=$('.kf-err',f),q=new URLSearchParams(location.search);
  const anl=$('[name=anliegen]',f),msg=$('[name=nachricht]',f),foto=$('[name=fotos]',f);
  if(q.get('anliegen')&&$(`option[value="${CSS.escape(q.get('anliegen'))}"]`,anl))anl.value=q.get('anliegen');
  const ob=(q.get('oberflaeche')||'').slice(0,80);if(ob)msg.value='Anfrage zur Oberfläche: '+ob+'\n\n';
  const rules={name:v=>v.trim().length>=2||'Bitte geben Sie Ihren Namen an.',
    email:v=>/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim())||(v.trim()?'Bitte prüfen Sie die E-Mail-Adresse.':'Bitte geben Sie Ihre E-Mail-Adresse an.'),
    telefon:v=>!v.trim()||/^[+()\d\s\/-]{6,}$/.test(v.trim())||'Bitte nur Ziffern, Leerzeichen, +, / oder -.',
    nachricht:v=>v.trim().length>=10||'Bitte beschreiben Sie Ihr Anliegen in ein paar Worten.',
    fotos:(v,el)=>{const fs=[...el.files];if(fs.length>5)return'Bitte höchstens 5 Bilder auswählen.';if(fs.some(x=>!x.type.startsWith('image/')))return'Bitte nur Bilddateien auswählen.';if(fs.some(x=>x.size>10*1024*1024))return'Ein Bild ist größer als 10 MB.';return true},
    einwilligung:(v,el)=>el.checked||'Bitte stimmen Sie der Verarbeitung Ihrer Angaben zu.'};
  const fn=$('.kf-fname',f),setFn=()=>{const n=foto.files.length;fn.textContent=n?(n===1?foto.files[0].name:n+' Bilder ausgewählt'):'Keine Datei ausgewählt'};foto.addEventListener('change',setFn);
  const check=el=>{const r=rules[el.name];if(!r)return true;const res=r(el.value,el),e=$('#'+el.getAttribute('aria-describedby').split(' ').pop(),f);const bad=res!==true;
    el.setAttribute('aria-invalid',bad);el.closest('.kf-f').classList.toggle('bad',bad);if(e)e.textContent=bad?res:'';return!bad};
  $$('input,textarea',f).forEach(el=>{if(!rules[el.name])return;el.addEventListener('blur',()=>{if(el.value||el.type==='checkbox'&&el.closest('.bad'))check(el)});
    el.addEventListener(el.type==='checkbox'||el.type==='file'?'change':'input',()=>{if(el.closest('.bad')||el.type==='file')check(el)})});
  f.addEventListener('submit',async ev=>{ev.preventDefault();if($('[name=website]',f).value)return;
    const els=$$('input,textarea',f).filter(el=>rules[el.name]),bad=els.filter(el=>!check(el));
    if(bad.length){err.textContent=bad.length===1?'Bitte prüfen Sie das markierte Feld.':`Bitte prüfen Sie die ${bad.length} markierten Felder.`;err.hidden=false;bad[0].focus();return}
    err.hidden=true;const btn=$('.kf-send',f),ep=f.dataset.endpoint;
    if(ep){btn.disabled=true;btn.textContent='Wird gesendet …';
      try{const r=await fetch(ep,{method:'POST',body:new FormData(f),headers:{Accept:'application/json'}});if(!r.ok)throw 0}
      catch(e){btn.disabled=false;btn.textContent='Anfrage senden';err.textContent='Senden hat nicht geklappt. Bitte rufen Sie uns an: 0201 210 200.';err.hidden=false;err.focus();return}}
    // Hook für Conversion-Messung: feuert erst nach erfolgreichem Absenden, ohne personenbezogene Daten. In der Vorschau hört niemand zu, kein Tracking aktiv.
    const id=(crypto.randomUUID&&crypto.randomUUID())||String(Date.now());
    document.dispatchEvent(new CustomEvent('kontakt_anfrage',{detail:{event_id:id,anliegen:anl.value,vorschau:!ep}}));
    if(typeof window.zinnTrack==='function')window.zinnTrack('kontakt_anfrage',{event_id:id,anliegen:anl.value});
    f.reset();setFn();$$('.bad',f).forEach(x=>x.classList.remove('bad'));btn.disabled=false;btn.textContent='Anfrage senden';f.hidden=true;ok.hidden=false;ok.focus()});
  $('.kf-again',wrap).addEventListener('click',()=>{ok.hidden=true;f.hidden=false;$('[name=name]',f).focus()})});
if(reduce||!window.gsap||!window.ScrollTrigger){$$('.chl li,.steps li').forEach(l=>l.classList.add('on'));$$('.ba-lab .l2').forEach(l=>l.classList.add('on'));return}
gsap.registerPlugin(ScrollTrigger);
// Kapitelzähler
$$('[data-ch]').forEach(s=>{if(s===document.body)return;ScrollTrigger.create({trigger:s,start:'top 55%',end:'bottom 45%',onToggle:st=>st.isActive&&setCh(s.dataset.ch)})});
// ruhiger Zoom
$$('.stage>.zoom').forEach(m=>gsap.fromTo(m,{scale:1},{scale:1.08,ease:'none',scrollTrigger:{trigger:m.closest('.scene'),start:'top top',end:'bottom top',scrub:true}}));
// Kapitel 02 Handarbeit: gepinnt, drei Beats
$$('.scene.hand').forEach(sc=>{
  const beats=$$('.beat',sc),li=$$('.chlist li',sc);li.forEach(l=>l.classList.toggle('on',l.dataset.n==='02'));
  const tl=gsap.timeline({scrollTrigger:{trigger:sc,start:'top top',end:'+=220%',pin:true,scrub:.6}});
  const hv=$('.stage>video[data-scrub]',sc);
  if(hv){hv.removeAttribute('data-src');
    fetch(hv.dataset.file).then(r=>r.blob()).then(b=>{hv.src=URL.createObjectURL(b);hv.load()}).catch(()=>{hv.src=hv.dataset.file;hv.load()});
    const seek=p=>{if(hv.duration){const t=Math.min(hv.duration-.05,Math.max(0,(p-.04)/.9*hv.duration));if(Math.abs(hv.currentTime-t)>.02)hv.currentTime=t}};
    tl.eventCallback('onUpdate',()=>seek(tl.progress()));hv.addEventListener('loadedmetadata',()=>seek(tl.progress()));
    tl.fromTo(hv,{scale:1.04},{scale:1,ease:'none',duration:3},0)}
  else tl.fromTo($('.stage>.m',sc),{scale:1.06},{scale:1,ease:'none',duration:3},0);
  beats.forEach((b,i)=>{if(i){tl.fromTo(b,{autoAlpha:0,y:24},{autoAlpha:1,y:0,duration:.35},i);tl.to(beats[i-1],{autoAlpha:0,y:-24,duration:.35},i)}});
});
// Vorher/Nachher (Startseite und Zeitraffer auf Unterseiten)
$$('.scene.ba').forEach(sc=>{
  const nach=$('.layer.nach',sc),vid=$('.layer.vid video',sc),vl=$('.layer.vid',sc),steps=$$('.steps li',sc),pg=$('.prog i',sc),l1=$('.ba-lab .l1',sc),l2=$('.ba-lab .l2',sc);
  if(vid){vl.style.opacity=1;fetch(vid.dataset.file).then(r=>r.blob()).then(b=>{vid.src=URL.createObjectURL(b);vid.load()}).catch(()=>{vid.src=vid.dataset.file;vid.load()})}
  const st={v:0};
  const upd=p=>{
    if(vid&&vid.duration){const t=p*(vid.duration-.05);if(Math.abs(vid.currentTime-t)>.03)vid.currentTime=t}
    if(steps.length){const k=Math.min(steps.length-1,Math.floor(p*steps.length*0.999));steps.forEach((s,i)=>s.classList.toggle('on',i<=k))}
    if(pg)pg.style.width=(p*100)+'%';
    if(l1){l1.classList.toggle('on',p<.5);l2.classList.toggle('on',p>=.5)}
  };
  gsap.timeline({scrollTrigger:{trigger:sc,start:'top top',end:steps.length?'+=260%':'+=170%',pin:true,scrub:.5,onUpdate:s=>upd(s.progress)}})
    .fromTo(nach,{clipPath:'inset(0 0 0 100%)'},{clipPath:'inset(0 0 0 0%)',ease:'none',duration:1},vid?0:.1).to({}, {duration:.12});
  upd(0);
});
// Referenzen horizontal
$$('.scene.refs').forEach(sc=>{
  const hz=$('.hz',sc);const bar=document.createElement('div');bar.className='hzbar';bar.innerHTML='<i></i>';sc.appendChild(bar);
  const dist=()=>Math.max(0,hz.scrollWidth-innerWidth);
  gsap.to(hz,{x:()=>-dist(),ease:'none',scrollTrigger:{trigger:sc,start:'top top',end:()=>'+='+dist(),pin:true,scrub:.5,invalidateOnRefresh:true,onUpdate:s=>bar.firstChild.style.width=(s.progress*100)+'%'}});
});
$$('.gwab .steps li').forEach(li=>ScrollTrigger.create({trigger:li,start:'top 85%',onEnter:()=>li.classList.add('on')}));
// Chronik
$$('.chl li').forEach(li=>ScrollTrigger.create({trigger:li,start:'top 70%',onEnter:()=>li.classList.add('on'),onLeaveBack:()=>li.classList.remove('on')}));
// sanftes Einblenden
$$('.next,.quotes blockquote,.people>div,.tiles figure,.kontakt-teaser>*,.kontakt-page>*').forEach(el=>gsap.from(el,{autoAlpha:0,y:30,duration:.9,ease:'power3.out',scrollTrigger:{trigger:el,start:'top 88%'}}));
addEventListener('load',()=>ScrollTrigger.refresh());
})();
