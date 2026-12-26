// Oberfläche: Start, Booster, Sammlung mit Deckbau, Tauschbörse, Duell
{
const $=i=>document.getElementById(i),{D,KW,FOES,START,DECK}=K,KEYS=Object.keys(D),B=BILDER,name=k=>B[k][0],rar=k=>D[k][4];
const PRICE=40,PAGES=['Küche und Vorrat','Unterwegs','Sushi','Freunde','Fundstücke'],RAR=['','Häufig','Selten','Golden'],KIND={F:'Figur',X:'Streich gegen eine Figur',O:'Snack für deine Figur',Z:'Aktion'};
const wait=ms=>new Promise(r=>setTimeout(r,ms)),pick=a=>a[Math.random()*a.length|0],calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const pics={},cans={};

/* Spielstand in diesem Browser. c Sammlung, d Deck, n Erdnüsse, p Booster, rs Siege je Runde und Gegner, r gewählte Runde, o Tauschangebote, ox seit dem letzten Duell getauscht, snd Ton an, mu Musik an, g laufendes Duell, e laufende Endlosnacht, hi Bestenliste, nm Name, m und m2 Mokkas Talente, f Glitzerkarten (1 = eingeschaltet, 0 = gefunden, aber aus), b gekaufte Rückseiten (1 = einfach, 2 = Glitzer an, 3 = Glitzer gekauft, aber aus), bk benutzte Rückseite, fo gekaufte Farben, fc eigene Katze, fm eigene Maus, ds drei Decks (d ist immer das benutzte mit der Nummer di), dn ihre Namen, dq Tagesaufgaben, ap abgeholte Albumseiten, tp Pokale, pr entdeckte Paare, qz gelöste Rätsel, du laufendes Duell zu zweit, an wer das nächste Duell anfängt (0 = du), az dasselbe für zu zweit, la Sprache (de oder en), t letzte Chance bereit (1) oder verbraucht (0) */
// Bei jeder Änderung hochzählen
const VERSION='1.33',STAND='26.12.2026';
const SAVE='mokka-karten';
let S={c:{},d:[...START],n:0,p:2,rs:[[0,0,0,0,0]],r:0,o:[],snd:true,seen:false,g:null,m:null,m2:null,f:{},b:{mokka:1},bk:'mokka',t:1,e:null,hi:[],nm:'',ox:0,mu:1,fo:{},fc:'cat0',fm:'mouse0',ds:[[],[],[]],di:0,dn:['Deck 1','Deck 2','Deck 3'],dq:null,ap:{},tp:{},pr:{},qz:{},du:null,an:0,az:0,la:'de'};
for(const k of START)S.c[k]=(S.c[k]||0)+1;
try{const a=JSON.parse(localStorage.getItem(SAVE));if(a&&a.c){S={...S,...a};S.d=S.d.filter(k=>D[k]);if(a.w&&!a.rs)S.rs=[a.w];delete S.w;if(S.rs[S.rs.length-1][4])S.rs.push([0,0,0,0,0])}}catch(e){}
S.ds=S.ds.map(d=>d.filter(k=>D[k]));
const save=()=>{S.ds[S.di]=S.d;try{localStorage.setItem(SAVE,JSON.stringify(S))}catch(e){}};
// Mokkas Talente: eins am Anfang, ein zweites nach dem ersten Sieg über Eddi; sie gelten dauerhaft
const TALENT={life:['Dickes Fell','Du startest jedes Duell mit 2 Leben mehr.','ninth'],skip:['Geduldige Pfote','Wenn du aussetzt, hast du im nächsten Zug ein Häppchen mehr.','nigiri_0'],pack:['Glücksnase','In manchen Boostern steckt eine sechste Karte.','gift']},LUCKY=.2;
if(!TALENT[S.m])S.m=null;
const can=k=>S.m===k||S.m2===k,second=()=>S.rs.length>1&&!S.m2,wins=()=>S.rs[S.r]||(S.r=0,S.rs[0]);
const own=k=>S.c[k]||0,inDeck=k=>S.d.filter(x=>x===k).length,deckUse=k=>Math.max(inDeck(k),...S.ds.map((d,i)=>i===S.di?0:d.filter(x=>x===k).length)),spare=k=>Math.max(0,own(k)-Math.max(1,deckUse(k))),got=()=>KEYS.filter(own).length;

let ac;
function tone(a,b,d,type='triangle',v=.1,w=0){if(!S.snd)return;try{ac??=new AudioContext();ac.resume();const o=ac.createOscillator(),g=ac.createGain(),n=ac.currentTime+w;o.type=type;o.frequency.setValueAtTime(a,n);o.frequency.exponentialRampToValueAtTime(b,n+d);g.gain.setValueAtTime(v,n);g.gain.exponentialRampToValueAtTime(.001,n+d);o.connect(g).connect(ac.destination);o.start(n);o.stop(n+d)}catch(e){}}
const tune=(a,s=.09)=>a.forEach((f,i)=>tone(f,f*1.01,.2,'triangle',.1,i*s));

/* Letzte Chance: fällst du auf null, ziehst du eine von drei Tarotkarten. Eine rettet dich mit neun Leben. Das geht nur einmal überhaupt; erst eine Tarotkarte aus einem Booster lädt die Chance wieder auf, mehr als eine lässt sich nicht ansparen */
const CHANCE=()=>T`Letzte Chance: ${S.t?T('bereit'):T('verbraucht')}`,FATE={life:'Das neunte Leben',bowl:'Der leere Napf',broom:'Der Besen'},NINE=9;
let omen=null; // deal gemischte Karten, drawn gezogene (-1 = noch keine), done löst das Warten auf
function tarot(){return new Promise(done=>{omen={deal:K.mix(Object.keys(FATE)),drawn:-1,at:performance.now(),done};band();
 dialog(`<h2 id="tH">${T`Letzte Chance`}</h2><p id="tP">${T`Zieh eine Karte. Eine schenkt dir ${NINE} Leben, zwei besiegeln dein Schicksal.`}</p><div class="tarot">${[0,1,2].map(i=>`<button type="button" data-a="draw:${i}" aria-label="${T`Verdeckte Karte ${i+1}`}"><img src="${TAROT.back}" alt=""><span></span></button>`).join('')}</div><button class="go" id="tB" data-a="fate" style="visibility:hidden">${T`Weiter`}</button>`);
 [220,262,311,370].forEach((f,k)=>tone(f,f*1.01,.9,'sine',.08,.35+k*.22));tone(110,108,1.8,'triangle',.1,.35)})}
function unveil(i){const b=document.querySelectorAll('.tarot button')[i],k=omen?.deal[i];if(!b||!k)return;b.classList.add('turn');
 setTimeout(()=>{b.firstChild.src=TAROT[k];b.lastChild.textContent=FATE[k];b.setAttribute('aria-label',FATE[k]);b.classList.remove('turn');b.classList.add(i===omen?.drawn?'mine':'other')},170)}
function drawFate(i){if(!omen||omen.drawn>=0||performance.now()-omen.at<700)return; // kurz gesperrt gegen versehentliches Tippen
 omen.drawn=i;const won=omen.deal[i]==='life',me=omen;document.querySelectorAll('.tarot button').forEach(b=>b.disabled=true);unveil(i);
 setTimeout(()=>{if(omen===me)[0,1,2].forEach(j=>j!==i&&unveil(j))},900);
 $('tH').textContent=won?T('Glück gehabt!'):T('Pech gehabt!');$('tP').textContent=`${FATE[omen.deal[i]]}: ${won?T`Du bekommst ${NINE} Leben und spielst weiter!`:T('Dein Schicksal ist besiegelt.')}`;
 const b=$('tB');b.textContent=won?T('Weiterspielen'):T('Schicksal annehmen');b.style.visibility='';b.focus();
 if(won)[523,659,784,1047,1319].forEach((f,k)=>tone(f,f*1.01,.24,'triangle',.11,.2+k*.09));else[311,294,277,233].forEach((f,k)=>tone(f,f*.99,.4,'triangle',.11,.2+k*.28))}
// Ist das Duell vorbei? Vorher kommen die Tarotkarten, falls die Chance noch bereit ist. Verbraucht wird sie sofort, damit Neuladen sie nicht zurückbringt
async function ended(){
 if(K.over(G)<0)return false;const me=G.p[0];
 if(me.life<=0&&!me.tarot&&S.t&&!duo&&quiz<0){me.tarot=true;S.t=0;save();await tarot();const won=omen.deal[omen.drawn]==='life';omen=null;close();if(won){me.life=NINE;note=T('Das neunte Leben! Weiter geht’s.');G.ev=[['heal',0,-1,NINE]];jot(0,T('Letzte Chance'));render();bubbles();await pace(700);return false}}
 finish();return true}
$('dlg').addEventListener('cancel',e=>(omen||shade||swapSel)&&e.preventDefault());$('dlg').addEventListener('close',()=>(omen||shade||swapSel)&&$('dlg').showModal());

/* Eigene Tiere: Die gewählte Katze und Maus stehen überall dort, wo du selbst gemeint bist, als Bilder „me“ und „pal“. Karten bleiben, wie sie sind. Mokka und Krümel gehören dir von Anfang an */
const PETS={cat:[0,1,2,3,4].map(i=>'cat'+i),mouse:[0,1,2,3,4].map(i=>'mouse'+i)},PETPRICE={cat:150,mouse:100},NATURE={cat0:'Mokka kommt nachts an keinem Kühlschrank vorbei.',cat1:'Lakritz mag kein Süßes.',cat2:'Mango schläft nur da, wo die Sonne hinscheint.',cat3:'Flocke friert schon beim Gedanken an Schnee.',cat4:'Praline versteckt Leckerbissen und vergisst dann, wo.',mouse0:'Krümel hinterlässt überall Spuren.',mouse1:'Nelke muss bei jedem Gewürz niesen.',mouse2:'Mochi klebt an allen, die Kekse haben.',mouse3:'Mohn schläft überall ein, sogar beim Kauen.',mouse4:'Himbeere wird bei jedem Kompliment rot.'},hasPet=k=>k==='cat0'||k==='mouse0'||!!S.fo[k];
if(!PETS.cat.includes(S.fc)||!hasPet(S.fc))S.fc='cat0';if(!PETS.mouse.includes(S.fm)||!hasPet(S.fm))S.fm='mouse0';
const myCat=()=>name(S.fc),myMouse=()=>name(S.fm);
function groom(){pics.me=pics[S.fc];cans.me=cans[S.fc];pics.pal=pics[S.fm];cans.pal=cans[S.fm]}
const petKind=k=>k.replace(/\d/,''),petColor=k=>B[k][1].split(T('Farbe '))[1],worn=k=>k===S.fc||k===S.fm;
// Schild über allem, was dir noch nicht gehört: Preis in Erdnüssen, golden, sobald du es dir leisten kannst. Bei den Albumrückseiten steht dort, wie voll die Seite ist
const priceTag=p=>`<span class="price ${S.n<p?'':'can'}">${img('nut')}${p}</span>`,pageTag=i=>{const[h,a]=pageGot(i);return`<span class="price ${h===a?'can':''}">${icon('book')}${h}/${a}</span>`};
const petTile=k=>{const w=worn(k),o=hasPet(k),s=w?T('dabei'):o?T('auswählen'):nuts(PETPRICE[petKind(k)]);return`<div class="tile"><button type="button" class="pet ${w?'on':''} ${o?'':'shut'}" data-a="pet:${k}" aria-pressed="${w}" aria-label="${T`${name(k)}, Farbe ${petColor(k)}, ${s}`}">${img(k)}${o?'':priceTag(PETPRICE[petKind(k)])}</button><b>${name(k)}</b>${o?`<small>${s}</small>`:''}</div>`};
function petBuy(k){const p=PETPRICE[petKind(k)];dialog(`<div class="pet show">${img(k)}</div><h2>${name(k)}</h2><p>${T`${name(k)} und ${name(petKind(k)+0)} sind Geschwister.`} ${NATURE[k]}</p>${S.n<p?`<p class="lead">${T`Dir fehlen ${nuts(p-S.n)}. Die bekommst du für Duelle.`}</p>`:''}<div class="row mid"><button class="go" data-a="buypet:${k}" ${S.n<p?'disabled':''}>${T`Kaufen für ${nuts(p)}`}</button><button data-a="close">${T`Zurück`}</button></div>`)}

/* Bausteine */
const img=(k,alt='')=>`<img src="${pics[k]}" alt="${alt}">`;
// Glitzer ist nur Aussehen. Eigene Karten stehen in S.f, die der Gegner in F.foil. o.foil erzwingt an oder aus, sonst zählt der Schalter im Kartenmenü
const SHINY=.04,shiny=()=>KEYS.filter(k=>k in S.f),lit=(k,o={})=>o.foil??(!o.hide&&!!S.f[k]);
// Kleine Zeichen für die Fähigkeiten, 9×9 Punkte. Der Name steht darunter, die Erklärung kommt beim Antippen
const SIGN={roll:'..xxxxx..|.x.....x.|x..xxx..x|x.x...x.x|x.x.x.x.x|x.x..xx.x|x..x....x|.x..xxxx.|..x......',slip:'x...x....|xx..xx...|.xx..xx..|..xx..xx.|...xx..xx|..xx..xx.|.xx..xx..|xx..xx...|x...x....',wander:'.........|..x...x..|.xx...xx.|xxxxxxxxx|xxxxxxxxx|.xx...xx.|..x...x..|.........|.........',tangle:'xxxxxx...|....x....|...x.....|..x......|xxxxxx...|.....xxxx|.......x.|......x..|.....xxxx',shield:'xxxxxxxxx|x...xxxxx|x...xxxxx|x...xxxxx|xxxxx...x|xxxxx...x|.xxxx..x.|..xxxxx..|....x....',spiky:'....x....|.x..x..x.|..xxxxx..|..xxxxx..|xxxxxxxxx|..xxxxx..|..xxxxx..|.x..x..x.|....x....',cuddle:'.........|.xx...xx.|xxxx.xxxx|xxxxxxxxx|xxxxxxxxx|.xxxxxxx.|..xxxxx..|...xxx...|....x....'};
// Bunte Bildchen für das Pausenmenü, 11×11 Punkte: w hell, g gold, r rot, d dunkel, b blau, n braun
const INK={w:'#fffaf0',g:'#ffd35c',r:'#ff6b4a',d:'#2b1a08',b:'#7fd4f7',n:'#a9682a',u:'#5a4a94',s:'#a9b4c2',v:'#6fae3f'},ICON={
 play:'..ww.......|..wwww.....|..wwwwww...|..wwwwwww..|..wwwwwwww.|..wwwwwwwww|..wwwwwwww.|..wwwwwww..|..wwwwww...|..wwww.....|..ww.......',
 book:'...........|.wwww.wwww.|wwwwwrwwwww|wnnwwrwwnnw|wwwwwrwwwww|wnnnwrwnnnw|wwwwwrwwwww|wnnwwrwnnnw|wwwwwrwwwww|bbbbbrbbbbb|.bbbb.bbbb.',
 sound:'....w......|...ww...g..|..www....g.|wwwww.g..g.|wwwww..g..g|wwwww..g..g|wwwww..g..g|wwwww.g..g.|..www....g.|...ww...g..|....w......',
 nosong:'....w......|...ww......|..www......|wwwww......|wwwww..g...|wwwww...g..|wwwww..g...|wwwww......|..www......|...ww......|....w......',
 mute:'....w......|...ww......|..www......|wwwww.r...r|wwwww..r.r.|wwwww...r..|wwwww..r.r.|wwwww.r...r|..www......|...ww......|....w......',
 moon:'...ggg.....|..ggg....w.|.ggg.......|ggg.....b..|ggg....bbb.|ggg.....b..|ggg........|gggg.....g.|.ggggg.ggg.|..ggggggg..|....ggg....',
 list:'wwwwwwwww..|w.......w..|wg.nnnn.w..|w.......w..|wg.nnnn.w..|w.......w..|w..nnnn.w.g|w.......wg.|w..nnngwg..|w......g...|wwwwwwwww..',
 puzzle:'...bbb.....|...bbb.....|bbbbbbbrrr.|bbbbbbbrrr.|bbbbbbrrrrr|bbbbbbrrrrr|bbbbbbbrrr.|ggg.ggwwww.|gggggggwww.|ggggggwwww.|ggggggwwww.',
 pals:'.r......b..|rrr....bbb.|rrr....bbb.|.r......b..|rrr....bbb.|rrrr..bbbb.|rrrrggbbbb.|rrr.gg.bbb.|rrr....bbb.|r.r....b.b.|r.r....b.b.',
 pokal:'.ggggggggg.|gggggggwggg|g.gggggwg.g|g.gggggwg.g|gg.gggggg.g|.ggggggggg.|...ggggg...|.....g.....|.....g.....|...nnnnn...|..nnnnnnn..',
 cards:'...........|.....wwwww.|.....w...w.|.wwwwwwb.w.|.w....w.bw.|.w.rr.w..w.|.w.rr.w..w.|.w....wwww.|.w....w....|.wwwwww....|...........',
 stack:'...........|..ggggggg..|..guuuuug..|..guuuuug..|..guugugg..|..guuuuug..|..guuuuug..|..ggggggg..|..wwwwwww..|..ggggggg..|..wwwwwww..',
 grave:'...sssss...|..sssssss..|.sssssssss.|.ssssdssss.|.sssdddsss.|.ssssdssss.|.ssssdssss.|.sssssssss.|.sssssssss.|vsssssssssv|vvvvvvvvvvv',
 scroll:'.wwwwwwwww.|wwwwwwwwwww|wnwwwwwwwnw|.wwwwwwwww.|.wnnnnnnww.|.wwwwwwwww.|.wnnnnnwww.|.wwwwwwwww.|wnwnnnnwwnw|wwwwwwwwwww|.wwwwwwwww.',
 again:'...wwwww.w.|..w.....ww.|.w.....www.|w..........|w..........|w.........w|w.........w|.........w.|.w.......w.|..w.....w..|...wwwww...',
 flag:'.n.........|.nwww......|.nwwwwwwww.|.nwwwwwwwww|.nwwwwwwwww|.nwwwwwwwww|.n...wwwww.|.n.........|.n.........|.n.........|nnn........'};
// Flaggen für den Sprachknopf, 15×9 Punkte. Gezeigt wird die Sprache, zu der man wechselt
const FLAG={de:[...Array(3).fill('d'.repeat(15)),...Array(3).fill('r'.repeat(15)),...Array(3).fill('g'.repeat(15))].join('|'),en:'rwwbbwrrrwbbwwr|wrwwbwrrrwbwwrw|bwrwwwrrrwwwrwb|wwwwwwrrrwwwwww|rrrrrrrrrrrrrrr|wwwwwwrrrwwwwww|bwrwwwrrrwwwrwb|wrwwbwrrrwbwwrw|rwwbbwrrrwbbwwr'},DYE={d:'#1a1a1a',r:'#d8232f',g:'#ffcc2e',w:'#fff',b:'#24408e'};
const speech=()=>{T.set(S.la==='en');document.documentElement.lang=S.la},toggle=()=>S.la==='en'?'de':'en';
const icon=k=>`<img class="ic" src="${pics['ic-'+k]}" alt="">`,pauseRow=(a,k,t,c='')=>`<button class="${c}" data-a="${a}">${icon(k)}<span>${t}</span></button>`;
const badge=w=>`<img class="sg s-${w}" src="${pics['sg-'+w]}" alt="${KW[w][0]}" title="${KW[w][0]}">`,signs=l=>l.length?`<span class="sgs">${l.map(badge).join('')}</span>`:'',skills=k=>(D[k][5]||'').split(' ').filter(Boolean);
function card(k,o={}){const[t,c,a,h]=D[k],tag=o.a?'button':'div';
 return`<${tag} class="card ${t} r${rar(k)} ${lit(k,o)?'foil':''} ${o.cls||''}" ${o.a?`data-a="${o.a}" type="button"`:''} ${o.x||''} aria-label="${o.hide?T('Noch nicht gefunden'):T`${name(k)}${lit(k,o)?T(', Glitzerkarte'):''}, kostet ${c}${t==='F'?T`, Angriff ${a}, Leben ${h}`:''}`}"><span class="co">${o.hide?'?':c}</span><span class="in"><span class="art">${img(k)}${o.hide?'':signs(skills(k))}</span><span class="nm">${o.hide?'???':name(k)}</span><span class="st">${t==='F'?`<span>${img('paw')}${o.hide?'?':a}</span><span>${o.hide?'?':h}${img('heart')}</span>`:`<i>${{X:T('Streich'),O:T('Snack'),Z:T('Aktion')}[t]}</i>`}</span></span>${o.n?`<span class="n">${o.n}</span>`:''}</${tag}>`}
// Rückseiten: [Name, Preis, Preis samt Glitzer, Albumseite]. Die mit Albumseite gibt es nur, wenn diese voll ist, dort zählt nur der Glitzeraufpreis. Glitzer lässt sich erst dazukaufen, wenn man die einfache hat. Die Schlüssel der Gegner sind ihre Figuren; Tarot ist mit Abstand am teuersten
const BACKS={mokka:['Mokka',0,120],friend2:['Dotter',80,160],hero3:['Klee',100,200],hero2:['Pfeffer',120,240],hero1:['Safran',140,280],eddi:['Eddi',160,320],tarot:['Tarot',500,900],page0:['Küche',100,200,0],page1:['Unterwegs',100,200,1],page2:['Sushi',100,200,2],page3:['Freunde',100,200,3],page4:['Fundstück',100,200,4]},PAGEBACK={mokka:'me',page0:'soup',page1:'mower',page2:'super',page3:'friend1',page4:'nut'};
if(!BACKS[S.bk]||!S.b[S.bk])S.bk='mokka';
const motif=(k,gl)=>`<span class="bk b-${k} ${gl?'gl':''}">${k==='tarot'?`<img src="${TAROT.back}" alt="">`:img(PAGEBACK[k]||k)}</span>`;
// Rückseite einer Seite im Duell: w = 1 Gegner, sonst die eigene. Ab Runde 2 und ab dem sechsten Gegner der Endlosnacht glitzern auch die der Gegner
const rear=w=>duo?(w?1-duo.seat:duo.seat)?motif('pal'):motif(S.bk,S.b[S.bk]===2):w?motif(F.k,run?S.e.n>4:rnd>0):motif(S.bk,S.b[S.bk]===2);
const back=(a,i)=>`<button type="button" class="card back" data-a="${a}" aria-label="${T`Verdeckte Karte ${i+1}`}"><span class="in">${rear(0)}</span></button>`;
const nuts=n=>T`${n} Nüsse`;
// Rückseiten im Kartenmenü ansehen, kaufen und benutzen
const shelf=()=>Object.entries(BACKS).map(([k,[n,p]])=>`<div class="tile"><button type="button" class="card back ${S.b[k]?'':'shut'}" data-a="back:${k}" aria-label="${T`Rückseite ${n}${S.bk===k?T(', in Benutzung'):S.b[k]?T(', gekauft'):BACKS[k].length>3?T(', für eine volle Albumseite'):`, ${nuts(p)}`}`}"><span class="in">${motif(k,S.b[k]===2)}</span>${S.bk===k?`<span class="n">${T('an')}</span>`:''}${S.b[k]?'':BACKS[k].length>3?pageTag(BACKS[k][3]):priceTag(p)}</button><b>${n}</b>${S.b[k]||BACKS[k].length>3?`<small>${S.bk===k?T('in Benutzung'):S.b[k]?T('gekauft'):T('Album')}</small>`:''}</div>`).join('');
function behind(k,gl){const[n,p,q,page]=BACKS[k],o=S.b[k]||0,show=gl??o===2,buy=(l,c,a)=>`<button class="${a?'foilbtn':'gold'}" data-a="buyback:${k}:${a}" ${S.n<c?'disabled':''}>${T`${l} für ${nuts(c)}`}</button>`;
 dialog(`<div class="card back big"><span class="in">${motif(k,show)}</span></div><h2>${T`Rückseite ${n}`}</h2><p>${T`${k==='mokka'?T('Deine Rückseite von Anfang an.'):k==='tarot'?T('Geheimnisvoll wie die letzte Chance. Das teuerste Motiv von allen.'):page>=0?T`${o?T('Deine Belohnung'):T('Die Belohnung')} für die volle Albumseite „${PAGES[page]}“.`:T`So sehen die Karten von ${n} hinten aus.`} Nur das Aussehen ändert sich.`}</p>
 ${o>1?'':`<button data-a="peek:${k}:${show?0:1}">${show?T('Ohne Glitzer ansehen'):T('In Glitzer ansehen')}</button>`}<div class="row mid">${o?o<2?buy(T('Glitzer dazu'),q-p,1):'':page>=0?'':buy(T('Kaufen'),p,0)}</div>${o||page>=0?'':`<p class="lead">${T`Danach kannst du Glitzer für ${nuts(q-p)} dazukaufen.`}</p>`}${o<2&&(o||!(page>=0))&&S.n<(o?q-p:p)?`<p class="lead">${T`Dir fehlen ${(o?q-p:p)-S.n} Nüsse. Die bekommst du für Duelle.`}</p>`:''}
 ${o>1?`<button class="foilbtn" role="switch" aria-checked="${o===2}" data-a="backfoil:${k}"><i></i>${T`Glitzer ist ${o===2?T('an'):T('aus')}`}</button>`:''}<div class="row mid">${o&&S.bk!==k?`<button class="gold" data-a="useback:${k}">${T`Benutzen`}</button>`:''}<button class="go" data-a="close">${T`Fertig`}</button></div>`)}
let tab='home',filter='all',pulled=null,shownUp=[],charged=false;
function dialog(html){$('box').innerHTML=html;if(!$('dlg').open)$('dlg').showModal();$('dlg').scrollTop=0}
const close=()=>$('dlg').open&&$('dlg').close();

// Welche Musik gerade passt: im Duell die des Gegners, in höheren Runden etwas schneller, sonst die Menümusik. Bei der letzten Chance ist es still
const band=()=>window.MUSIK?.set(!S.snd||!S.mu||omen?null:G?duo?duo.song:F.k:'menu',{speed:G&&!duo&&quiz<0?1+Math.min(5,run?S.e.n/5|0:rnd)*.04:1,wait:G?.4:1.6});
const volume=()=>!S.snd?[T('Ton'),T('aus')]:S.mu?[T('Ton'),T('an')]:[T('Ohne'),T('Musik')];
const SUBS=['pets','goals','riddles','duo','cabinet'];
function render(){
 band();
 if(G)return drawDuel();
 daily();review();
 const f=document.activeElement?.dataset?.a;
 $('app').innerHTML=`<header><h1>${T`Mitternachtssnack`}<small>${T`Kartenduell by Lizzy`}</small></h1><span class="nuts" title="${T`Erdnüsse`}">${img('nut')}<span aria-label="${T`${S.n} Erdnüsse`}">${S.n}</span></span><button data-a="sound" aria-label="${T`${volume().join(' ')}, umschalten`}">${volume().join('<br>')}</button><button class="lang" data-a="lang" lang="${toggle()}" aria-label="${S.la==='en'?'Auf Deutsch umschalten':'Switch to English'}" title="${S.la==='en'?'Deutsch':'English'}"><img src="${pics['fl-'+toggle()]}" alt=""></button><button data-a="help" aria-label="${T`Spielregeln`}">?</button></header><main>${VIEW[tab]()}</main><nav aria-label="${T`Bereiche`}">${[['home',T('Duell')],['night',T('Endlos')],['packs',T('Booster')+(S.p?` (${S.p})`:'')],['cards',T('Karten')],['trade',T('Tauschen')]].map(([k,n])=>`<button data-a="tab:${k}" ${tab===k||k==='home'&&SUBS.includes(tab)?'aria-current="page"':''}>${n}</button>`).join('')}</nav>`;
 $('app').querySelector('header button').style.cssText='font-size:15px;line-height:.85';
 if(f)document.querySelector(`[data-a="${f}"]`)?.focus({preventScroll:true});
}
const open=i=>i===0||wins()[i-1]>0;
// Krümel zieht jeden gekauften Booster an einer Schnur ins Bild und bleibt daneben sitzen, bis er aufgerissen wird. tow: 0 nicht da, 1 sitzt da, 2 zieht gerade
let tow=0;
const packet=(x='')=>`<button class="pack" ${x}><span class="glow"></span><span class="peek"><i>${rear(0)}</i><i>${rear(0)}</i><i>${rear(0)}</i></span><span class="bag"><b>${T`Mitternachts-`}<br>snack</b>${img('super')}<span>${T`5 Karten`}</span></span><span class="lid"></span></button>`;
// Eddis Kühltruhe nimmt drei gleiche Karten einer Sorte. kinds: Sorten mit drei übrigen, die häufigste zuerst; sort blättert durch
let sort=0;
const kinds=()=>KEYS.filter(k=>spare(k)>2).sort((a,b)=>spare(b)-spare(a)),kind=()=>{const l=kinds();return l[sort%(l.length||1)]};
function chest(){const l=kinds(),k=kind(),full=got()===KEYS.length,by=`<div class="by">${img('eddi')}<b>${T`Eddi`}</b><small>${T`Kühltruhe`}</small></div>`,why=T('Eddi tauscht drei gleiche Karten einer Sorte gegen eine, die dir noch fehlt.');
 if(full||!k)return`<div class="trade chest">${by}<p>${why} ${full?T('Du hast schon alle!'):T('Gerade hast du von keiner Sorte drei übrig. Eine behältst du immer, und Karten im Deck sind sicher.')}</p></div>`;
 return`<div class="trade deal"><p>${why}</p>${by}<div>${T`Du gibst${card(k,{a:'look:'+k,n:'3×'})}`}</div><b>→</b><div>${T`Du bekommst`}<span class="card riddle"><span class="in">?</span></span></div><div class="row"><button class="go" data-a="three">${T`Drei gegen eine`}</button>${l.length>1?'<button data-a="other">'+T('Andere Sorte')+'</button>':''}</div></div>`}
const VIEW={
 home:()=>`<section class="hero"><h2>${T`Drei Teppiche, zwanzig Karten`}</h2><div class="fan">${card(S.fm)}${card(S.fc)}${card('super')}</div>${S.g?`<button class="go" data-a="resume">${T`Duell gegen ${FOES[S.g.f].n} fortsetzen`}</button>`:second()?'<button class="go" data-a="choose">'+T('Zweites Talent wählen')+'</button>':S.p?`<button class="go" data-a="tab:packs">${T`${S.p} Booster öffnen`}</button>`:`<button class="go" data-a="fight:${nextFoe()}">${T`Gegen ${FOES[nextFoe()].n} spielen`}</button>`}<small class="version">Version ${VERSION} · ${STAND}</small></section>
 <div class="perks">${[S.m,S.m2].filter(k=>TALENT[k]).map(k=>`<button data-a="perk:${k}">${img(TALENT[k][2])}<span><small>${T`Talent`}</small>${TALENT[k][0]}</span></button>`).join('')}<button data-a="perk:chance" class="${S.t?'':'spent'}">${img('tarot')}<span><small>${T`Letzte Chance`}</small>${S.t?T('bereit'):T('verbraucht')}</span></button><button data-a="tab:pets">${img('me')}<span><small>${T`Tiere`}</small>${T`Farben`}</span></button></div>${!S.m||second()?`<button class="gold" data-a="choose">${T`${S.m?T('Zweites'):T('Erstes')} Talent wählen`}</button>`:''}
 <div class="modes">${[['goals','list',T('Aufgaben'),ripe()],['riddles','puzzle',T('Rätsel'),0],['duo','pals',T('Zu zweit'),0],['cabinet','pokal',T('Vitrine'),PAGES.filter((p,i)=>pageDone(i)&&!S.ap[i]).length]].map(([k,i,n,c])=>`<button data-a="tab:${k}">${icon(i)}<span>${n}</span>${c?`<b aria-label="${T`${c} abholbereit`}">${c}</b>`:''}</button>`).join('')}</div>
 <div class="row"><h2 class="gr">${S.rs.length>1?T`Runde ${S.r+1}`:T('Gegner')}</h2>${S.rs.length>1?`<button data-a="round:-1" ${S.r?'':'disabled'} aria-label="${T`Leichtere Runde`}">‹<span class="lg"> ${T`Leichter`}</span></button><button data-a="round:1" ${S.r<S.rs.length-1?'':'disabled'} aria-label="${T`Schwerere Runde`}"><span class="lg">${T`Schwerer`} </span>›</button>`:''}</div><div class="foes">${FOES.map((_,i)=>K.boss(i,S.r)).map((f,i)=>open(i)?`<button data-a="fight:${i}">${img(f.k)}<span><b>${f.n}</b><small>${f.say}</small></span><em>${wins()[i]?wins()[i]+(wins()[i]===1?T(' Sieg'):T(' Siege')):T('neu')}<br>${T`+${f.win} Nüsse`}</em></button>`:`<button disabled>${img(f.k)}<span><b>${f.n}</b><small>${T`Besiege zuerst ${FOES[i-1].n}.`}</small></span><em></em></button>`).join('')}</div>`,
 night:()=>`<section class="hero night"><h2>${T`Endlosnacht`}</h2><div class="queue">${(S.e?[0,1,2].map(j=>K.night(S.e.n+j,S.e.order)):[0,1,2].map(j=>K.night(j,[]))).map((f,j)=>`<div>${img(f.k)}<b>${f.n}</b><small>${T`${f.life} Leben`}</small></div>`).join('<span>›</span>')}</div><p>${S.e?T`Gegner ${S.e.n+1} wartet. ${myCat()} hat ${S.e.s?Math.max(0,S.e.s.p[0].life):S.e.life} Leben.${S.e.s?.rule?`<br>${law(S.e.s.rule,true)}`:''}`:T('Ein Gegner nach dem anderen, und deine Leben nimmst du mit. Wie viele schaffst du in einer Nacht?')}</p><button class="go" data-a="run">${S.e?T('Weiter durch die Nacht'):T('Losschleichen')}</button></section>
 <p class="lead">${T`Nach jedem Sieg gibt es ${K.SNACK} Leben als Mitternachtssnack und Nüsse, bei jedem Gegner etwas mehr. Nach je fünf Gegnern werden alle stärker, und manche Duelle haben eine Sonderregel. Du kannst jederzeit Pause machen und zwischen den Duellen dein Deck ändern.`}</p>
 <h2>${T`Bestenliste`}</h2>${S.hi.length?`<ol class="best">${S.hi.map((h,i)=>`<li class="${h===newest?'me':''}"><span>${i+1}.</span><span>${esc(h.n)}</span><b>${T`${h.s} Gegner`}</b></li>`).join('')}</ol>`:'<p class="lead">'+T('Noch keine Einträge. Die erste Nacht gehört dir!')+'</p>'}`,
 packs:()=>pulled?`<h2>${pulled.length>5?T('Glücksnase! Sechs Karten'):shownUp.every(Boolean)?T('Dein Fang'):T('Tipp die Karten an')}</h2><div class="pull">${pulled.map((p,i)=>shownUp[i]?card(p.k,{a:'look:'+p.k,foil:!!p.foil,n:p.foil?T('Glitzer!'):p.neu?T('neu'):'',cls:shownUp[i]===2?'pop':''}):back('flip:'+i,i)).join('')}</div>${charged&&shownUp[pulled.findIndex(p=>p.k==='tarot')]?`<div class="talent">${img('tarot')}<p><b>${T`Tarotkarte gezogen!`}</b><br>${T`Deine letzte Chance ist wieder aufgeladen.`}</p></div>`:''}<div class="row mid">${shownUp.every(Boolean)?`${S.p?'<button class="go" data-a="next">'+T('Nächster Booster')+'</button>':''}<button data-a="done">${T`Fertig`}</button>`:'<button class="gold" data-a="flipall">'+T('Alle aufdecken')+'</button>'}</div>`
 :`<div class="packs"><h2>${S.p?T`Du hast ${S.p} Booster`:T('Keine Booster mehr')}</h2>${S.p?`<div class="stage">${tow===2&&S.p>1?`<div class="under" aria-hidden="true">${packet('tabindex="-1" disabled')}</div>`:''}<div class="tow ${tow===2?'pulls':''}">${packet(`data-a="rip" aria-label="${T`Booster aufreißen: darüber wischen oder Eingabetaste drücken`}"`)}${tow?`<i class="cord"></i><span class="tug">${img('pal',myMouse())}</span>`:''}</div></div><p class="swipe" aria-hidden="true">${T`Zum Aufreißen darüber wischen`}</p>`:'<div class="stage"><div class="nopack"></div></div>'}<p class="lead">${T`In jedem Booster stecken fünf Karten, mindestens eine davon selten oder golden. Ganz selten glitzert eine!`}</p><div class="row mid"><button class="gold" data-a="buy" ${S.n<PRICE?'disabled':''}>${T`Kaufen für ${PRICE} Nüsse`}</button></div>${S.n<PRICE&&!S.p?`<p class="lead">${T`Dir fehlen ${PRICE-S.n} Nüsse. Die bekommst du für jedes Duell.`}</p>`:''}</div>`,
 cards:()=>{const list=filter==='deck'?[...new Set(S.d)]:filter==='foil'?shiny():KEYS.filter(k=>filter==='all'||B[k][2]===+filter),n=S.d.length;
  return`<div class="slots">${S.dn.map((d,i)=>`<button data-a="deck:${i}" aria-pressed="${i===S.di}"><b>${esc(d)}</b><small>${i===S.di?n:S.ds[i].length}/${DECK}</small></button>`).join('')}</div><div><h2>${T`${n} von ${DECK} Karten`}</h2><p class="lead">${T`Tipp auf eine Karte, um sie anzusehen und ins Deck zu legen. Von jeder Karte passen zwei hinein.`}</p></div><div class="row"><button data-a="fill" ${n>=DECK?'disabled':''}>${T`Deck auffüllen`}</button><button data-a="empty" ${n?'':'disabled'}>${T`Deck leeren`}</button><button data-a="rename">${T`Umbenennen`}</button></div><p class="lead">${T`Auffüllen behält, was schon im Deck ist, und ergänzt es mit einer guten Mischung aus günstigen und teuren Karten.`}</p>
  <div><div class="bar"><i style="width:${got()/KEYS.length*100}%"></i></div><p class="lead">${T`${got()} von ${KEYS.length} Karten gesammelt`}</p></div>${surplus().n?`<div class="row"><button data-a="sellall">${T`Überzählige verkaufen (${surplus().n})`}</button></div>`:''}
  <div class="chips">${[['all',T('Alle')],['deck',T('Mein Deck')],['back',T('Rückseiten')],['foil',T`Glitzer (${shiny().length})`],...PAGES.map((p,i)=>[i,p])].map(([k,p])=>`<button data-a="filter:${k}" aria-pressed="${String(k)===filter}">${p}</button>`).join('')}</div>
  <div class="grid">${filter==='back'?shelf():list.sort((a,b)=>filter==='deck'?D[a][1]-D[b][1]:0).map(k=>card(k,{a:'look:'+k,hide:!own(k),cls:(own(k)?'':'no ')+(inDeck(k)?'indeck':''),n:own(k)>1?'×'+own(k):'',x:inDeck(k)?`data-n="${T`Deck ${inDeck(k)}`}"`:''})).join('')||`<p class="wide">${filter==='foil'?T('Noch keine Glitzerkarte. Mit Glück steckt eine im nächsten Booster!'):T('Dein Deck ist leer.')}</p>`}</div>`},
 pets:()=>`<section class="hero pets"><span class="sky"><img src="${pics.mond}" alt=""></span><h2>${T`${myCat()} und ${myMouse()}`}</h2><div class="duo">${img('me')}${img('pal')}</div><p>${NATURE[S.fc]}<br>${NATURE[S.fm]}</p></section><p class="lead">${T`Diese beiden begleiten dich durch Menüs und Duelle. Hier kannst du ihre Geschwister für mehr Abwechslung freischalten.`}</p>
  <h2>${T`Katzen`}</h2><div class="petrow">${PETS.cat.map(petTile).join('')}</div><h2>${T`Mäuse`}</h2><div class="petrow">${PETS.mouse.map(petTile).join('')}</div><div class="row mid"><button data-a="tab:home">${T`Zurück`}</button></div>`,
 goals:()=>`<div><h2>${T`Aufgaben für heute`}</h2><p class="lead">${T`Jede bringt ${TASKPAY} Nüsse. Hast du alle drei abgeholt, bekommst du einen Booster dazu. Morgen gibt es neue.`}</p></div><div class="goals">${S.dq.l.map((t,i)=>{const[n,g,p]=TASKS[t.k];return`<div class="goal ${t.got?'got':''}">${img(p)}<div><b>${n}</b><div class="bar"><i style="width:${t.n/g*100}%"></i></div><small>${t.got?T('Abgeholt'):T`${t.n} von ${g}`}</small></div>${t.n>=g&&!t.got?`<button class="gold" data-a="claim:${i}">${T`Abholen`}</button>`:''}</div>`}).join('')}</div>${S.dq.l.every(t=>t.got)?'<p class="talent">'+T('Alles geschafft! Bis morgen.')+'</p>':''}<div class="row mid"><button data-a="tab:home">${T`Zurück`}</button></div>`,
 riddles:()=>`<div><h2>${T`Rätsel`}</h2><p class="lead">${T`Gewinne in einem einzigen Zug! Du bekommst feste Karten, der Gegner kommt nicht mehr dran. Jedes neu gelöste Rätsel bringt ${QUIZPAY} Nüsse, nach hinten werden sie kniffliger.`}</p></div><p>${T`${Object.keys(S.qz).length} von ${K.RIDDLES.length} gelöst`}</p><div class="quizzes">${K.RIDDLES.map((r,i)=>`<button data-a="riddle:${i}" class="${S.qz[i]?'done':''}" aria-label="${T`Rätsel ${i+1}${S.qz[i]?T(', gelöst'):''}`}">${i+1}${S.qz[i]?img('heart'):''}</button>`).join('')}</div><div class="row mid"><button data-a="tab:home">${T`Zurück`}</button></div>`,
 duo:()=>{const l=lent();return`<div><h2>${T`Zu zweit`}</h2><p class="lead">${T`Ihr spielt abwechselnd an einem Gerät. Zwischen den Zügen verdeckt ein Fenster die Handkarten. Talente, Nüsse und die letzte Chance zählen hier nicht.`}</p></div>${[0,1].map(s=>{const o=l[lentAt[s]%l.length];return`<div class="seat">${img(SEAT[s][1])}<div><b>${SEAT[s][0]}</b><small>${T`spielt mit`}</small><span>${esc(o.n)}</span></div><button data-a="lend:${s}-1" aria-label="${T`${SEAT[s][0]}: voriges Deck`}">‹</button><button data-a="lend:${s}+1" aria-label="${T`${SEAT[s][0]}: nächstes Deck`}">›</button></div>`}).join('')}<div class="row mid">${S.du?'<button class="go" data-a="duoon">'+T('Fortsetzen')+'</button><button data-a="duonew">'+T('Neu beginnen')+'</button>':'<button class="go" data-a="duonew">'+T('Los geht’s')+'</button>'}<button data-a="tab:home">${T`Zurück`}</button></div>`},
 cabinet:()=>`<div><h2>${T`Albumseiten`}</h2><p class="lead">${T`Für jede volle Seite gibt es eine besondere Rückseite und ${PAGEPAY} Nüsse.`}</p></div><div class="goals">${PAGES.map((p,i)=>{const[h,a]=pageGot(i),k='page'+i;return`<div class="goal ${S.ap[i]?'got':''}"><i class="mini">${motif(k)}</i><div><b>${p}</b><div class="bar"><i style="width:${h/a*100}%"></i></div><small>${S.ap[i]?T('Abgeholt'):T`${h} von ${a} Karten`}</small></div>${h===a&&!S.ap[i]?`<button class="gold" data-a="page:${i}">${T`Abholen`}</button>`:''}</div>`}).join('')}</div>
  <div><h2>${T`Pokale`}</h2><p>${T`${Object.keys(CUPS).filter(k=>S.tp[k]).length} von ${Object.keys(CUPS).length}`}</p></div><div class="cups">${Object.entries(CUPS).map(([k,[n,x]])=>`<div class="${S.tp[k]?'':'open'}">${icon('pokal')}<b>${n}</b><small>${x}</small></div>`).join('')}</div><div class="row mid"><button data-a="tab:home">${T`Zurück`}</button></div>`,
 trade:()=>{offers();
  return`<div><h2>${T`Tauschbörse`}</h2><p class="lead">${T`Die Tiere der Straße suchen Karten, die du doppelt hast. Nach jedem Duell kommen zwei neue Angebote. Karten in deinem Deck sind sicher.`}</p></div>${S.o.length?`<div class="deals">${S.o.map((o,i)=>`<div class="trade deal"><div class="by">${img(o.by)}<b>${name(o.by)}</b><small>${B[o.by][1].split(',')[0]}</small></div><div>${T`Du gibst${card(o.give,{a:'look:'+o.give})}`}</div><b>→</b><div>${T`Du bekommst${card(o.get,{a:'look:'+o.get,n:own(o.get)?'':T('neu')})}`}</div><div class="row"><button class="go" data-a="deal:${i}" ${spare(o.give)?'':'disabled'}>${T`Tauschen`}</button></div></div>`).join('')}</div>`:S.ox?'<p>'+T('Für jetzt ist alles getauscht. Nach dem nächsten Duell kommen zwei neue Angebote.')+'</p>':'<p>'+T('Gerade gibt es keine Angebote, weil du keine doppelten Karten übrig hast. Öffne Booster!')+'</p>'}
  ${chest()}`}
};
const esc=t=>String(t).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');let newest=null;
const nextFoe=()=>{const i=wins().findIndex(n=>!n);return i<0?4:i};

/* Kurze Meldung am oberen Rand, auch über offenen Fenstern. Mehrere auf einmal kommen nacheinander */
const news=[];let telling=0;
function toast(t){news.push(t);if(!telling)telling=setTimeout(tell,500)}
function tell(){const e=$('toast'),t=news.shift();try{e.hidePopover()}catch(x){}if(!t){telling=0;return}e.textContent=t;try{e.showPopover()}catch(x){}tune([784,988,1319],.08);telling=setTimeout(tell,2600)}

/* Tagesaufgaben: [Text, Ziel, Bild]. Fertige, die nicht abgeholt wurden, werden am nächsten Tag gutgeschrieben */
const TASKPAY=25,TASKS={win:['Gewinne zwei Duelle',2,'party'],mice:['Gewinne mit mindestens drei Mäusen im Deck',1,'mouse0'],cats:['Gewinne mit mindestens drei Katzen im Deck',1,'cat2'],trick:['Spiele fünf Streiche oder Aktionen',5,'milk'],sushi:['Spiele fünf Sushi',5,'nigiri_0'],veil:['Lege drei Karten verdeckt',3,'dark'],pack:['Öffne einen Booster',1,'gift'],swap:['Tausche oder verkaufe eine Karte',1,'friend1'],play:['Spiele drei Duelle zu Ende',3,'cup'],dmg:['Füge Gegnern 30 Schaden zu',30,'hero1'],pair:['Bring ein Kartenpaar zusammen',1,'mouse2'],riddle:['Löse ein neues Rätsel',1,'cheese'],healthy:['Gewinne mit mindestens zehn Leben',1,'ninth']};
const today=()=>{const d=new Date();return[d.getFullYear(),d.getMonth()+1,d.getDate()].map(n=>String(n).padStart(2,'0')).join('-')},taskDone=t=>t.n>=TASKS[t.k][1]&&!t.got,ripe=()=>S.dq?S.dq.l.filter(taskDone).length:0;
function daily(){if(S.dq?.day===today()&&S.dq.l.every(t=>TASKS[t.k]))return;const late=ripe();if(late){S.n+=late*TASKPAY;if(S.dq.l.every(t=>t.got||taskDone(t)))S.p++;toast(T`Aufgaben von gestern: +${late*TASKPAY} Nüsse`)}
 const l=Object.keys(TASKS).filter(k=>(k!=='riddle'||Object.keys(S.qz).length<K.RIDDLES.length)&&(k!=='swap'||KEYS.some(spare)));S.dq={day:today(),l:K.mix(l).slice(0,3).map(k=>({k,n:0}))};save()}
function bump(k,n=1){const t=S.dq?.l.find(t=>t.k===k);if(!t||t.n>=TASKS[k][1])return;t.n=Math.min(TASKS[k][1],t.n+n);if(t.n===TASKS[k][1])toast(T`Aufgabe geschafft: ${TASKS[k][0]}`);save()}

/* Pokale: [Name, wofür] */
const CUPS={eddi:['Eisbrecher','Eddi besiegt'],one:['Um Haaresbreite','Mit nur 1 Leben gewonnen'],whole:['Kratzerfrei','Gewonnen, ohne unterm Strich Leben zu verlieren'],fast:['Blitzpfote','In höchstens fünf Zügen gewonnen'],full:['Volles Haus','Mit drei belegten Teppichen gewonnen'],chance:['Das neunte Leben','Nach der letzten Chance noch gewonnen'],mice:['Mäusebande','Mit fünf Mäusen im Deck gewonnen'],pairs:['Kuppler','Fünf verschiedene Kartenpaare entdeckt'],foil:['Glitzerpfote','Fünf Glitzerkarten gefunden'],round:['Straßenkönig','Runde 3 erreicht'],night:['Nachtschwärmer','Fünf Gegner in einer Endlosnacht'],owl:['Eule','Zehn Gegner in einer Endlosnacht'],quiz:['Schlaukopf','Alle Rätsel gelöst'],album:['Sammelkatze','Jede Karte gesammelt'],pals:['Zu zweit ist es schöner','Ein Duell zu zweit beendet']};
function cup(k){if(S.tp[k])return;S.tp[k]=today();save();toast(T`Neuer Pokal: ${CUPS[k][0]}`)}
// Pokale, die sich am Spielstand ablesen lassen
function review(){const n=Math.max(S.e?.n||0,...S.hi.map(h=>h.s),0);for(const[k,v]of Object.entries({eddi:S.rs.some(w=>w[4]),pairs:Object.keys(S.pr).length>4,foil:shiny().length>4,round:S.rs.length>2,night:n>4,owl:n>9,quiz:Object.keys(S.qz).length>=K.RIDDLES.length,album:got()===KEYS.length}))if(v)cup(k)}
// Ein Duell gegen den Computer ist zu Ende: Aufgaben und Pokale zählen
function tally(won){bump('play');if(!won)return;const me=G.p[0],mice=S.d.filter(k=>/^mouse/.test(k)).length;bump('win');if(mice>2)bump('mice');if(S.d.filter(k=>/^cat/.test(k)).length>2)bump('cats');if(me.life>9)bump('healthy');
 if(me.life===1)cup('one');if(G.start&&me.life>=G.start)cup('whole');if(Math.ceil(G.n/2)<=5)cup('fast');if(me.board.every(Boolean))cup('full');if(me.tarot)cup('chance');if(mice>4)cup('mice')}

/* Albumseiten */
const PAGEPAY=50,pageGot=i=>{const l=KEYS.filter(k=>B[k][2]===i);return[l.filter(own).length,l.length]},pageDone=i=>{const[h,a]=pageGot(i);return h===a};

/* Verkaufen: Preis je Seltenheit. Überzählig ist, was über zwei Stück und über den Bedarf der Decks hinausgeht */
const VALUE=[0,3,8,20],extra=k=>Math.max(0,own(k)-Math.max(2,deckUse(k))),surplus=()=>KEYS.reduce((s,k)=>({n:s.n+extra(k),v:s.v+extra(k)*VALUE[rar(k)]}),{n:0,v:0});

/* Rätsel: quiz = Nummer oder -1 */
let quiz=-1;const QUIZPAY=30;
function puzzle(i){close();duo=null;run=false;quiz=i;F={...FOES[i%5],foil:[]};talk=null;G=K.riddle(K.RIDDLES[i]);diary=[];jotTurn();match++;sel=held=-1;busy=false;note=T`Rätsel ${i+1}: Bring ${F.n} in diesem Zug auf 0!`;tune([392,523,659]);render()}
function solved(){const i=quiz,neu=!S.qz[i],next=K.RIDDLES.findIndex((r,j)=>j!==i&&!S.qz[j]);match++;if(neu){S.qz[i]=1;S.n+=QUIZPAY}G=null;quiz=-1;busy=false;tab='riddles';save();if(neu)bump('riddle');render();tune([523,659,784,1047],.1);
 dialog(`${img('cheese')}<h2>${T`Gelöst!`}</h2><p>${neu?T`Rätsel ${i+1} bringt dir ${QUIZPAY} Nüsse.`:T`Rätsel ${i+1} hattest du schon gelöst.`}</p><div class="row mid">${next<0?'':`<button class="go" data-a="riddle:${next}">${T`Rätsel ${next+1}`}</button>`}<button data-a="close">${T`Zur Übersicht`}</button></div>`)}
function unsolved(){busy=false;render();tune([392,370,349],.18);dialog(`${img(F.k)}<h2>${T`Noch nicht ganz`}</h2><p>${T`${F.n} hat noch ${G.p[1].life} Leben. Probier eine andere Reihenfolge oder andere Plätze.`}</p><div class="row mid"><button class="go" data-a="redo">${T`Noch einmal`}</button><button data-a="leave">${T`Zur Übersicht`}</button></div>`)}

/* Zu zweit: duo = {seat wer gerade dran ist, song Musik}. Wer dran ist, liegt immer auf Seite 0; nach jedem Zug werden die Seiten getauscht. shade verdeckt die Hand, bis das Gerät weitergegeben ist */
let duo=null,shade=false,lentAt=[0,1];const SEAT=[['Spieler 1','me'],['Spieler 2','pal']];
// Decks zur Auswahl: eigene volle Decks, das Startdeck und die der Gegner
const lent=()=>[...S.ds.map((d,i)=>({n:S.dn[i],d:i===S.di?S.d:d})).filter(o=>o.d.length===DECK),{n:T('Startdeck'),d:START},...FOES.map(f=>({n:T`Deck von ${f.n}`,d:f.d}))];
function lineup(){const[n,k]=SEAT[1-duo.seat];F={...FOES[0],k,n,foil:KEYS.filter(k=>S.f[k])}}
function swapSides(){G.p.reverse();duo.seat^=1;lineup();G.who=0;shade=true}
function duoStart(){const l=lent(),[a,b]=lentAt.map(i=>l[i%l.length].d);S.du=null;quiz=-1;run=false;talk=null;duo={seat:0,song:pick(['friend2','hero3','hero2','hero1'])};G=K.strew(K.duel(a,b,20,20,'',S.az));S.az=1-S.az;if(G.who)swapSides();else lineup();diary=[];jotTurn();match++;sel=held=-1;note='';curtain()}
function duoResume(){if(!S.du)return;quiz=-1;run=false;talk=null;duo={seat:S.du.seat,song:pick(['friend2','hero3','hero2','hero1'])};G=K.clone(S.du.s);diary=S.du.l||[];lineup();match++;sel=held=-1;note=T('Weiter geht’s!');curtain()}
function curtain(){shade=true;busy=false;keep();render();tone(700,500,.15);dialog(`${img(SEAT[duo.seat][1])}<h2>${T`${SEAT[duo.seat][0]} ist dran`}</h2><p>${T`Gib das Gerät weiter. Erst antippen, wenn ${SEAT[1-duo.seat][0]} nicht mehr hinschaut!`}</p><button class="go" data-a="take">${T`Karten zeigen`}</button>`)}
async function take(){if(!shade||!G)return;shade=false;close();busy=K.over(G)>=0;render();bubbles();if(busy){await pace(900);finish()}else if(G.p[0].fresh)opening()}
function duoEnd(won){const w=won?duo.seat:1-duo.seat;match++;S.du=null;G=null;duo=null;busy=false;tab='duo';save();render();tune([392,523,659,587,784,1047],.12);cup('pals');dialog(`${img(SEAT[w][1])}<h2>${T`${SEAT[w][0]} gewinnt!`}</h2><p>${T`${SEAT[1-w][0]} darf eine Revanche verlangen.`}</p><div class="row mid"><button class="go" data-a="duonew">${T`Revanche`}</button><button data-a="close">${T`Zurück`}</button></div>`)}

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
function rip(){if(!S.p)return;S.p--;bump('pack');tow=0;pulled=[pick(KEYS.filter(k=>rar(k)===1)),roll(1),roll(1),roll(1),roll(2),...can('pack')&&Math.random()<LUCKY?[roll(1)]:[]].map(gain);shownUp=pulled.map(()=>0);for(const p of pulled)if(!(p.k in S.f)&&Math.random()<SHINY){S.f[p.k]=1;p.foil=true}
 charged=!S.t&&pulled.some(p=>p.k==='tarot');if(charged)S.t=1;save();tone(200,900,.25,'sawtooth',.05);render();scrollTo(0,0)}
const twinkle=()=>{tune([784,988,1175,1568,1976,2349],.07);for(let i=0;i<8;i++)tone(2200+Math.random()*1800,3000,.08,'sine',.04,.45+i*.07)};
function flip(i){if(shownUp[i])return;shownUp=shownUp.map(v=>v?1:0);shownUp[i]=2;const r=rar(pulled[i].k);pulled[i].foil?twinkle():r===3?tune([523,659,784,988,1319]):r===2?tune([659,988]):tone(500,800,.08);render();shownUp[i]=1}

/* Tausch */
const dupes=()=>KEYS.flatMap(k=>Array(spare(k)).fill(k)).sort((a,b)=>rar(a)-rar(b)||own(b)-own(a));
// Zwei Angebote je Duell. S.ox zählt die seit dem letzten Duell getauschten, damit nichts sofort nachkommt. fresh wirft die alten weg, sonst wird nur ergänzt
const DEALS=2;
function offers(fresh){if(fresh){S.o=[];S.ox=0}S.o=S.o.slice(0,DEALS);const by=K.mix(['mouse0','mouse1','mouse2','mouse3','mouse4','friend1','friend3']).filter(k=>!S.o.some(o=>o.by===k));
 for(const give of K.mix([...new Set(dupes())])){if(S.o.length+S.ox>=DEALS)break;if(S.o.some(o=>o.give===give))continue;const l=KEYS.filter(k=>rar(k)===rar(give)&&k!==give&&!S.o.some(o=>o.get===k)),miss=l.filter(k=>!own(k));S.o.push({by:by.pop(),give,get:pick(miss.length?miss:l)})}save()}
const toDeck=k=>S.d.length<DECK&&inDeck(k)<Math.min(2,own(k));

function look(k){if(!own(k)&&!(tab==='trade'))return dialog(`${card(k,{hide:true,cls:'big no'})}<h2>${T`Noch nicht gefunden`}</h2><p>${T`Seite im Album: ${PAGES[B[k][2]]}. Steckt vielleicht im nächsten Booster.`}</p><button class="go" data-a="close">${T`Zurück`}</button>`);
 dialog(`${card(k,{cls:'big'})}<h2>${name(k)}</h2><p>${RAR[rar(k)]} · ${KIND[D[k][0]]}</p><p>${skills(k).map(badge).join('')}${K.text(k)}</p>${B[k][2]===2?'':`<p class="fl">${B[k][1]}</p>`}${k==='tarot'?'<p>'+T('Aus einem Booster gezogen, lädt sie deine letzte Chance wieder auf.')+'</p>':''}${K.pairOf(k).map(([a,b,n,o])=>{const x=a===k?b:a;return`<p class="fl">${T`Kartenpaar „${n}“: Liegt ${own(x)?name(x):T('eine Karte, die dir noch fehlt,')} offen daneben, bekommen beide ${K.BONUS[o]}.`}</p>`}).join('')}<p>${T`${own(k)}× gesammelt, ${inDeck(k)}× im Deck`}</p>${k in S.f?`<button class="foilbtn" role="switch" aria-checked="${!!S.f[k]}" data-a="glint:${k}"><i></i>${T`Glitzer ist ${S.f[k]?T('an'):T('aus')}`}</button>`:''}<div class="row mid">${own(k)?`<button class="gold" data-a="add:${k}" ${toDeck(k)?'':'disabled'}>${T`Ins Deck`}</button><button data-a="rem:${k}" ${inDeck(k)?'':'disabled'}>${T`Aus dem Deck`}</button>${spare(k)?`<button data-a="sell:${k}">${T`Verkaufen für ${VALUE[rar(k)]}`}</button>`:''}`:''}<button class="go" data-a="close">${T`Fertig`}</button></div>${own(k)&&S.d.length>=DECK&&inDeck(k)<Math.min(2,own(k))?'<p>'+T('Dein Deck ist voll. Nimm erst eine andere Karte heraus.')+'</p>':''}`)}
const talent=()=>dialog(`${img('me')}<h2>${S.m?T('Ein zweites Talent!'):T`Was kann ${myCat()} besonders gut?`}</h2><p>${S.m?T`${myCat()} hat schon „${TALENT[S.m][0]}“. Such dir noch eins dazu aus.`:T('Such dir ein Talent aus. Es gilt für immer!')}</p><div class="foes">${Object.entries(TALENT).filter(([k])=>k!==S.m).map(([k,[n,t,p]])=>`<button data-a="talent:${k}">${img(p)}<span><b>${n}</b><small>${t}</small></span></button>`).join('')}</div>`);
// Spielregeln als Seiten zum Umblättern. Alle Seiten liegen übereinander, damit das Fenster beim Blättern gleich groß bleibt
const RULEBOOK=[
 ['Das Ziel','super',['Du startest mit 20 Leben. Bring den Gegner auf 0, bevor er dich erwischt.','Heilkarten bringen dich auch über 20 Leben.','Fällst du auf 0, ziehst du als letzte Chance eine Tarotkarte. Das geht nur einmal, bis du in einem Booster eine Tarotkarte findest.']],
 ['Dein Zug','me',['Wer anfängt, wechselt von Duell zu Duell. Vor deinem ersten Zug darfst du Karten der Starthand tauschen.','Jeder Zug bringt eine Karte und ein Häppchen mehr. Damit bezahlst du Karten, die Zahl oben links ist der Preis.','Tipp eine Handkarte an und dann einen leuchtenden Teppich. Liegt dort schon deine Figur, wird sie ersetzt.','Mit „Angriff“ endet dein Zug: Jede Figur trifft das Feld gegenüber. Ist es leer, trifft sie den Gegner.','Kann niemand angreifen, setzt du aus.']],
 ['Verdeckte Karten',null,['Verdeckt gelegt kostet eine Figur 1 Häppchen weniger. Im nächsten Zug wird sie für 1 aufgedeckt, erst dann wirkt sie.','Eine Figur, die schon länger offen liegt, kannst du antippen und umdrehen. Das bringt 1 Häppchen, im nächsten Zug wird sie für 1 wieder aufgedeckt.','Verdeckte Karten greifen nicht an, werden nicht getroffen und halten nichts auf.']],
 ['Gut zu wissen','pal',['Mäuse kuscheln: Katzen direkt neben ihnen haben +1 Angriff.',`Ab dem ${K.DAWN}. Zug dämmert es, dann verlieren beide immer mehr Leben.`,'Für Duelle bekommst du Nüsse, dafür gibt es Booster.','Doppelte Karten kannst du tauschen oder verkaufen.','Im Duell öffnet die Schriftrolle den Kampflog, die kleine Karte zeigt Hand, Nachziehstapel und Friedhof.']],
 ['Besondere Duelle','ball',['In manchen Duellen liegt ein besonderer Teppich aus, bei dir, beim Gegner oder bei beiden. Er wirkt nur auf der Seite, auf der er liegt. Tipp ihn an, dann siehst du, was er kann.','Ab Runde 2 und ab dem sechsten Gegner der Endlosnacht können Duelle eine zufällige Sonderregel haben. Sie steht dann ganz oben und gilt für euch beide.']],
 ['Paare und Eigenheiten','hero2',['Manche Karten sind ein Paar. Liegen beide offen nebeneinander, bekommen sie einmalig einen Bonus. Welche zusammengehören, steht bei der Karte.','Jeder Gegner hat eine Eigenheit, die alle paar Züge wirkt. Tipp im Duell oben auf sein Bild, dann erfährst du mehr.']]];
let leaf=0;
const help=()=>{leaf=0;dialog(`<div class="book">${RULEBOOK.map(([t,k,l])=>`<section><h2>${t}</h2>${k?img(k):`<i>${rear(0)}</i>`}<ul>${l.map(x=>`<li>${x}</li>`).join('')}</ul></section>`).join('')}</div><div class="pager"><button data-a="leaf:-1" aria-label="${T`Vorige Seite`}">‹</button><span id="leaf" aria-live="polite"></span><button data-a="leaf:1" aria-label="${T`Nächste Seite`}">›</button></div><button class="go" data-a="close">${T`Alles klar`}</button>`);turnLeaf(0)};
function turnLeaf(d){const n=RULEBOOK.length;leaf=Math.max(0,Math.min(n-1,leaf+d));document.querySelectorAll('.book section').forEach((e,i)=>e.classList.toggle('on',i===leaf));const l=$('leaf');l.textContent=`${leaf+1}/${n}`;l.setAttribute('aria-label',T`Seite ${leaf+1} von ${n}: ${RULEBOOK[leaf][0]}`);const[a,b]=document.querySelectorAll('.pager button');a.disabled=!leaf;b.disabled=leaf===n-1}
document.addEventListener('keydown',e=>{const d={ArrowLeft:-1,ArrowRight:1}[e.key];if(d&&$('dlg').open&&document.querySelector('.book'))turnLeaf(d)});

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
let lastLine='';const line=(k,w)=>lastLine=pick(LINES[k][w].map(t=>t.replace(T('Krümel'),myMouse())).filter(t=>t!==lastLine));
const chirp=k=>{const p=LINES[k].pitch;[1,1.25,.9].forEach((m,i)=>tone(p*m,p*m*1.15,.06,'square',.03,i*.08))};
// Sprechblase im Duell: höchstens alle zwei Runden eine, damit es nicht nervt
let talk=null,quiet=0;
function quip(w,chance){if(!G||duo||quiz>=0||talk||G.n<quiet||Math.random()>chance)return;const me=talk={t:line(F.k,w),neu:true};quiet=G.n+3;chirp(F.k);speak();setTimeout(()=>{if(talk===me){talk=null;document.querySelector('.bubble')?.remove()}},3200)}
function speak(){document.querySelector('.bubble')?.remove();const d=document.querySelector('.duel');if(!talk||!d)return;const b=document.createElement('span');b.className='bubble'+(talk.neu?' neu':'');b.textContent=talk.t;talk.neu=false;d.append(b)}
// Schlusswort des Gegners in jedem Enddialog
const lastWord=won=>`<div class="word">${img(F.k)}<p>${T`„${line(F.k,won?'lose':'win')}“`}</p></div>`;

/* Duell: G Spielzustand (0 = du, 1 = Gegner), f Nummer des Gegners, sel gewählte Handkarte, busy = gerade läuft etwas */
// F aktueller Gegner, rnd seine Runde, run = Endlosnacht
let G=null,foe=0,F=FOES[0],rnd=0,run=false,sel=-1,hid=false,held=-1,busy=false,note='',match=0,anim=null;
const keep=()=>{if(quiz>=0)return;if(duo)S.du={seat:duo.seat,s:K.clone(G),l:diary};else if(run){S.e.s=K.clone(G);S.e.l=diary}else S.g={f:foe,q:rnd,s:K.clone(G),l:diary};save()};
const traits=()=>{G.p[0].trait=can('skip')?'skip':''},body=()=>can('life')?22:20;
function ready(){if(!S.m){talent();return false}if(S.d.length===DECK)return true;{tab='cards';render();return dialog(`<h2>${T`Dein Deck ist zu klein`}</h2><p>${T`Du brauchst ${DECK} Karten, im Deck sind ${S.d.length}.`}</p><button class="go" data-a="fill">${T`Automatisch auffüllen`}</button>`);return false}}
function fight(i){if(!ready())return;run=false;foe=i;rnd=S.r;F=K.boss(i,rnd);launch(body())}
// Endlosnacht beginnen oder fortsetzen. S.e: n besiegte Gegner, order Reihenfolge ab dem sechsten, life Leben, s laufendes Duell
function sneak(){if(!S.e){if(!ready())return;S.e={n:0,order:K.mix([0,1,2,3,4]),life:body(),s:null};newest=null}
 F=K.night(S.e.n,S.e.order);if(S.e.s){run=true;return carryOn(S.e.s,S.e.l)}if(!ready())return;run=true;launch(S.e.life)}
function launch(life){talk=null;quiet=2;G=K.meet(S.d,life,F,S.an);S.an=1-S.an;G.start=life;diary=[];jotTurn();traits();match++;sel=-1;busy=false;note=T`${F.n}: „${F.say}“${G.rule?` ${T`Heute gilt für euch beide: ${law(G.rule)}.`}`:''}${` ${T`Eigenheit: ${K.QUIRKS[F.k][0]}.`}`}${G.p[0].rug?` ${T`Bei dir liegt: ${K.RUGS[G.p[0].rug.k][0]}.`}`:''}${G.p[1].rug?` ${T`Bei ${F.n}: ${K.RUGS[G.p[1].rug.k][0]}.`}`:''}`;tune([392,523,659]);keep();render();opening()}
// Fenster zum Tauschen der Starthand. swapSel: null = zu, sonst die angetippten Handkarten
let swapSel=null;
function opening(){swapSel??=new Set();const p=G.p[0],lock=K.locked(p),n=swapSel.size,f=document.activeElement?.dataset?.a;
 dialog(`<h2>${T`Deine Starthand`}</h2><p>${T`${p.fresh===1?T`${duo?SEAT[duo.seat][0]+T(' fängt'):T('Du fängst')} an.`:T`${F.n} ${duo?T('hat angefangen'):T('fängt an')}. Dafür hast du eine Erdnuss extra.`} Tipp an, was du tauschen möchtest. Das geht nur jetzt.`}</p><div class="swap">${p.hand.map((k,i)=>card(k,{a:'swap:'+i,cls:swapSel.has(i)?'out':'',x:i===lock?'disabled':`aria-pressed="${swapSel.has(i)}"`})).join('')}</div><button class="go" data-a="swapyes">${n?T`${n===1?T('Eine Karte'):n+T(' Karten')} tauschen`:T('Alle behalten')}</button>`);if(f)document.querySelector(`#box [data-a="${f}"]`)?.focus({preventScroll:true})}
function swapYes(){if(!swapSel)return;const n=K.redraw(G,0,[...swapSel]);swapSel=null;close();if(n){note=T`${n===1?T('Eine Karte'):n+T(' Karten')} getauscht. ${note}`;jot(0,T`${n===1?T('Eine Karte'):n+T(' Karten')} der Starthand getauscht`);tune([440,554,659],.07)}else tone(500,800,.08);keep();render();if(G.who===1)rival()}
function resume(){if(!S.g)return;run=false;foe=S.g.f;rnd=S.g.q||0;F=K.boss(foe,rnd);carryOn(S.g.s,S.g.l)}
function carryOn(s,l){diary=l||[];talk=null;quiet=0;G=K.clone(s);traits();match++;sel=-1;busy=false;note=T('Weiter geht’s!');render();if(G.p[0].fresh)opening();else if(G.who===1)rival()}
// Sonderregel eines Gegners als kurzer Text
const law=(r,long)=>r?long?`<b>${K.RULES[r][0]}:</b> ${K.RULES[r][1]}`:K.RULES[r][0]:'';
// Besonderer Teppich der Seite w auf Platz i, falls dort einer liegt, und sein Text
const rugAt=(w,i)=>G.p[w].rug?.i===i?G.p[w].rug:null,rugText=r=>`<b>${K.RUGS[r.k][0]}:</b> ${K.RUGS[r.k][1]}${r.used?T(' Das ist schon passiert.'):''}`;
const fits=()=>sel<0||busy?[]:K.spots(G,0,G.p[0].hand[sel],hid);
// Lässt sich die Handkarte k verdeckt bezahlen?
const veil=k=>D[k][0]==='F'&&K.cost(k,true)<=G.p[0].e;
// gerade aufgedeckte Figuren, für die Drehung
let turned=[];
function figure(w,i){const f=G.p[w].board[i];if(!f)return'';
 if(f.down)return`<span class="fig down"><span class="pi">${rear(w)}</span><span class="kw">${w?T('Verdeckt'):name(f.k)}</span></span>`;
 const a=K.atk(G.p[w],i),base=D[f.k];
 return`<span class="fig ${(w?F.foil.includes(f.k):S.f[f.k])?'foil':''} ${f.sh?'sh':''} ${f.tg?'tg':K.tired(G,f)?'nap':''} ${turned.includes(w+'-'+i)?'turn':''} ${anim===w+'-'+i?'hop':''}"><span class="pi">${img(f.k)}${signs([...f.sh?['shield']:[],...f.kw])}</span><span class="kw">${name(f.k)}</span><span class="st"><span class="${a>base[2]?'up':a<base[2]?'hurt':''}">${img('paw')}${a}</span><span class="${f.h<f.mh?'hurt':f.h>base[3]?'up':''}">${f.h}${img('heart')}</span></span></span>`}
function drawDuel(){
 const[me,op]=G.p,ok=fits(),k=sel>=0?me.hand[sel]:null,x=k&&D[k][0]==='X',mine=G.who===0&&!busy&&!shade,skip=K.idle(G,0),af=document.activeElement?.dataset?.a,sc=document.querySelector('.hand')?.scrollLeft||0;
 const lanes=w=>`<div class="lanes ${w?'foe':'me'}">${[0,1,2].map(i=>{const f=G.p[w].board[i],r=rugAt(w,i),cold=G.p[w].ice===i,lit=ok.includes(i)&&(w===1)===!!x;return`<button type="button" class="slot ${lit?'ok':''} ${cold?'iced':''} ${r?`rug r-${r.k} ${r.used?'used':''}`:''}" id="s${w}${i}" data-a="slot:${w}${i}" aria-label="${T`${w?F.n:T('Dein')} Teppich ${i+1}${r?`, ${K.RUGS[r.k][0]}`:''}${cold?', eingefroren':''}: ${f?.down?T`verdeckte Karte${w?'':`, ${name(f.k)}`}`:f?T`${name(f.k)}, Angriff ${K.atk(G.p[w],i)}, Leben ${f.h}`:T('leer')}`}">${figure(w,i)||(r?`<span class="rugn">${K.RUGS[r.k][0]}</span>`:'')}</button>`}).join('')}</div>`;
 const why=k&&!ok.length&&mine?(D[k][1]>me.e?` <b>${T`Dafür fehlen dir ${D[k][1]-me.e} Häppchen.`}</b>`:' <b>'+T('Gerade gibt es kein Ziel.')+'</b>'):'';
 $('app').innerHTML=`<div class="duel ${G.rule?'ruled':''}">${G.rule?`<p class="law">${law(G.rule,true)}</p>`:''}<div class="who">${duo||quiz>=0?img(F.k):`<button class="ava" data-a="foe" aria-label="${T`${F.n} ansehen`}">${img(F.k)}</button>`}<b>${F.n}${quiz>=0?` <i>${T`Rätsel ${quiz+1}`}</i>`:duo?'':run?` <i>${T`Nr. ${S.e.n+1}`}</i>`:rnd?` <i>R${rnd+1}</i>`:''}</b><span class="life" id="l1">${img('heart')}${Math.max(0,op.life)}</span><span class="sp"></span>${quiz>=0?`<button class="icb" data-a="redo" aria-label="${T`Von vorn`}" title="${T`Von vorn`}">${icon('again')}</button>`:`<button class="pile" data-a="piles" title="${T`Kartenstapel ansehen`}" aria-label="${T`${op.hand.length} Handkarten, Kartenstapel ansehen`}"><i>${rear(1)}</i>${op.hand.length}</button>`}<button class="icb" data-a="log" aria-label="${T`Kampflog öffnen`}" title="${T`Kampflog`}">${icon('scroll')}</button><button data-a="quit" aria-label="${T`Duell verlassen`}">${T`Menü`}</button></div>${lanes(1)}${lanes(0)}
 <div class="who">${img(duo?SEAT[duo.seat][1]:'me')}<span class="life" id="l0">${img('heart')}${Math.max(0,me.life)}</span><span class="hap" title="${T`Häppchen`}">${img('nigiri_0')}<span aria-label="${T`${me.e} von ${me.max} Häppchen`}">${me.e}/${me.max}</span></span><span class="sp"></span><button class="pile" data-a="piles" title="${T`Kartenstapel ansehen`}" aria-label="${T`${me.deck.length} Karten im Nachziehstapel, Kartenstapel ansehen`}"><i>${rear(0)}</i>${me.deck.length}</button><button class="go ${skip?'skip':''}" data-a="end" ${mine?'':'disabled'}>${skip?T('Aussetzen'):T('Angriff!')}</button></div>
 <div class="info" aria-live="polite"><p>${k&&hid?`<b>${T`${name(k)} verdeckt.`}</b> ${T`${D[k][1]>me.e?T('Dir fehlt ein Häppchen, verdeckt reicht es. '):''}Bis zu deinem nächsten Zug zählt sie nicht mit, dann wird sie für 1 Häppchen aufgedeckt.`}`:k?`<b>${name(k)}.</b> ${K.text(k)}${why}`:note||(mine?T('Du bist dran. Tipp eine Karte an.'):T`${F.n} überlegt …`)}</p>${k&&ok[0]===-1?'<button class="go" data-a="cast">'+T('Los!')+'</button>':''}${k&&mine&&veil(k)&&D[k][1]<=me.e?`<button class="veil" data-a="veil">${hid?T('Offen'):T('Verdeckt')}<br>${T`für ${K.cost(k,!hid)}`}</button>`:''}${!k&&mine&&held>=0&&K.foldable(G,0,held)?`<button class="veil" data-a="fold:${held}">${T`Umdrehen`}<br>${T`+1 Häppchen`}</button>`:''}${!k&&mine&&held>9&&K.poke(G,0,held-10)?`<button class="veil" data-a="prod:${held-10}">${T`Umdrehen`}<br>${T`für 2`}</button>`:''}</div>
 <div class="hand">${(shade?[]:me.hand).map((c,i)=>card(c,{a:'hand:'+i,cls:!mine||D[c][1]>me.e&&!veil(c)?'dim':D[c][1]>me.e?'veiled':'',x:`aria-pressed="${i===sel}"`})).join('')}</div></div>`;
 if($('dlg').open&&$('piles'))showPiles();speak();document.querySelector('.hand').scrollLeft=sc;if(af)document.querySelector(`[data-a="${af}"]`)?.focus({preventScroll:true});
}
// Zahlen über den getroffenen Feldern
function bubbles(){let snd=0;for(const[t,w,,n]of G.ev||[])if(t==='face'&&n>=3&&G.p[w].life>0)quip(w?'ouch':'hit',.45);for(const[t,w,i,n]of G.ev||[]){const e=$(i<0?'l'+w:'s'+w+i),m={hit:['−'+n,''],face:['−'+n,''],heal:['+'+n,'h'],block:[T('Schild!'),'b'],zzz:[T('Zzz'),'b'],ice:[T('Eis!'),'b'],pair:[T('Paar!'),'h']}[t];if(t==='face'&&w===1&&!duo&&quiz<0)bump('dmg',n);if(t==='pair'){tune([784,988,1175]);const o=$('s'+w+(i+1));if(o){const b=document.createElement('span');b.className='num h';b.textContent=T('Paar!');o.append(b)}if(!w&&!duo&&quiz<0&&!S.pr[n]){S.pr[n]=1;save()}if(!w&&!duo&&quiz<0)bump('pair')}if(t==='face')snd=2;else if(t==='hit')snd||=1;else if(t==='heal')tune([659,880]);if(!m||!e)continue;const b=document.createElement('span');b.className='num '+m[1];b.textContent=m[0];e.append(b)}
 if(snd)tone(snd>1?420:300,snd>1?110:170,.2,'square',.05);G.ev=[]}
const pace=n=>wait(calm?n*.7:n);
/* Kampflog: diary sammelt Zeilen [Art, Seite, HTML]; Art t = neuer Zug, sonst eine Aktion. Gespeichert wird es mit dem Duell. Seiten sind fest (zu zweit: Sitzplatz), damit die Farben beim Seitenwechsel stimmen. Verdeckte Karten des Gegners bleiben geheim */
let diary=[];const LOGMAX=160;
const whose=w=>duo?w^duo.seat:w,who=w=>`<span class="s${whose(w)}">${duo?SEAT[whose(w)][0]:w?F.n:T('Du')}</span>`,fig=(w,k)=>`<span class="s${whose(w)}">${name(k)}</span>`;
function jotLine(a,w,h){diary.push([a,whose(w),h]);if(diary.length>LOGMAX)diary.splice(0,diary.length-LOGMAX);if($('dlg').open&&$('log'))showLog()}
const jotTurn=()=>jotLine('t',G.who,quiz>=0?T('Dein Zug'):T`Zug ${Math.ceil(G.n/2)} · ${who(G.who)}`);
// Übersetzt neue Ereignisse der Regeln in eine Zeile. lead steht davor
function jot(w,lead=''){const out=[];for(const e of G.ev||[]){if(e.noted)continue;e.noted=true;const[t,v,i,n,k]=e;
 if(t==='go')lead=T`${fig(v,k)} greift an`;
 else{const x=t==='hit'?T`${fig(v,k)} −${n} Leben`:t==='gone'?T`${fig(v,n)} ist besiegt`:t==='face'?T`${who(v)} −${n} Leben`:t==='heal'?T`${who(v)} +${n} Leben`:t==='block'?T`Schild schützt ${fig(v,k)}`:t==='zzz'?T`${fig(v,k)} setzt aus`:t==='ice'?T`${fig(v,k)} ist eingefroren`:t==='flip'?T`${fig(v,n)} wird aufgedeckt`:t==='plus'?T('ein Häppchen mehr'):t==='less'?T('ein Häppchen weniger'):t==='whim'?whimNote([t,v,i,n]):t==='pair'?T`Kartenpaar „${K.PAIRS[n][2]}“`:t==='rug'?K.RUGS[n][0]:'';if(x)out.push(x)}}
 if(lead||out.length)jotLine('a',w,lead+(lead&&out.length?': ':'')+out.join(', '))}
function showLog(){dialog(`<h2>${T`Kampflog`}</h2><div class="log" id="log" tabindex="0">${diary.map(([a,s,h])=>`<p class="${a==='t'?'turnline':'by'+s}">${h}</p>`).join('')||'<p>'+T('Noch ist nichts passiert.')+'</p>'}</div><button class="go" data-a="close">${T`Schließen`}</button>`);const l=$('log');l.scrollTop=l.scrollHeight}
// Übersicht über Hand, Nachziehstapel und Friedhof beider Seiten; bleibt sie offen, zählt sie mit
function showPiles(){const s=[0,1].map(w=>G.p[w]);
 dialog(`<h2>${T`Kartenstapel`}</h2><table class="piles" id="piles"><thead><tr><td></td>${[0,1].map(w=>`<th scope="col">${img(w?F.k:duo?SEAT[duo.seat][1]:'me')}<span>${w?F.n:duo?SEAT[duo.seat][0]:T('Du')}</span></th>`).join('')}</tr></thead><tbody>${[['cards',T('Hand'),p=>p.hand.length],['stack',T('Nachzieh&shy;stapel'),p=>p.deck.length],['grave',T('Friedhof'),p=>(p.grave||[]).length]].map(([i,n,f])=>`<tr><th scope="row"><div>${icon(i)}<span>${n}</span></div></th>${s.map(p=>`<td>${f(p)}</td>`).join('')}</tr>`).join('')}</tbody></table><button class="go" data-a="close">${T`Schließen`}</button>`)}
const pairNote=()=>(G.ev||[]).filter(e=>e[0]==='pair').map(e=>` ${T`Kartenpaar „${K.PAIRS[e[3]][2]}“: beide bekommen ${K.BONUS[K.PAIRS[e[3]][3]]}!`}`).join('');
// Was der Gegner mit seiner Eigenheit gerade gemacht hat
const whimNote=([,,i,k])=>`${K.QUIRKS[k][0]}! `+{friend2:T('Dotter verliert einen Krümel, du bekommst gleich ein Häppchen mehr.'),hero3:T('Klee zieht eine Karte mehr.'),hero2:T('Pfeffer stibitzt dir ein Häppchen.'),hero1:T`${G.p[1].board[i]?name(G.p[1].board[i].k):T('Eine Figur')} bekommt +1 Angriff.`,eddi:T`Eddi friert deinen ${[T('linken'),T('mittleren'),T('rechten')][i]} Teppich ein.`}[k];
async function put(w,h,i,dn){G.ev=[];held=-1;if(h<0||dn){const k=h<0?G.p[h===-2?1-w:w].board[i]?.k:G.p[w].hand[h];if(!K.play(G,w,h,i,dn))return;jot(w,h===-2?T`${fig(1-w,k)} umgedreht für 2 Häppchen`:h<0?T`${fig(w,k)} umgedreht, +1 Häppchen`:w||duo?T('Eine Karte verdeckt gelegt'):T`${fig(w,k)} verdeckt gelegt`);tone(520,260,.12);sel=-1;if(h>=0&&!w&&!duo&&quiz<0)bump('veil');note=h===-2?T`${w?F.n+T(' dreht deine Figur'):T('Du drehst')} ${name(k)} um. Bis zum nächsten Zug zählt sie nicht mit.`:h<0?T`${w?F.n+T(' dreht'):T('Du drehst')} ${name(k)} um und ${w?T('bekommt'):T('bekommst')} 1 Häppchen.`:w?T`${F.n} legt eine Karte verdeckt.`:T`${name(k)} liegt verdeckt. Im nächsten Zug wird sie für 1 Häppchen aufgedeckt.`;return render()}
 const k=G.p[w].hand[h],kind=D[k]?.[0],aim=kind==='X'?G.p[1-w].board[i]?.k:kind==='O'?G.p[w].board[i]?.k:null;if(!K.play(G,w,h,i))return;jot(w,T`${fig(w,k)} ${aim?`${T`auf ${fig(kind==='X'?1-w:w,aim)}`} `:''}gespielt`);const shine=w&&D[k][0]==='F'&&F.foil.includes(k);shine?twinkle():tone(330,520,.09);note=w?T`${F.n} spielt ${name(k)}${shine?T(' als Glitzerkarte'):''}. ${K.text(k)}`:'';const r=G.ev.find(e=>e[0]==='rug');if(r)note+=` ${K.RUGS[r[3]][0]}: ${{fluff:T('+2 Leben.'),blanket:T('Schild!'),crumb:T('1 Häppchen zurück.'),find:T('eine Karte gezogen.')}[r[3]]}`;note+=pairNote();if(!w&&!duo&&quiz<0){if(D[k][0]==='X'||D[k][0]==='Z')bump('trick');if(B[k][2]===2)bump('sushi')}sel=-1;render();bubbles()}
async function assault(id){const w=G.who;busy=true;sel=held=-1;const calmly=K.rest(G,w);if(calmly)jot(w,T('Ausgesetzt'));note=w?`${F.n} ${calmly?T('setzt aus.'):T('greift an!')}`:calmly?T('Du setzt aus.'):T('Angriff!');render();if(calmly){await pace(500);if(id!==match)return false}
 for(let i=0;i<3;i++){G.ev=[];const f=G.p[w].board[i],did=K.strike(G,w,i);jot(w);if(!f)continue;if(!did&&!G.ev.length)continue;
  // erst der Sprung, dann der Treffer: das Bild davor bleibt stehen, bis die Figur ankommt
  if(did){const el=$('s'+w+i)?.querySelector('.fig');el?.classList.add('hop');await pace(190);if(id!==match)return false}
  render();bubbles();await pace(620);if(id!==match)return false;if(await ended())return false}
 if(quiz>=0){unsolved();return false}
 G.ev=[];K.drift(G,w);jot(w);if(duo){for(const e of G.ev)e[1]=1-e[1];swapSides()}else G.who=1-w;K.begin(G);jotTurn();jot(G.who);const y=duo?1:w,whims=G.ev.find(e=>e[0]==='whim'),flips=G.ev.filter(e=>e[0]==='flip'),dawn=G.ev.some(e=>e[0]==='face'&&e[1]===G.who);turned=flips.map(e=>e[1]+'-'+e[2]);note=flips.length?T`${dawn?T('Der Morgen graut! '):''}${y?T('Du deckst'):F.n+T(' deckt')} ${flips.map(e=>name(e[3])).join(T(' und '))} auf.`:dawn?T('Der Morgen graut!'):G.ev.some(e=>e[0]==='plus')?T('Du hast ein Häppchen mehr!'):G.ev.some(e=>e[0]==='less')?T('Langfinger: Dir fehlt ein Häppchen.'):'';if(w&&!duo&&G.p[0].ice>=0)note=T`${note} Dein ${[T('linker'),T('mittlerer'),T('rechter')][G.p[0].ice]} Teppich ist diesen Zug eingefroren.`.trim();if(whims)note=`${note} ${whimNote(whims)}`.trim();note=(note+pairNote()).trim();if(duo){turned=[];curtain();return false}render();turned=[];bubbles();if(flips.length)tone(260,620,.14);if((flips.length||whims)&&!w&&K.over(G)<0){await pace(1100);if(id!==match)return false}if(K.over(G)>=0){await pace(600);if(id!==match||await ended())return false}return true}
async function endTurn(){if(busy||G.who)return;const id=match;if(await assault(id))rival()}
async function rival(){const id=match;busy=true;render();quip('chat',.3);await pace(700);
 for(let m,c=0;id===match&&c<12&&(m=K.think(G,1,c?F.dizzy:F.dizzy/2));c++){await put(1,...m);await pace(1500);if(id!==match||await ended())return}
 if(id!==match||!await assault(id))return;busy=false;keep();render()}
function finish(){const won=K.over(G)===0;if(quiz>=0)return solved();if(duo)return duoEnd(won);if(run)return dusk(won);tally(won);
 const w=S.rs[rnd],first=won&&!w[foe],n=won?F.win:15,crown=first&&foe===4;match++;S.n+=n;if(won)w[foe]++;if(first)S.p++;if(crown){S.rs.push([0,0,0,0,0]);S.r=S.rs.length-1}S.g=null;offers(true);G=null;busy=false;save();tab='home';render();if(crown)return fete(n);
 won?tune([392,523,659,587,784,1047],.12):tune([392,370,349,330],.22);
 dialog(`${card(won?'party':'dark',{cls:'big small'})}<h2>${won?T`${F.n} ist besiegt!`:T('Ab ins Bett!')}</h2>${lastWord(won)}<p>${won?T`Du bekommst ${n} Nüsse${first?T(' und einen Booster'):''}.${first&&foe<4?` ${T`${FOES[foe+1].n} wartet schon auf dich.`}`:''}`:T`${F.n} gewinnt diese Nacht. ${n} Nüsse gibt es trotzdem.`}</p><div class="row mid"><button class="go" data-a="fight:${won&&foe<4?foe+1:foe}">${won&&foe<4?T`Gegen ${FOES[foe+1].n}`:T('Noch einmal')}</button><button data-a="shop">${T`Zu den Boostern`}</button><button data-a="close">${T`Zum Menü`}</button></div>`)}
// Ende eines Duells in der Endlosnacht
// quit: aufgegeben, dann bleiben die Tauschangebote, wie sie sind
function dusk(won,quit){if(!quit)tally(won);match++;run=false;busy=false;const e=S.e,left=G.p[0].life;G=null;tab='night';
 if(won){e.n++;e.life=left+K.SNACK;e.s=null;S.n+=F.win;offers(true);save();render();tune([392,523,659,784],.1);const next=K.night(e.n,e.order);
  return dialog(`<h2>${T`${F.n} schläft jetzt`}</h2>${lastWord(true)}<p>${T`${e.n} Gegner geschafft, +${F.win} Nüsse. ${myCat()} nascht und hat jetzt ${e.life} Leben.`}</p><p>${T`Als Nächstes: ${next.n} mit ${next.life} Leben.${e.n%5===0?T(' Ab jetzt sind alle stärker!'):''}`}</p><div class="row mid"><button class="go" data-a="run">${T`Weiter`}</button><button data-a="close">${T`Pause`}</button></div>`)}
 if(!quit)offers(true);const s=e.n;S.e=null;const rank=s>0&&(S.hi.length<10||s>S.hi[S.hi.length-1].s);newest=null;if(rank){newest={n:S.nm||T('Namenlos'),s};S.hi=[...S.hi,newest].sort((a,b)=>b.s-a.s).slice(0,10)}save();render();tune([392,370,349,330],.22);
 dialog(`${card('dark',{cls:'big small'})}<h2>${T`Die Nacht ist vorbei`}</h2>${lastWord(false)}<p>${s?T`Du hast ${s} Gegner geschafft${rank&&S.hi[0]===newest?T(', neuer Rekord!'):'.'}`:T`${F.n} war diesmal stärker.`}</p>${rank?`<label for="nm">${T`Dein Name für die Bestenliste`}</label><input id="nm" maxlength="12" autocomplete="off" spellcheck="false" value="${esc(S.nm)}">`:''}<div class="row mid"><button class="go" data-a="${rank?'enter':'close'}">${rank?T('Eintragen'):T('Zum Menü')}</button><button data-a="rerun">${T`Noch eine Nacht`}</button></div>`)}
function sign(){const e=$('nm');if(!e||!newest)return;S.nm=e.value.trim().slice(0,12);newest.n=S.nm||T('Namenlos');save()}

/* Große Mäusefeier nach dem ersten Sieg über Eddi in jeder Runde: Mäuse tanzen außen, die besiegten Gegner innen, in der Mitte Mokka und Krümel */
const ROSE='..rrr..|.rdrdr.|.rrdrr.|..rrr..|...a...|.a.a...|..aaa..|...a...|...a...';
function fete(nuts){const q=S.rs.length;
 dialog(`<h2>${T`Hurra!`}</h2><canvas id="fete" width="128" height="96" role="img" aria-label="${T`Mäuse und alle fünf Gegner tanzen um ${myCat()} und ${myMouse()} und werfen Erdnüsse und Rosen`}"></canvas><p>${T`Du hast die ganze Straße geschlagen${q>2?T`, schon zum ${q-1}. Mal`:''}! Alle tanzen mit, sogar Eddi.`}</p>${nuts?lastWord(true):''}<p>${T`${nuts?`${T`Du bekommst ${nuts} Nüsse und einen Booster.`} `:''}Runde ${q} ist offen: Die Gegner sind stärker und manche Duelle haben eine Sonderregel, dafür gibt es mehr Nüsse.`}</p><button class="go" data-a="close">${second()?T('Zweites Talent wählen'):T('Weiter')}</button>`);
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
  disc(58,68,14,2,'#0004');put('me',57,69-(calm?0:Math.max(0,Math.sin(w*6))*5),false,2);put('pal',78,69-(calm?0:Math.max(0,-Math.sin(w*6))*6),true,1.5);
  gifts.filter(g=>g.y>62).forEach(fly);who.filter(m=>m.b>62).forEach(dance);
  for(let i=0;i<26;i++){const p=(w*.35+i*.37)%1;x.fillStyle=['#ffd35c','#ff6b4a','#7fd4f7','#8fe08a'][i%4];x.fillRect(Math.round((i*29+Math.sin(w*2+i)*3+128)%128),Math.round(p*98-2),2,i%2?1:2)}
  if(!calm)requestAnimationFrame(frame)};requestAnimationFrame(frame)}

