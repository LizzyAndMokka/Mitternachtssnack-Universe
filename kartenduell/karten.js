// Karten und Spielregeln, ohne Oberfläche. Läuft im Browser (window.K) und in Node (Tests)
{
if(typeof module!=='undefined')globalThis.T=require('./sprache.js');
// Art: F Figur, O wirkt auf eigene Figur, X auf gegnerische Figur, Z ohne Ziel
// [Art, Kosten, Angriff, Leben, Seltenheit 1-3, Fähigkeiten, Wirkungen]
const D={
 v:['F',2,2,3,1,'wander'],p:['F',3,3,3,1,'roll'],c:['F',4,2,6,1,'',[['heal',2]]],b:['F',4,2,4,2,'',[['bounce']]],z:['F',4,4,4,2,'roll'],
 e:['F',1,2,2,1],w:['F',2,1,4,1,'tangle'],d:['F',1,1,3,1,'wander'],q:['F',2,2,3,1,'',[['weak',1]]],
 milk:['X',2,0,0,1,'',[['hit',3]]],cocoa:['X',3,0,0,2,'',[['bounce','X']]],suds:['X',1,0,0,1,'',[['hit',2]]],
 o:['F',2,3,2,1,'roll'],n:['F',2,1,5,1],u:['F',3,2,5,1,'roll wander'],soup:['Z',4,0,0,2,'',[['all',2]]],trap:['X',3,0,0,1,'',[['hit',5]]],cheese:['Z',1,0,0,1,'',[['heal',3]]],
 bee:['F',2,2,2,1,'slip'],ball:['F',2,1,4,1,'wander slip'],mower:['F',5,5,5,2,'roll'],barrow:['F',3,2,3,2,'',[['draw',1]]],brook:['Z',3,0,0,2,'',[['all',1],['draw',1]]],
 spud:['F',1,1,4,1],spider:['F',3,2,4,2,'tangle'],sled:['F',4,3,4,2,'',[['draw',1]]],basket:['F',2,0,7,1],leak:['Z',5,0,0,3,'',[['all',3]]],
 cone:['F',2,1,4,1,'shield'],gauze:['F',2,1,3,1,'tangle',[['heal',2]]],jab:['F',3,2,3,2,'',[['hit',2]]],crate:['F',4,2,6,2,'shield'],wash:['Z',2,0,0,1,'',[['cure'],['heal',2]]],
 cat0:['F',4,3,6,2,'',[['heal',2]]],cat1:['F',4,3,4,2,'slip'],cat2:['F',3,4,3,2],cat3:['F',4,3,5,2,'shield'],cat4:['F',5,4,6,3,'',[['draw',1]]],
 mouse0:['F',1,1,3,1,'cuddle'],mouse1:['F',2,1,4,1,'cuddle',[['heal',2]]],mouse2:['F',2,2,3,2,'cuddle'],mouse3:['F',3,2,3,2,'cuddle',[['steal',1]]],mouse4:['F',3,2,4,2,'cuddle',[['draw',1]]],
 hero1:['F',5,5,4,3,'roll'],hero2:['F',4,3,5,3,'',[['steal',1]]],hero3:['F',3,3,3,3,'slip'],
 friend1:['F',3,1,6,2,'spiky'],friend2:['F',2,1,2,2,'',[['draw',1]]],friend3:['F',3,2,4,2,'',[['nrg',2]]],
 super:['O',4,0,0,3,'',[['a',3],['h',3]]],nut:['Z',0,0,0,2,'',[['nrg',1]]],cup:['Z',2,0,0,1,'',[['heal',5]]],tarot:['Z',2,0,0,2,'',[['draw',2]]],ninth:['Z',5,0,0,3,'',[['heal',9]]],
 den:['O',2,0,0,2,'',[['give','slip'],['a',1]]],gift:['Z',3,0,0,2,'',[['draw',2],['nrg',1]]],helm:['O',1,0,0,1,'',[['sh']]],feast:['Z',5,0,0,3,'',[['allbuff',2]]],dark:['Z',3,0,0,2,'',[['tgall']]],
 quake:['Z',4,0,0,3,'',[['quake',4]]],thief:['Z',2,0,0,2,'',[['steal',1]]],clean:['Z',4,0,0,3,'',[['allsh'],['heal',3]]],eddi:['F',3,2,5,3,'',[['draw',1]]],party:['Z',4,0,0,3,'',[['party',2]]]
};
// Zweites Set, die Waldtierchen: vier Gruppen, die in sich zusammenarbeiten. Siebtes Feld ist die Gruppe, achtes die Wirkung, die nur beim Aufdecken kommt. Diese Karten gibt es nur im Waldbooster
// rudel: stärker mit anderen Waldtieren, vorrat: hebt Häppchen auf, nacht: will verdeckt gelegt werden, pilz: nutzt den Friedhof
const WOOD={
 marten:['F',1,1,3,1,'wood rudel',[],'rudel'],deer:['F',2,2,3,1,'wood',[['kh',1]],'rudel'],wolf:['F',3,2,5,2,'wood rudel',[],'rudel'],boar:['F',4,3,5,2,'wood',[['kina',1]],'rudel'],howl:['Z',3,0,0,2,'',[['kin',1],['draw',1]],'rudel'],bear:['F',5,3,7,3,'wood rudel roll',[],'rudel'],
 ant:['F',1,1,3,1,'wood hoard',[],'vorrat'],hamster:['F',2,2,5,1,'wood hoard',[],'vorrat'],beaver:['F',3,3,5,1,'wood hoard',[],'vorrat'],jay:['F',3,3,3,2,'wood hoard slip',[],'vorrat'],larder:['Z',1,0,0,2,'',[['stash',2]],'vorrat'],acorn:['O',0,0,0,3,'',[['feed',1]],'vorrat'],
 firefly:['F',1,1,2,1,'wood lurk',[],'nacht',[['nrg',1]]],bat:['F',2,2,2,1,'wood slip lurk',[],'nacht'],badger:['F',3,3,5,1,'wood lurk',[],'nacht',[['heal',2]]],owl:['F',3,3,4,2,'wood lurk',[],'nacht',[['draw',1]]],lynx:['F',4,4,4,3,'wood lurk',[],'nacht',[['hit',3]]],newmoon:['Z',2,0,0,2,'',[['wake'],['draw',1]],'nacht'],
 bolete:['Z',1,0,0,1,'',[['gheal',3]],'pilz'],leaves:['Z',1,0,0,1,'',[['mill',3],['draw',1]],'pilz'],amanita:['X',2,0,0,2,'',[['ghit',2]],'pilz'],moss:['Z',1,0,0,2,'',[['dig',1],['heal',2]],'pilz'],mole:['F',3,3,4,2,'wood',[['dig',1]],'pilz'],oak:['F',4,2,6,3,'',[['gbuff',1]],'pilz']
};
Object.assign(D,WOOD);
// Das geheime Waldtier: Belohnung für das zweite Puzzle, sonst nirgends zu bekommen
D.stag=['F',5,3,5,3,'wood',[['kin',1]],'rudel'];
// Letztes Licht: Belohnung für einen Sieg mit nur einem Leben, sonst nirgends zu bekommen
D.licht=['Z',3,0,0,3,'',[['guard',1]]];
// Taschenuhr: Belohnung für fünfmal Aufziehen der Monduhr, sonst nirgends zu bekommen. Zeigt zufällig eins von vier Dingen
D.taschenuhr=['Z',3,0,0,3,'',[['uhr',6]]];
// Elster: Belohnung für alle Glitzerkarten, sonst nirgends zu bekommen
D.elster=['F',4,3,4,3,'',[['draw',1],['peck',1]]];
// Die drei Pilze aus dem Pilzkreis: Belohnung für die ersten drei Siege über den Erzfeind, sonst nirgends zu bekommen
D.glitzer=['F',4,0,10,3,'funkel'];/* Glas voller Glitzer: gibt es nur auf dem Mitternachtsbuffet */
D.tuepfel=['F',3,3,4,3,'',[['all',1]]];D.stoepsel=['F',3,1,8,3,'shield'];D.schirmchen=['F',3,1,5,3,'pflege'];
// Die drei Tiere aus der alten Eiche, ebenso
D.wurm=['F',3,5,5,3,'tauch wood'];D.fuessler=['F',3,3,6,3,'regen wood'];D.kaefer=['F',3,2,7,3,'reflekt wood'];
// Fisch im Taucherhelm: Belohnung für zehn Unterwasserkämpfe, sonst nirgends zu bekommen
D.helmfisch=['F',3,2,3,3,'shield klirr'];
// Riley findet Snacks: den nächsten im Deck, sonst einen vom Friedhof. p.nase = welcher Snack in diesem Zug 1 Häppchen weniger kostet
D.riley=['F',3,3,4,3,'',[['spuer',1]]];
// Auch diese Karten aus dem ersten Set sind Waldtiere
for(const k of['hero1','hero2','hero3','friend1','friend3'])D[k][5]=(D[k][5]+' wood').trim();
const flips=k=>D[k][8]||[],group=k=>D[k][7]||'';
// Sushi: die Form bestimmt die Grundwirkung, die Sorte den Bonus
const FORM={nigiri:[1,[['a',2]]],temaki:[1,[['h',3]]],maki:[1,[['a',1],['h',1]]],insideout:[2,[['a',2],['h',2]]],inari:[1,[['sh']]]};
const SORT=[[0,['heal',1]],[1,['a',1]],[0,['face',1]],[1,['hit',2]],[1,['draw',1]]];
for(const f in FORM)SORT.forEach(([c,o],i)=>D[f+'_'+i]=['O',FORM[f][0]+c,0,0,f==='insideout'||i===4?2:1,'',o[0]==='a'&&FORM[f][1][0][0]==='a'?[['a',FORM[f][1][0][1]+1],...FORM[f][1].slice(1)]:[...FORM[f][1],o]]);
const KW={roll:['Rollt drüber','Überschüssiger Schaden trifft die Gegenseite.'],slip:['Huscht vorbei','Greift immer direkt die Gegenseite an.'],wander:['Wandert','Zieht nach dem Angriff auf einen freien Nachbarplatz.'],tangle:['Verheddert','Wer den Treffer überlebt, setzt seinen nächsten Angriff aus.'],shield:['Schild','Fängt den ersten Treffer oder Streich ganz ab.'],klirr:['Bruchhelm','Zerspringt der Schild zum ersten Mal, gibt es +2 Angriff.'],spiky:['Stachelig','Wer hier angreift, verliert 1 Leben.'],cuddle:['Kuschelt','Katzen direkt daneben haben +1 Angriff.'],rudel:['Rudel','+1 Angriff für jedes andere offene Waldtier bei dir.'],hoard:['Hamstert','Bis zu 2 übrige Häppchen behältst du für deinen nächsten Zug.'],lurk:['Nachtaktiv','Verdeckt gelegt, bekommt sie beim Aufdecken +1 Angriff und +2 Leben.'],pflege:['Umsorgt','Zu Beginn deines Zuges bekommen deine anderen offenen Figuren 1 Leben.'],tauch:['Taucht ab','Ist nach jedem Angriff einen Zug lang unter der Erde. Dort greift er nicht an und nimmt nur halben Schaden.'],regen:['Wächst nach','Zu Beginn deines Zuges heilt sich die Figur um 2 Leben.'],reflekt:['Wirft zurück','Wer hier angreift, bekommt die Hälfte seines Schadens selbst ab.'],funkel:['Verstreut Glitzer','Solange die Figur offen liegt, haben deine anderen Figuren +2 Angriff und verlieren bei jedem Treffer 1 Leben weniger.'],wood:['Waldtier','Zählt für alle Karten, die Waldtiere brauchen.']};
// Sonderregeln: Ab Runde 2 und ab dem sechsten Duell der Endlosnacht hat etwa jedes zweite Duell (ODDS) eine zufällige. Sie gelten im ganzen Duell für beide Seiten: [Name, Erklärung]
const RULES={two:['Volle Näpfe','Beide ziehen pro Zug zwei Karten.'],slow:['Müde Pfoten','Figuren greifen einen Zug später an.'],turn:['Neugierige Nasen','Gegnerische Figur umdrehen für 2 Häppchen.'],feast:['Extraportion','Ein Häppchen mehr pro Zug.'],moon:['Vollmond','Alle Figuren haben +1 Angriff.']},LAWS=Object.keys(RULES),ODDS=.5;
// Besondere Teppiche: In etwa jedem zweiten Duell (RUGODDS) liegen welche aus, mal auf beiden Seiten, mal nur auf einer (BOTH). Art und Platz werden je Seite einzeln ausgelost: p.rug = {k Art, i Platz, used schon verbraucht}
const RUGS={claw:['Kratzteppich','Die Figur darauf hat +1 Angriff.'],fluff:['Flauschteppich','Eine Figur, die hier gelegt wird, bekommt +2 Leben.'],blanket:['Kuscheldecke','Die erste Figur, die hier gelegt wird, bekommt einen Schild.'],crumb:['Krümelteppich','Wer hier eine Figur legt, bekommt 1 Häppchen zurück.'],sun:['Sonnenfleck','Liegt hier zu Beginn deines Zuges eine offene Figur, bekommst du 1 Leben.'],find:['Fundstück','Für die erste Figur, die hier gelegt wird, gibt es eine Karte.'],slide:['Rutschiger Läufer','Nach dem Angriff rutscht die Figur auf den Nachbarplatz, wenn er frei ist.'],wet:['Nasser Teppich','Die Figur darauf hat 1 Angriff weniger.'],fly:['Fliegender Teppich','Die Figur darauf huscht vorbei und trifft direkt die Gegenseite.']},RUGODDS=.5,BOTH=.6;
// Eigenheiten der Gegnerinnen und Gegner: wirken zu Beginn jedes dritten eigenen Zuges (QUIRKY) oder seltener. [Name, Erklärung, Abstand]. s.p[1].quirk = Schlüssel des Gegners
const QUIRKS={friend2:['Krümelspur','Jeden dritten Zug verliert Dotter einen Krümel. Du hast dann ein Häppchen mehr.'],hero3:['Hakenschlag','Jeden vierten Zug zieht Klee eine Karte mehr.',4],hero2:['Langfinger','Jeden vierten Zug stibitzt Pfeffer dir ein Häppchen für deinen nächsten Zug.',4],hero1:['Vollgas','Jeden dritten Zug bekommt eine Figur von Safran +1 Angriff.'],eddi:['Eiszeit','Jeden vierten Zug friert Nori einen deiner Teppiche für eine Runde ein. Dort greift niemand an, und du kannst nichts hinlegen.',4],uhu:['Lautloser Flug','Jeden vierten Zug dreht Wacholder eine deiner offenen Figuren um.',4],hamster:['Hamsterbacken','Jeden dritten Zug holt Müsli einen Vorrat aus den Backen und hat ein Häppchen mehr.'],mole:['Buddeln','Jeden dritten Zug buddelt Rosine eine Karte vom eigenen Friedhof wieder aus.'],wolf:['Rudelruf','Jeden vierten Zug bekommen alle offenen Figuren von Salbei +1 Leben.',4],pilz:['Zerfall','Bei 0 Leben zerfällt der Pilzkreis in drei kleine Pilze. Gewonnen hast du erst, wenn alle drei besiegt sind.'],eiche:['Morsch','Bei 0 Leben bricht die alte Eiche auf, und drei Tiere kommen aus dem Boden. Gewonnen hast du erst, wenn alle drei besiegt sind.'],axolotl:['Nachwachsen','Jeden dritten Zug bekommt Litschi 1 Leben zurück.'],oktopus:['Tintenwolke','Jeden vierten Zug dreht Aubergine eine deiner offenen Figuren um.',4],kugelf:['Aufplustern','Jeden dritten Zug bekommt eine Figur von Ananas +2 Leben.'],kokos:['Schäfchen zählen','Jeden vierten Zug macht Kokos eine deiner offenen Figuren müde. Sie setzt beim nächsten Angriff aus.',4],kakao:['Immer mit der Ruhe','Jeden vierten Zug hat Kakao danach zwei Häppchen mehr.',4],lynx:['Auf der Lauer','Jeden vierten Zug erschreckt Ingwer eine deiner offenen Figuren. Sie hat dann 1 Angriff weniger.',4]},QUIRKY=3;
// Jede Karte steckt in höchstens einem Paar. S.pr merkt sich entdeckte Paare nach ihrer Nummer, also neue nur hinten anhängen
// Kartenpaare: Liegen beide offen nebeneinander, bekommen beide einmalig den Bonus. [Karte, Karte, Name, Wirkung, Wert]
const PAIRS=[['cat0','mouse0','Beste Freundinnen','h',1],['cat2','mouse2','Nachtisch','h',1],['p','e','Kuchenteig','a',1],['v','b','Großputz','a',1],['d','ball','Spielzeugkiste','h',1],['owl','bat','Nachtschicht','a',1],['spider','w','Strickstunde','h',1],['jab','crate','Beim Tierarzt','sh',1],['hero1','u','Rollbahn','a',1],['hero3','friend3','Wettlauf','a',1],['hero2','mouse3','Diebesbande','a',1],['friend1','friend2','Kindergarten','h',1],['eddi','sled','Schlittenfahrt','sh',1],['wolf','deer','Waldfrieden','h',1],['bear','bee','Honigtopf','a',1]];
const BONUS={a:'+1 Angriff',h:'+1 Leben',sh:'einen Schild'},pairOf=k=>PAIRS.filter(p=>p[0]===k||p[1]===k);
const cat=k=>/^cat/.test(k),HAND=7,DECK=20,DECKMAX=30,LANES=3,MAXE=8,DAWN=11;
const pl=(n,a,b)=>n===1?a:b.replace('#',n);
// Lieblingssorte: Bei den Sushis der Sorte so zählt der Bonus doppelt
const sorted=k=>/^(nigiri|temaki|maki|insideout|inari)_[0-4]$/.test(k)?+k.slice(-1):-1;
function opsOf(k,so){const l=D[k][6]||[];if(so==null||!(Array.isArray(so)?so.includes(sorted(k)):sorted(k)===so))return l;const[o,v]=SORT[sorted(k)][1],i=l.findIndex(x=>x[0]===o);return l.map((x,j)=>j===i?[o,x[1]+v]:x)}
function text(k,so){
 const[t,,,,,kw]=D[k],ops=opsOf(k,so),who=t==='F'?T('die Figur gegenüber'):T('eine gegnerische Figur'),opp=t==='O'?T('die Figur gegenüber'):who;
 const FX={uhr:n=>T`Zufällig eins davon: ${n} Leben, zwei Karten, 3 Schaden für alle gegnerischen Figuren oder ein Schild für alle deine Figuren.`,peck:n=>T`Die Gegenseite hat in ihrem nächsten Zug ${n} Häppchen weniger.`,guard:()=>T('Wenn du in diesem Duell das nächste Mal unter 1 Leben fallen würdest, bleibst du stattdessen bei 1.'),hit:n=>T`${n} Schaden für ${opp}.`,face:n=>T`${n} Schaden für die Gegenseite.`,heal:n=>T`Du bekommst ${n} Leben.`,draw:n=>pl(n,T('Zieh eine Karte.'),T('Zieh # Karten.')),nrg:n=>T`+${n} Häppchen in diesem Zug.`,all:n=>T`${n} Schaden für alle gegnerischen Figuren.`,quake:n=>T`${n} Schaden für alle Figuren, auch deine.`,
  a:n=>T`+${n} Angriff.`,h:n=>T`+${n} Leben für die Figur.`,sh:()=>T('Gibt einen Schild, der einen Treffer oder Streich abfängt.'),tgall:()=>T('Alle gegnerischen Figuren setzen ihren nächsten Angriff aus.'),bounce:()=>T`Schickt ${opp} zurück auf die Hand.`,weak:n=>T`Die Figur gegenüber verliert ${n} Angriff.`,steal:n=>T('Stiehl eine zufällige Handkarte.'),allbuff:n=>T`Alle deine Figuren: +${n} Angriff und +${n} Leben.`,allsh:()=>T('Alle deine Figuren bekommen einen Schild.'),party:n=>T`${n} Schaden für die Gegenseite je eigener Figur.`,give:()=>T('Die Figur huscht ab jetzt vorbei und trifft direkt die Gegenseite.'),cure:()=>T('Heilt alle deine Figuren ganz.'),
  kh:n=>T`+${n} Leben für jedes andere offene Waldtier bei dir.`,kina:n=>T`Deine anderen Waldtiere bekommen +${n} Angriff.`,kin:n=>T`Alle deine Waldtiere: +${n} Angriff und +${n} Leben.`,stash:n=>T`Im nächsten Zug hast du ${n} Häppchen mehr.`,feed:()=>T('Verbraucht alle Häppchen, die du noch hast. Für jedes bekommt die Figur +1 Angriff und +1 Leben.'),wake:()=>T('Deckt deine verdeckten Figuren sofort und kostenlos auf.'),
  gheal:n=>T`Du bekommst ${n} Leben und 1 dazu für je zwei Karten auf deinem Friedhof.`,ghit:n=>T`${n} Schaden für ${opp} und 1 dazu für je zwei Karten auf deinem Friedhof.`,gbuff:()=>T('+1 Angriff und +1 Leben für je drei Karten auf deinem Friedhof.'),spuer:()=>T('Hol den nächsten Snack aus deinem Deck, notfalls vom Friedhof. In diesem Zug kostet er 1 Häppchen weniger.'),dig:()=>T('Hol eine zufällige Karte von deinem Friedhof auf die Hand.'),mill:n=>T`Die obersten ${n} Karten deines Stapels kommen auf deinen Friedhof.`};
 const o=ops.map(([op,n])=>FX[op](n)).join(' '),d=flips(k).map(([op,n])=>FX[op](n)).join(' ');
 return[...(kw||'').split(' ').filter(Boolean).map(w=>`${KW[w][0]}: ${KW[w][1]}`),o&&(t==='F'?T('Beim Ausspielen: '):'')+o,d&&T('Beim Aufdecken: ')+d].filter(Boolean).join(' ')||T('Keine Besonderheiten, aber zuverlässig.');
}
const mix=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const has=(f,w)=>f.kw.includes(w);
// Talente: p.tl = Talente dieses Duells, p.zw = davon auf Stufe II, p.tu = wie oft sie schon gewirkt haben
const frisch=(p,t)=>!!p.tl&&p.tl.includes(t)&&(p.tu?.[t]||0)<(p.zw?.includes(t)&&t!=='katze'&&t!=='hunger'?2:1),wirkt=(s,w,t,i=-1)=>{const p=s.p[w];(p.tu??={})[t]=(p.tu[t]||0)+1;ev(s,'tal',w,i,t)};
const preis=(p,k,down)=>Math.max(0,cost(k,down)-(D[k][0]==='X'&&frisch(p,'streich')?1:0)-(p.nase===k?1:0));
function gruss(s,w,i){const p=s.p[w],f=p.board[i];if(!f)return;if(cat(f.k)&&frisch(p,'katze')){wirkt(s,w,'katze',i);f.a++;if(p.zw?.includes('katze')){f.h++;f.mh++}}if(/^mouse/.test(f.k)&&frisch(p,'maus')&&p.deck.length&&p.hand.length<HAND){wirkt(s,w,'maus',i);draw(s,w,1)}}
function make(k){const[,,a,h,,kw]=D[k],w=(kw||'').split(' ').filter(Boolean);return{k,a,h,mh:h,kw:w.filter(x=>x!=='shield'),sh:w.includes('shield'),tg:false}}
// Verdeckte Figur (down): liegt auf dem Teppich, zählt aber für Kampf und Wirkungen nicht. open gibt nur offene Figuren zurück
const open=(p,i)=>p.board[i]&&!p.board[i].down?p.board[i]:null;
// Liegt auf Platz i der Teppich k?
const on=(p,i,k)=>p.rug?.i===i&&p.rug.k===k;
// Glitzer: wie viele andere offene Figuren gerade für Platz i welchen verstreuen
const glanz=(p,i)=>[0,1,2].filter(j=>j!==i&&open(p,j)&&has(p.board[j],'funkel')).length;
function atk(p,i){const f=p.board[i];return Math.max(0,f.a+2*glanz(p,i)+(p.moon||0)-(p.spore||0)+(on(p,i,'claw')?1:on(p,i,'wet')?-1:0)+(cat(f.k)?[i-1,i+1].filter(j=>open(p,j)&&has(p.board[j],'cuddle')).length:0)+(has(f,'rudel')?[0,1,2].filter(j=>j!==i&&open(p,j)&&has(p.board[j],'wood')).length:0))}
// Friedhof: besiegte und ersetzte Figuren und alles, was nur einmal wirkt. Verdeckt Ersetztes bleibt geheim (?)
const bury=(p,k)=>(p.grave??=[]).push(k);
const ev=(s,...e)=>s.ev&&s.ev.push(e);
/* Erzfeind: Die Seite 1 ist mit einer Riesenfigur belegt, ihre Teppiche bleiben leer. riese = {t Nummer des nächsten Zugs, a Angriff, z zerfallen, tg setzt aus}.
   Jeder Treffer geht auf ihr Leben. Bei 0 zerfällt sie in KLEIN; danach zählt life nur noch deren Leben zusammen, und Treffer ins Leere gehen auf den schwächsten Pilz */
// Nach dem ersten und zweiten Sieg kommt er stärker wieder: riese.st = Stufe 0 bis 2, 3 = Glitzer, wurzel = Heilung je leerem Teppich
const STUFEN=[{life:40,a:4,wurzel:3,klein:[['tuepfel',4,7],['stoepsel',3,10],['schirmchen',2,6]]},{life:44,a:5,wurzel:3,klein:[['tuepfel',4,8],['stoepsel',3,11],['schirmchen',3,6]]},{life:50,a:5,wurzel:4,klein:[['tuepfel',5,9],['stoepsel',4,12],['schirmchen',3,8]]},/* Glitzer-Pilzkreis */{life:54,a:5,wurzel:4,klein:[['tuepfel',5,10],['stoepsel',4,13],['schirmchen',3,9]]}],ZUEGE=['ring','spore','wurzel'],
/* Die alte Eiche: a = Asthieb, sonne = Heilung in Sommer und Glitzer. Ihr dritter Zug hängt an der Jahreszeit, in der Glitzerstufe wechseln sich alle ab */EICHEN=[{life:42,a:7,sonne:5,klein:[['wurm',5,8],['fuessler',3,9],['kaefer',3,9]]},{life:48,a:9,klein:[['wurm',6,9],['fuessler',4,10],['kaefer',3,10]]},{life:53,a:10,klein:[['wurm',6,10],['fuessler',4,11],['kaefer',4,11]]},{life:56,a:10,sonne:6,klein:[['wurm',6,11],['fuessler',5,12],['kaefer',4,11]]}],JAHR=['sonne','laub','frost'],
stufen=k=>k==='eiche'?EICHEN:STUFEN,stufe=p=>stufen(p.riese?.k)[p.riese?.st||0];
const ZUG={ring:['Ringelreihen','Greift alle drei Teppiche gleichzeitig an und wird danach um 1 stärker.'],spore:['Sporenwolke','Deine Figuren haben in deinem nächsten Zug 1 Angriff weniger.'],wurzel:['Wurzeln schlagen','Heilt Leben für jeden Teppich, der bei dir leer ist.'],
 griff:['Wurzelgriff','Umschlingt deine stärkste offene Figur. Sie kann in deinem nächsten Zug nicht angreifen und nicht ersetzt werden. Für 2 Häppchen kannst du sie befreien.'],hieb:['Asthieb','Trifft deine stärkste offene Figur. Was zu viel ist, trifft dich. Danach wird der Hieb um 1 stärker.'],sonne:['Sonne tanken','Heilt sich.'],laub:['Laubsturm','Deckt deine stärkste offene Figur zu. Sie bleibt einen ganzen Zug lang verdeckt.'],frost:['Frost','In deinem nächsten Zug hast du ein Häppchen weniger.']};
const gross=p=>p.riese&&!p.riese.z,summe=p=>{if(p.riese?.z)p.life=p.board.reduce((n,f)=>n+(f?Math.max(0,f.h):0),0)};
function zerfall(s,w){const p=s.p[w];p.riese.z=1;p.board=stufe(p).klein.map(([k,a,h])=>({...make(k),a,h,mh:h,n:s.n,t:s.n,done:true}));summe(p);los(s);ev(s,'zerfall',w,-1)}
// Was die Riesenfigur als Nächstes tut, und wie sie es tut
const folge=q=>q.k==='eiche'?['griff','hieb',q.st<3?JAHR[q.st]:JAHR[Math.floor(q.t/3)%3]]:ZUEGE,naechster=s=>gross(s.p[1])?folge(s.p[1].riese)[s.p[1].riese.t%3]:'';
// Stärkste offene Figur der Seite p oder -1
const staerkste=p=>[0,1,2].filter(i=>open(p,i)).sort((a,b)=>atk(p,b)-atk(p,a)||p.board[b].h-p.board[a].h)[0]??-1;
function stampf(s){const p=s.p[1],o=s.p[0],q=p.riese,z=naechster(s);if(!z)return'';if(q.tg){q.tg=false;ev(s,'aus',1,-1);return'zzz'}q.t++;
 if(z==='ring'){for(const i of[0,1,2]){if(over(s)>=0)break;const f=open(o,i),a=Math.max(0,q.a-(q.weak||0));if(!a)continue;if(!f)face(s,0,a);else{const st=has(f,'spiky');hurt(s,0,i,a);if(st)face(s,1,1);if(!gross(p))break}}delete q.weak;q.a++}
 else if(z==='spore'){o.spore=1;for(const i of[0,1,2])if(open(o,i))ev(s,'spore',0,i)}
 else if(z==='griff'){const i=staerkste(o);if(i>=0){o.wurz=i;ev(s,'griff',0,i,0,o.board[i].k)}else face(s,0,3)}
 else if(z==='hieb'){const i=staerkste(o),a=Math.max(0,q.a-(q.weak||0));if(i<0)face(s,0,a);else{const f=o.board[i],h=f.h,sch=f.sh,mehr=hurt(s,0,i,a);if(mehr>0)face(s,0,mehr);if(has(f,'spiky'))face(s,1,1);if(!sch)prall(s,1,-1,f,Math.min(h,a))}delete q.weak;q.a++}
 else if(z==='sonne'){const m=Math.min(stufe(p).sonne,stufe(p).life-p.life);if(m>0)heal(s,1,m)}
 else if(z==='laub'){const i=staerkste(o);if(i>=0){const f=o.board[i];f.down=f.done=f.laub=true;delete f.unten;ev(s,'laub',0,i,0,f.k)}}
 else if(z==='frost'){o.less=(o.less||0)+1;(o.lw??=[]).push(['z:frost',1]);ev(s,'peck',0,-1,1)}else{const n=[0,1,2].filter(i=>!o.board[i]).length*stufe(p).wurzel,m=Math.min(n,stufe(p).life-p.life);if(m>0)heal(s,1,m)}return z}
function hurt(s,w,i,n){if(gross(s.p[w])){face(s,w,n);return 0}const m=treffer(s,w,i,n);summe(s.p[w]);return m}
// Nashornkäfer: Die Hälfte des Schadens n geht zurück an den Angreifer auf Seite w, Platz i (-1 = die Riesenfigur)
function prall(s,w,i,f,n){const m=has(f,'reflekt')?Math.floor(n/2):0;if(m<1)return;ev(s,'prall',1-w,-1,m,f.k);i<0?face(s,w,m):hurt(s,w,i,m)}
/* Der Schild ist weg. Beim Fisch im Taucherhelm zerspringt dabei einmal der Helm */
function schutzweg(s,w,i,f){f.sh=false;ev(s,'block',w,i,0,f.k);if(has(f,'klirr')){f.kw=f.kw.filter(q=>q!=='klirr');f.a+=2;f.platt=1;ev(s,'klirr',w,i,2,f.k)}}
function treffer(s,w,i,n){const f=open(s.p[w],i);if(f)n-=glanz(s.p[w],i);if(!f||n<1)return 0;if(f.sh){schutzweg(s,w,i,f);return 0}if(f.unten)n=Math.ceil(n/2);f.h-=n;ev(s,'hit',w,i,n,f.k);if(f.h<=0){const p=s.p[w],z=frisch(p,'weich')&&p.hand.length<HAND;p.board[i]=null;z?p.hand.push(f.k):bury(p,f.k);ev(s,'gone',w,i,f.k);if(z)wirkt(s,w,'weich',i);return-f.h}return 0}
// guard: Letztes Licht brennt und fängt den Schlag ab, der die Seite sonst besiegt hätte
function face(s,w,n){if(n<1)return;const p=s.p[w];if(p.riese){if(p.riese.z){const j=[0,1,2].filter(j=>open(p,j)).sort((a,b)=>p.board[a].h-p.board[b].h)[0];if(j!==undefined)hurt(s,w,j,n);return}n=Math.min(n,p.life);p.life-=n;ev(s,'face',w,-1,n);if(p.life<1)zerfall(s,w);return}
 const g=p.guard&&p.life-n<1;if(g){n=p.life-1;delete p.guard}p.life-=n;if(n>0)ev(s,'face',w,-1,n);if(g)ev(s,'save',w,-1)}
function heal(s,w,n){s.p[w].life+=n;ev(s,'heal',w,-1,n)} // ohne Obergrenze: Leben dürfen über den Startwert steigen
// los zählt alles, was Verborgenes zeigt oder der Zufall entscheidet. Danach gibt es kein Rückgängig (siehe spiel.js)
const los=s=>s.los=(s.los||0)+1;
function draw(s,w,n){const p=s.p[w];while(n-->0&&p.deck.length&&p.hand.length<HAND){p.hand.push(p.deck.pop());los(s)}}
const woods=(p,not)=>[0,1,2].filter(j=>j!==not&&open(p,j)&&has(p.board[j],'wood')).map(j=>p.board[j]),graves=p=>(p.grave||[]).length;
// Häppchen für den nächsten Zug merken, samt Quelle für den Kampflog (siehe source in spiel.js)
function later(p,n,src){p.plus=(p.plus||0)+n;(p.why??=[]).push([src,n])}
// src: Karte, von der die Wirkungen stammen
function fx(s,w,i,ops=[],src=''){
 const me=s.p[w],op=s.p[1-w],all=[0,1,2],dick=gross(op),ups=p=>all.map(j=>open(p,j)).filter(Boolean);
 for(const[o,n]of ops){const f=open(me,i),g=open(op,i);
  if(o==='hit')hurt(s,1-w,i,n);else if(o==='face')face(s,1-w,n);else if(o==='heal')heal(s,w,n);else if(o==='draw')draw(s,w,n);else if(o==='nrg'){me.e+=n;ev(s,'nib',w,i,n,src)}
  // Eine Riesenfigur trifft das nur einmal, und zurückschicken lässt sie sich nicht: Sie setzt dafür einmal aus
  else if(dick&&(o==='bounce'||o==='tgall')){op.riese.tg=true;ev(s,'gross',1-w,-1)}else if(dick&&o==='weak')op.riese.weak=(op.riese.weak||0)+n;
  else if(o==='all')(dick?[1]:all).forEach(j=>hurt(s,1-w,j,n));else if(o==='quake')all.forEach(j=>{hurt(s,w,j,n);if(!dick||j===1)hurt(s,1-w,j,n)});
  else if(o==='a'&&f)f.a+=n;else if(o==='h'&&f){f.h+=n;f.mh+=n}else if(o==='sh'&&f)f.sh=true;
  else if(o==='tgall')ups(op).forEach(q=>q.tg=true);
  else if(o==='bounce'&&g&&n&&g.sh)schutzweg(s,1-w,i,g); // Schild fängt auch den Kakao ab, Figuren kommen daran vorbei
  else if(o==='bounce'&&g){op.board[i]=null;if(op.hand.length<HAND)op.hand.push(g.k);else bury(op,g.k)}
  else if(o==='weak'&&g)g.a=Math.max(0,g.a-n);
  else if(o==='steal'){if(op.hand.length&&me.hand.length<HAND)los(s),me.hand.push(...op.hand.splice(Math.random()*op.hand.length|0,1))}
  else if(o==='allbuff')ups(me).forEach(q=>{q.a+=n;q.h+=n;q.mh+=n});else if(o==='allsh')ups(me).forEach(q=>q.sh=true);
  else if(o==='party')face(s,1-w,n*ups(me).length);else if(o==='give'&&f)has(f,n)||f.kw.push(n);
  else if(o==='kh'&&f){const m=n*woods(me,i).length;f.h+=m;f.mh+=m}else if(o==='kina')woods(me,i).forEach(q=>q.a+=n);else if(o==='kin')woods(me).forEach(q=>{q.a+=n;q.h+=n;q.mh+=n});
  else if(o==='peck'){op.less=(op.less||0)+n;(op.lw??=[]).push([src,n]);ev(s,'peck',1-w,-1,n)}else if(o==='guard')me.guard=true;else if(o==='stash')later(me,n,src);else if(o==='feed'&&f){f.a+=me.e;f.h+=me.e;f.mh+=me.e;if(me.e)ev(s,'feed',w,i,me.e,f.k);me.e=0}else if(o==='wake')all.forEach(j=>me.board[j]?.down&&uncover(s,w,j));
  else if(o==='gheal')heal(s,w,n+Math.floor(graves(me)/2));else if(o==='ghit')hurt(s,1-w,i,n+Math.floor(graves(me)/2));else if(o==='gbuff'&&f){const m=Math.floor(graves(me)/3);f.a+=m;f.h+=m;f.mh+=m}
  else if(o==='mill')los(s),me.deck.splice(-n,n).forEach(k=>bury(me,k));else if(o==='dig'){const l=(me.grave||[]).map((k,j)=>k==='?'?-1:j).filter(j=>j>=0);if(l.length&&me.hand.length<HAND){const k=me.grave.splice(l[Math.random()*l.length|0],1)[0];me.hand.push(k);los(s);ev(s,'dig',w,-1,k)}}
  else if(o==='spuer'){const such=l=>(l||[]).findLastIndex(k=>k!=='?'&&D[k][0]==='O'),j=such(me.deck),q=j<0?me.grave:me.deck,z=j<0?such(q):j;if(z<0)ev(s,'spuer',w,-1,0,0);else if(me.hand.length>=HAND)ev(s,'spuer',w,-1,0,1);else{const k=q.splice(z,1)[0];me.hand.push(k);me.nase=k;los(s);ev(s,'spuer',w,-1,k,+(j<0))}}
  // Monduhr: nur, was gerade etwas nützt. 0 Leben, 1 Karten, 2 Schaden, 3 Schilde
  else if(o==='uhr'){const l=[0,...me.deck.length&&me.hand.length<HAND?[1]:[],...dick||ups(op).length?[2]:[],...ups(me).some(q=>!q.sh)?[3]:[]],z=l[Math.random()*l.length|0];los(s);ev(s,'uhr',w,-1,z);if(z===1)draw(s,w,2);else fx(s,w,i,[z===0?['heal',n]:z===2?['all',3]:['allsh']],src)}
  else if(o==='cure')ups(me).forEach(q=>q.h=Math.max(q.h,q.mh));
 }
}
const cost=(k,down)=>Math.max(0,D[k][1]-(down?1:0));
// Erlaubte Plätze einer Handkarte; Karten ohne Ziel melden [-1]
function spots(s,w,k,down){
 const p=s.p[w],t=D[k][0];if(preis(p,k,down)>p.e||down&&t!=='F')return[];
 if(t==='Z')return[-1];if(t==='X'&&gross(s.p[1-w]))return[1];const b=t==='X'?s.p[1-w]:p;
 return[0,1,2].filter(i=>t==='F'?p.ice!==i&&!fest(p,i):open(b,i));
}
// down legt eine Figur verdeckt: ein Häppchen günstiger, ihre Wirkung kommt erst beim Umdrehen
// h = -2 dreht bei der Regel turn eine gegnerische Figur um; h = -1 dreht stattdessen die eigene offene Figur auf Platz i wieder um (fold) und bringt ein Häppchen
// h = -3 zieht nach: mit weniger als FEW Handkarten für PULL Häppchen eine Karte, beliebig oft
// Umschlungen: Platz, dessen Figur gerade in den Wurzeln der Eiche hängt. h = -4 kauft sie für FREI Häppchen los
const FREI=2,fest=(p,i)=>p.wurz===i&&!!p.board[i],loesbar=(s,w)=>fest(s.p[w],s.p[w].wurz)&&s.p[w].e>=FREI;
function frei(s,w){if(!loesbar(s,w))return false;const p=s.p[w];p.e-=FREI;ev(s,'frei',w,p.wurz,0,p.board[p.wurz].k);delete p.wurz;return true}
const FEW=3,PULL=2,drawable=(s,w)=>{const p=s.p[w];return p.hand.length<FEW&&p.e>=PULL&&p.deck.length>0};
function pull(s,w){if(!drawable(s,w))return false;s.p[w].e-=PULL;draw(s,w,1);return true}
function play(s,w,h,i,down){if(h===-3)return pull(s,w);if(h===-4)return frei(s,w);if(h===-1)return fold(s,w,i);if(h===-2)return prod(s,w,i);const p=s.p[w],k=p.hand[h];if(k===undefined||!spots(s,w,k,down).includes(i))return false;p.hand.splice(h,1);p.e-=preis(p,k,down);if(p.nase===k)delete p.nase;if(D[k][0]==='X'&&frisch(p,'streich')&&cost(k))wirkt(s,w,'streich');if(D[k][0]==='F'&&p.board[i])bury(p,p.board[i].down?'?':p.board[i].k);if(D[k][0]==='F')p.board[i]={...make(k),n:s.n,t:s.n};if(down){p.board[i].down=true;return true}if(D[k][0]==='F'){land(s,w,i);gruss(s,w,i)}fx(s,w,i,opsOf(k,p.sort),k);if(D[k][0]!=='F')bury(p,k);pairUp(s,w);return true}
// Zurückdrehen geht nicht im selben Zug, in dem die Figur ausgespielt oder aufgedeckt wurde (n = Zug). done: ihre Ausspiel-Wirkung ist verbraucht
const foldable=(s,w,i)=>{const f=open(s.p[w],i);return!!f&&f.n!==s.n&&!fest(s.p[w],i)};
function fold(s,w,i){if(!foldable(s,w,i))return false;const f=s.p[w].board[i];f.down=f.done=true;s.p[w].e++;return true}
const poke=(s,w,i)=>s.rule==='turn'&&s.p[w].e>1&&!!open(s.p[1-w],i);
function prod(s,w,i){if(!poke(s,w,i))return false;const f=s.p[1-w].board[i];f.down=f.done=true;s.p[w].e-=2;return true}
// Wirkung des Teppichs, sobald eine Figur offen darauf liegt, bei verdeckten also erst beim Aufdecken
function land(s,w,i){const r=s.p[w].rug,f=s.p[w].board[i];if(!r||r.i!==i||!f||r.used)return;
 if(r.k==='fluff'){f.h+=2;f.mh+=2}else if(r.k==='blanket'){f.sh=true;r.used=true}else if(r.k==='crumb')s.p[w].e++;else if(r.k==='find'){draw(s,w,1);r.used=true}else return;ev(s,'rug',w,i,r.k)}
function lay(s,k,i,w){s.p.forEach((p,j)=>{if(w===undefined||w===j)p.rug={k,i}});return s}
function strew(s){if(Math.random()>=RUGODDS)return s;const one=Math.random()<BOTH?-1:Math.random()*2|0;for(const w of[0,1])if(one<0||one===w)lay(s,Object.keys(RUGS)[Math.random()*9|0],Math.random()*LANES|0,w);return s}
// Neue Paare auf der Seite w suchen und belohnen; bond merkt sich an der Figur, dass sie ihren Bonus schon hat
function pairUp(s,w){for(let i=0;i<LANES-1;i++){const a=open(s.p[w],i),b=open(s.p[w],i+1);if(!a||!b||a.bond||b.bond)continue;const n=PAIRS.findIndex(p=>p[0]===a.k&&p[1]===b.k||p[0]===b.k&&p[1]===a.k);if(n<0)continue;
 for(const f of[a,b]){f.bond=true;const o=PAIRS[n][3];if(o==='a')f.a++;else if(o==='h'){f.h++;f.mh++}else f.sh=true}ev(s,'pair',w,i,n)}}
// Müde Pfoten: in dem Zug, in dem sie gelegt wurde (t), greift eine Figur nicht an
const tired=(s,f)=>s.rule==='slow'&&f.t===s.n;
// Zu Beginn des eigenen Zuges: verdeckte Figuren für je ein Häppchen umdrehen, von links nach rechts. Reicht es nicht, bleibt der Rest noch liegen
function reveal(s,w){const p=s.p[w];for(let i=0;i<LANES&&over(s)<0;i++){const f=p.board[i];if(!f?.down)continue;if(f.laub){delete f.laub;continue}if(p.e<1){ev(s,'leer',w,i,f.k);continue}p.e--;uncover(s,w,i,1)}}
// Aufdecken. Die Wirkungen kommen nur beim ersten Mal, bei zurückgedrehten Figuren (done) also nicht mehr
function uncover(s,w,i,paid){const f=s.p[w].board[i];delete f.down;delete f.laub;delete f.unten;f.n=s.n;ev(s,'flip',w,i,f.k,paid);if(!f.done){f.done=true;if(frisch(s.p[w],'leise')&&!f.sh){wirkt(s,w,'leise',i);f.sh=true}gruss(s,w,i);if(has(f,'lurk')){f.a++;f.h+=2;f.mh+=2}land(s,w,i);fx(s,w,i,D[f.k][6],f.k);fx(s,w,i,flips(f.k),f.k)}pairUp(s,w)}
// Eine Figur greift an. Gibt false zurück, wenn nichts passiert
function strike(s,w,i){
 const p=s.p[w],o=s.p[1-w],f=open(p,i);if(!f||tired(s,f))return false;if(p.ice===i){ev(s,'ice',w,i,0,f.k);return false}if(fest(p,i)){ev(s,'fest',w,i,0,f.k);return false}if(f.unten)return false;
 if(f.tg){f.tg=false;ev(s,'zzz',w,i,0,f.k);return false}
 const a=atk(p,i),g=open(o,i);if(!a)return false;ev(s,'go',w,i,0,f.k);
 if(!g||has(f,'slip')||on(p,i,'fly')){face(s,1-w,a);return true}
 const spiky=has(g,'spiky'),h=g.sh?0:g.h,over=hurt(s,1-w,i,a);if(over>0&&has(f,'roll'))face(s,1-w,over);
 if(o.board[i]&&has(f,'tangle'))o.board[i].tg=true;if(spiky)hurt(s,w,i,1);prall(s,w,i,g,Math.min(h,(b=>g.unten?Math.ceil(b/2):b)(Math.max(0,a-glanz(o,i)))));return true;
}
function drift(s,w){const b=s.p[w].board,done=new Set();for(let i=0;i<LANES;i++){const f=b[i];if(!f||f.down||done.has(f)||fest(s.p[w],i)||!has(f,'wander')&&!on(s.p[w],i,'slide'))continue;const j=[i+1,i-1].find(j=>j>=0&&j<LANES&&!b[j]);if(j!==undefined){b[j]=f;b[i]=null;done.add(f)}}pairUp(s,w);for(let i=0;i<LANES;i++){const f=b[i];if(f&&!f.down&&has(f,'tauch')&&!fest(s.p[w],i)){f.unten=!f.unten;ev(s,'tauch',w,i,f.unten,f.k)}}const p=s.p[w],n=Math.min(2,p.e),h=[0,1,2].find(i=>open(p,i)&&has(b[i],'hoard'));if(n>0&&h!==undefined){p.e-=n;later(p,n,'h:'+b[h].k);ev(s,'spar',w,h,n,b[h].k)}}
// Eigenheit des Gegners auslösen. ice = eingefrorener Platz, less = im nächsten Zug fehlende Häppchen
function whim(s,w){const p=s.p[w],o=s.p[1-w];delete o.ice;if(!p.quirk||Math.ceil(s.n/2)%(QUIRKS[p.quirk][2]||QUIRKY))return;let i=-1;
 if(p.quirk==='friend2')later(o,1,'q:friend2');else if(p.quirk==='hero3')draw(s,w,1);else if(p.quirk==='hero2'){o.less=1;o.lw=[['q:hero2',1]]}
 else if(p.quirk==='hero1'){const l=[0,1,2].filter(j=>open(p,j));if(!l.length)return;i=l[Math.random()*l.length|0];p.board[i].a++}
 else if(p.quirk==='eddi'){const l=[0,1,2].filter(j=>open(o,j)),m=l.length?l:[0,1,2];i=o.ice=m[Math.random()*m.length|0]}
 else if(p.quirk==='axolotl')p.life++;else if(p.quirk==='kakao')later(p,2,'q:kakao');
 else if(p.quirk==='kugelf'){const l=[0,1,2].filter(j=>open(p,j));if(!l.length)return;i=l[Math.random()*l.length|0];p.board[i].h+=2;p.board[i].mh+=2}
 else if(p.quirk==='uhu'||p.quirk==='oktopus'){const l=[0,1,2].filter(j=>open(o,j));if(!l.length)return;i=l[Math.random()*l.length|0];o.board[i].down=o.board[i].done=true}
 else if(p.quirk==='hamster')later(p,1,'q:hamster');
 else if(p.quirk==='mole'){const l=(p.grave||[]).map((k,j)=>D[k]?j:-1).filter(j=>j>=0);if(!l.length||p.hand.length>=HAND)return;p.hand.push(p.grave.splice(l[Math.random()*l.length|0],1)[0])}
 else if(p.quirk==='wolf'){const l=[0,1,2].filter(j=>open(p,j));if(!l.length)return;for(const j of l){p.board[j].h++;p.board[j].mh++}}
 else if(p.quirk==='kokos'){const l=[0,1,2].filter(j=>open(o,j)&&!o.board[j].tg);if(!l.length)return;i=l[Math.random()*l.length|0];o.board[i].tg=true}
 else if(p.quirk==='lynx'){const l=[0,1,2].filter(j=>open(o,j)&&o.board[j].a>0);if(!l.length)return;i=l[Math.random()*l.length|0];o.board[i].a--}
 ev(s,'whim',w,i,p.quirk)}
// Mitternachtshunger wirkt ab so vielen Leben
const HUNGRIG=10;
function begin(s){const p=s.p[s.who];s.n++;for(const q of s.p)delete q.nase;if(s.p[1].riese&&s.who){delete s.p[0].spore;delete s.p[0].wurz}whim(s,s.who);p.max=Math.min(MAXE,p.max+1);p.e=p.max;if(s.rule==='feast'){p.e++;ev(s,'nib',s.who,-1,1,'r:feast')}if(p.less){p.e=Math.max(0,p.e-p.less);ev(s,'less',s.who,-1,p.less,p.lw||[[p.lessBy||'q:hero2',p.less]]);p.less=0;delete p.lessBy;delete p.lw}if(p.plus){p.e+=p.plus;ev(s,'plus',s.who,-1,p.plus,p.why);p.plus=0;delete p.why}if(p.life<=HUNGRIG&&frisch(p,'hunger')){wirkt(s,s.who,'hunger');p.e+=p.zw?.includes('hunger')?3:2}draw(s,s.who,s.rule==='two'?2:1);const r=Math.ceil(s.n/2);if(r>=DAWN)face(s,s.who,r-DAWN+1);if(p.rug?.k==='sun'&&open(p,p.rug.i)&&over(s)<0)heal(s,s.who,1);reveal(s,s.who);for(const i of[0,1,2])if(open(p,i)&&has(p.board[i],'pflege')){let n=0;for(const j of[0,1,2])if(j!==i&&open(p,j)){p.board[j].h++;p.board[j].mh++;n++}if(n)ev(s,'pflege',s.who,i,n,p.board[i].k)}for(const i of[0,1,2]){const f=open(p,i);if(f&&has(f,'regen')&&f.h<f.mh){const n=Math.min(2,f.mh-f.h);f.h+=n;ev(s,'regen',s.who,i,n,f.k)}}summe(p)}
// Greift gerade niemand an? Dann heißt der Zug Aussetzen; mit dem Talent skip gibt das ein Häppchen für den nächsten Zug
const idle=(s,w)=>![0,1,2].some(i=>open(s.p[w],i)&&s.p[w].ice!==i&&!fest(s.p[w],i)&&!s.p[w].board[i].unten&&!s.p[w].board[i].tg&&!tired(s,s.p[w].board[i])&&atk(s.p[w],i)>0);
function rest(s,w){if(!idle(s,w))return false;if(s.p[w].trait==='skip')later(s.p[w],s.p[w].zw?.includes('skip')?2:1,'t:skip');return true}
const over=s=>s.p[0].life<=0?1:s.p[1].riese?s.p[1].riese.z&&!s.p[1].board.some(Boolean)&&!s.p[1].hand.length?0:-1:s.p[1].life<=0?0:-1;
const side=(deck,life)=>({life,max:0,e:0,deck:mix(deck),hand:[],board:[null,null,null]});
// first: wer anfängt (0 oder 1), ohne Angabe der Zufall
function duel(a,b,la=20,lb=20,rule='',first=Math.random()<.5?0:1){const s={who:first,n:0,p:[side(a,la),side(b,lb)]};if(rule)s.rule=rule;if(rule==='moon')s.p.forEach(p=>p.moon=1);draw(s,s.who,3);draw(s,1-s.who,4);s.p[s.who].fresh=1;s.p[1-s.who].fresh=2;s.p[1-s.who].hand.push('nut');begin(s);return s}
// Starthand tauschen, einmal vor dem ersten eigenen Zug. p.fresh: 1 fängt an, 2 kommt als Zweiter dran, 0 schon entschieden. Die Erdnuss für den Zweiten bleibt (locked). Erst werden neue Karten gezogen, dann die alten in den Stapel gemischt
const locked=p=>p.fresh===2?p.hand.lastIndexOf('nut'):-1;
function redraw(s,w,l){const p=s.p[w],out=[...new Set(l)].filter(i=>p.hand[i]!==undefined&&i!==locked(p)).slice(0,p.deck.length);if(!p.fresh)return 0;const old=out.map(i=>p.hand[i]);p.hand=p.hand.filter((k,i)=>!out.includes(i));draw(s,w,old.length);p.deck=mix([...p.deck,...old]);p.fresh=0;return old.length}
// Was der Computer tauscht: alles, was am Anfang zu teuer ist
const unwanted=p=>p.hand.map((k,i)=>cost(k)>(p.hand.some(x=>D[x][0]==='F'&&cost(x)<3)?3:2)?i:-1).filter(i=>i>=0);
const clone=s=>{const c=JSON.parse(JSON.stringify(s));delete c.ev;return c};
// Bewertung: eigenen Angriff und Gegenangriff durchspielen
function rate(s,w){
 const c=clone(s),one=v=>{for(let i=0;i<LANES;i++)strike(c,v,i);drift(c,v)},worth=p=>p.board.reduce((n,f,i)=>n+(f?.down?(f.a*1.3+f.h*.8)*VEIL-1+(f.done?0:lure(f.k)):f?atk(p,i)*1.3+f.h*.8+(f.sh?1.5:0)+f.kw.filter(q=>q!=='wood').length*.4-(f.tg?1:0):0),0);
 one(w);if(over(c)===w)return 1e4;one(1-w);/* Auch wenn die Niederlage droht, zählt, was sie am ehesten aufhält. Sonst wären alle Züge gleich schlecht, und der Computer täte nichts */const weg=over(c)===1-w?-1e4:0;
 const me=c.p[w],op=c.p[1-w];return weg+me.life*.8-op.life+worth(me)-worth(op)+me.hand.length*1.3-op.hand.length*1.1+((me.plus||0)-(me.less||0)+(op.less||0))*.9+(me.guard?4:0)-(op.guard?4:0);
}
// Was eine verdeckte Figur dem Computer im Vergleich zu einer offenen wert ist. Verdeckt legt er nur, wofür ihm genau ein Häppchen fehlt
const VEIL=.6,lure=k=>D[k][0]!=='F'?0:((D[k][5]||'').includes('lurk')?2.6:0)+flips(k).reduce((n,[o,v])=>n+WORTH[o]*(v||1)*.8,0);
// Bester nächster Zug der Gegenseite oder null; dizzy = Unaufmerksamkeit
function think(s,w,dizzy=0){
 let best=null,top=rate(s,w)+.05;
 s.p[w].hand.forEach((k,h)=>{if(Math.random()<dizzy)return;const fig=D[k][0]==='F',e=s.p[w].e;for(const down of fig&&cost(k)===e+1?[true]:fig&&lure(k)?[false,true]:[false])for(const i of spots(s,w,k,down)){const c=clone(s);play(c,w,h,i,down);const v=rate(c,w);if(v>top){top=v;best=[h,i,down]}}});
 for(let j=0;j<LANES;j++)if(poke(s,w,j)&&Math.random()>=dizzy){const c=clone(s);prod(c,w,j);const v=rate(c,w);if(v>top){top=v;best=[-2,j]}}
 // Lohnt es sich, eine Figur umzudrehen, um sich mit dem Häppchen eine Karte leisten zu können?
 for(let j=0;j<LANES;j++)if(foldable(s,w,j)&&Math.random()>=dizzy){const b=clone(s);fold(b,w,j);b.p[w].hand.forEach((k,h)=>{if(cost(k)!==b.p[w].e)return;for(const i of spots(b,w,k)){if(i===j&&D[k][0]==='F')continue;const c=clone(b);play(c,w,h,i);const v=rate(c,w);if(v>top){top=v;best=[-1,j]}}})}
 if(loesbar(s,w)&&Math.random()>=dizzy){const c=clone(s);frei(c,w);const v=rate(c,w);if(v>top){top=v;best=[-4]}}
 // Nichts mehr zu tun: übrige Häppchen in Karten stecken
 if(!best&&drawable(s,w)&&Math.random()>=dizzy)return[-3];
 return best;
}
const list=t=>t.split(' ').flatMap(x=>{const[k,n]=x.split('*');return Array(+n||1).fill(k)});
const START=list('mouse0*2 cat0 cat2 v*2 e*2 n*2 w p*2 bee milk*2 cheese nigiri_0 temaki_0 maki_1');
// Gegner: Kartenschlüssel, Spruch, Leben, Unaufmerksamkeit, Belohnung, Deck
const FOES=[
 {k:'friend2',start:'e',n:'Dotter',say:'Piep! Ich übe noch.',life:15,dizzy:.4,win:40,d:list('e*2 d*2 spud*2 mouse0*2 mouse1 friend2*2 basket v*2 n*2 cheese suds*2 temaki_0')},
 {k:'hero3',start:'bee e',n:'Klee',say:'Auf der Wiese bin ich schneller.',life:16,dizzy:.35,win:50,d:list('hero3 bee*2 ball*2 mower barrow*2 brook spud*2 o*2 e*2 suds*2 nigiri_1 den cone')},
 {k:'hero2',start:'mouse3 thief',n:'Pfeffer',say:'Was dir gehört, gehört bald mir.',life:17,dizzy:.35,win:60,d:list('hero2*2 thief*2 mouse3 e spider*2 sled w*2 p*2 gauze v milk*2 trap nut n')},
 {k:'hero1',start:'cat2 v',n:'Safran',say:'Aus dem Weg, ich rolle!',life:20,dizzy:.22,win:70,d:list('hero1*2 z*2 p*2 mower*2 cat2 o*2 u*2 friend3*2 jab*2 milk nigiri_3 maki_1')},
 {k:'eddi',start:'mouse0 cat0 cat2',n:'Nori',say:'Willkommen im Eisfach. Zieh dich warm an.',life:25,dizzy:.1,win:90,d:list('eddi*2 cat3*2 cat4 crate*2 friend1*2 dark leak soup cone*2 jab*2 hero2 super trap*2')}];
// Gegner i in Runde q (0 = erste): mehr Leben, aufmerksamer, je Runde zwei schwache Karten gegen starke getauscht, ab Runde 6 ein Häppchen Vorsprung
const STRONG=['cat0','jab','friend1','hero2','cat3','hero1','crate','eddi','z','cat4','mower','super'];
// Glitzernde Figuren eines Gegners, nur fürs Auge: stufe zählt ab Dotter in Runde 1 (0) durch. Safran hat eine, Nori zwei, danach werden es immer mehr
const glow=(d,stufe)=>[...new Set(d)].filter(k=>D[k][0]==='F').sort((a,b)=>D[b][4]-D[a][4]||D[b][1]-D[a][1]).slice(0,Math.max(0,stufe-2));
const WARDEN={k:'uhu',start:'bat badger',n:'Wacholder',say:'Huhu! Wer raschelt da im Laub?',life:24,dizzy:.1,win:110,d:list('lynx*2 owl*2 badger*2 bat*2 newmoon*2 wolf*2 bear boar*2 amanita*2 howl jab trap')};
// Die zweite Kampagne: Gegner 5 bis 9 im Wald. Die ersten vier spielen je eine Kartengruppe der Waldtierchen, Wacholder von allen etwas
const WOODS=[
 {k:'hamster',start:'ant',n:'Müsli',say:'Mmpf! Mit vollem Mund spielt man besser.',life:18,dizzy:.3,win:60,d:list('ant*2 hamster*2 beaver*2 jay larder*2 acorn e*2 mouse0*2 friend3*2 milk*2 cheese v')},
 {k:'mole',start:'mole ant',n:'Rosine',say:'Wer trampelt da auf meinem Dach herum?',life:19,dizzy:.26,win:70,d:list('mole*2 leaves*2 bolete*2 moss*2 amanita oak ant*2 deer*2 badger*2 marten*2 e d')},
 {k:'wolf',start:'marten deer',n:'Salbei',say:'Das Rudel ist schon da. Hörst du es?',life:21,dizzy:.22,win:80,d:list('wolf*2 marten*2 deer*2 boar*2 howl*2 bear friend3*2 hero3 friend1 milk*2 jab*2 trap')},
 {k:'lynx',start:'bat firefly',n:'Ingwer',say:'Ich sitze schon die ganze Zeit hinter dir.',life:20,dizzy:.2,win:90,d:list('lynx*2 firefly*2 bat*2 badger*2 owl newmoon*2 marten*2 deer wolf*2 jab*2 trap amanita')},WARDEN];
/* Bewohner des Spiegelsees: Jeden Tag warten drei von ihnen */
const SEE={
 axolotl:{k:'axolotl',start:'suds mouse2',n:'Litschi',say:'Oh, Besuch von oben! Blubbert ihr mit?',life:18,dizzy:.22,win:60,d:list('mouse2*2 friend3*2 suds wash hamster*2 o*2 beaver*2 cat2*2 jab*2 brook v badger*2')},
 oktopus:{k:'oktopus',start:'ant thief',n:'Aubergine',say:'Ich halte acht Karten auf einmal. Nur zur Info.',life:19,dizzy:.2,win:60,d:list('spider*2 thief*2 dark o*2 boar p*2 lynx badger*2 ball*2 jab*2 ant*2 milk')},
 kugelf:{k:'kugelf',start:'spud v',n:'Ananas',say:'Ich bin nicht dick, ich bin beeindruckend.',life:19,dizzy:.18,win:60,d:list('hamster*2 u*2 ball o*2 jab*2 p*2 spud quake crate*2 trap*2 beaver*2 v')},
 kokos:{k:'kokos',start:'w n',n:'Kokos',say:'Ich wollte nur kurz trinken. Dann bin ich reingefallen.',life:19,dizzy:.2,win:60,d:list('w*2 n*2 cat2*2 clean basket deer*2 moss gauze*2 bear friend1*2 jay*2 milk*2')},
 kakao:{k:'kakao',start:'e leaves',n:'Kakao',say:'Moment … ich bin gleich … da.',life:19,dizzy:.26,win:60,d:list('leaves*2 oak*2 badger*2 den bear*2 o*2 e*2 cup*2 cat4 crate jay*2 amanita')}};
const WSTRONG=['wolf','badger','owl','lynx','boar','bear','amanita','howl','beaver','hero1','jab','acorn'];
const EARLY=4,early=k=>D[k][0]==='F'&&cost(k)<3;
function boss(i,q=0){
 const wood=i>4,f=wood?WOODS[i-=5]:FOES[i],best=wood?WSTRONG:STRONG,d=[...f.d],n=Math.min(8,q*2);
 for(let j=0,at=i*2,swapped=0;swapped<n&&j<40;j++){const k=best[(at+j)%best.length];if(d.filter(x=>x===k).length>1)continue;
  const weak=d.map((x,o)=>[D[x][4]*3+D[x][1],o]).filter(([,o])=>!best.includes(d[o])).sort((a,b)=>a[0]-b[0]);if(weak.length<4)break;d[weak[swapped%3+(weak.length>8?2:0)][1]]=k;swapped++}
 // Damit die ersten Züge nicht leer bleiben: ab Runde 2 mindestens EARLY Figuren bis 2 Häppchen, dafür gehen die teuersten Karten
 if(q)for(let j=0;j<8&&d.filter(early).length<EARLY;j++){const k=[...f.d.filter(early),...f.start.split(' ')].find(x=>d.filter(y=>y===x).length<2);if(!k)break;d[d.map((x,o)=>[cost(x)*10+d.filter(y=>y===x).length,o]).sort((a,b)=>b[0]-a[0])[0][1]]=k}
 return{...f,d,lv:q,foil:glow(d,i+q*5+(wood?2:0)),odds:q||wood?ODDS:0,life:f.life+q*3-(q?2:0),dizzy:f.dizzy*.75**q,win:Math.round(f.win*(1+q*.25)/5)*5,head:q>4?1:0};
}
// Endlosnacht: Gegner Nummer n; die ersten fünf der Reihe nach, danach gemischt und je fünf eine Runde stärker. Alle haben etwas weniger Leben als sonst
const SNACK=5,night=(n,order)=>{const viele=order.length>5,i=viele?order[n%order.length]:n<5?n:order[n%5],/* Waldtiere sind von Haus aus stärker, dafür eine Stufe tiefer und mit weniger Leben */wald=i>4,b=boss(i,Math.max(0,Math.floor(n/5)-wald));return{...b,foil:glow(b.d,n),odds:n<5?0:ODDS,life:Math.round(b.life*(wald?.65:.75)),win:12+n*3}};
// Duell gegen einen solchen Gegner beginnen
function meet(deck,life,b,first){const s=duel(deck,b.d,life,b.life,Math.random()<b.odds?LAWS[Math.random()*LAWS.length|0]:'',first);s.p[1].quirk=b.k;redraw(s,1,unwanted(s.p[1]));if(b.head){s.p[1].max++;if(s.who===1)s.p[1].e++}return strew(s)}
// Erzfeind: Du fängst an, er hat keine Karten
const ERZ={k:'pilz',n:'Pilzkreis',say:'Wer hat hier auf mir getanzt?',life:STUFEN[0].life,dizzy:0,win:120,d:[],foil:[]};
const EICHE={k:'eiche',n:'Alte Eiche',say:'Wer sägt da an meinem Ast?',life:EICHEN[0].life,dizzy:0,win:120,d:[],foil:[]};
function feind(deck,life,st=0,k='pilz'){const t=stufen(k)[st],s=duel(deck,[],life,t.life,'',0);Object.assign(s.p[1],{hand:[],fresh:0,riese:{k,t:0,a:t.a,st}});return s}
// Deck auffüllen: legt Karte für Karte dazu, was dem Deck gerade am meisten bringt. have(k) = Zahl der Karten in der Sammlung
// CURVE: gewünschte Zahl je Preis (bis 1, 2, 3, 4, ab 5 Häppchen), FIGS: gewünschte Zahl an Figuren
const CURVE=[4,6,5,4,1],FIGS=14,slotOf=k=>Math.max(0,Math.min(4,cost(k)-1));
const WORTH={uhr:.65,peck:1,guard:4.5,hit:1.1,face:.8,heal:.4,draw:1.7,nrg:1,all:2.2,quake:.8,a:1.2,h:.7,sh:1.6,tgall:3.5,bounce:3,weak:1.2,steal:2.4,allbuff:3,allsh:3.5,party:2.5,give:1.5,cure:1.5,kh:1,kina:1.6,kin:3,stash:1,feed:3,wake:1.5,gheal:1.2,ghit:1.7,gbuff:3.5,dig:1.5,spuer:2.2,mill:.2};
const PERK={funkel:5,roll:.8,slip:1.2,wander:.2,tangle:1.2,shield:1.8,pflege:1.8,tauch:-1,regen:1.5,reflekt:1.5,spiky:1,cuddle:.6,rudel:1.2,hoard:.8,lurk:1.2};
const merit=k=>{const[t,c,a,h,,kw,ops=[]]=D[k];return(t==='F'?a*1.3+h*.8:0)+(kw||'').split(' ').reduce((n,w)=>n+(PERK[w]||0),0)+ops.reduce((n,[o,v])=>n+WORTH[o]*(typeof v==='number'?v:1),0)+flips(k).reduce((n,[o,v])=>n+WORTH[o]*v*.6,0)-c*1.7};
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
// Rätsel: In einem einzigen Zug gewinnen. [Häppchen, Leben des Gegners, Hand, eigene Figuren, gegnerische Figuren]; eine Figur ist Schlüssel oder Schlüssel:Angriff:Leben, - ist ein leerer Platz. Ohne Angabe hat eine Figur hier 1 Leben weniger als auf ihrer Karte, so sind die Rätsel ausgerechnet. Alle sind mit einem Suchprogramm geprüft und lösbar
const RIDDLES=[
 [6,6,'bee inari_3 feast','- - cat4','q - barrow'],
 [5,6,'cocoa temaki_1 u','hero1 - -','w v -'],
 [4,7,'hero2 maki_2 nigiri_3','hero3 e -','hero3 friend3 p'],
 [3,6,'suds cat2 insideout_0','- mower c','spider mouse4 cat1'],
 [5,6,'maki_1 nigiri_0 maki_3','jab - cone','b spud -'],
 [3,10,'nigiri_2 trap insideout_3 insideout_1','- z eddi','w - eddi'],
 [3,8,'nut nigiri_1 temaki_3 cat3','sled z -','- hero2 n'],
 [6,6,'maki_3 den gauze hero3','- b -','mouse2 crate mouse3'],
 [6,8,'ball party u','- o cat3','basket barrow n'],
 [4,6,'cat2 e d','p - -','q - friend1'],
 [6,6,'soup temaki_3 o cone','- - hero1','crate spud cat1'],
 [6,7,'milk den leak mouse0','spider p -','sled - friend2'],
 [6,9,'super inari_1 maki_0','- cat4 u','friend2 - crate'],
 [5,9,'jab d insideout_2 mouse2','cat4 - -','- friend3 hero3'],
 [6,7,'bee temaki_2 milk v','- cat3 -','mouse2 - mouse0'],
 [6,8,'nigiri_3 friend3 ball','- cat1 v','gauze gauze friend1'],
 [6,11,'cat2 friend1 temaki_3 insideout_3','hero2 - bee','mouse3 - b'],
 [5,11,'inari_2 q insideout_2 insideout_1','cat0 - mower','mouse3 - friend2'],
 [4,6,'den d inari_1 mouse2','ball - eddi','d - mouse3'],
 [6,7,'suds trap o ball','u mouse4 -','cat0 d -']
];
// Zweites Puzzle, die Waldrätsel: Aufbau wie RIDDLES, alle auf Lösbarkeit in genau einem Zug geprüft
const GROVES=[
 [6,6,'owl howl newmoon acorn trap','- - -','crate o -'],
 [5,6,'beaver amanita howl','badger ant -','firefly hero2 -'],
 [6,10,'marten insideout_3 wolf','hamster - wolf','mole - bat'],
 [6,7,'bat deer jay lynx boar','- - bear','bear jay mole'],
 [7,6,'party owl amanita temaki_1 maki_1','- - -','basket - jay'],
 [6,7,'nigiri_3 nigiri_1 deer badger','- - -','friend1 sled firefly'],
 [7,9,'newmoon bear badger lynx','- - -','- beaver mouse3'],
 [6,6,'insideout_2 firefly marten','friend3 - -','friend3 oak -'],
 [7,9,'marten super u hamster','- hero3 -','hero3 cat3 -'],
 [5,8,'oak z ant bat inari_3','hero1 - -','ant wolf -'],
 [7,9,'acorn nut amanita insideout_2','- e -','ant hero1 -'],
 [7,6,'suds newmoon nigiri_1 acorn u','- - -','mole w marten'],
 [7,7,'insideout_1 owl wolf inari_1','- marten -','- z boar'],
 [7,8,'newmoon boar badger','- bat -','beaver mower -'],
 [7,8,'lynx maki_3 den amanita','- ball q','friend1 cone jay'],
 [7,7,'maki_3 brook beaver hamster','hamster - owl','c - mouse4'],
 [6,8,'nut hamster nigiri_1 boar nigiri_3','hamster - -','friend1 b -'],
 [7,9,'newmoon jay bear nut lynx','- oak -','- v firefly'],
 [6,8,'howl deer amanita friend3','- hero2 hero1','- mouse4 wolf'],
 [7,12,'bat maki_3 newmoon oak','- hero1 bear','- q basket']
];
function riddle(r){const row=t=>t.split(' ').map(x=>{if(x==='-')return null;const[k,a,h]=x.split(':'),f={...make(k),n:0,t:0};f.mh=--f.h;if(a!==undefined)f.a=+a;if(h!==undefined){f.h=+h;f.mh=Math.max(f.mh,f.h)}return f});return{who:0,n:9,p:[{life:20,max:r[0],e:r[0],deck:[],hand:r[2].split(' '),board:row(r[3])},{life:r[1],max:5,e:0,deck:[],hand:[],board:row(r[4])}]}}
const K={preis,frisch,HUNGRIG,ERZ,EICHE,stufen,STUFEN,stufe,ZUG,folge,fest,loesbar,frei,staerkste,feind,gross,stampf,naechster,sorted,opsOf,drawable,DECKMAX,WARDEN,SEE,WOODS,WOOD,group,redraw,unwanted,locked,strew,QUIRKS,PAIRS,BONUS,pairOf,pairUp,RIDDLES,GROVES,riddle,RUGS,lay,RULES,poke,tired,open,foldable,fill,boss,night,meet,SNACK,D,KW,FOES,START,HAND,DECK,LANES,DAWN,text,atk,spots,play,strike,drift,begin,idle,rest,over,duel,clone,think,mix,cost};
T.list(KW,RULES,RUGS,QUIRKS,PAIRS,BONUS,FOES,WOODS,ZUG,[ERZ,EICHE]);
if(typeof module!=='undefined')module.exports=K;else window.K=K;
}
