const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
const still=matchMedia('(prefers-reduced-motion:reduce)').matches,fine=matchMedia('(hover:hover) and (pointer:fine)').matches;
if(still)document.documentElement.classList.add('still');
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const seen=(els,fn,t=.25)=>{const io=new IntersectionObserver(x=>x.forEach(e=>{if(e.isIntersecting){io.unobserve(e.target);fn(e.target)}}),{threshold:t});els.forEach(e=>io.observe(e))};

// ---- sound: off until asked; effects are synthesised, voice lines are files ----
let AC=null,on=false,last=0,voice=null,duck=0;const sb=$('#snd'),VO={};
const BUF={},smp=(n,vol,rate=1,at=0)=>{if(!on||!BUF[n])return;const s=BUF[n].cloneNode();s.preservesPitch=s.mozPreservesPitch=s.webkitPreservesPitch=false;s.playbackRate=rate;s.volume=Math.min(1,vol*(performance.now()<duck?.45:1));at?setTimeout(()=>s.play().catch(()=>{}),at*1000):s.play().catch(()=>{})},loadFx=()=>['tick','pop','slam','whoosh','nope','win'].forEach(n=>{if(!BUF[n]){BUF[n]=new Audio(`sfx/${n}.mp3`);BUF[n].preload='auto';BUF[n].load()}});const fx={tick:k=>{const n=performance.now();if(n-last<38)return;last=n;smp('tick',.12,.9+.6*k)},slam:()=>smp('slam',.7,.8),whoosh:()=>smp('whoosh',.3),nope:()=>smp('nope',.4,.9),win:()=>smp('win',.5),pop:()=>smp('pop',.3,.95+Math.random()*.15),rise:()=>smp('whoosh',.3,.8)};
const say=n=>{if(!on)return;if(voice)voice.pause();voice=VO[n]||(VO[n]=new Audio(`sfx/${n}.mp3`));voice.currentTime=0;voice.volume=.6;duck=performance.now()+2600;voice.play().catch(()=>{})};
if(sb)sb.onclick=()=>{on=!on;sb.setAttribute('aria-pressed',on);if(on){AC=AC||new(window.AudioContext||webkitAudioContext);AC.resume();loadFx();fx.pop();for(const n of ['know','who'])if(!VO[n]){VO[n]=new Audio(`sfx/${n}.mp3`);VO[n].preload='auto';VO[n].load()}const y=scrollY+innerHeight*.5;if(y>E.offsetTop&&y<E.offsetTop+E.offsetHeight&&beat>=0){const v={0:'know',1:'who'}[beat];if(v)say(v)}}else if(voice)voice.pause()};

// ---- letters and words ----
const split=(h,f)=>{h.setAttribute('aria-label',h.textContent);h.innerHTML=f(h.textContent)};
split($('h1'),t=>[...t].map((c,i)=>`<span aria-hidden="true" style="--i:${i}">${c}</span>`).join(''));
all('h2:not(.sr)').forEach(h=>split(h,t=>t.split(' ').map((w,i)=>`<span class="w" aria-hidden="true"><span style="--i:${i}">${w}</span></span>`).join(' ')));
seen(all('h2:not(.sr)'),h=>h.classList.add('on'),.1);

// ---- numbers ----
all('[data-count]').forEach(e=>e.dataset.to=e.textContent);
function count(e,ms=1500){
  if(still||e.dataset.run)return;const m=e.dataset.to.match(/[\d.,]+/);if(!m)return;const cm=m[0].includes(',');if(cm)return spin(e,ms);const v=+m[0],dp=(m[0].split('.')[1]||'').length,t0=performance.now();e.dataset.run=1;
  const f=t=>{const k=Math.max(0,Math.min(1,(t-t0)/ms));e.textContent=k<1?e.dataset.to.replace(/[\d.]+/,(v*(1-Math.pow(1-k,4))).toFixed(dp)):e.dataset.to;if(k<1)requestAnimationFrame(f);else{delete e.dataset.run;if(e.closest('#hero dl')){e.classList.remove('land');void e.offsetWidth;e.classList.add('land')}}};requestAnimationFrame(f);
}

function spin(e,ms=750){
  if(still||e.dataset.run)return;const to=e.dataset.to,t0=performance.now();e.dataset.run=1;e.style.minWidth=e.offsetWidth+'px';
  const f=t=>{const k=(t-t0)/ms,n=[...to].length;e.textContent=k>=1?to:[...to].map((c,i)=>/\d/.test(c)&&k<(i+1)/n?Math.floor(Math.random()*10):c).join('');if(k<1)requestAnimationFrame(f);else delete e.dataset.run};requestAnimationFrame(f);
}
if(fine)document.addEventListener('pointerover',ev=>{const h=ev.target.closest('dl>div,.peak,.pair figure,.games a,.wall button,#boxF');if(!h||h.contains(ev.relatedTarget))return;h.querySelectorAll('[data-count]').forEach(e=>spin(e))});

// ---- opening: the loading screen everyone has seen, then whose it is ----
// P5 12.12: each hero number keeps the width of its final value while it counts up, so the row never re-wraps and the column never jumps
const hero=()=>{$('#hero').classList.add('go-in');setTimeout(()=>{const N=all('#hero [data-count]');N.forEach(e=>{e.style.width='';e.style.width=e.getBoundingClientRect().width+'px';e.style.whiteSpace='nowrap'});N.forEach(e=>count(e))},still?0:850)};
async function opening(){
  const I=$('#intro'),N=$('#introN'),S=$('#say');let dead=false;
  let shown=false;try{shown=sessionStorage.seen==='1';sessionStorage.seen='1'}catch{}
  if(still||shown||location.hash||scrollY>40)return hero();
  I.hidden=false;document.body.classList.add('lock');
  const end=()=>{if(dead)return;dead=true;document.body.classList.remove('lock');I.classList.add('gone');hero();setTimeout(()=>I.hidden=true,700)};
  $('#skip').onclick=end;addEventListener('wheel',end,{once:true});addEventListener('touchmove',end,{once:true});addEventListener('keydown',end,{once:true});
  await wait(900);if(dead)return;
  const T=36039890626,t0=performance.now();
  await new Promise(r=>{const f=t=>{if(dead)return r();const k=Math.max(0,Math.min(1,(t-t0)/1500)),q=k<.55?k*.55:.3025+(k-.55)/.45*.6975;I.style.setProperty('--p',q);N.textContent=Math.round(T*Math.pow(q,3)).toLocaleString('en-US');k<1?requestAnimationFrame(f):r()};requestAnimationFrame(f)});
  await wait(350);if(dead)return;
  const hit=async(x,ms)=>{if(dead)return;S.classList.remove('on');S.innerHTML='<span></span>';S.firstChild.textContent=x;void S.offsetWidth;S.classList.add('on');await wait(ms)};
  await hit(`${Math.floor(parseFloat(($('#s-all')?.dataset.to||'40B').replace(/[^\d.]/g,'')))} billion visits`,1250);end();
}
opening();

// ---- reveal ----
const rv=all('.games a,.contact form');
rv.forEach(e=>{e.classList.add('rv');e.style.setProperty('--d',[...e.parentNode.children].indexOf(e)%4*80+'ms')});
seen(rv,e=>e.classList.add('on'),.12);
seen(all('[data-count]').filter(e=>!e.closest('.reel,.hero,.edit,.wall,#boxF')),e=>count(e),.6);

// ---- edit: scroll picks the beat, drafts are scrubbed ----
const E=$('#gag'),B=all('.beat'),F=all('.flip img');E.style.setProperty('--n',B.length);let beat=-1;
function play(){
  if(E.hidden)return;
  const step=(E.offsetHeight-innerHeight)/B.length,k=(scrollY-E.offsetTop+innerHeight*.1)/step;if(k<-.75){beat=-1;return}
  const i=Math.max(0,Math.min(B.length-1,Math.floor(k)));
  // P6 11.12: the beat is one wheel notch now, so the drafts flip by time, not by scroll
  if(i===3&&beat!==3){clearInterval(play.fl);let d=0;const show=()=>{F.forEach((x,n)=>x.classList.toggle('on',n===d));fx.pop()};show();play.fl=setInterval(()=>{if(beat!==3||++d>=F.length)return clearInterval(play.fl);show()},650)}// P16 12.12 his «логотип прогресс слишком быстро рисуется»: 260 → 650 ms a draft
  if(i===beat)return;const fwd=i>beat;beat=i;if(fwd){if(i===0){say('know');setTimeout(fx.whoosh,750)}if(i===1)say('who');if(i===2)setTimeout(fx.slam,200);if(i===4||i===5)fx.win()}B.forEach((b,n)=>b.classList.toggle('on',n===i));
  B[i].querySelectorAll('[data-count]').forEach(e=>setTimeout(()=>count(e,1800),250));
}

