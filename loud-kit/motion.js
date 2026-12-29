(function(){
var mb=document.getElementById('motionbtn'),root=document.documentElement;
if(mb){var sync=function(){var st=root.classList.contains('still');mb.setAttribute('aria-pressed',st?'true':'false');mb.textContent=st?'Play motion':'Pause motion'};
 mb.addEventListener('click',function(){var st=!root.classList.contains('still');root.classList.toggle('still',st);try{localStorage.setItem('negStill',st?'1':'0')}catch(e){}sync()});sync();
 if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)mb.hidden=true}
if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)return;
/* running strips */
document.querySelectorAll('.strip,.polh .tape,.pol .tape').forEach(function(e){if(e.firstElementChild&&e.firstElementChild.tagName==='SPAN')return;var h=e.innerHTML+' &nbsp; / &nbsp; ';e.innerHTML='<span>'+h+h+'</span>';e.style.textAlign='left'});
/* layers drift with scroll and pointer */
var L=[['.cover .mast',-.3,14],['.cover .mast2',-.42,30],['.cover .over',.16,-22],['.cover .half',.24,36],['.cover .slabp',-.12,-12],['.cover .sticker',.36,40],['.cover .what',.06,-10],['.cover .tapes',.1,18],
['.phead .big',-.32,18],['.phead .half',.2,34],['.phead .slab',-.1,-12],['.phead .ttl',.08,-12],['.phead .bioph',.14,16],['.talkp .w',-.1,10],['.talkp .ph',.14,-18],['.talkp .half2',.2,30],
['.polh h1 strong',-.14,12],['.polh .hl',.1,-18],['.polh .stamp',.22,26],['.pile',.1,14],['.feat .ghost',.22,24],['.notice2 .stamp',.05,10]],els=[];
L.forEach(function(d){document.querySelectorAll(d[0]).forEach(function(e){els.push([e,d[1],d[2],e.closest('section')||e.parentNode])})});
var mx=0,my=0,tx=0,ty=0,raf=0;
function frame(){raf=0;if(root.classList.contains('still')){els.forEach(function(x){x[0].style.translate=''});return}tx+=(mx-tx)*.12;ty+=(my-ty)*.12;var vh=window.innerHeight;
  els.forEach(function(x){var r=x[3].getBoundingClientRect();if(r.bottom<-300||r.top>vh+300)return;x[0].style.translate=(tx*x[2]).toFixed(1)+'px '+(r.top*x[1]+ty*x[2]).toFixed(1)+'px'});
  if(Math.abs(mx-tx)>.002||Math.abs(my-ty)>.002)kick()}
function kick(){if(!raf)raf=requestAnimationFrame(frame)}
window.addEventListener('scroll',kick,{passive:true});
window.addEventListener('pointermove',function(e){if(e.pointerType==='touch')return;mx=e.clientX/window.innerWidth*2-1;my=e.clientY/window.innerHeight*2-1;kick()},{passive:true});
kick();
/* pieces arrive as you scroll */
if(!('IntersectionObserver' in window))return;
var R=[['.stack>li','lr'],['.toc li','lr'],['.scrap','slap'],['.crew a','up'],['.books2 article','slap'],['.viol li','slap'],['.needs2 li','slap'],['.pods li','up'],['.press2 li','lr'],['.notice2','slap'],['.quiz2 li','up'],['h2.x','up'],['.feat h2','up'],['.been h2','up'],['.nine p.run','up'],['.mapw','up'],['.article blockquote','up'],['.formph','slap'],['.direct','up'],['.lead','up']];
var io=new IntersectionObserver(function(en){en.forEach(function(n){if(!n.isIntersecting)return;var e=n.target;io.unobserve(e);e.classList.add('in');setTimeout(function(){e.classList.remove('rv','l','r','up','slap');e.style.transitionDelay=''},1500)})},{threshold:.08,rootMargin:'0px 0px -6% 0px'});
R.forEach(function(d){document.querySelectorAll(d[0]).forEach(function(e,i){if(e.hidden||e.classList.contains('rv')||e.closest('.phead,.polh,.cover'))return;var c=d[1]==='lr'?(i%2?'r':'l'):d[1];e.classList.add('rv',c);e.style.transitionDelay=((i%6)*70)+'ms';io.observe(e)})});
})();
