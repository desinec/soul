{
const $=id=>document.getElementById(id), calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const eur=n=>n.toFixed(2).replace('.',',')+' €';
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');

/* ---- Prozori, košarica i obavijest: isti na svim stranicama ---- */
document.body.insertAdjacentHTML('beforeend',`<dialog id="age" aria-labelledby="ageh"><div id="agebody"><span class="logo">Soul</span><h2 id="ageh">Imate li 18 godina?</h2><p>Prodajemo alkoholna pića, pa vas to moramo pitati.</p><div class="row"><button class="btn" id="yes">Da, imam</button><button class="btn ghost" id="no">Ne, nemam</button></div></div></dialog>
<dialog id="info" class="modal" aria-label="Detalji"><div id="infobody"></div></dialog>
<dialog id="cart" aria-labelledby="carth"><div><h2 id="carth" style="font-size:36px">Košarica</h2><button class="x" data-close>Zatvori</button><p class="ship" id="ship"></p><div class="meter"><i id="meter"></i></div><ul class="items" id="items"></ul><div class="sum"><span>Ukupno</span><span id="sum"></span></div><button class="btn" id="pay">Nastavi na plaćanje</button><p class="status" id="paystat" role="status"></p></div></dialog>
<div class="toast" id="toast" hidden><span id="toasttext" role="status"></span><button class="link" id="toastopen">Otvori košaricu</button></div>`);

/* ---- Podaci: ovdje se mijenjaju proizvodi, cijene i recepti ---- */
const P=[
 {id:'visnja',tone:'#3d0d19',n:'Višnja',g:'voce',abv:25,p:[21,28],d:'Zrele višnje odležane s malo cimeta i klinčića. Slatko, pa ugodno trpko.',t:[70,25,45],s:'Ohlađeno, na 10 do 12 °C',a:'Nema',u:'Uz tamnu čokoladu'},
 {id:'orah',tone:'#332014',n:'Orah',g:'orah',abv:28,p:[23,31],d:'Zeleni orasi ubrani u lipnju, s vanilijom i korom naranče. Taman i zaokružen.',t:[50,60,60],s:'Sobna temperatura',a:'Orašasti plodovi',u:'Uz zrele sireve i kavu'},
 {id:'med',tone:'#4d2f0b',n:'Med',g:'orah',abv:30,p:[23,31],d:'Cvjetni med otopljen u rakiji lozi. Mekan na početku, topao na kraju.',t:[85,10,65],s:'Ohlađeno ili kuhano zimi',a:'Nema',u:'Uz orahnjaču i suhe smokve'},
 {id:'limun',tone:'#454014',n:'Limun',g:'voce',abv:27,p:[21,28],d:'Samo tanko oguljena kora, bez bijelog dijela, zato nije gorak.',t:[75,20,50],s:'Iz zamrzivača, u hladnoj čašici',a:'Nema',u:'Nakon ribe'},
 {id:'smokva',tone:'#35182f',n:'Smokva',g:'voce',abv:24,p:[23,31],d:'Suhe smokve i list smokve. Gusto, s okusom karamele i malo zelenila.',t:[80,15,40],s:'Na 12 do 14 °C',a:'Nema',u:'Uz pršut i kozji sir'},
 {id:'bilje',tone:'#2c3217',n:'Bilje',g:'bilje',abv:35,p:[25,34],d:'Kadulja, ružmarin, komorač i pelin. Najsuši i najjači od svih šest.',t:[30,75,80],s:'Na 8 do 10 °C',a:'Nema',u:'Nakon obilnog ručka'}];
const by=id=>P.find(p=>p.id===id), SZ=['0,5 l','0,7 l'];
const G=[['svi','Svi'],['voce','Voćni'],['orah','Orah i med'],['bilje','Biljni']];
const R=[
 {n:'Višnja spritz',liq:'visnja',i:[['Soul Višnja',50,'ml'],['Pjenušac',90,'ml'],['Mineralna voda',30,'ml'],['Grančica ribiza i menta',1,'kom']],h:'Čašu napunite ledom. Ulijte liker, zatim pjenušac i mineralnu. Jednom promiješajte i ukrasite ribizom i mentom.'},
 {n:'Orah old fashioned',liq:'orah',i:[['Soul Orah',30,'ml'],['Bourbon',45,'ml'],['Angostura',2,'kapi'],['Kora naranče',1,'kom']],h:'Promiješajte s ledom 30 sekundi. Procijedite preko jedne velike kocke leda i iznad čaše iscijedite koru naranče.'},
 {n:'Limun i marakuja',liq:'limun',i:[['Soul Limun',45,'ml'],['Gin',30,'ml'],['Pulpa marakuje',30,'ml'],['Listovi mente',4,'kom'],['Kriška limete',1,'kom']],h:'Protresite liker, gin i marakuju s ledom. Mentu stavite na dno čaše, procijedite piće preko nje i na rub stavite limetu.'}];
const FREE=60, BOX=5;
/* Link Google skripte (apps-script/obrasci.gs), završava na /exec. Dok je prazan, iznad obrasca piše da nije spojen i gumb je isključen. */
const FORM_URL='';

/* ---- Fotografije (img/) ---- */
const bottle=id=>`<img class="bottle" src="img/${id}.webp?v=4" width="518" height="1100" loading="lazy" alt="Boca likera Soul ${by(id).n}">`;
const foto=id=>`<img class="foto" src="img/foto-${id}.webp?v=4" loading="lazy" alt="">`;

/* ---- Prvi ekran (samo početna) ---- */
let refill=()=>{};
if($('hname')){
let cur='visnja',raf=0,lvl=1,turn=0;
/* razina likera u boci: 0 prazna, 1 puna, rub je val koji se smiruje */
const level=(k,amp,t)=>{lvl=k;const y=98-81*k;if(k>=1){$('full').style.clipPath='none';return}
  let d='';for(let i=0;i<=24;i++)d+=`${(i/24*100).toFixed(1)}% ${(y+amp*Math.sin(i*.62+t*.011)+amp*.5*Math.sin(i*1.1-t*.007)).toFixed(2)}%,`;
  $('full').style.clipPath=`polygon(${d}100% 100%,0 100%)`};
const pour=(to,ms)=>new Promise(ok=>{cancelAnimationFrame(raf);const from=Math.min(lvl,.9999),t0=performance.now();
  const f=t=>{const k=Math.min(1,Math.max(0,(t-t0)/ms)),e=k<.5?2*k*k:1-(2-2*k)**2/2;level(from+(to-from)*e,1.5*(1-k*.8),t);if(k<1)raf=requestAnimationFrame(f);else ok()};raf=requestAnimationFrame(f)});
const fill=async(id,first)=>{const me=++turn,img=new Image();img.src=`img/${id}.webp?v=4`;
  if(!calm&&!first)await pour(0,380);await img.decode().catch(()=>{});if(me!==turn)return;
  $('full').src=img.src;$('full').alt=`Boca likera Soul ${by(id).n}`;if(calm){level(1);return}
  level(0,1,0);await pour(1,1700)};
const hero=(id,first)=>{cur=id;const p=by(id);document.querySelector('.hero').style.setProperty('--tone',p.tone);
  $('hname').textContent=p.n;$('hdesc').textContent=p.d;
  for(const b of $('pick').children)b.setAttribute('aria-pressed',b.dataset.id===id);
  if(!first){const [a,b]=$('bg').children,on=a.classList.contains('on')?a:b,off=on===a?b:a;off.src=`img/foto-${id}.webp?v=4`;off.decode().catch(()=>{}).then(()=>{if(cur===id){on.classList.remove('on');off.classList.add('on')}})}
  fill(id,first)};
/* boca lagano prati miš, a klik je ponovno natoči */
if(!calm&&matchMedia('(hover:hover)').matches){const h=document.querySelector('.hero');
  h.addEventListener('pointermove',e=>{const b=h.getBoundingClientRect();$('tilt').style.animation='none';$('tilt').style.transform=`rotateY(${((e.clientX-b.left)/b.width-.5)*9}deg) rotateX(${(.5-(e.clientY-b.top)/b.height)*4}deg)`});
  h.addEventListener('pointerleave',()=>$('tilt').style.transform='')}
$('tilt').onclick=()=>{if(!calm)fill(cur)};
$('pick').innerHTML=P.map(p=>`<button data-id="${p.id}">${p.n}</button>`).join('');
/* okusi se sami mijenjaju; ručni odabir ili gumb to zaustavi. Trajanje je u soul.css (animation:next) */
const box=document.querySelector('.hero'),after=()=>P[(P.findIndex(p=>p.id===cur)+1)%P.length].id;
const warm=()=>{const n=after();new Image().src=`img/${n}.webp?v=4`;new Image().src=`img/foto-${n}.webp?v=4`};
const auto=on=>{box.classList.toggle('auto',on);$('pause').setAttribute('aria-label',on?'Zaustavi izmjenu okusa':'Pokreni izmjenu okusa');if(on)warm()};
$('pick').onanimationend=()=>{hero(after());warm()};
$('pause').onclick=()=>auto(!box.classList.contains('auto'));
$('pick').onclick=e=>{const b=e.target.closest('button');if(!b)return;auto(false);if(b.dataset.id!==cur)hero(b.dataset.id)};
new IntersectionObserver(([e])=>box.classList.toggle('away',!e.isIntersecting),{threshold:.35}).observe(box);
if(calm)$('pause').hidden=true;else auto(true);
$('hmore').onclick=()=>info(cur);
refill=()=>fill(cur,true);hero('visnja',true);
}

/* ---- Trgovina ---- */
const size=Object.fromEntries(P.map(p=>[p.id,0]));
const sizes=id=>`<div class="size" role="group" aria-label="Veličina boce">${SZ.map((s,j)=>`<button data-size="${id}" data-j="${j}" aria-pressed="${size[id]===j}"><span>${s}</span></button>`).join('')}</div>`;
const buyText=id=>`Dodaj ${SZ[size[id]]} u košaricu, ${eur(by(id).p[size[id]])}`;
/* ista veličina vrijedi na kartici i u detaljima */
const setSize=(id,j)=>{size[id]=j;for(const x of document.querySelectorAll(`[data-size="${id}"]`))x.setAttribute('aria-pressed',+x.dataset.j===j);
  const f=$('fields')?.querySelector(`[data-add="${id}"]`)?.closest('.field');if(f){f.querySelector('.price').textContent=eur(by(id).p[j]);f.querySelector('.pic').style.setProperty('--s',j?1:.92)}
  const b=$('infobody').querySelector(`[data-sized="${id}"]`);if(b)b.textContent=buyText(id)};
if($('fields')){
let filt='svi';const hover=matchMedia('(hover:hover)').matches;
const shop=()=>{
  $('filters').innerHTML=G.map(([k,n])=>`<button data-f="${k}" aria-pressed="${k===filt}">${n}</button>`).join('');
  $('fields').innerHTML=P.filter(p=>filt==='svi'||p.g===filt).map(p=>`<article class="field"><button class="pic" data-info="${p.id}" aria-label="Više o likeru ${p.n}" style="--s:${size[p.id]?1:.92}">${foto(p.id)}${bottle(p.id)}</button><div class="about"><div class="top"><h3>${p.n}</h3><span class="price">${eur(p.p[size[p.id]])}</span></div><p>${p.d}</p><div class="act">${sizes(p.id)}<button class="btn out" data-add="${p.id}" aria-label="Dodaj u košaricu: ${p.n}">Dodaj<span class="wide">&nbsp;u košaricu</span></button></div><button class="link" data-info="${p.id}">Više o likeru</button></div></article>`).join('');
  /* na računalu se na prijelaz mišem pokaže fotografija sastojka */
  if(!calm&&hover)for(const f of $('fields').children){f.onpointerenter=()=>f.classList.add('live');f.onpointerleave=()=>f.classList.remove('live')}};
$('filters').onclick=e=>{const b=e.target.closest('button');if(b){filt=b.dataset.f;shop();$('filters').querySelector(`[data-f=${filt}]`).focus()}};
$('fields').onclick=e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.size)setSize(d.size,+d.j);
  else if(d.add)add(d.add,size[d.add],b.closest('.field').querySelector('.bottle'));else if(d.info)info(d.info)};