// ---- reel: scroll picks the slide ----
// fresh tests first: what was already watched on earlier visits goes to the back of the queue
const Seen=(()=>{let m={};try{m=JSON.parse(localStorage.tests||'{}')}catch{}return{n:k=>m[k]||0,add:k=>{m[k]=(m[k]||0)+1;try{localStorage.tests=JSON.stringify(m)}catch{}}}})();
const S0=all('.slide');
// the slide fits the pinned screen: the dev quotes sit under the thumbnail in the flow, and the whole slide shrinks when the window is short (150% scale, phones)
S0.forEach(s=>{const sc=s.querySelector('.screen'),t=sc.querySelector('.tnk'),l=document.createElement('div');l.className='left';sc.before(l);l.append(sc);if(t)l.append(t)});
function fitSlides(){const one=matchMedia('(max-width:900px)').matches;S0.forEach(s=>{const l=s.querySelector('.left'),t=s.querySelector('.txt');l.style.zoom=t.style.zoom='';const cs=getComputedStyle(s),av=s.clientHeight-parseFloat(cs.paddingTop)-parseFloat(cs.paddingBottom),need=one?l.offsetHeight+parseFloat(cs.rowGap||0)+t.offsetHeight:Math.max(l.offsetHeight,t.offsetHeight),z=Math.max(.55,Math.min(1,av/need));if(z<1)l.style.zoom=t.style.zoom=z.toFixed(3)})}
addEventListener('resize',fitSlides);addEventListener('load',fitSlides);document.fonts?.ready.then(fitSlides);
// the wall starts from another thumbnail on every visit
{let v=0;try{v=+localStorage.visits||0;localStorage.visits=v+1}catch{}all('#grid .row').forEach(r=>{for(let i=0;i<v*2%r.children.length;i++)r.append(r.firstElementChild)})}
let R=S0;const st=$('#steps'),reel=$('.reel');let cur=-1;
function deal(){const old=new Set(R===S0?[]:R),one={};for(const s of S0){if(old.has(s))continue;const g=s.dataset.game,c=one[g];if(!c||Seen.n(s.dataset.id)<Seen.n(c.dataset.id))one[g]=s}
  let L=Object.values(one).sort((p,q)=>Seen.n(p.dataset.id)-Seen.n(q.dataset.id)||q.dataset.v-p.dataset.v).slice(0,4);
  // P17 12.12 his «почему именно верити первый»: a slide with a named client's words leads, then by play-through
  const named=s=>s.querySelector('.tnk small[data-did]')?1:0;L.sort((p,q)=>named(q)-named(p)||q.dataset.v-p.dataset.v);S0.forEach(s=>s.remove());L.forEach(s=>{delete s.dataset.done;s.classList.remove('on','won');st.before(s)});R=L;reel.style.setProperty('--n',R.length);cur=-1;
  st.replaceChildren(...R.map((s,i)=>{const b=document.createElement('button');b.setAttribute('aria-label',s.dataset.name);b.onclick=()=>scrollTo({top:reel.offsetTop+i*reelStep()+8});return b}))}
const reelStep=()=>(reel.offsetHeight-innerHeight)/R.length;
function swapOut(k){const used=new Set(R),G=new Set(R.map(s=>s.dataset.game)),ok=s=>!used.has(s)&&!G.has(s.dataset.game);let C=S0.filter(s=>ok(s)&&!s.dataset.full);if(!C.length){S0.forEach(s=>{if(ok(s))delete s.dataset.full});C=S0.filter(ok)}if(!C.length)return;C.sort((p,q)=>Seen.n(p.dataset.id)-Seen.n(q.dataset.id));const nw=C[0],old=R[k];delete nw.dataset.done;nw.classList.remove('on','won');old.replaceWith(nw);old.classList.remove('on');R=R.map((s,n)=>n===k?nw:s);st.children[k]?.setAttribute('aria-label',nw.dataset.name)}
function pick(){
  const i=Math.max(0,Math.min(R.length-1,Math.floor((scrollY-reel.offsetTop+innerHeight*.12)/reelStep())));
  if(scrollY+innerHeight*.55<reel.offsetTop||scrollY>reel.offsetTop+reel.offsetHeight-innerHeight*.45){if(cur>=0&&R[cur]?.dataset.full){swapOut(cur);cur=-1}return}if(i===cur)return;if(cur>=0&&R[cur]?.dataset.full)swapOut(cur);cur=i;
  R.forEach((s,n)=>s.classList.toggle('on',n===i));[...st.children].forEach((b,n)=>b.classList.toggle('on',n===i));
  act(R[i]);
}
// one test as a scene: the ones before, crossed out, then mine, counted from zero past the old best
let turn=0,crossed=false;
// a short burst out of an element; only for the big moments
function burst(el,cols,n=34){if(still||!el)return;const r=el.getBoundingClientRect(),c=document.createElement('canvas'),x=c.getContext('2d'),D=Math.min(2,devicePixelRatio||1),pad=Math.max(220,r.height*1.6),w=r.width+pad*2,h=r.height+pad*2;c.width=w*D;c.height=h*D;c.className='spark';c.style.cssText=`left:${r.left-pad}px;top:${r.top-pad}px;width:${w}px;height:${h}px`;document.body.append(c);x.scale(D,D);
  const P=[...Array(n)].map((_,i)=>{const an=i/n*6.283+Math.random()*.3,s=.5+Math.random();return{x:w/2+Math.cos(an)*r.width*.42,y:h/2+Math.sin(an)*r.height*.36,vx:Math.cos(an)*s*pad*2.4,vy:Math.sin(an)*s*pad*2.1,l:.55+Math.random()*.45,z:3+Math.random()*5,c:cols[i%cols.length]}});const t0=performance.now();let p=t0;
  const f=t=>{const dt=Math.min(.04,(t-p)/1000),k=(t-t0)/1000;p=t;x.clearRect(0,0,w,h);let on=false;for(const q of P){if(k>q.l)continue;on=true;q.vx*=Math.exp(-dt*3.4);q.vy*=Math.exp(-dt*3.4);q.x+=q.vx*dt;q.y+=q.vy*dt;const m=1-k/q.l;x.globalAlpha=m;x.strokeStyle=q.c;x.lineWidth=q.z*m+.6;x.lineCap='round';x.beginPath();x.moveTo(q.x,q.y);x.lineTo(q.x-q.vx*.045,q.y-q.vy*.045);x.stroke()}if(on)requestAnimationFrame(f);else c.remove()};requestAnimationFrame(f)}
