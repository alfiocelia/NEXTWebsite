
(function(){

var FLAT=(function(){
  function H(n){return ' C '+n+' 340 13 440 13 522 C 13 556 7 570 0 570 C -7 570 -13 556 -13 522 C -13 440 '+(-n)+' 340 '+(-n)+' 250'}
  var inset='M 0 372 C 3.5 430 7.5 474 7.5 520 C 7.5 545 4 557 0 557 C -4 557 -7.5 545 -7.5 520 C -7.5 474 -3.5 430 0 372 Z';
  var w=8.5,g=6,d='M -26 152';
  for(var i=0;i<4;i++){var a=-26+i*(w+g),b=a+w,m=(a+b)/2;
    d+=' L '+a+' 12 Q '+a+' 0 '+m+' 0 Q '+b+' 0 '+b+' 12 L '+b+' 152';
    if(i<3){var c=b+g;d+=' Q '+b+' 159 '+((b+c)/2)+' 159 Q '+c+' 159 '+c+' 152'}}
  d+=' C 26 206 6 214 6 250'+H(6)+' C -6 214 -26 206 -26 152 Z';
  return {
    fork:{o:[d],d:[inset,'M -19 182 Q 0 196 19 182']},
    knife:{o:['M 9 300 L 9 46 C 9 17 3 0 -3 0 C -13 7 -18 82 -18 166 C -18 232 -13 283 -9 300 Z','M -9 300 H 9 V 315 H -9 Z','M 9 315 C 9 400 13 470 13 522 C 13 556 7 570 0 570 C -7 570 -13 556 -13 522 C -13 470 -9 400 -9 315 Z'],
           d:[inset,'M 4 286 L 4 52 C 4 30 1 16 -2 10']},
    spoon:{o:['M 0 0 C 22 0 34 28 34 59 C 34 95 14 117 6 142 C 5 172 5 212 5 250'+H(5)+' C -5 212 -5 172 -6 142 C -14 117 -34 95 -34 59 C -34 28 -22 0 0 0 Z'],
           d:[inset,'M 0 10 C 16 10 25 34 25 59 C 25 86 11 105 0 113 C -11 105 -25 86 -25 59 C -25 34 -16 10 0 10 Z']}
  };
})();

var NS='http://www.w3.org/2000/svg',GOLD='#C9A668',NB='\u00a0\u00a0\u00a0',DOT=NB+'\u2022'+NB,uid=0;
function el(svg,n,a,p){var e=document.createElementNS(NS,n);for(var k in a)e.setAttribute(k,a[k]);(p||svg).appendChild(e);return e}
function pol(cx,cy,r,deg){var t=(deg-90)*Math.PI/180;return [cx+r*Math.cos(t),cy+r*Math.sin(t)]}
function emblem(svg){
  var piece=svg.getAttribute('data-piece')||'',words=(svg.getAttribute('data-words')||'').split('|'),CX=320,CY=260;
  svg.setAttribute('viewBox',(piece==='glass'||piece==='coupe'||piece==='bread')?'110 50 420 420':'16 40 608 440');
  var defs=el(svg,'defs',{});
  function ringText(g,cx,cy,r,str,size,fill){var id='e'+(uid++);el(svg,'path',{id:id,d:'M '+cx+' '+(cy-r)+' a '+r+' '+r+' 0 1 1 -0.01 0',fill:'none'},defs);
    var t=el(svg,'text',{'font-size':size,fill:fill||'#fff'},g),tp=el(svg,'textPath',{href:'#'+id,textLength:Math.floor(2*Math.PI*r-6),lengthAdjust:'spacing'},t);tp.textContent=str}
  function spin(dur,rev,ox,oy){return el(svg,'g',{class:'spin',style:'animation-duration:'+dur+'s;'+(rev?'animation-direction:reverse;':'')+'transform-origin:'+ox+'px '+oy+'px'})}
  function ring(g,cx,cy,r,w,op,dash){var a={cx:cx,cy:cy,r:r,fill:'none',stroke:GOLD,'stroke-width':w||1,'stroke-opacity':op==null?1:op};if(dash)a['stroke-dasharray']=dash;el(svg,'circle',a,g)}
  function beads(g,cx,cy,r,n,s){for(var i=0;i<n;i++){var p=pol(cx,cy,r,i*360/n);el(svg,'circle',{cx:p[0],cy:p[1],r:s,fill:GOLD},g)}}
  function flat(kind,x){var g=el(svg,'g',{transform:'translate('+x+' 72) scale(0.66)'}),f=FLAT[kind];
    f.o.forEach(function(d){el(svg,'path',{d:d,fill:'none',stroke:GOLD,'stroke-width':2.4,'stroke-linejoin':'round'},g)});
    f.d.forEach(function(d){el(svg,'path',{d:d,fill:'none',stroke:GOLD,'stroke-opacity':0.5,'stroke-width':1.6,'stroke-linecap':'round'},g)})}
  function fork(x){flat('fork',x)}function knife(x){flat('knife',x)}function spoon(x){flat('spoon',x)}
  var R=(piece==='glass'||piece==='coupe')?170:196;
  var g1=spin(220,false,CX,CY);ring(g1,CX,CY,R,2.6);beads(g1,CX,CY,R+11,piece==='glass'||piece==='coupe'?0:84,1.6);ring(g1,CX,CY,R-10,1,0.7);
  ringText(g1,CX,CY,R-36,words.join(DOT)+DOT,13.5,'#fff');
  var g2=spin(160,true,CX,CY);ring(g2,CX,CY,R-62,1.6);ring(g2,CX,CY,R-70,1,0.5);ring(g2,CX,CY,R-96,1,0.45,'1 7');
  if(svg.getAttribute('data-logo')==='bynext'){el(svg,'image',{href:'/webassets/logos/bynext-icon-light.png',x:CX-92,y:CY-45,width:180,height:108,preserveAspectRatio:'xMidYMid meet'})}
  else{el(svg,'image',{href:'/webassets/logos/ne-white.png',x:CX-46,y:CY-37,width:92,height:74,preserveAspectRatio:'xMidYMid meet'})}
  if(piece==='forks'){fork(44);fork(84)}
  if(piece==='knife'){knife(580)}
  if(piece==='spoon'){spoon(586)}
  if(piece==='both'){fork(56);knife(584)}
  if(piece==='bread'){var bg=el(svg,'g',{transform:'translate(462 262) rotate(14) scale(0.52) translate(0 -285)'});FLAT.knife.o.forEach(function(d){el(svg,'path',{d:d,fill:'#000',stroke:GOLD,'stroke-width':4,'stroke-linejoin':'round'},bg)})}
  if(piece==='coupe'){el(svg,'line',{x1:CX-120,y1:CY-130,x2:CX+110,y2:CY-190,stroke:GOLD,'stroke-width':2.2});el(svg,'circle',{cx:CX-30,cy:CY-153,r:13,fill:GOLD})}
}
document.querySelectorAll('svg.emb').forEach(emblem);
document.querySelectorAll('.phwrap').forEach(function(w){w.addEventListener('pointermove',function(e){var r=w.getBoundingClientRect();w.style.setProperty('--lx',(e.clientX-r.left)+'px');w.style.setProperty('--ly',(e.clientY-r.top)+'px')})});
document.querySelectorAll('.redact').forEach(function(r){r.addEventListener('click',function(){r.classList.toggle('open')});r.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();r.classList.toggle('open')}})});
var needs=document.getElementById('needs');
if(needs){var boxes=needs.querySelectorAll('input'),pick=document.getElementById('pick'),verts=document.getElementById('verts');
  function upd(){var names=[];boxes.forEach(function(b){var v=document.getElementById('v-'+b.getAttribute('data-v'));v.classList.toggle('on',b.checked);if(b.checked)names.push(b.getAttribute('data-name'))});
    verts.classList.toggle('picking',names.length>0);pick.hidden=names.length===0;
    document.getElementById('pickn').textContent=names.length+(names.length===1?' specialist team':' specialist teams');
    document.getElementById('pickl').textContent=names.join(', ');
    try{sessionStorage.setItem('negNeeds',names.join(', '))}catch(e){}}
  boxes.forEach(function(b){b.addEventListener('change',upd)});
  document.getElementById('picksee').addEventListener('click',function(){var f=verts.querySelector('.vert.on');if(f)f.scrollIntoView({behavior:'smooth',block:'center'})});
  document.getElementById('pickclr').addEventListener('click',function(){boxes.forEach(function(b){b.checked=false});upd()});upd()}
