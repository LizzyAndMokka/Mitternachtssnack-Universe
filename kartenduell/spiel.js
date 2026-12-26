// Oberfläche: Start, Booster, Sammlung mit Deckbau, Tauschbörse, Duell
{
const $=i=>document.getElementById(i),{D,KW,FOES,START,DECK}=K,KEYS=Object.keys(D),B=BILDER,name=k=>B[k][0],rar=k=>D[k][4];
const PRICE=40,PAGES=['Küche und Vorrat','Unterwegs','Sushi','Freunde','Fundstücke'],RAR=['','Häufig','Selten','Golden'],KIND={F:'Figur',X:'Streich gegen eine Figur',O:'Snack für deine Figur',Z:'Aktion'};
const wait=ms=>new Promise(r=>setTimeout(r,ms)),pick=a=>a[Math.random()*a.length|0],calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const pics={},cans={};

/* Spielstand in diesem Browser. c Sammlung, d Deck, n Erdnüsse, p Booster, rs Siege je Runde und Gegner, r gewählte Runde, o Tauschangebote, g laufendes Duell, e laufende Endlosnacht, hi Bestenliste, nm Name, m und m2 Mokkas Talente, f Glitzerkarten (1 = eingeschaltet, 0 = gefunden, aber aus), b gekaufte Rückseiten (1 = einfach, 2 = Glitzer an, 3 = Glitzer gekauft, aber aus), bk benutzte Rückseite, t letzte Chance bereit (1) oder verbraucht (0) */
const SAVE='mokka-karten';
let S={c:{},d:[...START],n:0,p:2,rs:[[0,0,0,0,0]],r:0,o:[],snd:true,seen:false,g:null,m:null,m2:null,f:{},b:{mokka:1},bk:'mokka',t:1,e:null,hi:[],nm:''};
for(const k of START)S.c[k]=(S.c[k]||0)+1;
try{const a=JSON.parse(localStorage.getItem(SAVE));if(a&&a.c){S={...S,...a};S.d=S.d.filter(k=>D[k]);if(a.w&&!a.rs)S.rs=[a.w];delete S.w;if(S.rs[S.rs.length-1][4])S.rs.push([0,0,0,0,0])}}catch(e){}
const save=()=>{try{localStorage.setItem(SAVE,JSON.stringify(S))}catch(e){}};
// Mokkas Talente: eins am Anfang, ein zweites nach dem ersten Sieg über Eddi; sie gelten dauerhaft
const TALENT={life:['Dickes Fell','Du startest jedes Duell mit 2 Leben mehr.','ninth'],skip:['Geduldige Pfote','Wenn du aussetzt, hast du im nächsten Zug ein Häppchen mehr.','nigiri_0'],pack:['Glücksnase','In manchen Boostern steckt eine sechste Karte.','gift']},LUCKY=.2;
if(!TALENT[S.m])S.m=null;
const can=k=>S.m===k||S.m2===k,second=()=>S.rs.length>1&&!S.m2,wins=()=>S.rs[S.r]||(S.r=0,S.rs[0]);
const own=k=>S.c[k]||0,inDeck=k=>S.d.filter(x=>x===k).length,spare=k=>Math.max(0,own(k)-Math.max(1,inDeck(k))),got=()=>KEYS.filter(own).length;

let ac;
function tone(a,b,d,type='triangle',v=.1,w=0){if(!S.snd)return;try{ac??=new AudioContext();ac.resume();const o=ac.createOscillator(),g=ac.createGain(),n=ac.currentTime+w;o.type=type;o.frequency.setValueAtTime(a,n);o.frequency.exponentialRampToValueAtTime(b,n+d);g.gain.setValueAtTime(v,n);g.gain.exponentialRampToValueAtTime(.001,n+d);o.connect(g).connect(ac.destination);o.start(n);o.stop(n+d)}catch(e){}}
const tune=(a,s=.09)=>a.forEach((f,i)=>tone(f,f*1.01,.2,'triangle',.1,i*s));

/* Letzte Chance: fällst du auf null, ziehst du eine von drei Tarotkarten. Eine rettet dich mit neun Leben. Das geht nur einmal überhaupt; erst eine Tarotkarte aus einem Booster lädt die Chance wieder auf, mehr als eine lässt sich nicht ansparen */
const CHANCE=()=>`Letzte Chance: ${S.t?'bereit':'verbraucht'}`,FATE={life:'Das neunte Leben',bowl:'Der leere Napf',broom:'Der Besen'},NINE=9;
let omen=null; // deal gemischte Karten, drawn gezogene (-1 = noch keine), done löst das Warten auf
function tarot(){return new Promise(done=>{omen={deal:K.mix(Object.keys(FATE)),drawn:-1,at:performance.now(),done};
 dialog(`<h2 id="tH">Letzte Chance</h2><p id="tP">Zieh eine Karte. Eine schenkt dir ${NINE} Leben, zwei besiegeln dein Schicksal.</p><div class="tarot">${[0,1,2].map(i=>`<button type="button" data-a="draw:${i}" aria-label="Verdeckte Karte ${i+1}"><img src="${TAROT.back}" alt=""><span></span></button>`).join('')}</div><button class="go" id="tB" data-a="fate" style="visibility:hidden">Weiter</button>`);
 [220,262,311,370].forEach((f,k)=>tone(f,f*1.01,.9,'sine',.08,.35+k*.22));tone(110,108,1.8,'triangle',.1,.35)})}
function unveil(i){const b=document.querySelectorAll('.tarot button')[i],k=omen?.deal[i];if(!b||!k)return;b.classList.add('turn');
 setTimeout(()=>{b.firstChild.src=TAROT[k];b.lastChild.textContent=FATE[k];b.setAttribute('aria-label',FATE[k]);b.classList.remove('turn');b.classList.add(i===omen?.drawn?'mine':'other')},170)}
function drawFate(i){if(!omen||omen.drawn>=0||performance.now()-omen.at<700)return; // kurz gesperrt gegen versehentliches Tippen
 omen.drawn=i;const won=omen.deal[i]==='life',me=omen;document.querySelectorAll('.tarot button').forEach(b=>b.disabled=true);unveil(i);
 setTimeout(()=>{if(omen===me)[0,1,2].forEach(j=>j!==i&&unveil(j))},900);
 $('tH').textContent=won?'Glück gehabt!':'Pech gehabt!';$('tP').textContent=`${FATE[omen.deal[i]]}: ${won?`Du bekommst ${NINE} Leben und spielst weiter!`:'Dein Schicksal ist besiegelt.'}`;
 const b=$('tB');b.textContent=won?'Weiterspielen':'Schicksal annehmen';b.style.visibility='';b.focus();
 if(won)[523,659,784,1047,1319].forEach((f,k)=>tone(f,f*1.01,.24,'triangle',.11,.2+k*.09));else[311,294,277,233].forEach((f,k)=>tone(f,f*.99,.4,'triangle',.11,.2+k*.28))}
// Ist das Duell vorbei? Vorher kommen die Tarotkarten, falls die Chance noch bereit ist. Verbraucht wird sie sofort, damit Neuladen sie nicht zurückbringt
async function ended(){
 if(K.over(G)<0)return false;const me=G.p[0];
 if(me.life<=0&&!me.tarot&&S.t){me.tarot=true;S.t=0;save();await tarot();const won=omen.deal[omen.drawn]==='life';omen=null;close();if(won){me.life=NINE;note='Das neunte Leben! Weiter geht’s.';G.ev=[['heal',0,-1,NINE]];render();bubbles();await pace(700);return false}}
 finish();return true}
$('dlg').addEventListener('cancel',e=>omen&&e.preventDefault());$('dlg').addEventListener('close',()=>omen&&$('dlg').showModal());

/* Bausteine */
const img=(k,alt='')=>`<img src="${pics[k]}" alt="${alt}">`;
// Glitzer ist nur Aussehen. Eigene Karten stehen in S.f, die der Gegner in F.foil. o.foil erzwingt an oder aus, sonst zählt der Schalter im Kartenmenü
const SHINY=.04,shiny=()=>KEYS.filter(k=>k in S.f),lit=(k,o={})=>o.foil??(!o.hide&&!!S.f[k]);
// Kleine Zeichen für die Fähigkeiten, 9×9 Punkte. Der Name steht darunter, die Erklärung kommt beim Antippen
const SIGN={roll:'..xxxxx..|.x.....x.|x..xxx..x|x.x...x.x|x.x.x.x.x|x.x..xx.x|x..x....x|.x..xxxx.|..x......',slip:'x...x....|xx..xx...|.xx..xx..|..xx..xx.|...xx..xx|..xx..xx.|.xx..xx..|xx..xx...|x...x....',wander:'.........|..x...x..|.xx...xx.|xxxxxxxxx|xxxxxxxxx|.xx...xx.|..x...x..|.........|.........',tangle:'xxxxxx...|....x....|...x.....|..x......|xxxxxx...|.....xxxx|.......x.|......x..|.....xxxx',shield:'xxxxxxxxx|x...xxxxx|x...xxxxx|x...xxxxx|xxxxx...x|xxxxx...x|.xxxx..x.|..xxxxx..|....x....',spiky:'....x....|.x..x..x.|..xxxxx..|..xxxxx..|xxxxxxxxx|..xxxxx..|..xxxxx..|.x..x..x.|....x....',cuddle:'.........|.xx...xx.|xxxx.xxxx|xxxxxxxxx|xxxxxxxxx|.xxxxxxx.|..xxxxx..|...xxx...|....x....'};
const badge=w=>`<img class="sg s-${w}" src="${pics['sg-'+w]}" alt="${KW[w][0]}" title="${KW[w][0]}">`,signs=l=>l.length?`<span class="sgs">${l.map(badge).join('')}</span>`:'',skills=k=>(D[k][5]||'').split(' ').filter(Boolean);
function card(k,o={}){const[t,c,a,h]=D[k],tag=o.a?'button':'div';
 return`<${tag} class="card ${t} r${rar(k)} ${lit(k,o)?'foil':''} ${o.cls||''}" ${o.a?`data-a="${o.a}" type="button"`:''} ${o.x||''} aria-label="${o.hide?'Noch nicht gefunden':`${name(k)}${lit(k,o)?', Glitzerkarte':''}, kostet ${c}${t==='F'?`, Angriff ${a}, Leben ${h}`:''}`}"><span class="co">${o.hide?'?':c}</span><span class="in"><span class="art">${img(k)}${o.hide?'':signs(skills(k))}</span><span class="nm">${o.hide?'???':name(k)}</span><span class="st">${t==='F'?`<span>${img('paw')}${o.hide?'?':a}</span><span>${o.hide?'?':h}${img('heart')}</span>`:`<i>${{X:'Streich',O:'Snack',Z:'Aktion'}[t]}</i>`}</span></span>${o.n?`<span class="n">${o.n}</span>`:''}</${tag}>`}
// Rückseiten: [Name, Preis, Preis in Glitzer]. Die Schlüssel der Gegner sind ihre Figuren; Tarot ist mit Abstand am teuersten
const BACKS={mokka:['Mokka',0,120],friend2:['Dotter',80,160],hero3:['Klee',100,200],hero2:['Pfeffer',120,240],hero1:['Safran',140,280],eddi:['Eddi',160,320],tarot:['Tarot',500,900]};
if(!BACKS[S.bk]||!S.b[S.bk])S.bk='mokka';
const motif=(k,gl)=>`<span class="bk b-${k} ${gl?'gl':''}">${k==='tarot'?`<img src="${TAROT.back}" alt="">`:img(k==='mokka'?'cat0':k)}</span>`;
// Rückseite einer Seite im Duell: w = 1 Gegner, sonst die eigene. Ab Runde 2 und ab dem sechsten Gegner der Endlosnacht glitzern auch die der Gegner
const rear=w=>w?motif(F.k,run?S.e.n>4:rnd>0):motif(S.bk,S.b[S.bk]===2);
const back=(a,i)=>`<button type="button" class="card back" data-a="${a}" aria-label="Verdeckte Karte ${i+1}"><span class="in">${rear(0)}</span></button>`;
const nuts=n=>`${n} Nüsse`;
// Rückseiten im Kartenmenü ansehen, kaufen und benutzen
const shelf=()=>Object.entries(BACKS).map(([k,[n,p]])=>`<div class="tile"><button type="button" class="card back" data-a="back:${k}" aria-label="Rückseite ${n}${S.bk===k?', in Benutzung':S.b[k]?', gekauft':`, ${nuts(p)}`}"><span class="in">${motif(k,S.b[k]===2)}</span>${S.bk===k?'<span class="n">an</span>':''}</button><b>${n}</b><small>${S.bk===k?'in Benutzung':S.b[k]?'gekauft':nuts(p)}</small></div>`).join('');
function behind(k,gl){const[n,p,q]=BACKS[k],o=S.b[k]||0,more=o?q-p:q,show=gl??o===2,buy=(l,c,a)=>`<button class="${a?'foilbtn':'gold'}" data-a="buyback:${k}:${a}" ${S.n<c?'disabled':''}>${l} für ${nuts(c)}</button>`;
 dialog(`<div class="card back big"><span class="in">${motif(k,show)}</span></div><h2>Rückseite ${n}</h2><p>${k==='mokka'?'Deine Rückseite von Anfang an.':k==='tarot'?'Geheimnisvoll wie die letzte Chance. Das teuerste Motiv von allen.':`So sehen die Karten von ${n} hinten aus.`} Nur das Aussehen ändert sich.</p>
 ${o>1?'':`<button data-a="peek:${k}:${show?0:1}">${show?'Ohne Glitzer ansehen':'In Glitzer ansehen'}</button>`}<div class="row mid">${o?'':buy('Kaufen',p,0)}${o<2?buy(o?'Glitzer dazu':'In Glitzer',more,1):''}</div>${o<2&&S.n<(o?more:p)?`<p class="lead">Dir fehlen ${(o?more:p)-S.n} Nüsse. Die bekommst du für Duelle.</p>`:''}
 ${o>1?`<button class="foilbtn" role="switch" aria-checked="${o===2}" data-a="backfoil:${k}"><i></i>Glitzer ist ${o===2?'an':'aus'}</button>`:''}<div class="row mid">${o&&S.bk!==k?`<button class="gold" data-a="useback:${k}">Benutzen</button>`:''}<button class="go" data-a="close">Fertig</button></div>`)}
let tab='home',filter='all',pulled=null,shownUp=[],charged=false;
function dialog(html){$('box').innerHTML=html;if(!$('dlg').open)$('dlg').showModal();$('dlg').scrollTop=0}
const close=()=>$('dlg').open&&$('dlg').close();

function render(){
 if(G)return drawDuel();
 const f=document.activeElement?.dataset?.a;
 $('app').innerHTML=`<header><h1>Mitternachtssnack<small>Kartenduell by Lizzy</small></h1><span class="nuts" title="Erdnüsse">${img('nut')}<span aria-label="${S.n} Erdnüsse">${S.n}</span></span><button data-a="sound" aria-label="Ton ${S.snd?'aus':'ein'}schalten">Ton<br>${S.snd?'an':'aus'}</button><button data-a="help" aria-label="Spielregeln">?</button></header><main>${VIEW[tab]()}</main><nav aria-label="Bereiche">${[['home','Duell'],['night','Endlos'],['packs','Booster'+(S.p?` (${S.p})`:'')],['cards','Karten'],['trade','Tauschen']].map(([k,n])=>`<button data-a="tab:${k}" ${tab===k?'aria-current="page"':''}>${n}</button>`).join('')}</nav>`;
 $('app').querySelector('header button').style.cssText='font-size:15px;line-height:.85';
 if(f)document.querySelector(`[data-a="${f}"]`)?.focus({preventScroll:true});
}
const open=i=>i===0||wins()[i-1]>0;
// Krümel zieht jeden gekauften Booster an einer Schnur ins Bild und bleibt daneben sitzen, bis er aufgerissen wird. tow: 0 nicht da, 1 sitzt da, 2 zieht gerade
let tow=0;
const packet=(x='')=>`<button class="pack" ${x}><span class="glow"></span><span class="peek"><i>${rear(0)}</i><i>${rear(0)}</i><i>${rear(0)}</i></span><span class="bag"><b>Mitternachts-<br>snack</b>${img('super')}<span>5 Karten</span></span><span class="lid"></span></button>`;
const VIEW={
 home:()=>`<section class="hero"><h2>Drei Teppiche, zwanzig Karten</h2><div class="fan">${card('mouse0')}${card('cat0')}${card('super')}</div>${S.g?`<button class="go" data-a="resume">Duell gegen ${FOES[S.g.f].n} fortsetzen</button>`:second()?'<button class="go" data-a="choose">Zweites Talent wählen</button>':S.p?`<button class="go" data-a="tab:packs">${S.p} Booster öffnen</button>`:`<button class="go" data-a="fight:${nextFoe()}">Gegen ${FOES[nextFoe()].n} spielen</button>`}</section>
 ${[S.m,S.m2].filter(Boolean).map(k=>`<div class="talent">${img(TALENT[k][2])}<p><b>Mokkas Talent: ${TALENT[k][0]}</b><br>${TALENT[k][1]}</p></div>`).join('')}${!S.m||second()?`<button class="gold" data-a="choose">${S.m?'Zweites':'Mokkas'} Talent wählen</button>`:''}
 <div class="talent">${img('tarot')}<p><b>${CHANCE()}</b><br>${S.t?'Fällst du auf 0 Leben, ziehst du eine Tarotkarte.':'Eine Tarotkarte aus einem Booster lädt sie wieder auf.'}</p></div>
 <div class="row"><h2 class="gr">${S.rs.length>1?`Runde ${S.r+1}`:'Gegner'}</h2>${S.rs.length>1?`<button data-a="round:-1" ${S.r?'':'disabled'} aria-label="Leichtere Runde">‹<span class="lg"> Leichter</span></button><button data-a="round:1" ${S.r<S.rs.length-1?'':'disabled'} aria-label="Schwerere Runde"><span class="lg">Schwerer </span>›</button>`:''}</div><div class="foes">${FOES.map((_,i)=>K.boss(i,S.r)).map((f,i)=>open(i)?`<button data-a="fight:${i}">${img(f.k)}<span><b>${f.n}</b><small>${f.rule?law(f.rule,true):f.say}</small></span><em>${wins()[i]?wins()[i]+(wins()[i]===1?' Sieg':' Siege'):'neu'}<br>+${f.win} Nüsse</em></button>`:`<button disabled>${img(f.k)}<span><b>${f.n}</b><small>Besiege zuerst ${FOES[i-1].n}.</small></span><em></em></button>`).join('')}</div>`,
 night:()=>`<section class="hero night"><h2>Endlosnacht</h2><div class="queue">${(S.e?[0,1,2].map(j=>K.night(S.e.n+j,S.e.order)):[0,1,2].map(j=>K.night(j,[]))).map((f,j)=>`<div>${img(f.k)}<b>${f.n}</b><small>${f.life} Leben</small></div>`).join('<span>›</span>')}</div><p>${S.e?`Gegner ${S.e.n+1} wartet. Mokka hat ${S.e.s?Math.max(0,S.e.s.p[0].life):S.e.life} Leben.${K.night(S.e.n,S.e.order).rule?`<br>${law(K.night(S.e.n,S.e.order).rule,true)}`:''}`:'Ein Gegner nach dem anderen, und deine Leben nimmst du mit. Wie viele schaffst du in einer Nacht?'}</p><button class="go" data-a="run">${S.e?'Weiter durch die Nacht':'Losschleichen'}</button></section>
 <p class="lead">Nach jedem Sieg gibt es ${K.SNACK} Leben als Mitternachtssnack und Nüsse, bei jedem Gegner etwas mehr. Nach je fünf Gegnern werden alle stärker, und jedes Duell hat eine Sonderregel. Du kannst jederzeit Pause machen und zwischen den Duellen dein Deck ändern.</p>
 <h2>Bestenliste</h2>${S.hi.length?`<ol class="best">${S.hi.map((h,i)=>`<li class="${h===newest?'me':''}"><span>${i+1}.</span><span>${esc(h.n)}</span><b>${h.s} Gegner</b></li>`).join('')}</ol>`:'<p class="lead">Noch keine Einträge. Die erste Nacht gehört dir!</p>'}`,
 packs:()=>pulled?`<h2>${pulled.length>5?'Glücksnase! Sechs Karten':shownUp.every(Boolean)?'Dein Fang':'Tipp die Karten an'}</h2><div class="pull">${pulled.map((p,i)=>shownUp[i]?card(p.k,{a:'look:'+p.k,foil:!!p.foil,n:p.foil?'Glitzer!':p.neu?'neu':'',cls:shownUp[i]===2?'pop':''}):back('flip:'+i,i)).join('')}</div>${charged&&shownUp[pulled.findIndex(p=>p.k==='tarot')]?`<div class="talent">${img('tarot')}<p><b>Tarotkarte gezogen!</b><br>Deine letzte Chance ist wieder aufgeladen.</p></div>`:''}<div class="row mid">${shownUp.every(Boolean)?`${S.p?'<button class="go" data-a="next">Nächster Booster</button>':''}<button data-a="done">Fertig</button>`:'<button class="gold" data-a="flipall">Alle aufdecken</button>'}</div>`
 :`<div class="packs"><h2>${S.p?`Du hast ${S.p} Booster`:'Keine Booster mehr'}</h2><div class="stage">${tow===2&&S.p>1?`<div class="under" aria-hidden="true">${packet('tabindex="-1" disabled')}</div>`:''}<div class="tow ${tow===2?'pulls':''}">${packet(`data-a="${S.p?'rip':'buy'}" aria-label="${S.p?'Booster aufreißen: darüber wischen oder Eingabetaste drücken':`Booster kaufen für ${PRICE} Nüsse`}" ${!S.p&&S.n<PRICE?'disabled':''}`)}${tow?`<i class="cord"></i><span class="tug">${img('mouse0','Krümel')}</span>`:''}</div></div>${S.p?'<p class="swipe" aria-hidden="true">Zum Aufreißen darüber wischen</p>':''}<p class="lead">In jedem Booster stecken fünf Karten, mindestens eine davon selten oder golden. Ganz selten glitzert eine!</p><div class="row mid"><button class="gold" data-a="buy" ${S.n<PRICE?'disabled':''}>Kaufen für ${PRICE} Nüsse</button></div>${S.n<PRICE&&!S.p?`<p class="lead">Dir fehlen ${PRICE-S.n} Nüsse. Die bekommst du für jedes Duell.</p>`:''}</div>`,
 cards:()=>{const list=filter==='deck'?[...new Set(S.d)]:filter==='foil'?shiny():KEYS.filter(k=>filter==='all'||B[k][2]===+filter),n=S.d.length;
  return`<div><h2>Deck: ${n} von ${DECK} Karten</h2><p class="lead">Tipp auf eine Karte, um sie anzusehen und ins Deck zu legen. Von jeder Karte passen zwei hinein.</p></div><div class="row"><button data-a="fill" ${n>=DECK?'disabled':''}>Deck auffüllen</button><button data-a="empty" ${n?'':'disabled'}>Deck leeren</button></div><p class="lead">Auffüllen behält, was schon im Deck ist, und ergänzt es mit einer guten Mischung aus günstigen und teuren Karten.</p>
  <div><div class="bar"><i style="width:${got()/KEYS.length*100}%"></i></div><p class="lead">${got()} von ${KEYS.length} Karten gesammelt</p></div>
  <div class="chips">${[['all','Alle'],['deck','Mein Deck'],['back','Rückseiten'],['foil',`Glitzer (${shiny().length})`],...PAGES.map((p,i)=>[i,p])].map(([k,p])=>`<button data-a="filter:${k}" aria-pressed="${String(k)===filter}">${p}</button>`).join('')}</div>
  <div class="grid">${filter==='back'?shelf():list.sort((a,b)=>filter==='deck'?D[a][1]-D[b][1]:0).map(k=>card(k,{a:'look:'+k,hide:!own(k),cls:(own(k)?'':'no ')+(inDeck(k)?'indeck':''),n:own(k)>1?'×'+own(k):'',x:inDeck(k)?`data-n="Deck ${inDeck(k)}"`:''})).join('')||`<p class="wide">${filter==='foil'?'Noch keine Glitzerkarte. Mit Glück steckt eine im nächsten Booster!':'Dein Deck ist leer.'}</p>`}</div>`},
 trade:()=>{if(!S.o.length)offers();const d=dupes();
  return`<div><h2>Tauschbörse</h2><p class="lead">Die Mäuse der Straße suchen Karten, die du doppelt hast. Nach jedem Duell kommen neue Angebote. Karten in deinem Deck sind sicher.</p></div>${S.o.length?`<div class="deals">${S.o.map((o,i)=>`<div class="trade"><p>${name(o.by)} möchte tauschen</p><div>Du gibst${card(o.give,{a:'look:'+o.give})}</div><b>→</b><div>Du bekommst${card(o.get,{a:'look:'+o.get,n:own(o.get)?'':'neu'})}</div><div class="row"><button class="go" data-a="deal:${i}" ${spare(o.give)?'':'disabled'}>Tauschen</button></div></div>`).join('')}</div>`:'<p>Gerade gibt es keine Angebote, weil du keine doppelten Karten übrig hast. Öffne Booster!</p>'}
  <div class="trade"><p><b>Eddis Kühltruhe:</b> drei Doppelte gegen eine Karte, die dir noch fehlt. ${got()===KEYS.length?'Du hast schon alle!':d.length<3?`Du hast ${d.length} übrig.`:`Eddi nimmt: ${d.slice(0,3).map(name).join(', ')}.`}</p><div class="row"><button class="gold" data-a="three" ${d.length<3||got()===KEYS.length?'disabled':''}>Drei gegen eine</button></div></div>`}
};
const esc=t=>String(t).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');let newest=null;
const nextFoe=()=>{const i=wins().findIndex(n=>!n);return i<0?4:i};

/* Booster: 3 häufige, 1 offene, 1 mindestens seltene Karte; fehlende Karten kommen etwas öfter */
function roll(min){const x=Math.random(),r=min===2?(x<.25?3:2):x<.06?3:x<.3?2:1;const l=KEYS.filter(k=>rar(k)===r);return pick([...l,...l.filter(k=>!own(k))])}
const gain=k=>{const neu=!own(k);S.c[k]=own(k)+1;return{k,neu}};
/* Aufreißen durch Wischen. Der Riss läuft am oberen Rand mit dem Finger mit (--p von 0 bis 1), lässt man zu früh los, geht er wieder zu */
let hiss;
// Knisterndes Rauschen für Folie: von Tonhöhe a nach b, d Sekunden lang
function crackle(a,b,d,v){if(!S.snd)return;try{ac??=new AudioContext();ac.resume();const n=ac.currentTime,r=ac.sampleRate;
 if(!hiss){hiss=ac.createBuffer(1,r,r);const x=hiss.getChannelData(0);let g=1;for(let i=0;i<r;i++){if(i%90===0)g=Math.random()<.45?1:.12;x[i]=(Math.random()*2-1)*g}}
 const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=hiss;f.type='bandpass';f.Q.value=.8;f.frequency.setValueAtTime(a,n);f.frequency.exponentialRampToValueAtTime(b,n+d);g.gain.setValueAtTime(v,n);g.gain.exponentialRampToValueAtTime(.001,n+d);s.connect(f).connect(g).connect(ac.destination);s.start(n,Math.random()*.4,d)}catch(e){}}
let tear=null,swiped=0;
const pull=(el,p)=>el.style.setProperty('--p',p);
function tearOpen(el){if(el.classList.contains('torn'))return;el.classList.add('torn');crackle(1500,5200,.42,.5);setTimeout(()=>el.isConnected&&crackle(5000,900,.25,.22),calm?0:150);tone(200,620,.3,'triangle',.08,.12);
 if(calm)return rip();setTimeout(()=>el.isConnected&&rip(),820)}
document.addEventListener('pointerdown',e=>{const s=e.button===0&&!tear&&e.target.closest('.stage'),el=s&&s.querySelector('.tow .pack[data-a=rip]:not(.torn)');if(!el)return;const r=el.getBoundingClientRect();
 tear={el,id:e.pointerId,x:Math.max(r.left,Math.min(r.right,e.clientX)),need:r.width*.62,p:0,at:0,s}});
document.addEventListener('pointermove',e=>{const t=tear;if(!t||e.pointerId!==t.id)return;if(!t.el.isConnected)return tear=null;const d=e.clientX-t.x;
 if(!t.dir){if(Math.abs(d)<8)return;t.dir=Math.sign(d);try{t.s.setPointerCapture(e.pointerId)}catch(_){}t.el.classList.add('tearing');t.el.classList.toggle('left',t.dir<0)}
 t.p=Math.max(0,Math.min(1,d*t.dir/t.need));pull(t.el,t.p);if(t.p-t.at>.07){t.at=t.p;crackle(1200+t.p*2200,2000+t.p*2600,.09,.28)}
 if(t.p===1){tear=null;swiped=performance.now();tearOpen(t.el)}});
const letGo=e=>{const t=tear;if(!t||e.pointerId!==t.id)return;tear=null;if(!t.dir)return;swiped=performance.now();t.el.classList.remove('tearing');pull(t.el,0);crackle(2200,900,.12,.12)};
document.addEventListener('pointerup',letGo);document.addEventListener('pointercancel',letGo);document.addEventListener('dragstart',e=>e.target.closest?.('.stage')&&e.preventDefault());
// Antippen reicht nicht, es zeigt nur, wie es geht. Tastatur und Vorlesehilfe (detail 0) reißen direkt auf
function nudge(e){const el=document.querySelector('.tow .pack');if(!el||!S.p)return;if(!e?.detail)return tearOpen(el);if(performance.now()-swiped<400||el.classList.contains('torn'))return;el.classList.remove('hint');void el.offsetWidth;el.classList.add('hint');crackle(1400,2400,.12,.15)}
function rip(){if(!S.p)return;S.p--;tow=0;pulled=[pick(KEYS.filter(k=>rar(k)===1)),roll(1),roll(1),roll(1),roll(2),...can('pack')&&Math.random()<LUCKY?[roll(1)]:[]].map(gain);shownUp=pulled.map(()=>0);for(const p of pulled)if(!(p.k in S.f)&&Math.random()<SHINY){S.f[p.k]=1;p.foil=true}
 charged=!S.t&&pulled.some(p=>p.k==='tarot');if(charged)S.t=1;save();tone(200,900,.25,'sawtooth',.05);render();scrollTo(0,0)}
const twinkle=()=>{tune([784,988,1175,1568,1976,2349],.07);for(let i=0;i<8;i++)tone(2200+Math.random()*1800,3000,.08,'sine',.04,.45+i*.07)};
function flip(i){if(shownUp[i])return;shownUp=shownUp.map(v=>v?1:0);shownUp[i]=2;const r=rar(pulled[i].k);pulled[i].foil?twinkle():r===3?tune([523,659,784,988,1319]):r===2?tune([659,988]):tone(500,800,.08);render();shownUp[i]=1}

/* Tausch */
const dupes=()=>KEYS.flatMap(k=>Array(spare(k)).fill(k)).sort((a,b)=>rar(a)-rar(b)||own(b)-own(a));
function offers(){const by=K.mix(['mouse0','mouse1','mouse2','mouse3','mouse4','friend1','friend3']);S.o=[];
 for(const give of K.mix([...new Set(dupes())])){if(S.o.length>2)break;const l=KEYS.filter(k=>rar(k)===rar(give)&&k!==give&&!S.o.some(o=>o.get===k)),miss=l.filter(k=>!own(k));S.o.push({by:by[S.o.length],give,get:pick(miss.length?miss:l)})}save()}
const toDeck=k=>S.d.length<DECK&&inDeck(k)<Math.min(2,own(k));

function look(k){if(!own(k)&&!(tab==='trade'))return dialog(`${card(k,{hide:true,cls:'big no'})}<h2>Noch nicht gefunden</h2><p>Seite im Album: ${PAGES[B[k][2]]}. Steckt vielleicht im nächsten Booster.</p><button class="go" data-a="close">Zurück</button>`);
 dialog(`${card(k,{cls:'big'})}<h2>${name(k)}</h2><p>${RAR[rar(k)]} · ${KIND[D[k][0]]}</p><p>${skills(k).map(badge).join('')}${K.text(k)}</p>${B[k][2]===2?'':`<p class="fl">${B[k][1]}</p>`}${k==='tarot'?'<p>Aus einem Booster gezogen, lädt sie deine letzte Chance wieder auf.</p>':''}<p>${own(k)}× gesammelt, ${inDeck(k)}× im Deck</p>${k in S.f?`<button class="foilbtn" role="switch" aria-checked="${!!S.f[k]}" data-a="glint:${k}"><i></i>Glitzer ist ${S.f[k]?'an':'aus'}</button>`:''}<div class="row mid">${own(k)?`<button class="gold" data-a="add:${k}" ${toDeck(k)?'':'disabled'}>Ins Deck</button><button data-a="rem:${k}" ${inDeck(k)?'':'disabled'}>Aus dem Deck</button>`:''}<button class="go" data-a="close">Fertig</button></div>${own(k)&&S.d.length>=DECK&&inDeck(k)<Math.min(2,own(k))?'<p>Dein Deck ist voll. Nimm erst eine andere Karte heraus.</p>':''}`)}
const talent=()=>dialog(`${img('cat0')}<h2>${S.m?'Ein zweites Talent!':'Was kann Mokka besonders gut?'}</h2><p>${S.m?`Mokka hat schon „${TALENT[S.m][0]}“. Such dir noch eins dazu aus.`:'Such dir ein Talent aus. Es gilt für immer!'}</p><div class="foes">${Object.entries(TALENT).filter(([k])=>k!==S.m).map(([k,[n,t,p]])=>`<button data-a="talent:${k}">${img(p)}<span><b>${n}</b><small>${t}</small></span></button>`).join('')}</div>`);
const help=()=>dialog(`<h2>So geht’s</h2><ol><li>Du startest mit 20 Leben, Heilkarten bringen dich auch darüber. Bring den Gegner auf 0, bevor er dich erwischt. </li><li>Fällst du auf 0, darfst du als letzte Chance eine Tarotkarte ziehen. Das geht nur einmal, bis du in einem Booster eine Tarotkarte findest.</li><li>Jeder Zug bringt eine Karte und ein Häppchen mehr. Mit Häppchen bezahlst du Karten, die Zahl oben links ist der Preis.</li><li>Tipp eine Handkarte an und dann einen leuchtenden Teppich. Liegt dort schon deine Figur, wird sie ersetzt.</li><li>Figuren kannst du auch verdeckt legen, dann kosten sie 1 weniger. Zu Beginn deines nächsten Zuges werden sie für 1 Häppchen aufgedeckt, erst dann wirken sie.</li><li>Eine Figur, die schon länger offen liegt, kannst du antippen und umdrehen. Das bringt 1 Häppchen, im nächsten Zug wird sie für 1 wieder aufgedeckt.</li><li>Verdeckte Karten greifen nicht an, werden nicht getroffen und halten nichts auf.</li><li>Mit „Angriff“ endet dein Zug: Jede Figur trifft das Feld gegenüber. Ist es leer, trifft sie den Gegner. Kann niemand angreifen, setzt du aus.</li><li>Mäuse kuscheln: Katzen direkt neben ihnen haben +1 Angriff.</li><li>Ab Runde ${K.DAWN} dämmert es, dann verlieren beide immer mehr Leben.</li><li>Ab Runde 2 und ab dem sechsten Gegner der Endlosnacht hat jedes Duell eine Sonderregel. Sie steht ganz oben und gilt für euch beide.</li></ol><p>Für Duelle bekommst du Nüsse, dafür gibt es Booster.</p><button class="go" data-a="close">Alles klar</button>`);

/* Sprüche der Gegner. chat zwischendurch, ouch nach einem harten Treffer von dir, hit nach einem eigenen, win und lose am Ende (aus Sicht des Gegners) */
const LINES={
 friend2:{pitch:1500,chat:['Piep?','Ist das hier die richtige Karte?','Mama sagt, ich darf bis Mitternacht.','Ich hab die Regeln fast verstanden!','Hast du Krümel dabei?'],ouch:['Aua, mein Flaum!','Piiiep! Das war fies!','Das sag ich meiner Mama!'],hit:['Hihi, getroffen!','Oh! Hab ich das gemacht?','Piep piep hurra!'],
  win:['Ich hab gewonnen? Ich hab gewonnen!','Piep! Das erzähle ich allen im Nest.','Nicht traurig sein, ich übe auch noch.'],lose:['Na gut. Ich muss sowieso ins Bett.','Piep … nächstes Mal bin ich größer.','Du bist toll! Zeigst du mir das?']},
 hero3:{pitch:900,chat:['Hopp, hopp, nicht einschlafen!','Riechst du das? Frischer Klee.','Ich bin schon drei Züge weiter.','Meine Ohren hören deine Karten rascheln.'],ouch:['He, nicht auf die Ohren!','Das gibt einen Haken!','Uff. Glückstreffer!'],hit:['Zack, vorbei!','Zu langsam!','Den hast du nicht kommen sehen.'],
  win:['Um eine Hasenlänge voraus!','Ich warte im Ziel auf dich.','Schnell gewonnen, schnell wieder weg.'],lose:['Hm. Vielleicht doch weniger hüpfen und mehr denken.','Du hast mich glatt überholt!','Dafür kriegst du ein Kleeblatt. Mit drei Blättern.']},
 hero2:{pitch:520,chat:['Schöne Karten hast du da. Noch.','Ich gucke nur. Wirklich.','Meine Pfoten sind völlig sauber.','Vermisst du zufällig etwas?','Was glänzt denn da bei dir?'],ouch:['He, das war meins!','Autsch! Das kommt auf die Rechnung.','Meine schöne Maske!'],hit:['Das nehme ich mit, danke.','Fette Beute!','Ups. War das dein Leben?'],
  win:['Ein guter Fang heute Nacht.','Danke für alles. Wirklich alles.','Den Sieg habe ich mir ausgeliehen. Für immer.'],lose:['Beklaut! Und das mir!','Na schön. Aber den Löffel behalte ich.','Du hast mir den Sieg gestohlen. Respekt!']},
 hero1:{pitch:360,chat:['Bremsen? Kenn ich nicht.','Gleich wird es hier sehr flach.','Bitte die Rollbahn freihalten!','Hörst du das Rumpeln? Das bin ich.'],ouch:['Kratzer im Lack!','Das war mein bester Reifen!','Uff, Schlagloch!'],hit:['Plattgerollt!','Freie Fahrt!','Rumms! Das saß.'],
  win:['Und genau so rollt man nach Hause.','Du hättest zur Seite springen sollen.','Volle Fahrt, voller Sieg!'],lose:['Panne! Eindeutig eine Panne.','Ausgebremst. Von einer Katze!','Ich brauche dringend eine Werkstatt.']},
 eddi:{pitch:240,chat:['Tür zu, es zieht!','Ich bleibe ganz kühl.','Du zitterst ja. Vor Kälte, nehme ich an.','Heute im Angebot: deine Niederlage.','Bezahlt wird mit Punkten. Oder mit Tränen.'],ouch:['Das bringt das Eis zum Schmelzen!','Vorsicht, zerbrechliche Ware!','Brrr. Unfreundliche Kundschaft.'],hit:['Eiskalt serviert.','Frisch aus dem Gefrierfach!','Das macht dann drei Leben fünfzig.'],
  win:['Wir schließen. Beehre uns bald wieder!','Kühlen Kopf bewahrt, Duell gewonnen.','Umtausch ausgeschlossen.'],lose:['Na gut, der geht aufs Haus.','Du hast mich kalt erwischt.','Ausverkauft! Ich habe nichts mehr entgegenzusetzen.']}};
// Nie zweimal derselbe Spruch hintereinander
let lastLine='';const line=(k,w)=>lastLine=pick(LINES[k][w].filter(t=>t!==lastLine));
const chirp=k=>{const p=LINES[k].pitch;[1,1.25,.9].forEach((m,i)=>tone(p*m,p*m*1.15,.06,'square',.03,i*.08))};
// Sprechblase im Duell: höchstens alle zwei Runden eine, damit es nicht nervt
let talk=null,quiet=0;
function quip(w,chance){if(!G||talk||G.n<quiet||Math.random()>chance)return;const me=talk={t:line(F.k,w),neu:true};quiet=G.n+3;chirp(F.k);speak();setTimeout(()=>{if(talk===me){talk=null;document.querySelector('.bubble')?.remove()}},3200)}
function speak(){document.querySelector('.bubble')?.remove();const d=document.querySelector('.duel');if(!talk||!d)return;const b=document.createElement('span');b.className='bubble'+(talk.neu?' neu':'');b.textContent=talk.t;talk.neu=false;d.append(b)}
// Schlusswort des Gegners in jedem Enddialog
const lastWord=won=>`<div class="word">${img(F.k)}<p>„${line(F.k,won?'lose':'win')}“</p></div>`;

/* Duell: G Spielzustand (0 = du, 1 = Gegner), f Nummer des Gegners, sel gewählte Handkarte, busy = gerade läuft etwas */
// F aktueller Gegner, rnd seine Runde, run = Endlosnacht
let G=null,foe=0,F=FOES[0],rnd=0,run=false,sel=-1,hid=false,held=-1,busy=false,note='',match=0,anim=null;
const keep=()=>{if(run)S.e.s=K.clone(G);else S.g={f:foe,q:rnd,s:K.clone(G)};save()};
const traits=()=>{G.p[0].trait=can('skip')?'skip':''},body=()=>can('life')?22:20;
function ready(){if(!S.m){talent();return false}if(S.d.length===DECK)return true;{tab='cards';render();return dialog(`<h2>Dein Deck ist zu klein</h2><p>Du brauchst ${DECK} Karten, im Deck sind ${S.d.length}.</p><button class="go" data-a="fill">Automatisch auffüllen</button>`);return false}}
function fight(i){if(!ready())return;run=false;foe=i;rnd=S.r;F=K.boss(i,rnd);launch(body())}
// Endlosnacht beginnen oder fortsetzen. S.e: n besiegte Gegner, order Reihenfolge ab dem sechsten, life Leben, s laufendes Duell
function sneak(){if(!S.e){if(!ready())return;S.e={n:0,order:K.mix([0,1,2,3,4]),life:body(),s:null};newest=null}
 F=K.night(S.e.n,S.e.order);if(S.e.s){run=true;return carryOn(S.e.s)}if(!ready())return;run=true;launch(S.e.life)}
function launch(life){talk=null;quiet=2;G=K.meet(S.d,life,F);traits();match++;sel=-1;busy=false;note=`${F.n}: „${F.say}“${G.rule?` Heute gilt für euch beide: ${law(G.rule)}.`:''}`;tune([392,523,659]);keep();render();if(G.who===1)rival()}
function resume(){if(!S.g)return;run=false;foe=S.g.f;rnd=S.g.q||0;F=K.boss(foe,rnd);carryOn(S.g.s)}
function carryOn(s){talk=null;quiet=0;G=K.clone(s);traits();match++;sel=-1;busy=false;note='Weiter geht’s!';render();if(G.who===1)rival()}
// Sonderregel eines Gegners als kurzer Text
const law=(r,long)=>r?long?`<b>${K.RULES[r][0]}:</b> ${K.RULES[r][1]}`:K.RULES[r][0]:'';
const fits=()=>sel<0||busy?[]:K.spots(G,0,G.p[0].hand[sel],hid);
// Lässt sich die Handkarte k verdeckt bezahlen?
const veil=k=>D[k][0]==='F'&&K.cost(k,true)<=G.p[0].e;
// gerade aufgedeckte Figuren, für die Drehung
let turned=[];
function figure(w,i){const f=G.p[w].board[i];if(!f)return'';
 if(f.down)return`<span class="fig down"><span class="pi">${rear(w)}</span><span class="kw">${w?'Verdeckt':name(f.k)}</span></span>`;
 const a=K.atk(G.p[w],i),base=D[f.k];
 return`<span class="fig ${(w?F.foil.includes(f.k):S.f[f.k])?'foil':''} ${f.sh?'sh':''} ${f.tg?'tg':K.tired(G,f)?'nap':''} ${turned.includes(w+'-'+i)?'turn':''} ${anim===w+'-'+i?'hop':''}"><span class="pi">${img(f.k)}${signs([...f.sh?['shield']:[],...f.kw])}</span><span class="kw">${name(f.k)}</span><span class="st"><span class="${a>base[2]?'up':''}">${img('paw')}${a}</span><span class="${f.h<f.mh?'hurt':f.h>base[3]?'up':''}">${f.h}${img('heart')}</span></span></span>`}
function drawDuel(){
 const[me,op]=G.p,ok=fits(),k=sel>=0?me.hand[sel]:null,x=k&&D[k][0]==='X',mine=G.who===0&&!busy,skip=K.idle(G,0),af=document.activeElement?.dataset?.a,sc=document.querySelector('.hand')?.scrollLeft||0;
 const lanes=w=>`<div class="lanes ${w?'foe':'me'}">${[0,1,2].map(i=>{const f=G.p[w].board[i],lit=ok.includes(i)&&(w===1)===!!x;return`<button type="button" class="slot ${lit?'ok':''}" id="s${w}${i}" data-a="slot:${w}${i}" aria-label="${w?F.n:'Dein'} Teppich ${i+1}: ${f?.down?`verdeckte Karte${w?'':`, ${name(f.k)}`}`:f?`${name(f.k)}, Angriff ${K.atk(G.p[w],i)}, Leben ${f.h}`:'leer'}">${figure(w,i)}</button>`}).join('')}</div>`;
 const why=k&&!ok.length&&mine?(D[k][1]>me.e?` <b>Dafür fehlen dir ${D[k][1]-me.e} Häppchen.</b>`:' <b>Gerade gibt es kein Ziel.</b>'):'';
 $('app').innerHTML=`<div class="duel ${G.rule?'ruled':''}">${G.rule?`<p class="law">${law(G.rule,true)}</p>`:''}<div class="who">${img(F.k)}<b>${F.n}${run?` <i>Nr. ${S.e.n+1}</i>`:rnd?` <i>R${rnd+1}</i>`:''}</b><span class="life" id="l1">${img('heart')}${Math.max(0,op.life)}</span><span class="sp"></span><small class="pile" title="Handkarten"><i>${rear(1)}</i>Hand ${op.hand.length}</small><button data-a="quit" aria-label="Duell verlassen">Menü</button></div>${lanes(1)}${lanes(0)}
 <div class="who">${img('cat0')}<span class="life" id="l0">${img('heart')}${Math.max(0,me.life)}</span><span class="hap" title="Häppchen">${img('nigiri_0')}<span aria-label="${me.e} von ${me.max} Häppchen">${me.e}/${me.max}</span></span><span class="sp"></span><small class="pile" title="Karten im Deck" aria-label="${me.deck.length} Karten im Deck"><i>${rear(0)}</i>${me.deck.length}</small><button class="go ${skip?'skip':''}" data-a="end" ${mine?'':'disabled'}>${skip?'Aussetzen':'Angriff!'}</button></div>
 <div class="info" aria-live="polite"><p>${k&&hid?`<b>${name(k)} verdeckt.</b> ${D[k][1]>me.e?'Dir fehlt ein Häppchen, verdeckt reicht es. ':''}Bis zu deinem nächsten Zug zählt sie nicht mit, dann wird sie für 1 Häppchen aufgedeckt.`:k?`<b>${name(k)}.</b> ${K.text(k)}${why}`:note||(mine?'Du bist dran. Tipp eine Karte an.':`${F.n} überlegt …`)}</p>${k&&ok[0]===-1?'<button class="go" data-a="cast">Los!</button>':''}${k&&mine&&veil(k)&&D[k][1]<=me.e?`<button class="veil" data-a="veil">${hid?'Offen':'Verdeckt'}<br>für ${K.cost(k,!hid)}</button>`:''}${!k&&mine&&held>=0&&K.foldable(G,0,held)?`<button class="veil" data-a="fold:${held}">Umdrehen<br>+1 Häppchen</button>`:''}${!k&&mine&&held>9&&K.poke(G,0,held-10)?`<button class="veil" data-a="prod:${held-10}">Umdrehen<br>für 2</button>`:''}</div>
 <div class="hand">${me.hand.map((c,i)=>card(c,{a:'hand:'+i,cls:!mine||D[c][1]>me.e&&!veil(c)?'dim':D[c][1]>me.e?'veiled':'',x:`aria-pressed="${i===sel}"`})).join('')}</div></div>`;
 speak();document.querySelector('.hand').scrollLeft=sc;if(af)document.querySelector(`[data-a="${af}"]`)?.focus({preventScroll:true});
}
// Zahlen über den getroffenen Feldern
function bubbles(){let snd=0;for(const[t,w,,n]of G.ev||[])if(t==='face'&&n>=3&&G.p[w].life>0)quip(w?'ouch':'hit',.45);for(const[t,w,i,n]of G.ev||[]){const e=$(i<0?'l'+w:'s'+w+i),m={hit:['−'+n,''],face:['−'+n,''],heal:['+'+n,'h'],block:['Schild!','b'],zzz:['Zzz','b']}[t];if(t==='face')snd=2;else if(t==='hit')snd||=1;else if(t==='heal')tune([659,880]);if(!m||!e)continue;const b=document.createElement('span');b.className='num '+m[1];b.textContent=m[0];e.append(b)}
 if(snd)tone(snd>1?420:300,snd>1?110:170,.2,'square',.05);G.ev=[]}
const pace=n=>wait(calm?n*.7:n);
async function put(w,h,i,dn){G.ev=[];held=-1;if(h<0||dn){const k=h<0?G.p[h===-2?1-w:w].board[i]?.k:G.p[w].hand[h];if(!K.play(G,w,h,i,dn))return;tone(520,260,.12);sel=-1;note=h===-2?`${w?F.n+' dreht deine Figur':'Du drehst'} ${name(k)} um. Bis zum nächsten Zug zählt sie nicht mit.`:h<0?`${w?F.n+' dreht':'Du drehst'} ${name(k)} um und ${w?'bekommt':'bekommst'} 1 Häppchen.`:w?`${F.n} legt eine Karte verdeckt.`:`${name(k)} liegt verdeckt. Im nächsten Zug wird sie für 1 Häppchen aufgedeckt.`;return render()}
 const k=G.p[w].hand[h];if(!K.play(G,w,h,i))return;const shine=w&&D[k][0]==='F'&&F.foil.includes(k);shine?twinkle():tone(330,520,.09);note=w?`${F.n} spielt ${name(k)}${shine?' als Glitzerkarte':''}. ${K.text(k)}`:'';sel=-1;render();bubbles()}
async function assault(id){const w=G.who;busy=true;sel=held=-1;const calmly=K.rest(G,w);note=w?`${F.n} ${calmly?'setzt aus.':'greift an!'}`:calmly?'Du setzt aus.':'Angriff!';render();if(calmly){await pace(500);if(id!==match)return false}
 for(let i=0;i<3;i++){G.ev=[];const f=G.p[w].board[i],did=K.strike(G,w,i);if(!f)continue;if(!did&&!G.ev.length)continue;
  // erst der Sprung, dann der Treffer: das Bild davor bleibt stehen, bis die Figur ankommt
  if(did){const el=$('s'+w+i)?.querySelector('.fig');el?.classList.add('hop');await pace(190);if(id!==match)return false}
  render();bubbles();await pace(620);if(id!==match)return false;if(await ended())return false}
 K.drift(G,w);G.who=1-w;G.ev=[];K.begin(G);const flips=G.ev.filter(e=>e[0]==='flip'),dawn=G.ev[0]?.[0]==='face'||G.ev[1]?.[0]==='face'&&G.ev[0][0]==='plus';turned=flips.map(e=>e[1]+'-'+e[2]);note=flips.length?`${dawn?'Der Morgen graut! ':''}${w?'Du deckst':F.n+' deckt'} ${flips.map(e=>name(e[3])).join(' und ')} auf.`:dawn?'Der Morgen graut!':G.ev.some(e=>e[0]==='plus')?'Geduldige Pfote: ein Häppchen mehr!':'';render();turned=[];bubbles();if(flips.length)tone(260,620,.14);if(flips.length&&!w&&K.over(G)<0){await pace(1100);if(id!==match)return false}if(K.over(G)>=0){await pace(600);if(id!==match||await ended())return false}return true}
async function endTurn(){if(busy||G.who)return;const id=match;if(await assault(id))rival()}
async function rival(){const id=match;busy=true;render();quip('chat',.3);await pace(700);
 for(let m,c=0;id===match&&c<12&&(m=K.think(G,1,c?F.dizzy:F.dizzy/2));c++){await put(1,...m);await pace(1500);if(id!==match||await ended())return}
 if(id!==match||!await assault(id))return;busy=false;keep();render()}
function finish(){const won=K.over(G)===0;if(run)return dusk(won);
 const w=S.rs[rnd],first=won&&!w[foe],n=won?F.win:15,crown=first&&foe===4;match++;S.n+=n;if(won)w[foe]++;if(first)S.p++;if(crown){S.rs.push([0,0,0,0,0]);S.r=S.rs.length-1}S.g=null;offers();G=null;busy=false;save();tab='home';render();if(crown)return fete(n);
 won?tune([392,523,659,587,784,1047],.12):tune([392,370,349,330],.22);
 dialog(`${card(won?'party':'dark',{cls:'big small'})}<h2>${won?`${F.n} ist besiegt!`:'Ab ins Bett!'}</h2>${lastWord(won)}<p>${won?`Du bekommst ${n} Nüsse${first?' und einen Booster':''}.${first&&foe<4?` ${FOES[foe+1].n} wartet schon auf dich.`:''}`:`${F.n} gewinnt diese Nacht. ${n} Nüsse gibt es trotzdem.`}</p><div class="row mid"><button class="go" data-a="fight:${won&&foe<4?foe+1:foe}">${won&&foe<4?`Gegen ${FOES[foe+1].n}`:'Noch einmal'}</button><button data-a="shop">Zu den Boostern</button><button data-a="close">Zum Menü</button></div>`)}
// Ende eines Duells in der Endlosnacht
function dusk(won){match++;run=false;busy=false;const e=S.e,left=G.p[0].life;G=null;tab='night';
 if(won){e.n++;e.life=left+K.SNACK;e.s=null;S.n+=F.win;offers();save();render();tune([392,523,659,784],.1);const next=K.night(e.n,e.order);
  return dialog(`<h2>${F.n} schläft jetzt</h2>${lastWord(true)}<p>${e.n} Gegner geschafft, +${F.win} Nüsse. Mokka nascht und hat jetzt ${e.life} Leben.</p><p>Als Nächstes: ${next.n} mit ${next.life} Leben${next.rule?`, dazu ${law(next.rule)}: ${K.RULES[next.rule][1]}`:'.'}${e.n%5===0?' Ab jetzt sind alle stärker!':''}</p><div class="row mid"><button class="go" data-a="run">Weiter</button><button data-a="close">Pause</button></div>`)}
 const s=e.n;S.e=null;const rank=s>0&&(S.hi.length<10||s>S.hi[S.hi.length-1].s);newest=null;if(rank){newest={n:S.nm||'Namenlos',s};S.hi=[...S.hi,newest].sort((a,b)=>b.s-a.s).slice(0,10)}save();render();tune([392,370,349,330],.22);
 dialog(`${card('dark',{cls:'big small'})}<h2>Die Nacht ist vorbei</h2>${lastWord(false)}<p>${s?`Du hast ${s} Gegner geschafft${rank&&S.hi[0]===newest?', neuer Rekord!':'.'}`:`${F.n} war diesmal stärker.`}</p>${rank?`<label for="nm">Dein Name für die Bestenliste</label><input id="nm" maxlength="12" autocomplete="off" spellcheck="false" value="${esc(S.nm)}">`:''}<div class="row mid"><button class="go" data-a="${rank?'enter':'close'}">${rank?'Eintragen':'Zum Menü'}</button><button data-a="rerun">Noch eine Nacht</button></div>`)}
function sign(){const e=$('nm');if(!e||!newest)return;S.nm=e.value.trim().slice(0,12);newest.n=S.nm||'Namenlos';save()}

/* Große Mäusefeier nach dem ersten Sieg über Eddi in jeder Runde: Mäuse tanzen außen, die besiegten Gegner innen, in der Mitte Mokka und Krümel */
const ROSE='..rrr..|.rdrdr.|.rrdrr.|..rrr..|...a...|.a.a...|..aaa..|...a...|...a...';
function fete(nuts){const q=S.rs.length;
 dialog(`<h2>Hurra!</h2><canvas id="fete" width="128" height="96" role="img" aria-label="Mäuse und alle fünf Gegner tanzen um Mokka und Krümel und werfen Erdnüsse und Rosen"></canvas><p>Du hast die ganze Straße geschlagen${q>2?`, schon zum ${q-1}. Mal`:''}! Alle tanzen mit, sogar Eddi.</p>${nuts?lastWord(true):''}<p>${nuts?`Du bekommst ${nuts} Nüsse und einen Booster. `:''}Runde ${q} ist offen: Die Gegner sind stärker und jeder bringt eine Sonderregel mit, dafür gibt es mehr Nüsse.</p><button class="go" data-a="close">${second()?'Zweites Talent wählen':'Weiter'}</button>`);
 [[523,0],[523,.14],[659,.28],[784,.42],[659,.6],[784,.74],[1047,.9]].forEach(([f,w])=>{tone(f,f,.2,'square',.04,w);tone(f/2,f/2,.24,'triangle',.1,w)});
 for(let i=0;i<24;i++){const f=1300+Math.random()*1300;tone(f,f*1.3,.09,'triangle',.03,1+i*.12)}
 const c=$('fete'),x=c.getContext('2d'),t0=performance.now(),gifts=[];x.imageSmoothingEnabled=false;
 const disc=(a,y,rx,ry,f)=>{x.fillStyle=f;for(let j=-ry;j<ry;j++){const w=Math.round(rx*Math.sqrt(1-((j+.5)/ry)**2));x.fillRect(a-w,y+j,w*2,1)}};
 const put=(k,a,b,flip,z=1)=>{const m=cans[k],w=m.width*z,h=m.height*z;x.save();x.translate(Math.round(a),Math.round(b-h));if(flip)x.scale(-1,1);x.drawImage(m,-Math.round(w/2),0,w,h);x.restore()};
 const throwOne=at=>{const g=Math.random()*6.28;gifts.push({k:Math.random()<.5?'nut':'rose',a:64+Math.cos(g)*54,b:56+Math.sin(g)*33,x:64+Math.cos(g+1)*(20+Math.random()*24),y:60+Math.sin(g+1)*(9+Math.random()*16),at})};
 if(calm)for(let i=0;i<18;i++)throwOne(-9e9);
 const frame=now=>{if(!c.isConnected||!$('dlg').open)return;const w=calm?0:(now-t0)/1000,who=[],near=calm?1:1+1.5*Math.max(0,1-w/1.5)**2;
  if(!calm&&w>1.2&&gifts.length<60&&now-(gifts.at(-1)?.at||0)>140)throwOne(now);
  x.clearRect(0,0,128,96);disc(64,58,63,36,'#7c3428');disc(64,57,62,35,'#ff6b4a');disc(64,57,49,26,'#ffb39e');disc(64,57,47,24,'#ff6b4a');
  const add=(list,n,rx,ry,v)=>{for(let i=0;i<n;i++){const g=i/n*6.283+w*v;who.push({k:list[i%list.length],a:64+Math.cos(g)*rx*near,b:60+Math.sin(g)*ry*near,f:Math.sin(g)*v>0,j:Math.abs(Math.sin(w*9+i*1.7))*4})}};
  add(['mouse0','mouse1','mouse2','mouse3','mouse4'],15,55,31,.5);add(FOES.map(f=>f.k),5,37,20,-.55);
  const dance=m=>{x.fillStyle='#0004';x.fillRect(Math.round(m.a)-4,Math.round(m.b)-1,8,1);put(m.k,m.a,m.b-m.j,m.f)},fly=g=>{const p=Math.min(1,(now-g.at)/650);put(g.k,g.a+(g.x-g.a)*p,g.b+(g.y-g.b)*p-Math.sin(p*3.14)*22,p<.5)};
  who.sort((a,b)=>a.b-b.b);who.filter(m=>m.b<=62).forEach(dance);gifts.filter(g=>g.y<=62).forEach(fly);
  disc(58,68,14,2,'#0004');put('cat0',57,69-(calm?0:Math.max(0,Math.sin(w*6))*5),false,2);put('mouse0',78,69-(calm?0:Math.max(0,-Math.sin(w*6))*6),true,1.5);
  gifts.filter(g=>g.y>62).forEach(fly);who.filter(m=>m.b>62).forEach(dance);
  for(let i=0;i<26;i++){const p=(w*.35+i*.37)%1;x.fillStyle=['#ffd35c','#ff6b4a','#7fd4f7','#8fe08a'][i%4];x.fillRect(Math.round((i*29+Math.sin(w*2+i)*3+128)%128),Math.round(p*98-2),2,i%2?1:2)}
  if(!calm)requestAnimationFrame(frame)};requestAnimationFrame(frame)}

const ACT={
 tab(k){tab=k;pulled=null;tow=0;render();scrollTo(0,0)},sound(){S.snd=!S.snd;save();tone(500,800,.1);render()},help,close(){close();if(!G&&(!S.m||second()))talent()},choose:talent,draw(i){drawFate(+i)},fate(){if(omen?.drawn>=0)omen.done()},talent(k){if(!TALENT[k]||k===S.m||S.m&&!second())return;S.m?S.m2=k:S.m=k;save();tune([523,659,784,1047]);close();render()},shop(){close();ACT.tab('packs')},
 filter(k){filter=k;render()},look,
 add(k){if(toDeck(k)){S.d.push(k);save();tone(500,800,.08)}render();look(k)},rem(k){const i=S.d.indexOf(k);if(i>=0)S.d.splice(i,1);save();tone(500,300,.08);render();look(k)},
 back:k=>behind(k),peek(v){const[k,g]=v.split(':');behind(k,g==='1');document.querySelector('[data-a^="peek"]').focus()},
 buyback(v){const[k,g]=v.split(':'),[,p,q]=BACKS[k],o=S.b[k]||0,c=g==='1'?o?q-p:q:p;if(o>1||o&&g!=='1'||S.n<c)return;S.n-=c;S.b[k]=g==='1'?2:1;S.bk=k;save();g==='1'?twinkle():tune([523,659,784]);render();behind(k)},
 useback(k){if(!S.b[k])return;S.bk=k;save();tone(500,800,.1);render();behind(k)},
 backfoil(k){if(S.b[k]<2)return;S.b[k]=S.b[k]===2?3:2;save();S.b[k]===2?twinkle():tone(700,400,.1);render();behind(k);document.querySelector('.foilbtn').focus()},
 glint(k){if(!(k in S.f))return;S.f[k]=S.f[k]?0:1;save();S.f[k]?twinkle():tone(700,400,.1);render();look(k);document.querySelector('.foilbtn').focus()},
 // Auffüllen: K.fill mischt günstige und teure Karten und legt Mäuse zu Katzen
 fill(){close();const old=S.d.length;S.d=K.fill(S.d,own);const n=S.d.length-old,cheap=S.d.filter(k=>D[k][1]<3).length,figs=S.d.filter(k=>D[k][0]==='F').length;save();tune([523,659]);filter='deck';tab='cards';render();
  dialog(`${img('cat0')}<h2>${n===1?'Eine Karte':n+' Karten'} dazugelegt</h2><p>Dein Deck hat jetzt ${figs} Figuren und ${S.d.length-figs} andere Karten. Insgesamt kosten ${cheap} Karten höchstens 2 Häppchen, damit du früh etwas ausspielen kannst.</p><button class="go" data-a="close">Ansehen</button>`)},
 empty(){S.d=[];save();render()},
 rip:(v,e)=>nudge(e),next(){pulled=null;render();scrollTo(0,0);document.querySelector('.tow .pack')?.focus({preventScroll:true})},buy(){if(S.n<PRICE)return;S.n-=PRICE;S.p++;save();tone(988,1319,.15,'square',.04);tow=2;render();tow=1;document.querySelector('.stage').scrollIntoView({block:'nearest'});const el=document.querySelector('.tow');for(let i=1;i<6&&!calm;i++)setTimeout(()=>el.isConnected&&tone(170,120,.05,'triangle',.04),i*230);setTimeout(()=>el.isConnected&&[1700,2100].forEach((f,i)=>tone(f,f*1.2,.06,'square',.03,i*.09)),calm?0:1450)},flip(i){flip(+i)},flipall(){shownUp=shownUp.map(v=>v?1:2);pulled.some(p=>p.foil)?twinkle():tune([523,659,784]);render();shownUp=shownUp.map(()=>1)},done(){pulled=null;render()},
 deal(i){const o=S.o[i];if(!o||!spare(o.give))return;S.c[o.give]--;gain(o.get);S.o.splice(i,1);if(!S.o.length)offers();S.o=S.o.filter(o=>spare(o.give));save();tune([659,784,988]);render();look(o.get)},
 three(){const d=dupes().slice(0,3),miss=KEYS.filter(k=>!own(k));if(d.length<3||!miss.length)return;d.forEach(k=>S.c[k]--);const l=miss.filter(k=>rar(k)<3),k=pick(l.length&&Math.random()<.85?l:miss);gain(k);S.o=S.o.filter(o=>spare(o.give));save();tune([523,659,784,988,1319]);render();look(k)},
 fight(i){close();S.g?dialog(`<h2>Neues Duell?</h2><p>Dein Duell gegen ${FOES[S.g.f].n} läuft noch.</p><div class="row mid"><button class="go" data-a="resume">Fortsetzen</button><button data-a="fresh:${i}">Neu beginnen</button></div>`):fight(+i)},fresh(i){close();fight(+i)},resume(){close();resume()},run(){close();sneak()},enter(){sign();close();render()},rerun(){sign();close();sneak()},round(d){S.r=Math.max(0,Math.min(S.rs.length-1,S.r+ +d));save();render()},
 hand(i){sel=sel===+i?-1:+i;held=-1;note='';const c=G.p[0].hand[i];hid=!!c&&D[c][1]>G.p[0].e&&veil(c);tone(700,950,.05);render()},
 slot(v){const w=+v[0],i=+v[1],k=sel>=0?G.p[0].hand[sel]:null;
  if(k&&fits().includes(i)&&(D[k][0]==='X')===(w===1))return mine(sel,i,hid);
  const f=G.p[w].board[i];if(f){sel=-1;held=w?10+i:i;note=f.down?w?'Eine verdeckte Karte. Sie zählt gerade nicht mit.':`${name(f.k)} liegt verdeckt und zählt gerade nicht mit. Zu Beginn deines nächsten Zuges wird sie für 1 Häppchen aufgedeckt.`:`${name(f.k)}: Angriff ${K.atk(G.p[w],i)}, Leben ${f.h}. ${K.tired(G,f)?'Greift erst im nächsten Zug an. ':''}${f.sh?badge('shield')+'Schild: Fängt den nächsten Treffer ganz ab. ':''}${f.kw.map(q=>badge(q)+KW[q].join(': ')).join(' ')}`;if(!busy)render()}},
 veil(){if(sel<0)return;hid=!hid;tone(520,380,.07);render()},fold(i){mine(-1,+i,true)},prod(i){mine(-2,+i,true)},
 cast(){mine(sel,-1)},end:endTurn,
 quit(){dialog(`<h2>Pause</h2><p>${CHANCE()}</p><div class="row mid"><button class="go" data-a="close">Weiterspielen</button><button data-a="help">Regeln</button><button data-a="leave">Später fortsetzen</button><button data-a="give">Aufgeben</button></div>`)},
 leave(){close();match++;G=null;tab=run?'night':'home';run=false;render()},give(){close();if(run)return dusk(false);match++;G=null;S.g=null;save();tab='home';render();chirp(F.k);dialog(`<h2>Aufgegeben</h2>${lastWord(false)}<button class="go" data-a="close">Zum Menü</button>`)}
};
async function mine(h,i,dn){if(busy||G.who||h<0&&!dn)return;const id=match;await put(0,h,i,dn);if(K.over(G)>=0){busy=true;await pace(700);if(id!==match||await ended())return;busy=false;render()}keep()}
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b||b.disabled)return;const[a,v]=b.dataset.a.split(/:(.*)/);ACT[a]?.(v,e)});