// the benchmark: drag your own number against the real one, or drag through the days
const BN=new Map();
all('.bench').forEach(b=>{
  const tr=b.querySelector('.tr'),kn=b.querySelector('.kn'),y=b.querySelector('.y'),D2=b.dataset.days&&JSON.parse(b.dataset.days),lv=+b.dataset.live,p5=+b.dataset.p50,p9=+b.dataset.p90,top=+b.dataset.top,mine=+b.dataset.mine,SET=JSON.parse(b.dataset.set||'[]'),sl=b.closest('.slide'),shot=sl.querySelector('.shot'),AT=JSON.parse(b.dataset.at||'[]'),big=sl.querySelector('.num'),bt=big.firstChild;let was=null,now='';SET.forEach(x=>{new Image().src=x[0]});
  const face=x=>{if(!x)return;if(now!==x[0]){now=x[0];kn.style.backgroundImage=`url(${x[0]})`}if(b._hand&&shot.getAttribute('src')!==x[0]){shot.src=x[0];shot.classList.remove('swap');void shot.offsetWidth;shot.classList.add('swap')}};
  const head=(v,z)=>{if(!b._hand)return;bt.textContent=v.toFixed(2)+'%';const m=Math.abs(v-sl.dataset.v)<.006;big.classList.toggle('over',m||z===2);big.classList.toggle('redn',z===0);big.classList.toggle('quiet',!m)};
  const by=(v,L)=>L.reduce((p,c)=>Math.abs(c[1]-v)<Math.abs(p[1]-v)?c:p,L[0]);
  const set=k=>{k=Math.max(0,Math.min(1,k));kn.style.left=k*100+'%';
    if(D2){const f=k*(D2.length-1),i=Math.min(D2.length-2,Math.floor(f)),v=D2[i][1]+(D2[i+1][1]-D2[i][1])*(f-i),up=f>=lv-.01;b.style.setProperty('--k',k*100+'%');kn.style.setProperty('--ky',(100-(v-b.dataset.lo)/(b.dataset.hi-b.dataset.lo)*100)+'%');b.classList.toggle('low',!up);y.textContent=D2[Math.round(f)][0];head(v,up?2:0);const own=SET[SET.length-1],pre=SET.slice(0,-1);face(!up&&pre.length?by(v,pre):own);kn.setAttribute('aria-valuenow',Math.round(f));kn.setAttribute('aria-valuetext',D2[Math.round(f)][0]+', '+v.toFixed(2)+'%');if(was===false&&up)fx.win();was=up}
    else{const near=AT.length?AT.reduce((p,c,n)=>Math.abs(c-k)<Math.abs(AT[p]-k)?n:p,0):0,sh=SET[near];
      if(b._hand){k=AT[near];kn.style.left=k*100+'%'}const z=k*100,v=sh[1],zone=b._hand?(v<p5?0:v<p9?1:2):(z<49.5?0:z<89.9?1:2);face(sh);head(v,zone);
      if(zone===2&&!b.classList.contains('best')&&b._hand){fx.win();burst(kn,['#2ee56b','#fff','#ffe27a'],22)}
      b.classList.toggle('best',zone===2);b.classList.toggle('low',zone===0);b.classList.toggle('hand',!!b._hand);
      const S=(a,w)=>Math.max(0,Math.min(100,(z-a)/w*100))+'%';b.querySelector('.s1').style.setProperty('--f',S(0,49.4));b.querySelector('.s2').style.setProperty('--f',S(50.4,39));b.querySelector('.s3').style.setProperty('--f',S(90.4,9.6));
      y.textContent=['below average','above average','top 10%'][zone];kn.setAttribute('aria-valuenow',v.toFixed(2));kn.setAttribute('aria-valuetext',v.toFixed(2)+'%, '+y.textContent);if(was!==null&&near!==was)fx.tick(k*.6);was=near}
    b._k=k};
  const at=e=>{const r=tr.getBoundingClientRect();b._hand=true;set((e.clientX-r.left)/r.width)};
  tr.onpointerdown=e=>{tr.setPointerCapture(e.pointerId);at(e)};tr.onpointermove=e=>{if(tr.hasPointerCapture(e.pointerId))at(e)};
  kn.onkeydown=e=>{const d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(d){e.preventDefault();b._hand=true;if(D2)set(b._k+d*.03);else{const n=AT.reduce((p,c,n)=>Math.abs(c-b._k)<Math.abs(AT[p]-b._k)?n:p,0);set(AT[Math.max(0,Math.min(AT.length-1,n+d))])}}};
  BN.set(b,set);set(D2?1:.5);
});
function demo(s){const b=s.querySelector('.bench');if(!b||b._hand||still)return;const set=BN.get(b),day=!!b.dataset.days,A0=day?0:.1,A1=day?1:+b.dataset.pos,t0=performance.now(),ms=day?2600:1300;const f=t=>{if(b._hand)return;const k=Math.max(0,Math.min(1,(t-t0)/ms));set(A0+(A1-A0)*(day?k:1-Math.pow(1-k,3)));if(k<1)requestAnimationFrame(f)};requestAnimationFrame(f)}
async function act(s){
  {const q=s.querySelector('.shot'),o=q.dataset.own||(q.dataset.own=q.getAttribute('src'));if(q.getAttribute('src')!==o)q.src=o;const bb=s.querySelector('.bench');s.querySelector('.num').classList.remove('quiet','redn');if(bb&&bb._hand){bb._hand=false;bb.classList.remove('hand');BN.get(bb)(bb.dataset.days?1:+bb.dataset.pos)}}
  const me=++turn,n=s.querySelector('.num'),v=n.firstChild,end=+s.dataset.v,best=+s.dataset.best,f=s.querySelector('.fail'),txt=v.dataset.to||(v.dataset.to=v.textContent);
  R.forEach(x=>{if(x!==s)x.classList.remove('won')});n.classList.remove('over');
  if(still){s.classList.add('won');return}
  if(s.dataset.done){s.classList.add('won');n.classList.add('over');v.textContent=txt;return}
  s.classList.remove('won');v.textContent='0.00%';
  const T=JSON.parse(s.dataset.try);await wait(40);
  for(let i=0;i<T.length;i++){if(me!==turn)return f.classList.remove('on');f.classList.remove('on');f.querySelector('img').src=T[i][0];f.querySelector('b').textContent=T[i][1];void f.offsetWidth;f.classList.add('on');if(!crossed){crossed=true;setTimeout(fx.nope,130)};await wait(i===T.length-1?820:560)}
  if(me!==turn)return f.classList.remove('on');
  f.classList.remove('on');s.classList.add('won');s.dataset.done=1;Seen.add(s.dataset.id);fx.slam();setTimeout(()=>{if(me===turn)demo(s)},2100);setTimeout(()=>{if(me===turn)s.dataset.full=1},2600);
  const t0=performance.now(),ms=1500;let old=-1,past=false;
  const go=t=>{if(me!==turn){v.textContent=txt;return}const k=Math.max(0,Math.min(1,(t-t0)/ms)),q=1-Math.pow(1-k,2.6),x=end*q,st=Math.floor(x*9);v.textContent=k<1?x.toFixed(2)+'%':txt;
    if(st!==old){old=st;fx.tick(q);n.classList.remove('hit');void n.offsetWidth;n.classList.add('hit')}
    if(!past&&x>=best){past=true;n.classList.add('over');fx.win();burst(v,['#2ee56b','#fff','#8dffb5'])}
    if(k<1)requestAnimationFrame(go);else{n.classList.remove('hit');n.classList.add('over')}};requestAnimationFrame(go);
}
all('.b.lose').forEach(b=>{if(!b.querySelector('img'))return;let t;const look=()=>{clearTimeout(t);b.classList.add('peeked');t=setTimeout(()=>b.classList.remove('peeked'),1900)};const im=b.querySelector('img').getAttribute('src'),q=b.closest('.slide').querySelector('.shot');q.dataset.own||(q.dataset.own=q.getAttribute('src'));const nm=b.closest('.slide').querySelector('.num');const big=on=>{if(b.closest('.slide').dataset.done){nm.firstChild.textContent=on?b.querySelector('span').textContent:(+b.closest('.slide').dataset.v).toFixed(2).replace(/0$/,m=>nm.firstChild.dataset.to.includes('.'+(+b.closest('.slide').dataset.v).toFixed(2).split('.')[1])?m:'')+'%';nm.classList.toggle('quiet',on);nm.classList.toggle('over',!on)}q.src=on?im:q.dataset.own;q.classList.remove('swap');void q.offsetWidth;q.classList.add('swap')};b.onpointerenter=()=>{look();big(true)};b.onpointerleave=()=>big(false);b.onclick=()=>{look();if(!fine){big(true);setTimeout(()=>big(false),1900)}}});
deal();
const links=all('nav a[href^="#"]:not(.btn):not(.nvd a)').map(a=>[a,$(a.getAttribute('href'))]);
const onScroll=()=>{pick();play();$('#prog').style.setProperty('--p',scrollY/(document.documentElement.scrollHeight-innerHeight));const y=scrollY+innerHeight*.4;let h=null;links.forEach(l=>{if(l[1].offsetTop<=y)h=l[0]});links.forEach(l=>l[0].classList.toggle('here',l[0]===h))};
addEventListener('scroll',onScroll,{passive:true});onScroll();if(cur<0&&still)R[0].classList.add('on');if(beat<0)B[0].classList.add('on');

// ---- pointer ----
if(fine&&!still){
  {const H=$('#hero'),s=H.style;let tx=0,ty=0,cx=0,cy=0,run=false,lt=0;const step=t=>{const dt=Math.min(.05,(t-lt)/1000||.016);lt=t;const k=1-Math.exp(-dt*4);cx+=(tx-cx)*k;cy+=(ty-cy)*k;s.setProperty('--x',cx.toFixed(4));s.setProperty('--y',cy.toFixed(4));if(Math.abs(tx-cx)+Math.abs(ty-cy)>.002)requestAnimationFrame(step);else run=false};H.onpointermove=e=>{tx=(e.clientX/innerWidth-.5)*2;ty=(e.clientY/innerHeight-.5)*2;if(!run){run=true;lt=performance.now();requestAnimationFrame(step)}}}
  const g=document.createElement('div');g.className='glow';$('#hero').prepend(g);
  const M=$('#me');
  const boxes=[[.13,.0,.80,.58],[.0,.53,1,1]];
  M.addEventListener('pointermove',e=>{const r=M.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height,inside=boxes.some(b=>x>b[0]&&y>b[1]&&x<b[2]&&y<b[3]);$('#hero').classList.toggle('onme',inside)});M.addEventListener('pointerleave',()=>$('#hero').classList.remove('onme'));
}
if(!still)all('.pic[data-more]').forEach((p,n)=>{p.dataset.more.split(',').forEach(s=>{const i=new Image;i.src=s;i.alt='';p.append(i)});let k=0;setInterval(()=>{k=(k+1)%p.children.length;[...p.children].forEach((x,i)=>x.classList.toggle('on',i===k&&i>0))},2400+n*350)});

// ---- one logo, five holidays: the card turns through them ----
addEventListener('load',()=>{if(still)return;let k=0;setInterval(()=>{k=(k+1)%5;all('.ugc').forEach(c=>[...c.children].forEach((m,i)=>m.classList.toggle('up',i===k)))},1900)});
// ---- drifting rows: hover holds ONE card in place, the rest keep moving under it, out of focus ----
const LG=all('#lgrid button').sort((p,q)=>p.dataset.i-q.dataset.i);
const G=all('#grid button').sort((p,q)=>p.dataset.i-q.dataset.i);
// the game's name over the thumbnail: one fixed label, so no row can clip it; flips under and stays inside the screen
const tp=document.createElement('div');tp.className='tipname';tp.setAttribute('aria-hidden','true');document.body.append(tp);let tpOf=null;
function tip(c){
  if(!c){tpOf=null;tp.classList.remove('on');return}
  // P6 11.12 his «название игры оно дергается… лучше просто убрать название»: no floating name
  return;
  const r=c.getBoundingClientRect(),h=tp.offsetHeight,w=tp.offsetWidth,up=r.top-h-6,y=up<76?r.bottom+6:up;
  tp.style.transform=`translate3d(${Math.round(Math.max(12,Math.min(innerWidth-w-12,r.left+r.width/2-w/2)))}px,${Math.round(y)}px,0)`;
}
// P10 12.12 his «ленту можно просто зажав мышкой перелистывать типо как на телефоне… кнопки стрелок можно убрать вообще из кода»:
// press and drag any ribbon with a mouse, finger or pen; a throw keeps it rolling. A drag never counts as a click on a card.
const grab=(el,on)=>{let s=null;el.classList.add('grab');el.addEventListener('dragstart',e=>e.preventDefault());
  el.addEventListener('pointerdown',e=>{if(e.button)return;s={id:e.pointerId,x:e.clientX,y:e.clientY,lx:e.clientX,go:false,h:[[e.timeStamp,e.clientX]]}});
  el.addEventListener('pointermove',e=>{if(!s||e.pointerId!==s.id)return;const dx=e.clientX-s.x,dy=e.clientY-s.y;if(!s.go){if(Math.abs(dx)<7)return;if(Math.abs(dy)>Math.abs(dx)){s=null;return}s.go=true;try{el.setPointerCapture(e.pointerId)}catch{}document.documentElement.classList.add('grabbing');on.start?.()}
    on.move?.(e.clientX-s.lx);s.lx=e.clientX;s.h.push([e.timeStamp,e.clientX]);while(s.h.length>2&&e.timeStamp-s.h[0][0]>90)s.h.shift()});
  const up=e=>{if(!s||e.pointerId!==s.id)return;const w=s;s=null;if(!w.go)return;document.documentElement.classList.remove('grabbing');const[t0,x0]=w.h[0],[t1]=w.h[w.h.length-1],dt=(t1-t0)/1000,v=e.type==='pointerup'&&dt>.008&&e.timeStamp-t1<110?(w.lx-x0)/dt:0;on.end?.(v,w.lx-w.x);
    const k=ev=>{ev.preventDefault();ev.stopPropagation()};el.addEventListener('click',k,{capture:true,once:true});setTimeout(()=>el.removeEventListener('click',k,true),60)};
  el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up)};