shop();
}

/* ---- Detalji ---- */
const info=id=>{const p=by(id);$('infobody').innerHTML=`<div class="two"><button class="x" data-close>Zatvori</button><figure>${foto(id)}${bottle(id)}</figure><div><h2>${p.n}</h2><p>${p.d}</p><div class="taste">${['Slatko','Gorko','Jako'].map((n,i)=>`<div><span>${n}</span><b style="--v:${p.t[i]}%"></b></div>`).join('')}</div><dl class="facts"><dt>Alkohol</dt><dd>${p.abv} % vol</dd><dt>Posluživanje</dt><dd>${p.s}</dd><dt>Slaže se</dt><dd>${p.u}</dd><dt>Alergeni</dt><dd>${p.a}</dd></dl>${sizes(id)}<button class="btn" data-buy="${id}" data-sized="${id}">${buyText(id)}</button></div></div>`;$('info').showModal()};
const glass=(r,c='')=>`<img class="${c}" src="img/koktel-${r.liq}.webp?v=4" width="780" height="1040" loading="lazy" alt="">`;
if($('mix'))$('mix').innerHTML=R.map((r,i)=>`<button data-r="${i}">${glass(r)}<span class="name">${r.n}</span><span class="link">Otvori recept</span></button>`).join('');
let port=1;
const recipe=i=>{const r=R[i];$('infobody').innerHTML=`<div class="two"><button class="x" data-close>Zatvori</button><figure>${glass(r,'foto')}</figure><div><h2>${r.n}</h2><p>Broj čaša <span class="step" style="margin-left:12px;color:var(--navy)"><button data-port="-1" data-i="${i}" aria-label="Jedna čaša manje">−</button><output>${port}</output><button data-port="1" data-i="${i}" aria-label="Jedna čaša više">+</button></span></p><ul class="recipe">${r.i.map(([n,q,u])=>`<li><span>${n}</span><strong>${q*port} ${u}</strong></li>`).join('')}</ul><p>${r.h}</p><button class="btn" data-buy="${r.liq}">Dodaj Soul ${by(r.liq).n} u košaricu</button></div></div>`};
if($('mix'))$('mix').onclick=e=>{const b=e.target.closest('button');if(b){port=1;recipe(b.dataset.r);$('info').showModal()}};
$('infobody').onclick=e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.port){port=Math.min(12,Math.max(1,port+ +d.port));recipe(d.i);$('infobody').querySelector(`[data-port="${d.port}"]`).focus()}
  else if(d.size)setSize(d.size,+d.j);
  else if(d.buy){$('info').close();add(d.buy,d.sized?size[d.buy]:0)}};