T.list(NATURE,B,PAGES,RAR,KIND,TALENT,FATE,BACKS,TASKS,CUPS,SEAT,RULEBOOK,LINES);speech();
const ACT={
 lang(){S.la=toggle();save();speech();tone(500,800,.1);render()},
 swap(i){i=+i;if(!swapSel||i===K.locked(G.p[0]))return;swapSel.has(i)?swapSel.delete(i):swapSel.add(i);tone(swapSel.has(i)?520:700,swapSel.has(i)?360:950,.06);opening()},swapyes:swapYes,
 log(){showLog()},piles(){showPiles()},
 claim(i){const t=S.dq.l[i];if(!t||!taskDone(t))return;t.got=1;S.n+=TASKPAY;const all=S.dq.l.every(t=>t.got);if(all){S.p++;toast(T('Alle Aufgaben geschafft: ein Booster für dich!'))}save();tune([659,784,988]);render()},
 page(i){i=+i;if(!pageDone(i)||S.ap[i])return;S.ap[i]=1;S.n+=PAGEPAY;S.b['page'+i]??=1;save();twinkle();render();behind('page'+i)},
 deck(i){S.ds[S.di]=S.d;S.di=+i;S.d=S.ds[i];save();tone(500,800,.08);render()},
 rename(){dialog(`<h2>${T`Deck umbenennen`}</h2><label for="dn">${T`Name`}</label><input id="dn" maxlength="10" autocomplete="off" spellcheck="false" value="${esc(S.dn[S.di])}"><button class="go" data-a="named">${T`Speichern`}</button>`)},
 named(){const v=$('dn')?.value.trim().slice(0,10);S.dn[S.di]=v||T`Deck ${S.di+1}`;save();close();render()},
 sell(k){if(!spare(k))return;S.c[k]--;S.n+=VALUE[rar(k)];S.o=S.o.filter(o=>spare(o.give));bump('swap');save();tone(988,1319,.15,'square',.04);render();look(k)},
 sellall(){const s=surplus();dialog(`${img('nut')}<h2>${T`Überzählige verkaufen?`}</h2><p>${T`Du verkaufst ${s.n===1?T('eine Karte'):s.n+T(' Karten')} für ${nuts(s.v)}. Von jeder Karte bleiben zwei, und deine Decks sind sicher.`}</p><p class="lead">${T`Eddi nimmt auch drei gleiche gegen eine Karte, die dir fehlt.`}</p><div class="row mid"><button class="go" data-a="sellyes">${T`Verkaufen`}</button><button data-a="close">${T`Behalten`}</button></div>`)},
 sellyes(){const s=surplus();if(!s.n)return close();for(const k of KEYS)S.c[k]=own(k)-extra(k)||S.c[k];S.n+=s.v;S.o=S.o.filter(o=>spare(o.give));bump('swap');save();close();tune([988,1319,1568]);render()},
 riddle(i){puzzle(+i)},redo(){puzzle(quiz)},
 lend(v){const n=lent().length,s=+v[0];lentAt[s]=(lentAt[s]%n+ +v.slice(1)+n)%n;tone(600,820,.06);render()},duonew(){close();duoStart()},duoon(){duoResume()},take,
 foe(){const q=K.QUIRKS[F.k];dialog(`${img(F.k)}<h2>${F.n}</h2><p>${T`„${F.say}“`}</p><p class="fl">${T`Eigenheit: ${q[0]}`}</p><p>${q[1]}</p><button class="go" data-a="close">${T`Alles klar`}</button>`)},
 // Kurze Erklärung zu Talent oder letzter Chance
 leaf(d){turnLeaf(+d);tone(600,820,.06)},
 perk(k){const t=TALENT[k];dialog(`${img(t?t[2]:'tarot')}<h2>${t?t[0]:CHANCE()}</h2><p>${t?t[1]:S.t?T('Fällst du auf 0 Leben, ziehst du eine Tarotkarte. Eine von dreien rettet dich.'):T('Eine Tarotkarte aus einem Booster lädt sie wieder auf.')}</p><button class="go" data-a="close">${T`Alles klar`}</button>`)},
 tab(k){tab=k;pulled=null;tow=0;render();scrollTo(0,0)},sound(){if(!S.snd)S.snd=true,S.mu=1;else if(S.mu)S.mu=0;else S.snd=false;save();tone(500,800,.1);render();if(G)ACT.quit()},help,close(){close();if(!G&&(!S.m||second()))talent()},choose:talent,draw(i){drawFate(+i)},fate(){if(omen?.drawn>=0)omen.done()},talent(k){if(!TALENT[k]||k===S.m||S.m&&!second())return;S.m?S.m2=k:S.m=k;save();tune([523,659,784,1047]);close();render()},shop(){close();ACT.tab('packs')},
 filter(k){filter=k;render()},look,
 add(k){if(toDeck(k)){S.d.push(k);save();tone(500,800,.08)}render();look(k)},rem(k){const i=S.d.indexOf(k);if(i>=0)S.d.splice(i,1);save();tone(500,300,.08);render();look(k)},
 back:k=>behind(k),peek(v){const[k,g]=v.split(':');behind(k,g==='1');document.querySelector('[data-a^="peek"]').focus()},
 buyback(v){const[k,g]=v.split(':'),[,p,q]=BACKS[k],o=S.b[k]||0,c=g==='1'?q-p:p;if(o!==+g||S.n<c||!o&&BACKS[k].length>3)return;S.n-=c;S.b[k]=g==='1'?2:1;S.bk=k;save();g==='1'?twinkle():tune([523,659,784]);render();behind(k)},
 pet(k){if(!B[k]||!PETS[petKind(k)])return;if(!hasPet(k))return petBuy(k);if(worn(k))return;S[petKind(k)==='cat'?'fc':'fm']=k;save();groom();tone(500,800,.1);render()},
 buypet(k){const p=PETPRICE[petKind(k)];if(!p||!B[k]||hasPet(k)||S.n<p)return;S.n-=p;S.fo[k]=1;S[petKind(k)==='cat'?'fc':'fm']=k;save();groom();close();tune([523,659,784,1047]);render()},
 useback(k){if(!S.b[k])return;S.bk=k;save();tone(500,800,.1);render();behind(k)},
 backfoil(k){if(S.b[k]<2)return;S.b[k]=S.b[k]===2?3:2;save();S.b[k]===2?twinkle():tone(700,400,.1);render();behind(k);document.querySelector('.foilbtn').focus()},
 glint(k){if(!(k in S.f))return;S.f[k]=S.f[k]?0:1;save();S.f[k]?twinkle():tone(700,400,.1);render();look(k);document.querySelector('.foilbtn').focus()},
 // Auffüllen: K.fill mischt günstige und teure Karten und legt Mäuse zu Katzen
 fill(){close();const old=S.d.length;S.d=K.fill(S.d,own);const n=S.d.length-old,cheap=S.d.filter(k=>D[k][1]<3).length,figs=S.d.filter(k=>D[k][0]==='F').length;save();tune([523,659]);filter='deck';tab='cards';render();
  dialog(`${img('me')}<h2>${T`${n===1?T('Eine Karte'):n+T(' Karten')} dazugelegt`}</h2><p>${T`Dein Deck hat jetzt ${figs} Figuren und ${S.d.length-figs} andere Karten. Insgesamt kosten ${cheap} Karten höchstens 2 Häppchen, damit du früh etwas ausspielen kannst.`}</p><button class="go" data-a="close">${T`Ansehen`}</button>`)},
 empty(){S.d=[];save();render()},
 rip:(v,e)=>nudge(e),next(){pulled=null;render();scrollTo(0,0);document.querySelector('.tow .pack')?.focus({preventScroll:true})},buy(){if(S.n<PRICE)return;S.n-=PRICE;S.p++;save();tone(988,1319,.15,'square',.04);tow=2;render();tow=1;document.querySelector('.stage').scrollIntoView({block:'nearest'});const el=document.querySelector('.tow');for(let i=1;i<6&&!calm;i++)setTimeout(()=>el.isConnected&&tone(170,120,.05,'triangle',.04),i*230);setTimeout(()=>el.isConnected&&[1700,2100].forEach((f,i)=>tone(f,f*1.2,.06,'square',.03,i*.09)),calm?0:1450)},flip(i){flip(+i)},flipall(){shownUp=shownUp.map(v=>v?1:2);pulled.some(p=>p.foil)?twinkle():tune([523,659,784]);render();shownUp=shownUp.map(()=>1)},done(){pulled=null;render()},
 deal(i){const o=S.o[i];if(!o||!spare(o.give))return;S.c[o.give]--;gain(o.get);S.o.splice(i,1);S.ox++;S.o=S.o.filter(o=>spare(o.give));bump('swap');save();tune([659,784,988]);render();look(o.get)},
 three(){const k=kind(),miss=KEYS.filter(k=>!own(k));if(!k||!miss.length)return;S.c[k]-=3;bump('swap');const l=miss.filter(k=>rar(k)<3),n=pick(l.length&&Math.random()<.85?l:miss);gain(n);S.o=S.o.filter(o=>spare(o.give));save();tune([523,659,784,988,1319]);render();look(n)},
 other(){sort++;render()},
 fight(i){close();S.g?dialog(`<h2>${T`Neues Duell?`}</h2><p>${T`Dein Duell gegen ${FOES[S.g.f].n} läuft noch.`}</p><div class="row mid"><button class="go" data-a="resume">${T`Fortsetzen`}</button><button data-a="fresh:${i}">${T`Neu beginnen`}</button></div>`):fight(+i)},fresh(i){close();fight(+i)},resume(){close();resume()},run(){close();sneak()},enter(){sign();close();render()},rerun(){sign();close();sneak()},round(d){S.r=Math.max(0,Math.min(S.rs.length-1,S.r+ +d));save();render()},
 hand(i){sel=sel===+i?-1:+i;held=-1;note='';const c=G.p[0].hand[i];hid=!!c&&D[c][1]>G.p[0].e&&veil(c);tone(700,950,.05);render()},
 slot(v){const w=+v[0],i=+v[1],k=sel>=0?G.p[0].hand[sel]:null;
  if(k&&fits().includes(i)&&(D[k][0]==='X')===(w===1))return mine(sel,i,hid);
  const f=G.p[w].board[i];if(f){sel=-1;held=w?10+i:i;note=f.down?w?T('Eine verdeckte Karte. Sie zählt gerade nicht mit.'):T`${name(f.k)} liegt verdeckt und zählt gerade nicht mit. Zu Beginn deines nächsten Zuges wird sie für 1 Häppchen aufgedeckt.`:T`${name(f.k)}: Angriff ${K.atk(G.p[w],i)}, Leben ${f.h}. ${K.tired(G,f)?T('Greift erst im nächsten Zug an. '):''}${f.sh?badge('shield')+T('Schild: Fängt den nächsten Treffer ganz ab. '):''}${f.kw.map(q=>badge(q)+KW[q].join(': ')).join(' ')}${rugAt(w,i)&&!f.down?` ${rugText(rugAt(w,i))}`:''}`;if(!busy)render()}else if(rugAt(w,i)&&!k){held=-1;note=rugText(rugAt(w,i));if(!busy)render()}},
 veil(){if(sel<0)return;hid=!hid;tone(520,380,.07);render()},fold(i){mine(-1,+i,true)},prod(i){mine(-2,+i,true)},
 cast(){mine(sel,-1)},end:endTurn,
 quit(){dialog(`<div class="versus">${img(duo?SEAT[duo.seat][1]:'me')}<h2>${T`Pause`}</h2>${img(F.k)}</div>${duo||quiz>=0?'':`<p class="chance ${S.t?'':'spent'}">${img('tarot')}${CHANCE()}</p>`}<div class="pause">${pauseRow('close','play',T('Weiterspielen'),'go')}${pauseRow('help','book',T('Regeln'))}${pauseRow('sound',!S.snd?'mute':S.mu?'sound':'nosong',volume().join(' '))}${quiz>=0?pauseRow('redo','again',T('Von vorn'))+pauseRow('leave','flag',T('Zur Übersicht')):pauseRow('leave','moon',T('Später fortsetzen'))+pauseRow('give','flag',T('Aufgeben'))}</div>`)},
 leave(){close();match++;G=null;busy=false;tab=quiz>=0?'riddles':duo?'duo':run?'night':'home';run=false;quiz=-1;duo=null;render()},give(){close();if(duo)return duoEnd(false);if(run)return dusk(false,true);match++;G=null;S.g=null;save();tab='home';render();chirp(F.k);dialog(`<h2>${T`Aufgegeben`}</h2>${lastWord(false)}<button class="go" data-a="close">${T`Zum Menü`}</button>`)}
};
async function mine(h,i,dn){if(busy||G.who||h<0&&!dn)return;const id=match;await put(0,h,i,dn);if(K.over(G)>=0){busy=true;await pace(700);if(id!==match||await ended())return;busy=false;render()}keep()}
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b||b.disabled)return;const[a,v]=b.dataset.a.split(/:(.*)/);ACT[a]?.(v,e)});