const fling=v=>Math.max(-2600,Math.min(2600,v/9));
// an opened picture keeps its wall spinning behind it
let spinOf=null,spinCool=0;
let mx=-1,my=-1;addEventListener('pointermove',e=>{mx=e.clientX;my=e.clientY},{passive:true});
if(!still)all('.drift').forEach(box=>{
  const rib=box.matches('.shout'),free=rib,vx=box.matches('.tick,.wall,.lgw');let eyeT=0;
  const rows=[...box.querySelectorAll('.row')].map(el=>{
    const n=[...el.children],N=n.length;
    // P7 11.12: 3 copies, so a row with one card lifted out still covers the screen (2 left a black tail)
    for(let r=0;r<2;r++)n.forEach(c=>{const k=c.cloneNode(true);k.setAttribute('aria-hidden','true');if(k.matches('button'))k.tabIndex=-1;el.append(k)});
    const dof=document.createElement('div');dof.className='dof';el.append(dof);
    const o={el,N,dof,v:+el.dataset.speed,x:0,held:null,hx:0,lift:0,back:new Map()};
    const hold=c=>{if(o.held===c)return;drop();o.held=c;o.lv=0;const pr=o.back.get(c);o.off0=pr?pr[0]:0;o.lift=pr?pr[1]:0;o.back.delete(c);o.hx=o.x;o.L0=c.offsetLeft;c.classList.add('held');el.classList.add('hold');if(rib){el.classList.add('spot');o.slow=1}o.cx=c.offsetLeft+c.offsetWidth/2;o.cy=c.offsetTop+c.offsetHeight/2;o.fresh=o.dx===undefined||!(performance.now()-(o.off||0)<250);dof.classList.add('on');if(free)return;const K=[...el.children],ci=K.indexOf(c),tws=[0,1,2].map(r=>K[(ci%N)+r*N]).filter(k=>k&&k!==c&&k!==dof);// P7 11.12 his «пустого места не должно оставаться ты буквально ее поднимаешь»: the card leaves the row, the neighbours close the gap (twin copy too, so both halves stay equal)
    const cut=c.offsetWidth+(parseFloat(getComputedStyle(el).columnGap)||0);o.cut=cut;c.style.marginRight=-cut+'px';tws.forEach(t=>{t.classList.add('twin');t.style.marginRight=-cut+'px'});o.tw=tws;setTimeout(()=>{if(o.tw===tws)tws.forEach(t=>t.classList.add('gone'))},380)};
    const drop=()=>{const c=o.held;if(!c)return;if(box.matches('.wall'))tip(null);const far=free?0:o.off0+o.hx-o.x+(o.sh||0)-(c.offsetLeft-(o.L0??c.offsetLeft));if(Math.abs(far)>120){const r=c.getBoundingClientRect(),g=c.cloneNode(true);g.className=c.className.replace('held','')+' leave';g.setAttribute('aria-hidden','true');g.removeAttribute('data-i');g.tabIndex=-1;const L=document.createElement('div');L.className=box.className.replace('drift','')+' leavebox';L.style.cssText=`left:${r.left+scrollX}px;top:${r.top+scrollY}px;width:${r.width}px;height:${r.height}px`;g.style.cssText='position:absolute;inset:0;width:100%;height:100%;transform:none;margin:0';L.append(g);document.body.append(L);L.animate([{opacity:1,transform:'none'},{opacity:0,transform:'scale(.92)'}],{duration:320,easing:'ease-out'}).finished.then(()=>L.remove());c.style.transform='';o.back.set(c,[0,0])}else o.back.set(c,[far,o.lift]);c.classList.add('ret');setTimeout(()=>c.classList.remove('ret'),900);o.sh=0;c.classList.remove('held');el.classList.remove('spot');setTimeout(()=>{if(!o.held)el.classList.remove('hold')},700);o.slow=0;dof.classList.remove('on');c.style.marginRight='';if(o.tw){o.tw.forEach(t=>{t.style.marginRight='';t.classList.remove('twin','gone')});o.tw=null}o.cut=0;o.keep=0;o.off=performance.now();o.held=null;const gh=o.gh;o.gh=null;if(gh){gh.classList.remove('seen');setTimeout(()=>gh.remove(),650)}};
    o.drop=drop;o.hold=hold;
    grab(el,{start:()=>{o.drag=1;o.push=0;drop()},move:d=>{o.x+=d},end:v=>{o.drag=0;o.dragT=performance.now();o.push=fling(v)}});
    // P7 11.12: the lifted card no longer covers the bottom of its old place (neighbours slide in, or the gap between rows shows),
    // so it stays held while the pointer is over it or up to 24px below it; tick drops it once the pointer leaves that zone
    const near=(x,y)=>{if(!o.held)return false;const r=o.held.getBoundingClientRect();return x>r.left&&x<r.right&&y>r.top&&y<r.bottom+24};o.near=near;
    if(fine){el.addEventListener('pointermove',e=>{if(o.drag)return;if(near(e.clientX,e.clientY))return;const c=e.target.closest('.row>*');c&&c!==dof&&!c.matches('.ghost')?hold(c):drop()});el.addEventListener('pointerleave',e=>{near(e.clientX,e.clientY)?o.keep=1:drop()})}
    el.addEventListener('focusin',e=>{const c=e.target.closest('.row>*');if(c&&c.matches(':focus-visible'))hold(c)});el.addEventListener('focusout',drop);
    return o;
  });
  // one card in focus: its row, then the next ones pick up speed behind it, with motion blur
  let spin0=0,mid=0,spinKey=null,spinAt=0,spinOn=false;const VMAX=innerWidth<900?1500:box.matches('.tick')?2600:box.matches('.wall')?2400:1900;
  const blurs=o=>{const v=Math.abs(o.v*o.sp),k=v>1500?3:v>800?2:v>380?1:0;if(o.mb!==k){o.mb=k;for(const z of[1,2,3])o.el.classList.toggle('mb'+z,z===k)}};
  const hold0=(o,c)=>o.hold(c);let live=false,last=0;const wall=box.matches('.wall');
  const tick=t=>{
    if(!live)return;const dt=Math.min(.05,(t-last)/1000);last=t;if(vx){const h=rows.findIndex(o=>o.held),key=spinOf===box?'open':h>=0?rows[h].held:null;if(key!==spinKey){const cont=spinOn&&key==='open';if(spinOn&&!cont){spinOn=false;spinCool=t+3000}spinKey=key;spinAt=t}if(!spinOn&&key&&t-spinAt>150&&t>spinCool)spinOn=true;const lit=spinOn;if(h>=0)mid=h;spin0=lit?Math.min(8,spin0+dt*3.2):Math.max(0,spin0-dt*9)}
    for(const o of rows){
      const W=o.el.scrollWidth/2||1,half=(o.W||(o.W=[...o.el.children].slice(0,o.N).reduce((s,c)=>s+c.offsetWidth,0)+(parseFloat(getComputedStyle(o.el).columnGap)||0)*o.N))-(o.cut||0);
      const n=rows.indexOf(o),pace=Math.abs(o.v)||1,r=vx?Math.max(0,spin0-Math.abs(n-mid)*.45):0,goal=o.slow?.25:vx?1+(VMAX/pace)*Math.pow(Math.min(1,r/4.5),2):o.held?1.6:1;o.sp=(o.sp??1)+(goal-(o.sp??1))*(1-Math.exp(-dt*(goal<(o.sp??1)?2.2:4)));{const g=(o.push||0)*(1-Math.exp(-dt*9));o.push=(o.push||0)-g;o.x+=(o.drag?0:o.v*o.sp*dt)+g}const wrap=o.x<=-half?half:o.x>0?-half:0;if(wrap){o.x+=wrap;if(!fine&&o.eye){const K=[...o.el.children],tw=K[K.indexOf(o.eye)+(wrap>0?-o.N:o.N)];if(tw&&tw!==o.dof){const was=o.eye.classList.contains('eye');o.eye.classList.remove('eye');o.eye=tw;tw.classList.toggle('eye',was)}}}
      // no mouse: the lit card comes to the middle by itself, so it is never cut
      if(!fine&&o.eye&&!o.drag&&!(t-(o.dragT||0)<2500)){const r=o.eye.getBoundingClientRect();o.x+=(innerWidth/2-r.left-r.width/2)*(1-Math.exp(-dt*5))}
      o.el.style.transform=`translate3d(${o.x}px,0,0)`;if(vx)blurs(o);
      if(free&&o.held){const r=o.held.getBoundingClientRect();if(mx<r.left-4||mx>r.right+4||my<r.top-10||my>r.bottom+10)o.drop()}if(wall&&o.held)tip(o.held);if(rib&&o.held){const VW=document.documentElement.clientWidth,r=o.held.getBoundingClientRect(),p=r.width>VW-80?0:r.left<40?40-r.left:r.right>VW-40?VW-40-r.right:0;o.x+=p*(1-Math.exp(-dt*5))}
      if(o.held){if(!free){const base=o.el.getBoundingClientRect().left-o.x+o.L0+o.off0+o.hx,w=o.held.offsetWidth,need=w>document.documentElement.clientWidth-80?0:base<40?40-base:base+w>document.documentElement.clientWidth-40?document.documentElement.clientWidth-40-base-w:0;o.sh=(o.sh||0)+(need-(o.sh||0))*(1-Math.exp(-dt*7))}// P7 11.12: a card before it re-opening its place shifts offsetLeft by up to a card width; subtract it so the lifted card stays under the pointer
      const d=free?0:o.off0+o.hx-o.x+(o.sh||0)-(o.held.offsetLeft-o.L0);o.lv=(o.lv||0)+(260*(1-o.lift)-20*(o.lv||0))*dt;o.lift+=o.lv*dt;o.held.style.transform=rib?'':`translate3d(${d}px,${-16*o.lift}px,0) scale(${1+.07*o.lift}) rotate(${-1.2*o.lift}deg)`;if(o.keep&&!o.el.matches(':hover')&&!o.near(mx,my)){o.drop()}else{const tx=o.cx+d;o.dx=o.fresh?tx:o.dx+(tx-o.dx)*(1-Math.exp(-dt*10));o.fresh=false;o.dof.style.transform=`translate3d(${o.dx}px,${o.cy}px,0)`}}
      // 373: a dropped card settles into its place on a soft spring: it dips a little below the row and comes back (one small bounce)
      for(const[c,[d,l,v=0]]of o.back){const n=d*Math.exp(-dt*4.5),w=v+(-230*l-13*v)*Math.min(dt,.04),m=l+w*Math.min(dt,.04);if((Math.abs(n)<.5&&Math.abs(m)<.005&&Math.abs(w)<.05)||Math.abs(d)>innerWidth*40){c.style.transform='';o.back.delete(c)}else{o.back.set(c,[n,m,w]);c.style.transform=rib?'':`translate3d(${n}px,${-16*m}px,0) scale(${1+.07*m}) rotate(${-1.2*m}deg)`}}
    }
    if(t-eyeT>160&&(rib||box.matches('.backs'))){eyeT=t;const br=box.getBoundingClientRect(),in_=fine&&my>br.top&&my<br.bottom&&mx>=0;for(const o of rows){
        const vis=[...o.el.children].filter(c=>c!==o.dof&&!c.matches('.ghost')&&(r=>{const z=r.left+r.width/2;return z>innerWidth*.2&&z<innerWidth*.8})(c.getBoundingClientRect()));
        const any=vis.length?vis:[...o.el.children].filter(c=>c!==o.dof&&!c.matches('.ghost')&&(r=>r.right>innerWidth*.3&&r.left<innerWidth*.7)(c.getBoundingClientRect()));
        if(!any.length)continue;let best=o.eye;const near=x=>any.reduce((p,c)=>{const z=e=>{const r=e.getBoundingClientRect();return Math.abs(r.left+r.width/2-x)};return z(c)<z(p)?c:p},any[0]);
        if(in_){best=near(mx);o.eyeAt=t}
        else if(fine){const c=near(innerWidth/2),z=e=>{const r=e.getBoundingClientRect();return Math.abs(r.left+r.width/2-innerWidth/2)};if(!o.eye||!any.includes(o.eye)||z(o.eye)-z(c)>120){best=c;o.eyeAt=t}}else if(!any.includes(o.eye)&&(!o.eye||t-(o.eyeAt||0)>1200)){best=near(innerWidth/2);o.eyeAt=t}
        else if(t-(o.eyeAt||0)>3600&&!fine){const nx=o.eye.nextElementSibling;if(nx&&nx!==o.dof){best=nx;o.eyeAt=t}}
        else if(t-(o.eyeAt||0)>3600&&any.length>1){best=any[(any.indexOf(o.eye)+1)%any.length];o.eyeAt=t}
        if(o.eye!==best){o.eye?.classList.remove('eye');o.eye=best;o.el.classList.add('focus');const fz=o.eyeAt;setTimeout(()=>{if(o.eyeAt===fz)o.eye?.classList.add('eye')},380)}}}
    requestAnimationFrame(tick);
  };
  addEventListener('resize',()=>rows.forEach(o=>o.W=0));
  box.addEventListener('deal',()=>rows.forEach(o=>{if(!o.held&&o.W){o.x-=o.W*.43;while(o.x<=-o.W)o.x+=o.W}}));
  new IntersectionObserver(x=>{const on=x[0].isIntersecting;if(on&&!live){live=true;last=performance.now();requestAnimationFrame(tick)}else if(!on)live=false},{rootMargin:'120px'}).observe(box);
});