/* ---- Spremanje u pregledniku ---- */
/* Dob i poklon kutija vrijede za jedan posjet. Ulazak izvana (adresa, oznaka, druga stranica) briše ih,
   a prelazak unutar stranice, i u novoj kartici, znači da je dob već potvrđena. */
try{for(const k of ['age','box2','msg'])localStorage.removeItem('soul-'+k);
  if(performance.getEntriesByType('navigation')[0]?.type==='navigate'){
    if(document.referrer.startsWith(location.origin+'/'))sessionStorage.setItem('soul-age','1');
    else for(const k of ['age','box2','msg'])sessionStorage.removeItem('soul-'+k)}}catch{}
/* košarica ostaje i za sljedeći posjet */
const where=k=>k==='cart2'?localStorage:sessionStorage;
const load=(k,d)=>{try{return JSON.parse(where(k).getItem('soul-'+k))??d}catch{return d}};
const save=(k,v)=>{try{where(k).setItem('soul-'+k,JSON.stringify(v))}catch{}};

/* ---- Poklon kutija ---- */
if($('slots')){
let box=load('box2',[]).filter(by);$('msg').value=load('msg','');
const outline='<svg class="outline" viewBox="0 0 118 250" aria-hidden="true"><path d="M41 5h36v17H41zM43 22v48C43 82 10 84 10 124V226q0 10 10 10H98q10 0 10-10V124C108 84 75 82 75 70V22M59 150v24M47 162h24"/></svg>';
const gift=fresh=>{
  $('slots').innerHTML=[0,1,2].map(i=>box[i]?`<div class="slot ${fresh===true&&i===box.length-1?'new':''}">${bottle(box[i])}<button class="rm" data-i="${i}" aria-label="Makni ${by(box[i]).n} iz kutije" title="Makni iz kutije"><svg viewBox="0 0 12 12" aria-hidden="true"><path d="M1 1 11 11M11 1 1 11"/></svg></button></div>`:`<div class="slot">${outline}${i===box.length?'<span>Odaberite okus</span>':''}</div>`).join('');
  $('opts').innerHTML=P.map(p=>`<button data-id="${p.id}" ${box.length>2?'disabled':''}>${p.n}</button>`).join('');
  $('gprice').innerHTML=eur(box.reduce((s,id)=>s+by(id).p[0],BOX))+`<small>${box.length?`s kutijom od ${BOX} €`:'kutija, boce se dodaju'}</small>`;
  const l=3-box.length;$('gadd').disabled=l>0;$('gadd').textContent=l?`Odaberite još ${l}`:'Dodaj kutiju u košaricu';
  $('cardtext').textContent=$('msg').value||'Ovdje se ispisuje vaša poruka.';save('box2',box);save('msg',$('msg').value)};
$('opts').onclick=e=>{const b=e.target.closest('button');if(b&&box.length<3){box.push(b.dataset.id);gift(true);(box.length>2?$('gadd'):$('opts').querySelector(`[data-id=${b.dataset.id}]`)).focus()}};
$('slots').onclick=e=>{const b=e.target.closest('button');if(b){box.splice(b.dataset.i,1);gift();$('opts').firstChild.focus()}};
$('msg').oninput=gift;
$('gadd').onclick=()=>{cart.push({k:'box'+Date.now(),box:[...box],msg:$('msg').value,q:1});box=[];$('msg').value='';gift();draw();bump();toast('Poklon kutija je u košarici.');$('opts').firstChild.focus({preventScroll:true})};
gift();
}