(async()=>{
 document.querySelector('main h2').textContent=T('Karten werden gemischt …');
 const im=new Image();im.src=BOGEN;await im.decode();
 Object.entries(B).forEach(([k,[,,,w,h]],i)=>{const X=i%10*32,Y=(i/10|0)*20,c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(im,X,Y,w,h,0,0,w,h);
  // durchsichtigen Rand abschneiden, damit die Bilder die Karte füllen
  const d=g.getImageData(0,0,w,h).data;let a=w,b=h,q=0,r=0;for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(d[(y*w+x)*4+3]){a=Math.min(a,x);q=Math.max(q,x);b=Math.min(b,y);r=Math.max(r,y)}
  const o=document.createElement('canvas');o.width=q-a+1;o.height=r-b+1;o.getContext('2d').drawImage(c,-a,-b);pics[k]=o.toDataURL();cans[k]=o});
 {const c=document.createElement('canvas'),g=c.getContext('2d');c.width=7;c.height=9;ROSE.split('|').forEach((l,y)=>[...l].forEach((p,x)=>{if(p!=='.'){g.fillStyle={r:'#ff6b4a',d:'#d9342f',a:'#6fae3f'}[p];g.fillRect(x,y,1,1)}}));cans.rose=c}
 {const c=document.createElement('canvas'),g=c.getContext('2d');c.width=9;c.height=8;g.fillStyle='#fffaf0';'..xx.xx..|..xx.xx..|xx.....xx|xx.xxx.xx|..xxxxx..|.xxxxxxx.|.xxxxxxx.|..xx.xx..'.split('|').forEach((l,y)=>[...l].forEach((p,x)=>p==='x'&&g.fillRect(x,y,1,1)));pics.paw=c.toDataURL()}
 for(const w in SIGN){const c=document.createElement('canvas'),g=c.getContext('2d');c.width=c.height=9;g.fillStyle='#fff';SIGN[w].split('|').forEach((l,y)=>[...l].forEach((p,x)=>p==='x'&&g.fillRect(x,y,1,1)));pics['sg-'+w]=c.toDataURL()}
 for(const k in ICON){const c=document.createElement('canvas'),g=c.getContext('2d');c.width=c.height=11;ICON[k].split('|').forEach((l,y)=>[...l].forEach((p,x)=>{if(INK[p]){g.fillStyle=INK[p];g.fillRect(x,y,1,1)}}));pics['ic-'+k]=c.toDataURL()}
 // Mond für das Farbenmenü, 42×42 Punkte: Schatten unten rechts, Krater [x, y, Radius] mit hellem Rand
 {const c=document.createElement('canvas'),g=c.getContext('2d');c.width=c.height=42;const inside=(x,y,a,b,r)=>(x-a)**2+(y-b)**2<r*r,pits=[[13,12,5],[27,9,3],[22,22,6.5],[9,25,3.5],[33,20,3],[16,34,4],[30,33,4],[5,17,1.6],[20,4,1.5],[36,28,1.6],[24,38,1.6]];
  for(let y=0;y<42;y++)for(let x=0;x<42;x++){if(!inside(x,y,20.5,20.5,20.8))continue;let f=inside(x,y,17,17,19.5)?'#ffe08a':'#efc05c';for(const[a,b,r]of pits)if(inside(x,y,a,b,r))f=inside(x,y,a+1,b+1,r-.6)?'#d9a441':'#b98230';else if(inside(x,y,a+1,b+1,r))f='#fff3c4';g.fillStyle=f;g.fillRect(x,y,1,1)}pics.mond=c.toDataURL()}
 for(const k in FLAG){const c=document.createElement('canvas'),g=c.getContext('2d');c.width=15;c.height=9;FLAG[k].split('|').forEach((l,y)=>[...l].forEach((p,x)=>{g.fillStyle=DYE[p];g.fillRect(x,y,1,1)}));pics['fl-'+k]=c.toDataURL()}
 groom();render();if(!S.seen){S.seen=true;save();help()}else if(!S.m)talent();else if(second())fete()
})();
}
