// Karten und Spielregeln, ohne Oberfläche. Läuft im Browser (window.K) und in Node (Tests)
{
// Art: F Figur, O wirkt auf eigene Figur, X auf gegnerische Figur, Z ohne Ziel
// [Art, Kosten, Angriff, Leben, Seltenheit 1-3, Fähigkeiten, Wirkungen]
const D={
 v:['F',2,2,2,1,'wander'],p:['F',3,3,2,1,'roll'],c:['F',4,2,5,1,'',[['heal',2]]],b:['F',4,2,3,2,'',[['bounce']]],z:['F',4,4,3,2,'roll'],
 e:['F',1,2,1,1],w:['F',2,1,3,1,'tangle'],d:['F',1,1,2,1,'wander'],q:['F',2,2,2,1,'',[['weak',1]]],
 milk:['X',2,0,0,1,'',[['hit',3]]],cocoa:['X',3,0,0,2,'',[['bounce']]],suds:['X',1,0,0,1,'',[['hit',2]]],
 o:['F',2,3,1,1,'roll'],n:['F',2,1,4,1],u:['F',3,2,4,1,'roll wander'],soup:['Z',4,0,0,2,'',[['all',2]]],trap:['X',3,0,0,1,'',[['hit',5]]],cheese:['Z',1,0,0,1,'',[['heal',3]]],
 bee:['F',2,2,1,1,'slip'],ball:['F',2,1,3,1,'wander slip'],mower:['F',5,5,4,2,'roll'],barrow:['F',3,2,2,2,'',[['draw',1]]],brook:['Z',3,0,0,2,'',[['all',1],['draw',1]]],
 spud:['F',1,1,3,1],spider:['F',3,2,3,2,'tangle'],sled:['F',4,3,3,2,'',[['draw',1]]],basket:['F',2,0,6,1],leak:['Z',5,0,0,3,'',[['all',3]]],
 cone:['F',2,1,3,1,'shield'],gauze:['F',2,1,2,1,'tangle',[['heal',2]]],jab:['F',3,2,2,2,'',[['hit',2]]],crate:['F',4,2,5,2,'shield'],wash:['Z',2,0,0,1,'',[['cure'],['heal',2]]],
 cat0:['F',4,3,5,2,'',[['heal',2]]],cat1:['F',4,3,3,2,'slip'],cat2:['F',3,4,2,2],cat3:['F',4,3,4,2,'shield'],cat4:['F',5,4,5,3,'',[['draw',1]]],
 mouse0:['F',1,1,2,1,'cuddle'],mouse1:['F',2,1,3,1,'cuddle',[['heal',2]]],mouse2:['F',2,2,2,2,'cuddle'],mouse3:['F',3,2,2,2,'cuddle',[['steal',1]]],mouse4:['F',3,2,3,2,'cuddle',[['draw',1]]],
 hero1:['F',5,5,3,3,'roll'],hero2:['F',4,3,4,3,'',[['steal',1]]],hero3:['F',3,3,2,3,'slip'],
 friend1:['F',3,1,5,2,'spiky'],friend2:['F',2,1,1,2,'',[['draw',1]]],friend3:['F',3,2,3,2,'',[['nrg',2]]],
 super:['O',4,0,0,3,'',[['a',3],['h',3]]],nut:['Z',0,0,0,2,'',[['nrg',1]]],cup:['Z',2,0,0,1,'',[['heal',5]]],tarot:['Z',2,0,0,2,'',[['draw',2]]],ninth:['Z',5,0,0,3,'',[['heal',9]]],
 den:['O',2,0,0,2,'',[['give','slip'],['a',1]]],gift:['Z',3,0,0,2,'',[['draw',2],['nrg',1]]],helm:['O',1,0,0,1,'',[['sh']]],feast:['Z',5,0,0,3,'',[['allbuff',2]]],dark:['Z',3,0,0,2,'',[['tgall']]],
 quake:['Z',4,0,0,3,'',[['quake',4]]],thief:['Z',2,0,0,2,'',[['steal',1]]],clean:['Z',4,0,0,3,'',[['allsh'],['heal',3]]],eddi:['F',3,2,4,3,'',[['draw',1]]],party:['Z',4,0,0,3,'',[['party',2]]]
};
// Sushi: die Form bestimmt die Grundwirkung, die Sorte den Bonus
const FORM={nigiri:[1,[['a',2]]],temaki:[1,[['h',3]]],maki:[1,[['a',1],['h',1]]],insideout:[2,[['a',2],['h',2]]],inari:[1,[['sh']]]};
const SORT=[[0,['heal',1]],[1,['a',1]],[0,['face',1]],[1,['hit',2]],[1,['draw',1]]];
for(const f in FORM)SORT.forEach(([c,o],i)=>D[f+'_'+i]=['O',FORM[f][0]+c,0,0,f==='insideout'||i===4?2:1,'',o[0]==='a'&&FORM[f][1][0][0]==='a'?[['a',FORM[f][1][0][1]+1],...FORM[f][1].slice(1)]:[...FORM[f][1],o]]);
const KW={roll:['Rollt drüber','Überschüssiger Schaden trifft den Gegner.'],slip:['Huscht vorbei','Greift immer direkt den Gegner an.'],wander:['Wandert','Zieht nach dem Angriff auf einen freien Nachbarplatz.'],tangle:['Verheddert','Wer den Treffer überlebt, setzt seinen nächsten Angriff aus.'],shield:['Schild','Fängt den ersten Treffer ganz ab.'],spiky:['Stachelig','Wer hier angreift, verliert 1 Leben.'],cuddle:['Kuschelt','Katzen direkt daneben haben +1 Angriff.']};
// Sonderregeln ab Runde 2 und ab dem sechsten Gegner der Endlosnacht. Sie gelten im ganzen Duell für beide Seiten: [Name, Erklärung]
const RULES={two:['Volle Näpfe','Jeder zieht pro Zug zwei Karten.'],slow:['Müde Pfoten','Figuren greifen einen Zug später an.'],turn:['Neugierige Nasen','Gegner umdrehen für 2 Häppchen.'],feast:['Mitternachtsbuffet','Ein Häppchen mehr pro Zug.'],moon:['Vollmond','Alle Figuren haben +1 Angriff.']},LAWS=Object.keys(RULES);
const cat=k=>/^cat/.test(k),HAND=7,DECK=20,LANES=3,MAXE=8,DAWN=11;
const pl=(n,a,b)=>n===1?a:b.replace('#',n);
function text(k){
 const[t,,,,,kw,ops=[]]=D[k],who=t==='F'?'die Figur gegenüber':'eine gegnerische Figur',opp=t==='O'?'die Figur gegenüber':who;
 const T={hit:n=>`${n} Schaden für ${opp}.`,face:n=>`${n} Schaden für den Gegner.`,heal:n=>`Du bekommst ${n} Leben.`,draw:n=>pl(n,'Zieh eine Karte.','Zieh # Karten.'),nrg:n=>`+${n} Häppchen in diesem Zug.`,all:n=>`${n} Schaden für alle gegnerischen Figuren.`,quake:n=>`${n} Schaden für alle Figuren, auch deine.`,
  a:n=>`+${n} Angriff.`,h:n=>`+${n} Leben für die Figur.`,sh:()=>'Gibt einen Schild, der einen Treffer abfängt.',tgall:()=>'Alle gegnerischen Figuren setzen ihren nächsten Angriff aus.',bounce:()=>`Schickt ${opp} zurück auf die Hand.`,weak:n=>`Die Figur gegenüber verliert ${n} Angriff.`,steal:n=>'Stiehl eine zufällige Handkarte.',allbuff:n=>`Alle deine Figuren: +${n} Angriff und +${n} Leben.`,allsh:()=>'Alle deine Figuren bekommen einen Schild.',party:n=>`${n} Schaden für den Gegner je eigener Figur.`,give:()=>'Die Figur huscht ab jetzt vorbei und trifft direkt den Gegner.',cure:()=>'Heilt alle deine Figuren ganz.'};
 const o=ops.map(([op,n])=>T[op](n)).join(' ');
 return[...(kw||'').split(' ').filter(Boolean).map(w=>`${KW[w][0]}: ${KW[w][1]}`),o&&(t==='F'?'Beim Ausspielen: ':'')+o].filter(Boolean).join(' ')||'Keine Besonderheiten, aber zuverlässig.';
}
const mix=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const has=(f,w)=>f.kw.includes(w);
function make(k){const[,,a,h,,kw]=D[k],w=(kw||'').split(' ').filter(Boolean);return{k,a,h,mh:h,kw:w.filter(x=>x!=='shield'),sh:w.includes('shield'),tg:false}}
// Verdeckte Figur (down): liegt auf dem Teppich, zählt aber für Kampf und Wirkungen nicht. open gibt nur offene Figuren zurück
const open=(p,i)=>p.board[i]&&!p.board[i].down?p.board[i]:null;
function atk(p,i){const f=p.board[i];return Math.max(0,f.a+(p.moon||0)+(cat(f.k)?[i-1,i+1].filter(j=>open(p,j)&&has(p.board[j],'cuddle')).length:0))}
const ev=(s,...e)=>s.ev&&s.ev.push(e);
function hurt(s,w,i,n){const f=open(s.p[w],i);if(!f||n<1)return 0;if(f.sh){f.sh=false;ev(s,'block',w,i);return 0}f.h-=n;ev(s,'hit',w,i,n);if(f.h<=0){s.p[w].board[i]=null;ev(s,'gone',w,i,f.k);return-f.h}return 0}
function face(s,w,n){if(n>0){s.p[w].life-=n;ev(s,'face',w,-1,n)}}
function heal(s,w,n){s.p[w].life+=n;ev(s,'heal',w,-1,n)} // ohne Obergrenze: Leben dürfen über den Startwert steigen
function draw(s,w,n){const p=s.p[w];while(n-->0&&p.deck.length&&p.hand.length<HAND)p.hand.push(p.deck.pop())}
function fx(s,w,i,ops=[]){
 const me=s.p[w],op=s.p[1-w],all=[0,1,2],ups=p=>all.map(j=>open(p,j)).filter(Boolean);
 for(const[o,n]of ops){const f=open(me,i),g=open(op,i);
  if(o==='hit')hurt(s,1-w,i,n);else if(o==='face')face(s,1-w,n);else if(o==='heal')heal(s,w,n);else if(o==='draw')draw(s,w,n);else if(o==='nrg')me.e+=n;
  else if(o==='all')all.forEach(j=>hurt(s,1-w,j,n));else if(o==='quake')all.forEach(j=>{hurt(s,0,j,n);hurt(s,1,j,n)});
  else if(o==='a'&&f)f.a+=n;else if(o==='h'&&f){f.h+=n;f.mh+=n}else if(o==='sh'&&f)f.sh=true;
  else if(o==='tgall')ups(op).forEach(q=>q.tg=true);
  else if(o==='bounce'&&g){op.board[i]=null;if(op.hand.length<HAND)op.hand.push(g.k)}
  else if(o==='weak'&&g)g.a=Math.max(0,g.a-n);
  else if(o==='steal'){if(op.hand.length&&me.hand.length<HAND)me.hand.push(...op.hand.splice(Math.random()*op.hand.length|0,1))}
  else if(o==='allbuff')ups(me).forEach(q=>{q.a+=n;q.h+=n;q.mh+=n});else if(o==='allsh')ups(me).forEach(q=>q.sh=true);
  else if(o==='party')face(s,1-w,n*ups(me).length);else if(o==='give'&&f)has(f,n)||f.kw.push(n);
  else if(o==='cure')ups(me).forEach(q=>q.h=Math.max(q.h,q.mh));
 }
}
const cost=(k,down)=>Math.max(0,D[k][1]-(down?1:0));
// Erlaubte Plätze einer Handkarte; Karten ohne Ziel melden [-1]
function spots(s,w,k,down){
 const p=s.p[w],t=D[k][0];if(cost(k,down)>p.e||down&&t!=='F')return[];
 if(t==='Z')return[-1];const b=t==='X'?s.p[1-w]:p;
 return[0,1,2].filter(i=>t==='F'||open(b,i));
}
// down legt eine Figur verdeckt: ein Häppchen günstiger, ihre Wirkung kommt erst beim Umdrehen
// h = -2 dreht bei der Regel turn eine gegnerische Figur um; h = -1 dreht stattdessen die eigene offene Figur auf Platz i wieder um (fold) und bringt ein Häppchen
function play(s,w,h,i,down){if(h===-1)return fold(s,w,i);if(h===-2)return prod(s,w,i);const p=s.p[w],k=p.hand[h];if(k===undefined||!spots(s,w,k,down).includes(i))return false;p.hand.splice(h,1);p.e-=cost(k,down);if(D[k][0]==='F')p.board[i]={...make(k),n:s.n,t:s.n};if(down){p.board[i].down=true;return true}fx(s,w,i,D[k][6]);return true}
// Zurückdrehen geht nicht im selben Zug, in dem die Figur ausgespielt oder aufgedeckt wurde (n = Zug). done: ihre Ausspiel-Wirkung ist verbraucht
const foldable=(s,w,i)=>{const f=open(s.p[w],i);return!!f&&f.n!==s.n};
function fold(s,w,i){if(!foldable(s,w,i))return false;const f=s.p[w].board[i];f.down=f.done=true;s.p[w].e++;return true}
const poke=(s,w,i)=>s.rule==='turn'&&s.p[w].e>1&&!!open(s.p[1-w],i);
function prod(s,w,i){if(!poke(s,w,i))return false;const f=s.p[1-w].board[i];f.down=f.done=true;s.p[w].e-=2;return true}
// Müde Pfoten: in dem Zug, in dem sie gelegt wurde (t), greift eine Figur nicht an
const tired=(s,f)=>s.rule==='slow'&&f.t===s.n;
// Zu Beginn des eigenen Zuges: verdeckte Figuren für je ein Häppchen umdrehen, von links nach rechts. Reicht es nicht, bleibt der Rest noch liegen
function reveal(s,w){const p=s.p[w];for(let i=0;i<LANES&&over(s)<0;i++){const f=p.board[i];if(!f?.down||p.e<1)continue;p.e--;delete f.down;f.n=s.n;ev(s,'flip',w,i,f.k);if(!f.done)fx(s,w,i,D[f.k][6])}}
// Eine Figur greift an. Gibt false zurück, wenn nichts passiert
function strike(s,w,i){
 const p=s.p[w],o=s.p[1-w],f=open(p,i);if(!f||tired(s,f))return false;
 if(f.tg){f.tg=false;ev(s,'zzz',w,i);return false}
 const a=atk(p,i),g=open(o,i);if(!a)return false;ev(s,'go',w,i);
 if(!g||has(f,'slip')){face(s,1-w,a);return true}
 const spiky=has(g,'spiky'),over=hurt(s,1-w,i,a);if(over>0&&has(f,'roll'))face(s,1-w,over);
 if(o.board[i]&&has(f,'tangle'))o.board[i].tg=true;if(spiky)hurt(s,w,i,1);return true;
}
function drift(s,w){const b=s.p[w].board,done=new Set();for(let i=0;i<LANES;i++){const f=b[i];if(!f||f.down||done.has(f)||!has(f,'wander'))continue;const j=[i+1,i-1].find(j=>j>=0&&j<LANES&&!b[j]);if(j!==undefined){b[j]=f;b[i]=null;done.add(f)}}}
function begin(s){const p=s.p[s.who];s.n++;p.max=Math.min(MAXE,p.max+1);p.e=p.max+(s.rule==='feast'?1:0);if(p.plus){p.e+=p.plus;p.plus=0;ev(s,'plus',s.who)}draw(s,s.who,s.rule==='two'?2:1);const r=Math.ceil(s.n/2);if(r>=DAWN)face(s,s.who,r-DAWN+1);reveal(s,s.who)}
// Greift gerade niemand an? Dann heißt der Zug Aussetzen; mit dem Talent skip gibt das ein Häppchen für den nächsten Zug
const idle=(s,w)=>![0,1,2].some(i=>open(s.p[w],i)&&!s.p[w].board[i].tg&&!tired(s,s.p[w].board[i])&&atk(s.p[w],i)>0);
function rest(s,w){if(!idle(s,w))return false;if(s.p[w].trait==='skip')s.p[w].plus=1;return true}
const over=s=>s.p[0].life<=0?1:s.p[1].life<=0?0:-1;
const side=(deck,life)=>({life,max:0,e:0,deck:mix(deck),hand:[],board:[null,null,null]});
function duel(a,b,la=20,lb=20,rule=''){const s={who:Math.random()<.5?0:1,n:0,p:[side(a,la),side(b,lb)]};if(rule)s.rule=rule;if(rule==='moon')s.p.forEach(p=>p.moon=1);draw(s,s.who,3);draw(s,1-s.who,4);s.p[1-s.who].hand.push('nut');begin(s);return s}
const clone=s=>{const c=JSON.parse(JSON.stringify(s));delete c.ev;return c};
// Bewertung: eigenen Angriff und Gegenangriff durchspielen
function rate(s,w){
 const c=clone(s),one=v=>{for(let i=0;i<LANES;i++)strike(c,v,i);drift(c,v)},worth=p=>p.board.reduce((n,f,i)=>n+(f?.down?(f.a*1.3+f.h*.8)*VEIL-1:f?atk(p,i)*1.3+f.h*.8+(f.sh?1.5:0)+f.kw.length*.4-(f.tg?1:0):0),0);
 one(w);if(over(c)===w)return 1e4;one(1-w);if(over(c)===1-w)return-1e4;
 const me=c.p[w],op=c.p[1-w];return me.life*.8-op.life+worth(me)-worth(op)+me.hand.length*1.3-op.hand.length*1.1;
}
// Was eine verdeckte Figur dem Computer im Vergleich zu einer offenen wert ist. Verdeckt legt er nur, wofür ihm genau ein Häppchen fehlt
const VEIL=.6;
// Bester nächster Zug der Gegenseite oder null; dizzy = Unaufmerksamkeit
function think(s,w,dizzy=0){
 let best=null,top=rate(s,w)+.05;
 s.p[w].hand.forEach((k,h)=>{if(Math.random()<dizzy)return;const down=D[k][0]==='F'&&cost(k)===s.p[w].e+1;for(const i of spots(s,w,k,down)){const c=clone(s);play(c,w,h,i,down);const v=rate(c,w);if(v>top){top=v;best=[h,i,down]}}});
 for(let j=0;j<LANES;j++)if(poke(s,w,j)&&Math.random()>=dizzy){const c=clone(s);prod(c,w,j);const v=rate(c,w);if(v>top){top=v;best=[-2,j]}}
 // Lohnt es sich, eine Figur umzudrehen, um sich mit dem Häppchen eine Karte leisten zu können?
 for(let j=0;j<LANES;j++)if(foldable(s,w,j)&&Math.random()>=dizzy){const b=clone(s);fold(b,w,j);b.p[w].hand.forEach((k,h)=>{if(cost(k)!==b.p[w].e)return;for(const i of spots(b,w,k)){if(i===j&&D[k][0]==='F')continue;const c=clone(b);play(c,w,h,i);const v=rate(c,w);if(v>top){top=v;best=[-1,j]}}})}
 return best;
}
const list=t=>t.split(' ').flatMap(x=>{const[k,n]=x.split('*');return Array(+n||1).fill(k)});
const START=list('mouse0*2 cat0 cat2 v*2 e*2 n*2 w p*2 bee milk*2 cheese nigiri_0 temaki_0 maki_1');
// Gegner: Kartenschlüssel, Spruch, Leben, Unaufmerksamkeit, Belohnung, Deck
const FOES=[
 {k:'friend2',n:'Dotter',say:'Piep! Ich übe noch.',life:15,dizzy:.4,win:40,d:list('e*2 d*2 spud*2 mouse0*2 mouse1 friend2*2 basket v*2 n*2 cheese suds*2 temaki_0')},
 {k:'hero3',n:'Klee',say:'Auf der Wiese bin ich schneller.',life:16,dizzy:.35,win:50,d:list('hero3 bee*2 ball*2 mower barrow*2 brook spud*2 o*2 e*2 suds*2 nigiri_1 den cone')},
 {k:'hero2',n:'Pfeffer',say:'Was dir gehört, gehört bald mir.',life:17,dizzy:.35,win:60,d:list('hero2*2 thief*2 mouse3 e spider*2 sled w*2 p*2 gauze v milk*2 trap nut n')},
 {k:'hero1',n:'Safran',say:'Aus dem Weg, ich rolle!',life:20,dizzy:.22,win:70,d:list('hero1*2 z*2 p*2 mower*2 cat2 o*2 u*2 friend3*2 jab*2 milk nigiri_3 maki_1')},
 {k:'eddi',n:'Eddi',say:'Willkommen im Eisfach. Zieh dich warm an.',life:22,dizzy:.1,win:90,d:list('eddi*2 cat3*2 cat4 crate*2 friend1*2 dark leak soup cone*2 jab*2 hero2 super trap*2')}];
// Gegner i in Runde q (0 = erste): mehr Leben, aufmerksamer, je Runde zwei schwache Karten gegen starke getauscht, ab Runde 6 ein Häppchen Vorsprung
const STRONG=['cat0','jab','friend1','hero2','cat3','hero1','crate','eddi','z','cat4','mower','super'];
// Glitzernde Figuren eines Gegners, nur fürs Auge: stufe zählt ab Dotter in Runde 1 (0) durch. Safran hat eine, Eddi zwei, danach werden es immer mehr
const glow=(d,stufe)=>[...new Set(d)].filter(k=>D[k][0]==='F').sort((a,b)=>D[b][4]-D[a][4]||D[b][1]-D[a][1]).slice(0,Math.max(0,stufe-2));
function boss(i,q=0){
 const f=FOES[i],d=[...f.d],n=Math.min(8,q*2);
 for(let j=0,at=i*2,swapped=0;swapped<n&&j<40;j++){const k=STRONG[(at+j)%STRONG.length];if(d.filter(x=>x===k).length>1)continue;
  const weak=d.map((x,o)=>[D[x][4]*3+D[x][1],o]).filter(([,o])=>!STRONG.includes(d[o])).sort((a,b)=>a[0]-b[0]);if(weak.length<4)break;d[weak[swapped%3+(weak.length>8?2:0)][1]]=k;swapped++}
 return{...f,d,foil:glow(d,i+q*5),rule:q?LAWS[(i+q-1)%5]:'',life:f.life+q*3,dizzy:f.dizzy*.75**q,win:Math.round(f.win*(1+q*.5)),head:q>4?1:0};
}
// Endlosnacht: Gegner Nummer n; die ersten fünf der Reihe nach, danach gemischt und je fünf eine Runde stärker. Alle haben etwas weniger Leben als sonst
const SNACK=5,night=(n,order)=>{const b=boss(n<5?n:order[n%5],Math.floor(n/5));return{...b,foil:glow(b.d,n),rule:n<5?'':LAWS[(n+Math.floor(n/5)-1)%5],life:Math.round(b.life*.75),win:12+n*3}};
// Duell gegen einen solchen Gegner beginnen
function meet(deck,life,b){const s=duel(deck,b.d,life,b.life,b.rule);if(b.head){s.p[1].max++;if(s.who===1)s.p[1].e++}return s}
// Deck auffüllen: legt Karte für Karte dazu, was dem Deck gerade am meisten bringt. have(k) = Zahl der Karten in der Sammlung
// CURVE: gewünschte Zahl je Preis (bis 1, 2, 3, 4, ab 5 Häppchen), FIGS: gewünschte Zahl an Figuren
const CURVE=[4,6,5,4,1],FIGS=14,slotOf=k=>Math.max(0,Math.min(4,cost(k)-1));
const WORTH={hit:1.1,face:.8,heal:.4,draw:1.7,nrg:1,all:2.2,quake:.8,a:1.2,h:.7,sh:1.6,tgall:3.5,bounce:3,weak:1.2,steal:2.4,allbuff:3,allsh:3.5,party:2.5,give:1.5,cure:1.5};
const PERK={roll:.8,slip:1.2,wander:.2,tangle:1.2,shield:1.8,spiky:1,cuddle:.6};
const merit=k=>{const[t,c,a,h,,kw,ops=[]]=D[k];return(t==='F'?a*1.3+h*.8:0)+(kw||'').split(' ').reduce((n,w)=>n+(PERK[w]||0),0)+ops.reduce((n,[o,v])=>n+WORTH[o]*(typeof v==='number'?v:1),0)-c*1.7};
const mouse=k=>(D[k][5]||'').includes('cuddle');
function fill(deck,have){
 deck=[...deck];
 while(deck.length<DECK){
  const curve=[0,0,0,0,0],n=f=>deck.filter(f).length;deck.forEach(k=>curve[slotOf(k)]++);
  const cats=n(cat),mice=n(mouse),figs=n(k=>D[k][0]==='F');let best=null,top=-1e9;
  for(const k in D){const used=n(x=>x===k);if(used>=Math.min(2,have(k)))continue;
   const s=slotOf(k),fig=D[k][0]==='F';
   const v=merit(k)+(curve[s]<CURVE[s]?1.5:(CURVE[s]-curve[s]-1)*1.5)+(fig?figs<FIGS?1.5:-3:deck.length-figs<DECK-FIGS?0:-4)
    +(mouse(k)?Math.min(3,cats)*.7-Math.max(0,mice-3):0)+(cat(k)?Math.min(3,mice)*.7:0)+Math.random()*.4;
   if(v>top){top=v;best=k}}
  if(!best)break;deck.push(best)}
 return deck}
const K={RULES,poke,tired,open,foldable,fill,boss,night,meet,SNACK,D,KW,FOES,START,HAND,DECK,LANES,DAWN,text,atk,spots,play,strike,drift,begin,idle,rest,over,duel,clone,think,mix,cost};
if(typeof module!=='undefined')module.exports=K;else window.K=K;
}