/* ---- Košarica ---- */
const saved=()=>load('cart2',[]).filter(l=>l.box?l.box.every(by):by(l.id));let cart=saved();
const cost=l=>l.box?l.box.reduce((s,id)=>s+by(id).p[0],BOX):by(l.id).p[l.j];
const openCart=()=>{$('toast').hidden=true;$('paystat').textContent='';if(!$('cart').open)$('cart').showModal()};
/* boca odleti u košaricu */
const fly=async(id,from)=>{const a=from.getBoundingClientRect(),t=document.querySelector('.cartbtn'),b=t.getBoundingClientRect(),i=new Image();i.src=`img/${id}.webp?v=4`;i.alt='';i.className='fly';
  i.style.cssText=`left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px`;document.body.append(i);
  const x=b.left+b.width/2-a.left-a.width/2,y=b.top+b.height/2-a.top-a.height/2;
  await i.animate([{transform:'none'},{transform:`translate(${x*.35}px,${y*.35-60}px) rotate(-14deg) scale(.7)`,offset:.45},{transform:`translate(${x}px,${y}px) rotate(20deg) scale(.08)`,opacity:.7}],{duration:720,easing:'cubic-bezier(.5,0,.4,1)'}).finished.catch(()=>{});
  i.remove()};
const bump=()=>{const t=document.querySelector('.cartbtn');t.classList.remove('hit');void t.offsetWidth;t.classList.add('hit')};
/* košarica se ne otvara sama, samo kratka obavijest s gumbom */
let hide=0;const later=()=>{clearTimeout(hide);hide=setTimeout(()=>$('toast').hidden=true,4500)};
const toast=s=>{$('toast').hidden=false;$('toasttext').textContent=s;later()};
$('toast').onpointerenter=()=>clearTimeout(hide);$('toast').onpointerleave=later;$('toast').addEventListener('focusin',()=>clearTimeout(hide));$('toast').addEventListener('focusout',later);
$('toastopen').onclick=()=>openCart();
const add=async(id,j,from)=>{const k=id+j,l=cart.find(x=>x.k===k);l?l.q++:cart.push({k,id,j,q:1});save('cart2',cart);if(from&&!calm)await fly(id,from);draw();bump();toast(`${by(id).n}, ${SZ[j]}, je u košarici.`)};
const draw=()=>{const s=cart.reduce((a,l)=>a+cost(l)*l.q,0);save('cart2',cart);
  $('count').textContent=cart.reduce((a,l)=>a+l.q,0);$('sum').textContent=eur(s);$('meter').style.width=Math.min(100,s/FREE*100)+'%';
  $('ship').textContent=s>=FREE?'Dostava je besplatna.':`Još ${eur(FREE-s)} do besplatne dostave.`;$('pay').disabled=!cart.length;
  $('items').innerHTML=cart.map((l,i)=>`<li>${bottle(l.box?l.box[0]:l.id)}<div><strong>${l.box?'Poklon kutija':by(l.id).n}</strong><small>${l.box?l.box.map(x=>by(x).n).join(', ')+(l.msg?`. „${esc(l.msg)}”`:''):SZ[l.j]}</small><span class="step"><button data-i="${i}" data-q="-1" aria-label="Smanji količinu">−</button><output>${l.q}</output><button data-i="${i}" data-q="1" aria-label="Povećaj količinu">+</button></span></div><strong>${eur(cost(l)*l.q)}</strong></li>`).join('')||'<li style="display:block">Košarica je prazna. Dodajte bocu ili složite poklon kutiju.</li>'};
