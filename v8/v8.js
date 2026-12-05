(function(){const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;if(!window.gsap||RM)return;gsap.registerPlugin(ScrollTrigger);
gsap.from('.hero .line>span',{yPercent:110,duration:1.1,ease:'power4.out',stagger:.1,delay:.1});
gsap.from('.hero .lead,.hero .kap',{y:20,opacity:0,duration:.9,ease:'power3.out',delay:.4});
gsap.from('.photo',{clipPath:'inset(12% 8% 12% 8%)',duration:1.4,ease:'power3.out',delay:.3});
gsap.utils.toArray('[data-par] img').forEach(i=>gsap.fromTo(i,{yPercent:-6},{yPercent:6,ease:'none',scrollTrigger:{trigger:i.parentNode,start:'top bottom',end:'bottom top',scrub:true}}));
gsap.utils.toArray('section.s h2,.steps li,.g3>*,.q,.toc a,.chron div,.people>div').forEach(e=>gsap.from(e,{y:36,opacity:0,duration:.9,ease:'power3.out',scrollTrigger:{trigger:e,start:'top 88%'}}));
const b=document.getElementById('brush');if(b){const s=b.querySelectorAll('.stripe'),h=b.querySelector('.hand');
 const Y=st=>st.offsetTop+st.offsetHeight*.5-h.getBoundingClientRect().height*.92;
 const tl=gsap.timeline({scrollTrigger:{trigger:b,start:'top 75%',end:'bottom 35%',scrub:.6,invalidateOnRefresh:true}});
 tl.fromTo(h,{x:0,y:()=>Y(s[0])},{x:()=>b.clientWidth*.8,ease:'none',duration:1},0).to(s[0],{scaleX:1,ease:'none',duration:1},0)
   .set(h,{x:0,y:()=>Y(s[1])},1.1).to(s[1],{scaleX:1,ease:'none',duration:1},1.1).to(h,{x:()=>b.clientWidth*.8,ease:'none',duration:1},1.1);}
})();
