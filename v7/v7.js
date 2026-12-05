(function(){
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const hero=document.getElementById('hero');
const st={p:RM?0.62:0.0};
const hhand=hero&&hero.querySelector('.hand');
function placeHand(){ if(!hhand)return; const w=hero.clientWidth; const x=st.p*1.15-0.075; hhand.style.transform=`translate(${x*w-hhand.clientWidth*0.12}px,${Math.sin(st.p*9)*10}px)`; hhand.style.opacity=(st.p>0.02&&st.p<0.99)?1:0;}
/* ---------- WebGL Putz-Shader ---------- */
function initGL(){
 const T=window.THREE, cv=document.getElementById('gl'); if(!T||!cv)return;
 let r; try{ r=new T.WebGLRenderer({canvas:cv,antialias:false,alpha:false,powerPreference:'low-power'});}catch(e){cv.remove();return;}
 const dpr=Math.min(devicePixelRatio,1.5); r.setPixelRatio(dpr);
 const sc=new T.Scene(), cam=new T.OrthographicCamera(-1,1,1,-1,0,1);
 const c1=hero.dataset.c1.split(',').map(Number), c2=hero.dataset.c2.split(',').map(Number);
 const U={u_t:{value:0},u_res:{value:new T.Vector2(1,1)},u_p:{value:st.p},u_mode:{value:+hero.dataset.mode},u_c1:{value:new T.Vector3(...c1)},u_c2:{value:new T.Vector3(...c2)},u_m:{value:new T.Vector2(.6,.4)}};
 const fs=`precision highp float;uniform float u_t,u_p,u_mode;uniform vec2 u_res,u_m;uniform vec3 u_c1,u_c2;varying vec2 vUv;
 float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
 float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n(p);p=p*2.03+17.;a*=.5;}return s;}
 void main(){vec2 uv=vUv;vec2 q=uv*vec2(u_res.x/u_res.y,1.);
  float grain=n(q*420.)*.5+n(q*130.)*.5;
  vec3 raw=vec3(.36,.345,.33)*(.75+.45*fb(q*6.))+(grain-.5)*.09;
  vec3 fin;
  if(u_mode<.5){ // venezianisch: Marmorierung, Glanz
   vec2 w=q*2.2+vec2(fb(q*2.+u_t*.02),fb(q*2.3-u_t*.015))*1.8; float m=fb(w*1.4);
   fin=mix(u_c2,u_c1,smoothstep(.42,.95,m)*.8); fin*=.9+.2*fb(w*5.);
   vec2 lp=u_m*vec2(u_res.x/u_res.y,1.); float sp=pow(max(0.,1.-length(q-lp)*1.1),6.)*.55*(.5+m);
   float streak=pow(abs(sin((q.x*1.3+q.y*.7+m*1.6)*7.)),24.)*.18; fin+=sp+streak;
  }else if(u_mode<1.5){ // Standardputz: Korn
   float k=n(q*260.)*.6+n(q*90.)*.4; fin=u_c2*(.86+.14*fb(q*5.))-vec3(step(.78,k))*.12+vec3(step(k,.18))*.05; fin=mix(fin,u_c1,.18*fb(q*3.));
  }else{ // gespachtelt: glatt mit Kellenbögen
   float arc=sin(length((q-vec2(.2,1.4))*vec2(1.,1.3))*34.+fb(q*3.)*4.); fin=u_c2*(.93+.05*arc+.04*fb(q*8.)); fin=mix(fin,u_c1,.15);
  }
  float edge=u_p*1.15-.075+(fb(vec2(uv.y*5.,u_t*.15))-.5)*.07;
  float a=smoothstep(edge+.006,edge-.006,uv.x);
  float ridge=exp(-pow((uv.x-edge)*90.,2.))*(.4+.6*n(vec2(uv.y*80.,u_t)));
  vec3 col=mix(raw,fin,a)+ridge*.22-exp(-pow((uv.x-edge-.012)*60.,2.))*.12;
  col*=1.-.35*pow(length(uv-.5),2.);
  gl_FragColor=vec4(col,1.);}`;
 const m=new T.ShaderMaterial({uniforms:U,vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:fs,depthTest:false});
 sc.add(new T.Mesh(new T.PlaneGeometry(2,2),m));
 // Putzstaub-Partikel an der Kellenkante
 const N=innerWidth<860?160:420, pos=new Float32Array(N*3), seed=new Float32Array(N);
 for(let i=0;i<N;i++){seed[i]=Math.random();pos[i*3+1]=Math.random()*2-1;}
 const g=new T.BufferGeometry(); g.setAttribute('position',new T.BufferAttribute(pos,3));
 const pm=new T.PointsMaterial({color:0xf3eee4,size:2.2*dpr,sizeAttenuation:false,transparent:true,opacity:.55,depthTest:false});
 const pts=new T.Points(g,pm); pts.renderOrder=2; sc.add(pts);
 function size(){const w=hero.clientWidth,h=hero.clientHeight;r.setSize(w,h,false);U.u_res.value.set(w,h);} size(); addEventListener('resize',size);
 hero.addEventListener('pointermove',e=>{const b=hero.getBoundingClientRect();U.u_m.value.set((e.clientX-b.left)/b.width,1-(e.clientY-b.top)/b.height);});
 let vis=true; new IntersectionObserver(es=>{vis=es[0].isIntersecting;}).observe(hero);
 hero.querySelector('.fallback').style.display='none';
 const t0=performance.now();
 function frame(now){ requestAnimationFrame(frame); if(!vis)return;
  const t=(now-t0)/1000; U.u_t.value=RM?0:t; U.u_p.value=st.p;
  const ex=(st.p*1.15-.075)*2-1;
  for(let i=0;i<N;i++){const s=seed[i];const life=((RM?0:t)*.35+s)%1;pos[i*3]=ex+0.02+life*(.25+s*.35);pos[i*3+1]+= (RM?0:(s-.5)*.002)-0.0015; if(pos[i*3+1]<-1)pos[i*3+1]=1;}
  g.attributes.position.needsUpdate=true; pm.opacity=(st.p>0.02&&st.p<0.98)?.5:0;
  r.render(sc,cam);}
 requestAnimationFrame(frame);
}
if(window.THREE)initGL(); else addEventListener('three',initGL,{once:true});
/* ---------- GSAP ---------- */
function go(){
 if(!window.gsap)return; gsap.registerPlugin(ScrollTrigger);
 if(hero){ if(!RM){ const k={i:0,s:0}; const upd=()=>{st.p=.55*k.i+.47*k.s;placeHand();};
   gsap.to(k,{i:1,duration:2.4,ease:'power3.out',delay:.3,onUpdate:upd});
   ScrollTrigger.create({trigger:hero,start:'top top',end:'bottom top',pin:true,scrub:.6,onUpdate(s){k.s=s.progress;upd();}});
   gsap.from(hero.querySelectorAll('.txt>*'),{y:40,opacity:0,duration:1,stagger:.12,ease:'power3.out',delay:.5});}
  else placeHand(); }
 // Hände-Szene: angepinnt, Bänder werden "gearbeitet"
 const hs=document.getElementById('hs');
 if(hs){ const bands=[...hs.querySelectorAll('.band')], hs_h=[...hs.querySelectorAll('.wall .hand')], li=[...hs.querySelectorAll('.steps li')], wall=hs.querySelector('.wall');
  const n=bands.length;
  bands.forEach((b,i)=>{ const hd=hs_h[i]; const top=parseFloat(b.style.top||getComputedStyle(b).top)/wall.clientHeight*100||0;
   hd&&(hd.style.top=`calc(${(b.offsetTop+b.offsetHeight)/wall.clientHeight*100}% - ${hd.clientHeight*0.9}px)`); });
  if(RM||innerWidth<860&&false){bands.forEach(b=>b.style.clipPath='inset(0 0 0 0)');li.forEach(l=>l.classList.add('on'));}
  else{ const tl=gsap.timeline({scrollTrigger:{trigger:hs,start:'top top',end:'+='+(n*90)+'%',pin:true,scrub:.5}});
   bands.forEach((b,i)=>{const hd=hs_h[i];
    tl.call(()=>{li.forEach((l,j)=>l.classList.toggle('on',j===i));},null,i).set(hd,{opacity:1},i)
      .fromTo(b,{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0 0% 0 0)',ease:'none',duration:.9},i)
      .fromTo(hd,{x:-wall.clientWidth*.1},{x:wall.clientWidth*.86,ease:'none',duration:.9},i)
      .to(hd,{opacity:0,duration:.08},i+.9);});
   tl.call(()=>li.forEach((l,j)=>l.classList.toggle('on',j===n-1)),null,n);}
 }
 // Kapitelband: horizontal
 const ch=document.getElementById('chap');
 if(ch&&!RM){ const tr=ch.querySelector('.track'); const cards=ch.querySelectorAll('.card');
  const tw=gsap.to(tr,{x:()=>-(tr.scrollWidth-innerWidth),ease:'none',scrollTrigger:{trigger:ch,start:'top top',end:()=>'+='+(tr.scrollWidth-innerWidth),pin:true,scrub:.6,invalidateOnRefresh:true,
   onUpdate(s){const v=gsap.utils.clamp(-14,14,s.getVelocity()/-120);cards.forEach(c=>c.style.setProperty('--ry',v+'deg'));}}});
 } else if(ch){ch.style.height='auto';ch.style.overflowX='auto';}
 const tl=document.getElementById('tl'); if(tl&&!RM) gsap.to(tl.querySelector('.ln'),{scaleY:1,ease:'none',scrollTrigger:{trigger:tl,start:'top 70%',end:'bottom 60%',scrub:true}});
 if(!RM) gsap.utils.toArray('.sec h2,.quote,.grid3>*,.people .p,.tl li').forEach(e=>gsap.from(e,{y:50,opacity:0,duration:.9,ease:'power3.out',scrollTrigger:{trigger:e,start:'top 88%'}}));
}
if(document.readyState!=='loading')go(); else addEventListener('DOMContentLoaded',go);
})();