// ---- viewer: who said it, then everyone else, then the thumbnail, then the number ----
const box=$('#box'),fig=$('#boxF'),im=$('#boxImg'),cap=$('#boxCap'),stage=$('#stage');let byPtr=false;addEventListener('pointerdown',()=>byPtr=true,true);addEventListener('keydown',e=>{if(e.key==='Tab')byPtr=false},true);let LST=G,at=0,run=0,from=null,closing=false;const told=new Set(),heard=new Set();let goated=false;try{goated=sessionStorage.goats==='1'}catch{}
const card=([n,h,g,k,q,when],cls)=>{const d=document.createElement('div');d.className='fb '+cls;d.innerHTML=`<div class="hd"><img src="img/dev/${k}.webp" alt=""><div><b></b> <span></span></div></div><p>${q}</p>`;d.querySelector('b').textContent=n;d.querySelector('span').textContent=h.startsWith('~')?h.slice(1):`@${h}`;if(when){const t=document.createElement('time');t.textContent=when;d.querySelector('.hd>div').append(t)}return d};
async function show(i,src){
  const me=++run;at=(i+LST.length)%LST.length;const b=LST[at],pic=b.querySelector('img.up')||b.querySelector('img');box.classList.toggle('sq',LST!==G&&!b.matches('.wide'));box.classList.toggle('vec',b.matches('.vec'));box.classList.toggle('bare',!b.dataset.n&&!b.dataset.g);from=src||null;closing=false;
  stage.className='stage';stage.innerHTML='';fig.className='';im.src=pic.src;im.alt=pic.alt;
  {const q=b.dataset,mkEl=(t,c,x)=>{const n=document.createElement(t);if(c)n.className=c;n.textContent=x;return n};cap.replaceChildren();
    if(q.n){const n=mkEl('b','',q.n);n.dataset.count='';n.dataset.to=q.n;cap.append(n)}
    const box2=mkEl('div','ginfo','');if(q.g)box2.append(mkEl('span','gname',q.g));const l=mkEl('span','gstat','');
    // P13 12.12 his «между 12k и peak… players, gotta be specific»: «12K players at peak», the added words in a quiet grey
    for(const[v,t]of[[q.peak,'peak'],[q.visits,'visits']])if(v){const x=mkEl('i','','');x.append(mkEl('strong','',v),' ');if(t==='peak')x.append(mkEl('span','gq','players at'),' ');x.append(t);l.append(x)}
    if(l.childNodes.length)box2.append(l);if(q.who){const w=mkEl('span','for',q.who==='YouTube channel'?'':'for ');const L=q.wl?mkEl('a','',q.who):mkEl('strong','',q.who);if(q.wl){L.href='https://www.roblox.com/'+q.wl;L.target='_blank';L.rel='noopener'}w.append(L);box2.append(w)}if(box2.childNodes.length)cap.append(box2)}
  if(!box.open){box.classList.remove('bye');box.showModal()}
  const said=JSON.parse(b.dataset.said).filter(q=>!heard.has(q[3]+q[4]));said.forEach(q=>heard.add(q[3]+q[4]));
  if(src&&said.length&&!still&&!told.has(at)){
    told.add(at);
    if(!goated){goated=true;try{sessionStorage.goats='1'}catch{}const gp=document.createElement('p');gp.className='goats';gp.innerHTML='praised by<b>goats</b>';stage.append(gp);setTimeout(fx.slam,260);await wait(1500);if(me!==run)return;gp.classList.add('out');await wait(170);if(me!==run)return;gp.remove()}
    const len=said[0][4].replace(/<[^>]+>/g,'').length,ms=Math.min(2300,850+len*26),c=card(said[0],'first');c.style.setProperty('--ms',ms+'ms');c.append(document.createElement('u'));stage.append(c);
    await wait(ms+120);if(me!==run)return;
    for(let n=1;n<said.length;n++){const s=n%2?1:-1,k=card(said[n],'fly');for(const[a,v]of[['fx',s*70+'vw'],['fy',(n%3-1)*40+'vh'],['fr',s*26+'deg'],['tx',s*(innerWidth<900?3:n>2?26:20)+'vw'],['ty',(n%2?-33:33)+'vh'],['bx',s*60+'vw'],['by',(n%2?-40:40)+'vh']])k.style.setProperty('--'+a,v);stage.append(k);fx.whoosh();await wait(480);if(me!==run)return}
    if(said.length>1){await wait(1050);if(me!==run)return}
    stage.classList.add('burst');await wait(260);if(me!==run)return;
  }
  land(me);
}
function land(me){fx.slam();fig.className='shown slam';requestAnimationFrame(()=>fig.classList.add('stat'));setTimeout(()=>{const nb=cap.querySelector('b[data-count]');if(me===run&&nb)count(nb,900)},500);setTimeout(()=>{if(me===run)stage.innerHTML=''},400)}
async function shut(){
  if(closing||!box.open)return;closing=true;spinOf=null;run++;stage.classList.add('burst');
  const t=from&&from.isConnected?from:null,shown=fig.classList.contains('shown');box.classList.add('bye');
  if(still){box.close();if(byPtr)document.activeElement?.blur();return}
  fig.classList.remove('slam','stat');
  if(shown){const a=fig.getBoundingClientRect(),r=t&&t.getBoundingClientRect(),near=r&&r.left+r.width/2>0&&r.left+r.width/2<innerWidth&&r.top+r.height/2>0&&r.top+r.height/2<innerHeight;
    const to=near?`translate(${r.left+r.width/2-a.left-a.width/2}px,${r.top+r.height/2-a.top-a.height/2}px) scale(${r.width/a.width})`:'scale(.3)';
    await fig.animate([{transform:'none',opacity:1},{transform:to,opacity:near?1:0}],{duration:340,easing:'cubic-bezier(.5,0,.15,1)',fill:'none'}).finished}
  else await wait(260);
  fig.className='';stage.innerHTML='';box.close();if(byPtr)document.activeElement?.blur();
}
$('#grid').onclick=e=>{const b=e.target.closest('button');if(b){LST=G;spinOf=$('#grid');show(+b.dataset.i,b)}};
$('#lgrid').onclick=e=>{const b=e.target.closest('button');if(b&&b.dataset.i){LST=LG;spinOf=$('#lgrid');show(+b.dataset.i,b)}};
$('#boxP').onclick=()=>show(at-1);$('#boxN').onclick=()=>show(at+1);$('#boxX').onclick=shut;
box.oncancel=e=>{e.preventDefault();shut()};
box.onclick=e=>{if(e.target.closest('dialog>button,#boxF'))return;if(!fig.classList.contains('shown')){const me=++run;stage.classList.add('burst');land(me)}else shut()};
box.onkeydown=e=>{if(e.key==='ArrowLeft')show(at-1);if(e.key==='ArrowRight')show(at+1)};

