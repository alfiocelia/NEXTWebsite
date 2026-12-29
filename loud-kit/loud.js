(function(){
var m=document.getElementById('mnav'),b=document.getElementById('mopen');
if(m&&b){var set=function(o){m.hidden=!o;b.setAttribute('aria-expanded',o?'true':'false');document.documentElement.style.overflow=o?'hidden':'';try{(o?document.getElementById('mclose'):b).focus()}catch(e){}};
 b.addEventListener('click',function(){set(true)});document.getElementById('mclose').addEventListener('click',function(){set(false)});document.addEventListener('keydown',function(e){if(e.key==='Escape')set(false)})}
var needs=document.getElementById('needs');
if(needs){var boxes=needs.querySelectorAll('input'),pick=document.getElementById('pick'),verts=document.getElementById('verts');
 var upd=function(){var names=[];boxes.forEach(function(x){var v=document.getElementById('v-'+x.getAttribute('data-v'));v.classList.toggle('on',x.checked);if(x.checked)names.push(x.getAttribute('data-name'))});
  verts.classList.toggle('picking',names.length>0);pick.hidden=names.length===0;
  document.getElementById('pickn').textContent=names.length+(names.length===1?' team':' teams');document.getElementById('pickl').textContent=names.join(', ');
  try{sessionStorage.setItem('negNeeds',names.join(', '))}catch(e){}};
 boxes.forEach(function(x){x.addEventListener('change',upd)});
 document.getElementById('picksee').addEventListener('click',function(){var f=verts.querySelector('li.on');if(f)f.scrollIntoView({behavior:'smooth',block:'center'})});
 document.getElementById('pickclr').addEventListener('click',function(){boxes.forEach(function(x){x.checked=false});upd()});upd()}
var fl=document.getElementById('fromlist');
if(fl){try{var nn=sessionStorage.getItem('negNeeds');if(nn){fl.textContent='Your byNEXT list: '+nn+'.';fl.hidden=false}}catch(e){}}
var sig=document.getElementById('sig');
if(sig&&'IntersectionObserver' in window&&!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)){sig.classList.add('arm');new IntersectionObserver(function(en,o){en.forEach(function(n){if(n.isIntersecting){o.disconnect();setTimeout(function(){sig.classList.add('go')},350)}})},{threshold:.5}).observe(sig.parentNode)}
var quiz=document.getElementById('quiz');
if(quiz){var OK=['yes','no','yes','no','yes'],ans={},res=document.getElementById('result'),count=document.getElementById('count');
 var render=function(){var n=Object.keys(ans).length,wrong=0;for(var k in ans){if(ans[k]!==OK[k])wrong++}
  count.textContent=n+' of 5 answered';if(n<5){res.innerHTML='';return}
  var t=wrong===0?['Cleared','You are exactly who we want to work with.']:wrong<3?['Probation','Nobody is perfect. We will allow it, this once.']:['Denied','Try kindness. Reapply in six to eight weeks.'];
  res.innerHTML='<div class="stamp">'+t[0]+'</div><p>'+t[1]+'</p><div class="tps">'+(wrong===0?'<a class="tp k" href="'+quiz.getAttribute('data-contact')+'">Let\u2019s talk</a>':'')+'<button class="tp" type="button" id="retake">'+(wrong===0?'Retake':wrong<3?'Try again':'Reapply')+'</button></div>';
  document.getElementById('retake').addEventListener('click',function(){ans={};quiz.querySelectorAll('button').forEach(function(x){x.setAttribute('aria-pressed','false')});quiz.querySelectorAll('.v').forEach(function(v){v.textContent=''});render()})};
 quiz.querySelectorAll('li').forEach(function(li,i){li.querySelectorAll('button').forEach(function(x){x.addEventListener('click',function(){ans[i]=x.getAttribute('data-a');
  li.querySelectorAll('button').forEach(function(y){y.setAttribute('aria-pressed',y===x?'true':'false')});li.querySelector('.v').textContent=ans[i]===OK[i]?'noted.':'concerning.';render()})})});render()}
})();