$('items').onclick=e=>{const b=e.target.closest('button');if(!b)return;const {i,q}=b.dataset;cart[i].q+=+q;if(cart[i].q<1)cart.splice(i,1);draw();($('items').querySelector(`[data-i="${i}"][data-q="${q}"]`)||$('cart').querySelector('[data-close]')).focus()};
/* povratak na stranicu ili druga kartica preglednika: osvježi košaricu */
const sync=()=>{cart=saved();draw()};addEventListener('pageshow',e=>{if(e.persisted)sync()});addEventListener('storage',e=>{if(e.key==='soul-cart2')sync()});
$('pay').onclick=()=>$('paystat').textContent='Ovo je prototip. Plaćanje još nije spojeno i ništa nije naručeno.';
$('news').onsubmit=e=>{e.preventDefault();const ok=/^\S+@\S+\.\S+$/.test($('mail').value);$('nstat').textContent=ok?'Adresa je ispravna. Prijava još nije spojena jer je ovo prototip.':'Upišite cijelu adresu, npr. ime@primjer.hr.';if(!ok)$('mail').focus()};

/* ---- Kontakt: šalje na Google skriptu (apps-script/obrasci.gs) ---- */
if($('cform')){
const cs=$('c-stat'),tp=[...$('c-topics').children];
const topics=()=>tp.forEach(b=>b.setAttribute('aria-pressed',$('c-tema').value.trim()===b.textContent));
$('c-topics').onclick=e=>{const b=e.target.closest('button');if(b){$('c-tema').value=$('c-tema').value.trim()===b.textContent?'':b.textContent;topics()}};
const count=()=>$('c-cnt').textContent=$('c-poruka').value.length+' / 1500';
$('c-tema').oninput=topics;$('c-poruka').oninput=count;topics();
if(!FORM_URL){$('c-off').hidden=false;$('c-send').disabled=true}
$('cform').onsubmit=async e=>{e.preventDefault();const b=$('c-send');if(b.disabled||$('c-web').value)return;
  b.disabled=true;b.textContent='Šaljem…';cs.textContent='';const slow=setTimeout(()=>cs.textContent='Slanje još traje. Ne zatvarajte stranicu.',6000);
  let sure=navigator.onLine===false,ok=false;
  try{const r=await fetch(FORM_URL,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({obrazac:'Poruka','Ime i prezime':$('c-ime').value.trim(),'Kontakt':$('c-kontakt').value.trim(),'Tema':$('c-tema').value.trim(),'Poruka':$('c-poruka').value.trim()})});
    const j=await r.json();ok=j.success===true;sure=!ok}catch(x){console.error('Slanje poruke:',x)}
  clearTimeout(slow);b.disabled=false;b.textContent='Pošalji poruku';
  cs.textContent=ok?'':sure?'Poruka nije poslana. Provjerite vezu i pokušajte ponovno.':'Nismo dobili potvrdu, ali poruka je možda ipak stigla. Ako vam se ne javimo, pošaljite je ponovno.';
  if(ok){$('cform').reset();topics();count();$('cform').hidden=true;$('c-done').hidden=false;$('c-done').focus()}};