// ---- 9.8 fills, 100+ crawls the last steps and turns green only past 99 ----
seen([$('.big')],async()=>{const T10=$('#ten'),C=$('#cent');T10.dataset.to='9.8';count(T10,1400);if(still){C.classList.add('full');return}
  C.textContent='0';for(let i=1;i<=99;i++){C.textContent=i;fx.tick(i/120);await wait(i<70?14:i<90?34:i<97?90:210)}
  C.textContent='99+';await wait(520);C.innerHTML='100<em>+</em>';C.classList.add('full');fx.win();fx.slam()},.5);
setTimeout(()=>$('#hero').classList.add('idle'),5200);

// ---- game or brand: one switch changes the list and the proof together ----
{const D0=$('.take'),tabs=all('.swi button');let mine=false,tm=0;
  all('.run').forEach(r=>[...r.children].forEach((l,i)=>l.style.setProperty('--i',i)));all('.proof').forEach(r=>[...r.children].forEach((l,i)=>l.style.setProperty('--i',i)));
  const to=k=>{D0.dataset.side=k;tabs.forEach(b=>b.setAttribute('aria-selected',b.dataset.to===k))};
  tabs.forEach(b=>b.onclick=()=>{mine=true;to(b.dataset.to);fx.pop()});
  new IntersectionObserver(x=>{clearInterval(tm);const on=x[0].isIntersecting;if(on)D0.classList.add('awake');if(on&&!still)tm=setInterval(()=>{if(!mine&&!D0.matches(':hover'))to(D0.dataset.side==='game'?'brand':'game')},5200)},{threshold:.35}).observe(D0)}

// 100+ reached
{const c=$('#cent');let was=c.textContent==='100+';new MutationObserver(()=>{const n=c.textContent==='100+';if(n&&!was&&c.getBoundingClientRect().top<innerHeight)burst(c,['#2ee56b','#fff'],40);was=n}).observe(c,{childList:true,characterData:true,subtree:true})}

// ---- what he made: a deck that acts. A thumbnail beats the one before it, a logo goes from sketch to final ----
{const F=$('.dk'),T=[...F.querySelectorAll('.fant button')],P=[...F.querySelectorAll('.dkp')].map(p=>[...p.children]);let tab=0,at=0,mine=false,live=false,run=0;
  // vectors, then the same word turns into gamepass icons, then badges
  const VN=+T.find(x=>x.textContent==='Vectors').dataset.n,WORDS=['Vectors','Badges'],chain=n=>n>=VN&&n<VN+2,vb=T.find(x=>+x.dataset.n===VN);
  const word=s=>{if(vb._w===s)return;vb._w=s;if(still){vb.textContent=s;return}vb.classList.add('wout');setTimeout(()=>{vb.textContent=s;vb.classList.remove('wout');vb.classList.remove('win');void vb.offsetWidth;vb.classList.add('win');fx.slam()},200)};vb._w='Vectors';
  const lay=()=>P.forEach((L,n)=>L.forEach((c,i)=>{const N=L.length;let d=((i-at)%N+N)%N;if(d>N/2)d-=N;if(n!==tab)d=i-(N-1)/2;c.style.setProperty('--d',d);c.style.setProperty('--a',Math.abs(d));c.classList.toggle('front',n===tab&&d===0)}));
  const rest=c=>{const im=c.querySelector('img'),b=c.querySelector('b');c.dataset.src||(c.dataset.src=im.getAttribute('src'));if(im.getAttribute('src')!==c.dataset.src)im.src=c.dataset.src;im.classList.remove('draw');c.classList.remove('bad','won','dkf');if(!b.dataset.run)b.textContent=b.dataset.v};
  P.flat().forEach(rest);
  const fit=(im,s)=>{im.src=s;im.classList.toggle('draw',s.includes('/draft/'))};
  const act2=async()=>{
    const me=++run,c=P[tab][at],im=c.querySelector('img'),b=c.querySelector('b'),ok=()=>me===run&&live;
    P.flat().forEach(rest);lay();if(still)return;
    const fl=c.dataset.flip?JSON.parse(c.dataset.flip):[];
    if(c.dataset.bad){im.src=c.dataset.bad;b.textContent=c.dataset.bn;c.classList.add('bad');await wait(1150);if(!ok())return;im.src=c.dataset.src;c.classList.remove('bad')}
    else if(fl.length){c.classList.add('dkf');await wait(420);for(const s of fl){if(!ok())return;fit(im,s);im.classList.remove('kick');void im.offsetWidth;im.classList.add('kick');fx.pop();await wait(fl.some(s=>s.includes('/draft/'))?650:310)}if(!ok())return;c.classList.remove('dkf')}
    else{await wait(620);if(!ok())return}
    c.classList.add('won');fx.slam();
    if(b.dataset.v){b.dataset.to=b.dataset.v;count(b,c.dataset.bad?700:900);if(c.dataset.bad)setTimeout(()=>{if(ok()){burst(b,['#2ee56b','#fff','#8dffb5'],20);fx.win()}},650)}
    await wait(c.dataset.bad?2300:1900);if(!ok())return;
    if(at+1<P[tab].length)at++;else{at=0;if(chain(tab)&&tab<VN+1)tab++;else if(mine)tab=chain(tab)?VN:tab;else tab=(tab+1)%P.length}
    turnTo()};
  const turnTo=()=>{T.forEach(x=>x.classList.toggle('up',+x.dataset.n===(chain(tab)?VN:tab)));word(WORDS[chain(tab)?tab-VN:0]);P.forEach((L,i)=>L[0].parentNode.classList.toggle('up',i===tab));act2()};
  T.forEach(x=>x.onclick=()=>{const g=+x.dataset.n;mine=true;tab=g===VN&&chain(tab)?VN+(tab-VN+1)%2:g;at=0;turnTo();fx.pop()});
  P.forEach(L=>L.forEach((c,i)=>{c.onclick=()=>{mine=true;at=i;turnTo()}}));
  // P10 12.12: the deck turns by a drag (the front card follows the hand), no arrow buttons
  {let acc=0,fc=null;P.forEach(L=>grab(L[0].parentNode,{start:()=>{acc=0;fc=P[tab][at]},move:d=>{acc+=d;if(fc)fc.style.translate=`${acc*.45}px 0`},end:(v,dx)=>{if(fc){const c=fc;c.animate([{translate:c.style.translate},{translate:'0 0'}],{duration:260,easing:'cubic-bezier(.3,1.4,.5,1)'});c.style.translate=''}fc=null;const st=Math.abs(dx)>40||Math.abs(v)>500?(dx<0?1:-1):0;if(!st)return;const N=P[tab].length;mine=true;at=(at+st+N)%N;turnTo();fx.pop()}}))}
  lay();
  new IntersectionObserver(x=>{const on=x[0].isIntersecting;if(on&&!live){live=true;F.querySelectorAll('img').forEach(m=>m.loading='eager');P.flat().forEach(c=>{if(c.dataset.bad)new Image().src=c.dataset.bad;if(c.dataset.flip)JSON.parse(c.dataset.flip).forEach(s=>new Image().src=s)});const me=run;setTimeout(()=>{if(live&&run===me)turnTo()},350)}else if(!on){live=false;run++}},{threshold:.35}).observe(F)}