var fl=document.getElementById('fromlist');
if(fl){try{var nn=sessionStorage.getItem('negNeeds');if(nn){fl.textContent='Your byNEXT list: '+nn+'. We will include it with your note.';fl.hidden=false}}catch(e){}}
var quiz=document.getElementById('quiz');
if(quiz){var OK=['yes','no','yes','no','yes'],ans={},res=document.getElementById('result'),count=document.getElementById('count');
  function render(){var n=Object.keys(ans).length,wrong=0;for(var k in ans){if(ans[k]!==OK[k])wrong++}
    count.textContent=n+' of 5 answered';
    if(n<5){res.innerHTML='';return}
    var t=wrong===0?['Cleared','You are exactly who we want to work with.','<a class="btn solid" href="'+quiz.getAttribute('data-contact')+'">Let\u2019s talk</a>']:wrong<3?['Probation','Nobody is perfect. We will allow it, this once.','']:['Denied','Try kindness. Reapply in six to eight weeks.',''];
    res.innerHTML='<h3>'+t[0]+'</h3><p>'+t[1]+'</p>'+t[2]+'<button class="btn" type="button" id="retake">'+(wrong===0?'Retake':wrong<3?'Try again':'Reapply')+'</button>';
    document.getElementById('retake').addEventListener('click',function(){ans={};quiz.querySelectorAll('button').forEach(function(b){b.setAttribute('aria-pressed','false')});quiz.querySelectorAll('.v').forEach(function(v){v.textContent=''});render()})}
  quiz.querySelectorAll('li').forEach(function(li,i){li.querySelectorAll('button').forEach(function(b){b.addEventListener('click',function(){ans[i]=b.getAttribute('data-a');
    li.querySelectorAll('button').forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false')});li.querySelector('.v').textContent=ans[i]===OK[i]?'Noted.':'Concerning.';render()})})});render()}
})();