(async()=>{
 const im=new Image();im.src=BOGEN;await im.decode();
 Object.entries(B).forEach(([k,[,,,w,h]],i)=>{const X=i%10*32,Y=(i/10|0)*20,c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(im,X,Y,w,h,0,0,w,h);
  // durchsichtigen Rand abschneiden, damit die Bilder die Karte füllen
  const d=g.getImageData(0,0,w,h).data;let a=w,b=h,q=0,r=0;for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(d[(y*w+x)*4+3]){a=Math.min(a,x);q=Math.max(q,x);b=Math.min(b,y);r=Math.max(r,y)}
  const o=document.createElement('canvas');o.width=q-a+1;o.height=r-b+1;o.getContext('2d').drawImage(c,-a,-b);pics[k]=o.toDataURL();cans[k]=o});
 {const c=document.createElement('canvas'),g=c.getContext('2d');c.width=7;c.height=9;ROSE.split('|').forEach((l,y)=>[...l].forEach((p,x)=>{if(p!=='.'){g.fillStyle={r:'#ff6b4a',d:'#d9342f',a:'#6fae3f'}[p];g.fillRect(x,y,1,1)}}));cans.rose=c}
 {const c=document.createElement('canvas'),g=c.getContext('2d');c.width=9;c.height=8;g.fillStyle='#fffaf0';'..xx.xx..|..xx.xx..|xx.....xx|xx.xxx.xx|..xxxxx..|.xxxxxxx.|.xxxxxxx.|..xx.xx..'.split('|').forEach((l,y)=>[...l].forEach((p,x)=>p==='x'&&g.fillRect(x,y,1,1)));pics.paw=c.toDataURL()}
 for(const w in SIGN){const c=document.createElement('canvas'),g=c.getContext('2d');c.width=c.height=9;g.fillStyle='#fff';SIGN[w].split('|').forEach((l,y)=>[...l].forEach((p,x)=>p==='x'&&g.fillRect(x,y,1,1)));pics['sg-'+w]=c.toDataURL()}
 render();if(!S.seen){S.seen=true;save();help()}else if(!S.m)talent();else if(second())fete()
})();
}