// the focus frame belongs to the keyboard only
addEventListener('keydown',e=>{if(e.key==='Tab')document.documentElement.classList.add('kb')},true);addEventListener('pointerdown',()=>document.documentElement.classList.remove('kb'),true);

// ---- search: the name gets typed, the answer slams ----
all('.res h3 button').forEach(b=>b.addEventListener('click',()=>setTimeout(()=>{const z=b.closest('article').querySelector('.ans'),r=z.getBoundingClientRect();if(r.bottom>innerHeight)scrollBy({top:Math.min(r.bottom-innerHeight+24,r.top-(innerWidth>900?260:100)),behavior:still?'auto':'smooth'})},1500)));
const A=all('.res article'),ty=$('#typed');let tt=0;
async function ask(x){const me=++tt,q=x.querySelector('button').textContent;A.forEach(y=>y.classList.remove('on'));if(!still)for(let i=0;i<=q.length;i++){ty.textContent=q.slice(0,i);ty.scrollLeft=9999;fx.tick(.2);await wait(22);if(me!==tt)return}ty.textContent=q;x.classList.add('on');fx.slam()}
A.forEach(x=>x.querySelector('button').onclick=()=>ask(x));seen([$('#res')],()=>ask(A[0]),.2);

// ---- contact ----
const tag=$('#copy'),tl=tag.querySelector('.l');tl.innerHTML=[...tl.textContent].map((c,i)=>`<span style="--i:${i}">${c}</span>`).join('');
tag.onclick=async()=>{const s=tag.querySelector('small');try{await navigator.clipboard.writeText('classicdivines');s.textContent='copied'}catch{s.textContent='classicdivines'}tag.classList.add('ok');fx.win();setTimeout(()=>{tag.classList.remove('ok');s.textContent='tap to copy'},1800)};
const fm=$('#form');
all('.ctag').forEach(b=>b.onclick=async()=>{try{await navigator.clipboard.writeText($('[data-me]').textContent.slice(1));b.querySelector('span').textContent='copied'}catch{}b.classList.add('ok');fx.win()});
all('[data-type]').forEach(b=>b.addEventListener('click',()=>{const r=fm.querySelector(`[value="${b.dataset.type}"]`);if(r){r.checked=true;live()}}));
// what is typed lands letter by letter in the chat card; only the changed tail is touched
function put(el,s,blank){
  const now=s||blank,old=el._s??'';if(now===old)return;el._s=now;
  let k=0;while(k<old.length&&k<now.length&&old[k]===now[k])k++;
  if(still||now===blank||old===blank||!old){el.textContent='';k=0}
  while(el.childNodes.length>k)el.lastChild.remove();
  const tail=[...now.slice(k)],slow=tail.length<=12;
  tail.forEach((c,i)=>{const n=document.createElement('span');n.textContent=c;if(!still&&now!==blank){n.className='keyin';n.style.animationDelay=(slow?i*18:0)+'ms'}el.append(n)});
}
function live(){const n=fm.discord.value.trim(),m=fm.message.value.trim(),g=fm.game.value.trim();put($('#pvN'),n,'you');$('#pvA').textContent=(n.replace(/^@/,'')[0]||'?').toUpperCase();$('#pvT').textContent=fm.type.value;$('#contact').dataset.kind=fm.type.value;put($('#pvM'),m,'…');put($('#pvG'),g,'');}
fm.addEventListener('input',e=>{e.target.classList.remove('bad');live()});fm.addEventListener('change',()=>{live();const l=$('.dm .mline');l.classList.remove('bump');void l.offsetWidth;l.classList.add('bump');fx.pop()});live();
const state=(k,t)=>{const x=$('.dm');x.classList.remove('is-off','is-ok','is-typing');if(k)x.classList.add(...k.split(' '));$('#st').textContent=t};
fm.onsubmit=async e=>{
  e.preventDefault();const m=$('#fmsg'),btn=fm.querySelector('[type=submit]'),bad=[];$('#rescue').hidden=true;state('','');m.textContent='';
  const n=fm.discord.value.trim().replace(/^@/,''),g=fm.game.value.trim();
  if(!/^[a-z0-9._]{2,32}$/i.test(n))bad.push([fm.discord,'Your Discord username, like classicdivines']);
  if(g&&!/^(https?:\/\/)?[\w-]+(\.[\w-]+)+([\/?#].*)?$/i.test(g))bad.push([fm.game,'That link does not open, paste it or leave it empty']);
  if(fm.message.value.trim().length<3)bad.push([fm.message,'Say what you need']);
  if(bad.length){bad.forEach(([x])=>{x.classList.remove('bad');void x.offsetWidth;x.classList.add('bad')});m.textContent=bad[0][1];bad[0][0].focus();fx.nope();return}
  btn.disabled=true;btn.textContent='Sending';
  try{const r=await fetch('/.netlify/functions/contact',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(Object.fromEntries(new FormData(fm)))});if(!r.ok)throw 0;await r.json();state('is-ok is-typing','delivered');fx.win()}
  catch{state('is-off','not delivered, your text is safe');$('#rescue').hidden=false;fx.nope()}
  btn.disabled=false;btn.textContent='Send';
};
$('#rescue').onclick=async()=>{const t=`[${fm.type.value}] ${fm.message.value.trim()} ${fm.game.value.trim()}`.trim();try{await navigator.clipboard.writeText(t)}catch{}state('is-off','copied, paste it to classicdivines');open('https://discord.com/app','_blank','noopener')};

// ---- Discord: asked once, on the first hover, touch or focus; the answer is kept for ten minutes ----
{const d=$('#dc'),lab=d.querySelector('span');let ask=null;
  const alive=async code=>{if(!code)return null;try{const r=await fetch(`https://discord.com/api/v10/invites/${code}?with_counts=true`,{signal:AbortSignal.timeout(2500),credentials:'omit'});if(!r.ok)return null;const v=await r.json();return v.guild?.id===d.dataset.guild?{code,n:v.approximate_member_count||0}:null}catch{return null}};
  const find=()=>ask||(ask=(async()=>{
    try{const c=JSON.parse(sessionStorage.dc||'null');if(c&&Date.now()-c.at<6e5)return c.v}catch{}
    const v=await alive(d.dataset.main)||await alive(d.dataset.backup);try{sessionStorage.dc=JSON.stringify({at:Date.now(),v})}catch{}return v})());
  const show=v=>{if(v){d.href='https://discord.gg/'+v.code;if(v.n>99)lab.textContent=`Join ${v.n.toLocaleString('en-US')} on Discord`}else{d.removeAttribute('target');d.href='#contact';lab.textContent='DM classicdivines'}d.dataset.ok=v?1:0};
  for(const e of['pointerenter','focus','touchstart'])d.addEventListener(e,()=>find().then(show),{once:true,passive:true});
  d.addEventListener('click',async e=>{if(d.dataset.ok)return;e.preventDefault();const w=open('','_blank'),v=await find();show(v);if(v&&w){w.opener=null;w.location=d.href}else{w?.close();v?location.assign(d.href):$('#contact').scrollIntoView()}});
}

// ---- live numbers from Roblox ----
if(location.protocol==='https:')fetch('/.netlify/functions/stats').then(r=>r.ok?r.json():null).then(v=>{
  if(!v)return;const s=n=>n>=1e9?(n/1e9).toFixed(1)+'B':n>=1e6?(n/1e6).toFixed(1)+'M':(n/1e3).toFixed(1)+'K';
  const put=(id,n)=>{const e=$('#'+id);if(n>0&&e){e.dataset.to=s(n);if(!e.dataset.run)e.textContent=s(n)}};
  {const N={'Grow a Garden':v.gag,'Grow a Garden 2':v.gag2,'Eat Others':v.eo,'Nights with Verity':v.nv,'Feed The Head':v.fh,'Madness Tappers X':v.mt,Burgerz:v.bg,'Fire & Water Tower':v.fw,'Sell Lemons':v.sl,'Bathe da Baby':v.bb,'Be a YouTuber':v.by},S=x=>x>=1e9?(x/1e9).toFixed(1)+'B':x>=1e7?Math.round(x/1e6)+'M':x>=1e6?(x/1e6).toFixed(1)+'M':Math.round(x/1e3)+'K';all('[data-g][data-visits]').forEach(b=>{const x=N[b.dataset.g];if(!x||!b.dataset.visits)return;b.dataset.visits=S(x);const i=[...b.querySelectorAll('.gstat i')].find(i=>/visits/.test(i.textContent));if(i)i.querySelector('strong').textContent=S(x)})}put('s-gag',v.gag);put('s-gag1',v.gag);put('s-gag2',v.gag2);put('s-gag2b',v.gag2);put('s-eo',v.eo);put('s-mt',v.mt);put('s-nv',v.nv);put('s-all',v.all);put('s-live',v.live);
}).catch(()=>{});

// ---- names change, ids do not ----
if(location.protocol==='https:')fetch('/.netlify/functions/people').then(r=>r.status===200?r.json():null).then(v=>{if(!v)return;
  all('[data-did]').forEach(x=>{const p=v[x.dataset.did];if(p)x.textContent='@'+p.u});
  const me=v['386518406762856448'];if(me){all('[data-me]').forEach(x=>x.textContent='@'+me.u);all('[data-men]').forEach(x=>x.textContent=me.n);if(me.a)all('[data-mea]').forEach(x=>x.src=me.a)}}).catch(()=>{});

document.body.insertAdjacentHTML('beforeend','<svg width="0" height="0" style="position:absolute" aria-hidden="true">'+[5,11,20].map((x,i)=>`<filter id="mb${i+1}" x="-.12" y="0" width="1.24" height="1"><feGaussianBlur stdDeviation="${x} 0"/></filter>`).join('')+'</svg>');

// ---- read to the end: the story above is known by now, a game takes its place, and the tests are dealt again ----
{const Q=$('#quiz'),end=$('body>footer');let armed=false;
  const pass=()=>{if(!armed)return;armed=false;const H=document.documentElement;H.style.overflowAnchor='none';const y0=end.getBoundingClientRect().top;if(!E.hidden&&Q){E.hidden=true;Q.hidden=false;start()}deal();all('.wall').forEach(w=>w.dispatchEvent(new Event('deal')));scrollTo({top:scrollY+end.getBoundingClientRect().top-y0,behavior:'instant'});requestAnimationFrame(()=>requestAnimationFrame(()=>H.style.overflowAnchor=''))};
  new IntersectionObserver(x=>{if(x[0].isIntersecting)armed=true}).observe($('#work'));
  new IntersectionObserver(x=>{if(x[0].isIntersecting)pass()},{threshold:.5}).observe(end);
  const RR=JSON.parse(Q.dataset.q);let rd=0,P=RR[0];try{rd=(+localStorage.quiz||0)%RR.length;P=RR[rd]}catch{}const two=Q.querySelector('.qtwo'),dots=Q.querySelector('.qdots'),big=Q.querySelector('.qend');let n=0,ok=0,busy=false;
  const start=()=>{n=ok=0;big.hidden=true;two.hidden=false;dots.replaceChildren(...P.map(()=>document.createElement('i')));ask()};
  const TM=6,bar=Q.querySelector('.qtm i');let left=TM,seen=false,lastS=9;new IntersectionObserver(x=>seen=x[0].isIntersecting,{threshold:.6}).observe(two);
  let tl=performance.now();const tloop=t=>{const dt=Math.min(.05,(t-tl)/1000);tl=t;if(!busy&&seen&&!two.hidden&&!Q.hidden){left=Math.max(0,left-dt);const s=Math.ceil(left);if(s<lastS&&s<=3&&s>0)fx.tick(.2+(3-s)*.3);lastS=s;if(left<=0){const C=[...two.children],l=C.find(c=>!c._w);if(l)pickOne(l,true)}}bar.style.transform=`scaleX(${left/TM})`;bar.parentNode.classList.toggle('low',left<2.5);requestAnimationFrame(tloop)};requestAnimationFrame(tloop);
  const ask=()=>{busy=false;left=TM;lastS=9;const[g,lose,lv,win,wv]=P[n];two.classList.remove('done');Q.querySelector('.qgame').textContent=g;const L=[[lose,lv,false],[win,wv,true]];if(Math.random()<.5)L.reverse();
    two.replaceChildren(...L.map(([s,v,w])=>{const b=document.createElement('button');b.type='button';b.className='qc';b.innerHTML='<img alt=""><u class="dkx"></u><svg class="qtick" viewBox="0 0 100 100" aria-hidden="true"><path d="M20 54 42 76 82 28" pathLength="1"/></svg><b></b>';b.querySelector('img').src=s;b._w=w;b._v=v;b.onclick=()=>pickOne(b);return b}))};
  const pickOne=async(b,late)=>{if(busy)return;busy=true;const C=[...two.children];if(b._w&&!late)ok++;dots.children[n].className=b._w&&!late?'y':'n';if(!late)b.classList.add('mine');
    C.forEach(c=>{c.classList.add(c._w?'good':'bad');const x=c.querySelector('b');x.dataset.to=x.textContent=c._v;count(x,800)});const w=C.find(c=>c._w);setTimeout(()=>burst(w.querySelector('b'),['#2ee56b','#fff','#8dffb5'],22),700);b._w&&!late?fx.win():fx.nope();
    await wait(2300);n++;if(n<P.length)return ask();played.add(rd);try{localStorage.quiz=rd+1}catch{}Q.querySelector('.qagain').hidden=played.size>=RR.length;two.hidden=true;Q.querySelector('.qgame').textContent='';big.hidden=false;big.querySelector('b').textContent=`${ok}/${P.length}`;fx.slam();big.classList.remove('in2');void big.offsetWidth;big.classList.add('in2')};
  const played=new Set();Q.querySelector('.qagain').onclick=()=>{rd=(rd+1)%RR.length;P=RR[rd];start()}}

// ---- marquee rows: mouse on a row slows it (never stops); press and drag scrolls it (P10 12.12) ----
if(!still){
  const R=all('.mq').map(m=>{const k=[...m.children].filter(c=>c.tagName==='DIV');k.forEach(c=>c.style.animation='none');const dir=m.classList.contains('rev')?1:-1,secs=parseFloat(m.style.getPropertyValue('--s'))||40;
    const o={m,k,dir,secs,x:0,sp:1,on:false,vis:false,push:0};
    grab(m,{start:()=>{o.drag=1;o.push=0},move:d=>{o.x+=d},end:v=>{o.drag=0;o.push=fling(v)}});
    m.addEventListener('pointerenter',()=>{o.on=true;m.classList.add('mqh')});m.addEventListener('pointerleave',()=>{o.on=false;m.classList.remove('mqh')});
    new IntersectionObserver(([en])=>{o.vis=en.isIntersecting}).observe(m);return o});
  let lt=performance.now();const loop=t=>{const dt=Math.min(.05,(t-lt)/1000);lt=t;for(const o of R){if(!o.vis)continue;const W=o.k[0].offsetWidth+(parseFloat(getComputedStyle(o.m).columnGap)||14);if(!W)continue;const goal=o.on?.6:1;o.sp+=(goal-o.sp)*(1-Math.exp(-dt*4));const g=o.push*(1-Math.exp(-dt*9));o.push-=g;o.x+=(o.drag?0:o.dir*(W/o.secs)*o.sp*dt)+g;o.x=((o.x%W)-W)%W;for(const c of o.k)c.style.transform=`translate3d(${o.x}px,0,0)`}requestAnimationFrame(loop)};requestAnimationFrame(loop)}

// D4 (his note 10.12.2026), P2 11.12: while you're away the tab icon waves (the title stays still, so the name never jumps); back = a wave by the name
(()=>{const br=document.querySelector('.top .brand'),L=[...document.querySelectorAll('link[rel=icon]')],H0=L.map(l=>l.href);let away=0,iv=0,F=null;
const frames=()=>new Promise(r=>{if(F)return r(F);const im=new Image();im.onload=()=>{try{F=[-16,14].map(a=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');x.translate(40,48);x.rotate(a*Math.PI/180);x.drawImage(im,-40,-48,64,64);return c.toDataURL('image/png')})}catch{F=null}r(F)};im.onerror=()=>r(null);im.src='img/emo/wave.svg'});
const icon=h=>L.forEach((l,n)=>l.href=h||H0[n]);
document.addEventListener('visibilitychange',async()=>{if(document.hidden){away=Date.now();const f=await frames();if(!f||!document.hidden)return;let k=0;icon(f[0]);clearInterval(iv);iv=setInterval(()=>icon(f[++k%2]),700);return}
clearInterval(iv);icon(null);if(!away||Date.now()-away<3000)return;
if(!br)return;br.querySelector('.wave')?.remove();const w=document.createElement('img');w.className='wave';w.src='img/emo/wave.svg';w.alt='';br.append(w);setTimeout(()=>w.remove(),2200)})})();

// D13: which blocks a visitor reached and how far the thumbnail test went, sent once when the page is left
(()=>{if(location.protocol==='file:')return;const seen=new Set(),t0=Date.now();let q=0,sent=false;
const io=new IntersectionObserver(es=>{for(const e of es)if(e.isIntersecting)seen.add(e.target.id||e.target.className.split(' ')[0])},{threshold:.35});
for(const s of document.querySelectorAll('main>section'))io.observe(s);
document.querySelector('#quiz')?.addEventListener('click',e=>{if(e.target.closest('button'))q++},true);
const send=()=>{if(sent)return;sent=true;try{navigator.sendBeacon('/.netlify/functions/ev',JSON.stringify({s:[...seen],q,t:Math.round((Date.now()-t0)/1000),m:innerWidth<900}))}catch{}};
addEventListener('pagehide',send);document.addEventListener('visibilitychange',()=>{if(document.hidden&&Date.now()-t0>4000)send()})})();