$('c-new').onclick=()=>{$('c-done').hidden=true;$('cform').hidden=false;$('c-ime').focus()};
}

/* ---- Izbornik na mobitelu ---- */
const menu=o=>{$('nav').classList.toggle('open',o);$('menu').setAttribute('aria-expanded',o);$('menu').textContent=o?'Zatvori':'Izbornik'};
$('menu').onclick=()=>menu(!$('nav').classList.contains('open'));
$('nav').onclick=e=>{if(e.target.closest('a'))menu(false)};
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('nav').classList.contains('open')){menu(false);$('menu').focus()}});

/* ---- Prozori i provjera dobi ---- */
document.addEventListener('click',e=>{if(e.target.closest('[data-open=cart]'))openCart();if(e.target.closest('[data-close]'))e.target.closest('dialog').close();if(e.target===$('info')||e.target===$('cart'))e.target.close()});
$('age').addEventListener('cancel',e=>e.preventDefault());
$('age').addEventListener('close',()=>{if(!load('age',0)&&!aged)$('age').showModal()});
let aged=false;
$('yes').onclick=()=>{aged=true;save('age',1);$('age').close();refill()};
$('no').onclick=()=>{$('agebody').innerHTML='<span class="logo">Soul</span><h2>Vidimo se kad napunite 18</h2><p style="margin-bottom:0">Do tada vam ne možemo prikazati ponudu.</p>'};

draw();
if(!load('age',0))$('age').showModal();
}
