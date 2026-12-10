(function(){
const NAV=[['index.html','Home'],['features.html','Features'],['product.html','Product'],['meetings.html','Meetings'],['chat.html','Team Chat'],['ai-assistant.html','AI Assistant'],['pricing.html','Pricing'],['faq.html','FAQ']];
const page=location.pathname.split('/').pop()||'index.html';
let saved=null;try{saved=localStorage.getItem('theme')}catch(e){}
document.documentElement.dataset.theme=saved||(matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light');
const h=document.getElementById('site-header');
if(h)h.innerHTML=`<nav class="navbar navbar-expand-xl fixed-top"><div class="container">
<a class="navbar-brand d-flex align-items-center gap-2 fw-bold" href="index.html"><span class="logo">DJ</span>DJ HRMS</a>
<button class="navbar-toggler border-0" data-bs-toggle="collapse" data-bs-target="#nav" aria-label="Menu"><i class="bi bi-list fs-2" style="color:var(--ink)"></i></button>
<div id="nav" class="collapse navbar-collapse"><ul class="navbar-nav mx-auto">${NAV.map(([u,l])=>`<li class="nav-item"><a class="nav-link ${u===page?'active':''}" href="${u}">${l}</a></li>`).join('')}</ul>
<div class="d-flex gap-2 align-items-center"><button class="icon-btn" id="theme" aria-label="Toggle theme"><i class="bi bi-moon-stars"></i></button><a href="contact.html" class="btn btn-brand btn-sm px-3 py-2">Book a demo</a></div></div></div></nav>`;
const f=document.getElementById('site-footer');
if(f)f.innerHTML=`<footer><div class="container"><div class="row g-4">
<div class="col-lg-5"><div class="d-flex align-items-center gap-2 text-white fw-bold mb-3"><span class="logo">DJ</span>DJ HRMS</div><p class="small">One platform for attendance, leave, payroll, hiring and an AI HR assistant, built for modern teams.</p></div>
<div class="col-6 col-lg-3"><h6 class="text-white">Explore</h6><div class="d-grid gap-1 small">${NAV.slice(1,6).map(([u,l])=>`<a href="${u}">${l}</a>`).join('')}</div></div>
<div class="col-6 col-lg-4"><h6 class="text-white">Contact</h6><div class="d-grid gap-1 small"><span>John Smith, Founder</span><a href="mailto:john.smith@example.com"><i class="bi bi-envelope me-1"></i>john.smith@example.com</a><span><i class="bi bi-telephone me-1"></i>+1 (555) 010-2030</span></div></div></div>
<hr class="border-secondary mt-4"><p class="small text-center mb-0">© 2026 DJ HRMS. All rights reserved.</p></div></footer>
<button id="top" class="btn btn-brand" aria-label="Back to top"><i class="bi bi-arrow-up"></i></button><div class="toast-ok" id="toast"></div>`;
const t=document.getElementById('theme');
const sync=()=>{if(t)t.innerHTML=document.documentElement.dataset.theme==='dark'?'<i class="bi bi-sun"></i>':'<i class="bi bi-moon-stars"></i>'};sync();
t&&t.addEventListener('click',()=>{const n=document.documentElement.dataset.theme==='dark'?'light':'dark';document.documentElement.dataset.theme=n;try{localStorage.setItem('theme',n)}catch(e){}sync()});
const nb=document.querySelector('.navbar'),tp=document.getElementById('top');
addEventListener('scroll',()=>{nb&&nb.classList.toggle('scrolled',scrollY>20);tp&&tp.classList.toggle('show',scrollY>600)});
tp&&tp.addEventListener('click',()=>scrollTo({top:0}));
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('on');io.unobserve(e.target)}}),{threshold:.12});
document.querySelectorAll('.reveal').forEach(el=>io.observe(el));
const co=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;co.unobserve(e.target);const el=e.target,n=+el.dataset.count,s=el.dataset.suffix||'';let i=0;const id=setInterval(()=>{i+=Math.ceil(n/40);if(i>=n){i=n;clearInterval(id)}el.textContent=i+s},30)}),{threshold:.5});
document.querySelectorAll('[data-count]').forEach(el=>co.observe(el));
document.querySelectorAll('.demo-form').forEach(fm=>fm.addEventListener('submit',async e=>{e.preventDefault();const b=fm.querySelector('button[type=submit]'),x=document.getElementById('toast');
const show=(m,ok)=>{x.style.background=ok?'#065f46':'#b91c1c';x.textContent=m;x.classList.add('show');setTimeout(()=>x.classList.remove('show'),4000)};
b.disabled=true;try{const r=await fetch(fm.action,{method:'POST',body:new FormData(fm)});const d=await r.json();if(d.ok)fm.reset();show(d.message||'Done',d.ok)}catch(err){show('Network error. Please try again.',false)}b.disabled=false}));
})();
