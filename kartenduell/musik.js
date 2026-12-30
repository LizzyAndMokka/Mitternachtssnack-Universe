// Musik: kleine Stücke, die beim Spielen live erzeugt werden. Läuft im Browser (window.MUSIK) und in Node (Tests)
{
/* Ein Stück: bpm Viertel je Minute, bar Achtel je Takt, swing verschiebt die Achtel dazwischen, gain gleicht die Lautstärke an.
   Teile a und b haben je acht Takte: chords Akkorde, tune Melodie als Ton:Länge in Achteln (r = Pause). Gespielt wird a a b b.
   lead und back sind Klangfarben, arp die Reihenfolge der Akkordtöne in Achteln (. = Pause), bass [Achtel, Akkordton, Länge], drums je Achtel k Trommel, s Schnarre, h Becken */
const SONGS={
 menu:{bpm:84,bar:8,lead:'flute',back:'soft',arp:'01232123',bass:[[0,0,3],[4,2,3]],drums:'........',
  a:{chords:'Cmaj7 Am7 Fmaj7 G7 Em7 Am7 Dm7 G7',tune:'E5:3 D5:1 C5:2 G4:2|A4:3 C5:1 E5:4|F5:3 E5:1 C5:2 A4:2|D5:6 r:2|G5:3 E5:1 B4:2 D5:2|C5:3 B4:1 A4:4|F4:2 A4:2 D5:2 F5:2|E5:2 D5:2 B4:4'},
  b:{chords:'Fmaj7 Em7 Dm7 Cmaj7 Fmaj7 Fm Cmaj7 G7',tune:'A5:4 G5:2 F5:2|G5:4 E5:2 B4:2|F5:3 E5:1 D5:2 A4:2|E5:6 r:2|C5:2 F5:2 A5:2 G5:2|G#5:3 F5:1 C5:4|E5:2 G5:2 C6:4|B5:2 G5:2 D5:4'}},
 // Unterwasserwelt: schwebt und glitzert
 see:{bpm:76,bar:8,lead:'bell',back:'soft',arp:'0.1.2.1.',bass:[[0,0,4],[4,2,3]],drums:'........',
  a:{chords:'Dmaj7 Bm7 Gmaj7 A7 Dmaj7 F#m7 Em7 A7',tune:'F#5:4 A5:2 E5:2|D5:6 r:2|B4:2 D5:2 F#5:4|E5:6 r:2|F#5:4 A5:2 C#6:2|B5:3 A5:1 E5:4|G5:2 F#5:2 E5:2 B4:2|C#5:6 r:2'},
  b:{chords:'Gmaj7 A7 F#m7 Bm7 Gmaj7 Em7 Dmaj7 A7',tune:'B5:4 A5:2 F#5:2|G5:2 E5:2 C#5:4|A5:4 E5:2 C#5:2|D5:6 r:2|B4:2 D5:2 G5:2 B5:2|A5:2 G5:2 E5:4|F#5:4 D5:4|E5:6 r:2'}},
 // Dotter: hüpft und piepst
 friend2:{bpm:126,gain:1.5,bar:8,lead:'pluck',back:'soft',arp:'.1.2.1.2',bass:[[0,0,1],[4,2,1]],drums:'k.h.k.hh',
  a:{chords:'G C G D G C D G',tune:'G5:1 r:1 B5:1 r:1 D5:1 r:1 B5:1 r:1|C6:1 r:1 B5:1 A5:1 G5:2 E5:2|D5:1 r:1 G5:1 r:1 B5:2 G5:2|A5:3 F#5:1 D5:2 r:2|G5:1 r:1 B5:1 r:1 D6:1 r:1 B5:1 r:1|C6:1 B5:1 C6:1 E6:1 C6:2 G5:2|A5:1 r:1 F#5:1 r:1 D5:1 E5:1 F#5:1 A5:1|G5:2 D5:1 D5:1 G5:2 r:2'},
  b:{chords:'Em C Am D Em C D G',tune:'E5:2 G5:2 B5:3 A5:1|G5:2 E5:2 C5:4|C5:1 E5:1 A5:2 C6:2 A5:2|F#5:2 A5:2 D5:4|B5:1 r:1 B5:1 r:1 G5:2 E5:2|C6:2 G5:2 E5:4|D5:1 F#5:1 A5:1 C6:1 B5:2 A5:2|G5:4 r:4'}},
 // Klee: rennt über die Wiese
 hero3:{bpm:164,bar:8,lead:'reed',back:'pluck',arp:'.1.2.1.2',bass:[[0,0,1],[2,2,1],[4,0,1],[6,2,1]],drums:'k.s.kks.',
  a:{chords:'D D G A D Bm G A',tune:'D5:1 F#5:1 A5:1 F#5:1 D5:1 F#5:1 A5:2|B5:1 A5:1 F#5:1 D5:1 E5:1 F#5:1 D5:2|G5:1 B5:1 D6:1 B5:1 G5:1 A5:1 B5:2|C#6:1 B5:1 A5:1 G5:1 E5:2 A5:2|D6:1 A5:1 F#5:1 A5:1 D6:1 A5:1 F#5:2|B5:1 F#5:1 D5:1 F#5:1 B5:2 D6:2|B5:1 G5:1 D5:1 G5:1 B5:1 C#6:1 D6:2|C#6:1 A5:1 E5:1 A5:1 C#6:2 r:2'},
  b:{chords:'G D Em A G D A D',tune:'B5:3 A5:1 G5:2 D5:2|A5:3 F#5:1 D5:4|E5:1 G5:1 B5:1 G5:1 E5:2 G5:2|A5:3 B5:1 C#6:2 E6:2|D6:2 B5:2 G5:2 B5:2|A5:2 F#5:2 D5:2 F#5:2|E5:1 F#5:1 G5:1 A5:1 B5:1 C#6:1 E6:2|D6:4 r:4'}},
 // Pfeffer: schleicht auf Zehenspitzen
 hero2:{bpm:108,bar:8,swing:.3,lead:'reed',back:'pluck',arp:'..1...2.',bass:[[0,0,1],[2,1,1],[4,2,1],[6,1,1]],drums:'k.h.s.hh',
  a:{chords:'Em Em Am B7 Em C Am B7',tune:'r:2 E5:1 G5:1 F#5:1 r:1 D#5:2|E5:2 B4:1 r:5|r:2 A4:1 C5:1 E5:1 r:1 D5:2|D#5:3 F#5:1 B4:2 r:2|r:2 E5:1 G5:1 B5:1 r:1 A#5:2|G5:2 E5:1 r:1 C5:2 r:2|A4:1 B4:1 C5:1 D5:1 E5:2 C5:2|B4:3 D#5:1 F#5:2 r:2'},
  b:{chords:'Am Em Am Em C Am B7 B7',tune:'C6:2 A5:2 E5:4|B5:2 G5:2 E5:4|A5:1 r:1 E5:1 r:1 C5:1 r:1 E5:2|G5:3 F#5:1 E5:2 r:2|E5:2 G5:2 C6:4|A5:2 E5:2 C5:4|B4:1 C5:1 C#5:1 D5:1 D#5:2 F#5:2|A5:2 F#5:2 B4:2 r:2'}},
 // Safran: rollt mit Wucht heran
 hero1:{bpm:142,bar:8,lead:'brass',back:'pluck',arp:'01210121',bass:[[0,0,.8],[1,0,.8],[2,0,.8],[3,2,.8],[4,0,.8],[5,0,.8],[6,1,.8],[7,2,.8]],drums:'k.s.k.sh',
  a:{chords:'Am Am F G Am Am F E7',tune:'A4:2 C5:1 E5:3 D5:1 C5:1|E5:2 D5:1 C5:1 A4:4|F5:3 E5:1 C5:2 A4:2|B4:2 D5:2 G5:4|A5:2 G5:1 E5:3 D5:1 C5:1|E5:2 G5:2 A5:4|C6:3 A5:1 F5:2 C5:2|B4:2 E5:2 G#5:4'},
  b:{chords:'Dm Am E7 Am Dm Am F E7',tune:'D5:1 D5:1 F5:2 A5:4|C5:1 C5:1 E5:2 A5:4|B5:2 G#5:2 E5:2 D5:2|C5:2 B4:2 A4:4|F5:1 F5:1 A5:2 D6:4|E5:1 E5:1 A5:2 C6:4|A5:2 F5:2 C5:2 F5:2|E5:2 G#5:2 B5:4'}},
 // Nori: ein eisiger Walzer
 eddi:{bpm:150,bar:6,lead:'bell',back:'soft',arp:'..1.2.',bass:[[0,0,2]],drums:'k.h.h.',
  a:{chords:'Bm Bm G F#7 Bm Em F#7 Bm',tune:'F#5:4 D5:2|B4:4 C#5:2|D5:4 G5:2|F#5:2 E5:2 A#4:2|B4:2 D5:2 F#5:2|G5:4 E5:2|C#5:2 E5:2 A#5:2|B5:6'},
  b:{chords:'G D Em Bm G Em F#7 F#7',tune:'B5:4 G5:2|A5:4 F#5:2|G5:2 E5:2 B4:2|D5:4 F#5:2|B5:2 D6:2 B5:2|G5:2 B5:2 E6:2|C#6:2 A#5:2 F#5:2|E5:2 C#5:2 A#4:2'}},
 // Müsli: kaut und wackelt mit den Backen
 hamster:{bpm:116,gain:1.4,bar:8,swing:.25,lead:'reed',back:'pluck',arp:'.1.2.1.2',bass:[[0,0,1],[3,0,.8],[4,2,1]],drums:'k.h.s.hh',
  a:{chords:'F Dm A# C F Dm C F',tune:'C5:1 r:1 C5:1 D5:1 F5:2 A5:2|D5:1 r:1 D5:1 F5:1 A5:2 F5:2|A#5:2 A5:1 G5:1 F5:2 D5:2|E5:2 G5:2 C5:2 r:2|C5:1 r:1 C5:1 D5:1 F5:2 A5:2|D6:2 C6:1 A5:1 F5:2 D5:2|E5:1 F5:1 G5:1 A#5:1 G5:2 E5:2|F5:3 C5:1 F5:2 r:2'},
  b:{chords:'A# F Gm C A# F C F',tune:'D6:2 A#5:2 F5:2 A#5:2|C6:2 A5:2 F5:4|G5:1 r:1 A#5:1 r:1 D6:2 A#5:2|C6:3 A#5:1 G5:2 E5:2|D6:1 D6:1 r:2 A#5:1 A#5:1 r:2|C6:1 C6:1 r:2 A5:1 A5:1 r:2|G5:2 A#5:2 E5:2 G5:2|F5:4 r:4'}},
 // Rosine: gräbt tief und gemütlich
 mole:{bpm:92,bar:8,lead:'reed',back:'soft',arp:'0.1.2.1.',bass:[[0,0,2],[3,0,1],[4,2,2],[7,1,1]],drums:'k...s...',
  a:{chords:'Gm Cm Gm D7 Gm D# Cm D7',tune:'G4:2 A#4:2 D5:3 C5:1|D#5:2 D5:2 C5:4|A#4:2 D5:2 G5:3 F5:1|F#5:2 D5:2 A4:4|G4:2 A#4:2 D5:2 G5:2|G5:2 D#5:2 A#4:4|C5:2 D#5:2 D5:2 C5:2|A4:2 F#4:2 D5:4'},
  b:{chords:'D# A# Cm Gm D# A# D7 Gm',tune:'G5:3 F5:1 D#5:4|F5:2 D5:2 A#4:4|D#5:2 D5:1 C5:1 G5:4|D5:3 C5:1 A#4:4|A#5:2 G5:2 D#5:2 G5:2|F5:2 A#5:2 D5:4|C5:1 D5:1 F#5:2 A5:2 F#5:2|G5:6 r:2'}},
 // Salbei: das Rudel trabt, dazwischen ein Heulen
 wolf:{bpm:134,bar:8,lead:'brass',back:'pluck',arp:'0.12.012',bass:[[0,0,1],[2,0,.8],[3,0,.8],[4,2,1],[6,0,.8]],drums:'k.hks.h.',
  a:{chords:'Em Em C D Em G Am B7',tune:'E5:2 G5:2 B5:4|A5:1 G5:1 F#5:1 G5:1 E5:4|C5:2 E5:2 G5:3 E5:1|F#5:2 A5:2 D5:4|E5:2 G5:2 B5:2 E6:2|D6:2 B5:2 G5:4|C6:2 B5:1 A5:1 E5:2 A5:2|B5:4 F#5:2 D#5:2'},
  b:{chords:'Am Em C B7 Am C B7 Em',tune:'E6:6 C6:2|B5:6 G5:2|G5:3 A5:1 G5:2 E5:2|F#5:4 B4:4|A5:2 C6:2 E6:4|G5:2 C6:2 E6:4|D#6:2 B5:2 A5:2 F#5:2|E5:6 r:2'}},
 // Ingwer: schleicht, wartet, springt
 lynx:{bpm:122,gain:1.4,bar:8,swing:.2,lead:'pluck',back:'soft',arp:'...1..2.',bass:[[0,0,1],[3,1,1],[6,2,1]],drums:'k..h.kh.',
  a:{chords:'Cm Cm Fm G7 Cm G# Fm G7',tune:'r:1 G5:1 r:1 D#5:1 C5:2 r:2|r:1 G5:1 r:1 G#5:1 G5:2 D#5:2|F5:1 G#5:1 C6:2 r:2 G#5:2|G5:2 F5:1 D5:1 B4:2 r:2|r:1 G5:1 r:1 D#5:1 C5:2 G5:2|C6:2 G#5:2 D#5:2 r:2|F5:1 r:1 G#5:1 r:1 F5:2 C5:2|D5:2 B4:2 G4:2 r:2'},
  b:{chords:'G# D# Fm Cm G# D# G7 Cm',tune:'C6:3 A#5:1 G#5:4|A#5:3 G5:1 D#5:4|G#5:1 r:1 F5:1 r:1 C5:4|G5:3 F5:1 D#5:2 C5:2|D#6:2 C6:2 G#5:4|D6:2 A#5:2 G5:4|F5:1 G5:1 B5:2 D6:2 B5:2|C6:4 r:4'}},
 // Pilzkreis: schwer und mürrisch, dazwischen ein Ringelreihen
 pilz:{bpm:84,bar:8,swing:.15,lead:'pluck',back:'soft',arp:'1..2..3.',bass:[[0,0,2],[3,0,1],[4,1,2]],drums:'k..kk.h.',
  a:{chords:'Dm Dm Gm A7 Dm F Gm A7',tune:'D5:3 F5:1 A5:2 F5:2|D5:3 F5:1 A5:4|A#5:3 A5:1 G5:2 D5:2|C#5:2 E5:2 A4:4|D5:3 F5:1 A5:2 D6:2|C6:3 A5:1 F5:4|A#5:2 G5:2 D5:2 G5:2|A5:2 E5:2 C#5:4'},
  b:{chords:'F C Dm A7 F C Gm A7',tune:'A5:1 C6:1 A5:1 F5:1 C5:4|G5:1 E5:1 G5:1 C6:1 G5:4|F5:1 A5:1 D6:2 A5:4|E5:2 G5:2 C#5:4|A5:1 C6:1 F6:2 C6:4|E6:1 C6:1 G5:2 E5:4|D6:2 A#5:2 G5:4|A5:6 r:2'}},
 // Alte Eiche: langsam und knorrig, in der Mitte rauscht der Wind durchs Laub
 eiche:{bpm:88,bar:8,swing:.1,lead:'flute',back:'pluck',arp:'1.2.3.2.',bass:[[0,0,3],[4,0,1],[6,1,2]],drums:'k...k.h.',
  a:{chords:'Em Em Am B7 Em C Am B7',tune:'E5:3 B4:1 E5:2 G5:2|F#5:2 E5:2 B4:4|C5:3 E5:1 A5:2 E5:2|D#5:2 F#5:2 B4:4|E5:3 B4:1 G5:2 B5:2|C6:2 B5:2 G5:4|A5:2 E5:2 C5:2 E5:2|F#5:2 D#5:2 B4:4'},
  b:{chords:'G D Am Em C G Am B7',tune:'B5:3 A5:1 G5:4|A5:2 F#5:2 D5:4|C5:1 E5:1 A5:1 C6:1 B5:2 A5:2|G5:4 E5:4|E5:1 G5:1 C6:2 G5:4|D5:1 G5:1 B5:2 G5:4|A5:2 C6:2 E5:4|D#5:2 F#5:2 B5:4'}},
 // Wacholder: ruft durch den nächtlichen Wald
 uhu:{bpm:98,bar:8,lead:'flute',back:'pluck',arp:'.1.2.3.2',bass:[[0,0,3],[4,1,2]],drums:'k..hk.h.',
  a:{chords:'Dm Gm Dm A7 Dm A# Gm A7',tune:'D5:3 F5:1 A5:2 F5:2|A#5:3 A5:1 G5:4|F5:3 E5:1 D5:4|E5:2 C#5:2 A4:4|D5:1 r:1 D5:1 r:1 A5:4|A#5:2 A5:1 G5:1 F5:2 D5:2|G5:3 F5:1 D5:2 A#4:2|A4:2 C#5:2 E5:4'},
  b:{chords:'F C Gm Dm A# F A7 Dm',tune:'C6:3 A5:1 F5:4|G5:2 E5:2 C5:4|D5:2 G5:2 A#5:2 A5:1 G5:1|A5:4 F5:2 D5:2|F5:3 D5:1 A#4:2 D5:2|C5:2 F5:2 A5:4|G5:2 E5:2 C#5:2 E5:2|D5:6 r:2'}}};

const NAMES=['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'];
const midi=n=>{const[,a,o]=/^([A-G]#?)(\d)$/.exec(n);return NAMES.indexOf(a)+12*(+o+1)},hertz=m=>440*2**((m-69)/12);
// Akkord als Tonabstände: Grundton, Terz, Quinte und Septime oder Oktave
function chord(c){const[,r,q]=/^([A-G]#?)(.*)$/.exec(c),m=q.startsWith('m')&&!q.startsWith('maj');return{root:NAMES.indexOf(r),steps:[0,m?3:4,7,q==='maj7'?11:q.endsWith('7')?10:12]}}
// Ein Stück in eine Liste von Tönen übersetzen, Zeiten in Achteln: [Zeit, Klang, Tonhöhe, Länge, Lautstärke]
function score(k){
 const s=SONGS[k],out=[],at=t=>s.swing&&Math.floor(t)%2?t+s.swing:t;let bar=0;
 ['a','a','b','b'].forEach((name,round)=>{const part=s[name],lines=part.tune.split('|'),again=round%2;
  part.chords.split(' ').forEach((c,i)=>{const h=chord(c),t0=bar*s.bar,low=36+h.root+(h.root<4?0:-0),mid=48+h.root+(h.root<5?12:0);
   let t=t0;for(const x of lines[i].split(' ')){const[n,d]=x.split(':');if(n!=='r'){out.push([at(t),s.lead,midi(n),+d*.92,1]);if(again)out.push([at(t)+1,s.lead,midi(n),+d*.6,.28])}t+=+d}
   [...s.arp].forEach((x,j)=>{if(x!=='.')out.push([at(t0+j),s.back,mid+h.steps[x],.9,.5])});
   for(const[p,x,d]of s.bass)out.push([at(t0+p),'bass',low+[0,7,12][x],d,1]);
   [...s.drums].forEach((x,j)=>{if(x!=='.')out.push([at(t0+j),x,0,.2,1])});
   if(i===7&&s.drums.includes('s'))for(const p of[s.bar-1.5,s.bar-.5])out.push([t0+p,'s',0,.2,.6]);
   bar++})});
 return{gain:s.gain||1,notes:out.sort((a,b)=>a[0]-b[0]),length:bar*s.bar,beat:30/s.bpm}}

// Klangfarben: [Wellenform, Lautstärke, Anschlag, Ausklang (Anteil der Länge), zweite Stimme (Vielfaches der Tonhöhe)]
const VOICES={flute:['triangle',.085,.03,1.1],pluck:['square',.026,.004,.55],reed:['square',.03,.012,.9],brass:['sawtooth',.034,.02,.95],bell:['sine',.085,.004,1.5,3],soft:['triangle',.045,.01,1],bass:['triangle',.12,.008,1]};
let noise;
function voice(c,out,kind,m,t,d,v){
 const g=c.createGain();g.connect(out);
 if(kind.length===1){ // Schlagzeug
  if(kind==='k'){const o=c.createOscillator();o.frequency.setValueAtTime(130,t);o.frequency.exponentialRampToValueAtTime(42,t+.12);g.gain.setValueAtTime(.13*v,t);g.gain.exponentialRampToValueAtTime(.001,t+.16);o.connect(g);o.start(t);o.stop(t+.17);return}
  if(!noise||noise.sampleRate!==c.sampleRate){noise=c.createBuffer(1,c.sampleRate/4,c.sampleRate);const x=noise.getChannelData(0);for(let i=0;i<x.length;i++)x[i]=Math.random()*2-1}
  const s=c.createBufferSource(),f=c.createBiquadFilter(),l=kind==='h'?.04:.11;s.buffer=noise;f.type=kind==='h'?'highpass':'bandpass';f.frequency.value=kind==='h'?6000:1700;g.gain.setValueAtTime((kind==='h'?.022:.05)*v,t);g.gain.exponentialRampToValueAtTime(.001,t+l);s.connect(f).connect(g);s.start(t);s.stop(t+l+.01);return}
 const[type,vol,on,off,extra]=VOICES[kind],end=t+Math.max(.06,d*off),f=hertz(m);
 g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol*v,t+on);g.gain.exponentialRampToValueAtTime(.001,end);
 const o=c.createOscillator();o.type=type;o.frequency.setValueAtTime(f,t);o.connect(g);o.start(t);o.stop(end+.01);
 if(extra){const p=c.createOscillator(),q=c.createGain();q.gain.value=.22;p.frequency.setValueAtTime(f*extra,t);p.connect(q).connect(g);p.start(t);p.stop(end+.01)}}

/* Abspielen: alle 90 ms werden die Töne der nächsten halben Sekunde eingeplant. Browser erlauben Ton erst nach dem ersten Tippen */
let ctx=null,want={key:null,speed:1},live=null,timer=0,awake=false;
function hush(){if(!live)return;const g=live.bus.gain,b=live.bus,t=ctx.currentTime;g.cancelScheduledValues(t);g.setValueAtTime(g.value,t);g.linearRampToValueAtTime(0,t+.35);setTimeout(()=>b.disconnect(),900);live=null;clearInterval(timer)}
function begin(wait){
 if(!awake||!want.key||document.hidden)return;try{ctx??=new AudioContext();ctx.resume();
 const bus=ctx.createGain(),soft=ctx.createBiquadFilter();soft.type='lowpass';soft.frequency.value=4200;bus.connect(soft).connect(ctx.destination);bus.gain.value=1;
 const s=score(want.key);live={key:want.key,bus,s,i:0,t:ctx.currentTime+wait,beat:s.beat/want.speed};clearInterval(timer);timer=setInterval(feed,90);feed()}catch(e){}}
function feed(){const l=live;if(!l)return;const until=ctx.currentTime+.5;
 // nach einer langen Pause (Gerät im Ruhezustand) nicht alles nachholen
 if(l.t+l.s.length*l.beat<ctx.currentTime){l.t=ctx.currentTime+.1;l.i=0}
 for(let n=0;n<400;n++){if(l.i>=l.s.notes.length){l.i=0;l.t+=l.s.length*l.beat}const[t,k,m,d,v]=l.s.notes[l.i],w=l.t+t*l.beat;if(w>until)return;if(w>=ctx.currentTime-.05)voice(ctx,l.bus,k,m,w,d*l.beat,v*l.s.gain);l.i++}}
// Gewünschtes Stück; null heißt Stille. wait = Sekunden Pause davor, etwa für die Siegesmelodie
function set(key,{speed=1,wait=.25}={}){if(key===want.key&&speed===want.speed)return;want={key,speed};hush();begin(wait)}
// Kurz zurücktreten, damit ein leises Geräusch gut zu hören ist, danach langsam wieder auf volle Lautstärke
function leiser(s){if(!live)return;const g=live.bus.gain,t=ctx.currentTime;g.cancelScheduledValues(t);g.setValueAtTime(g.value,t);g.linearRampToValueAtTime(.2,t+.03);g.setValueAtTime(.2,t+s);g.linearRampToValueAtTime(1,t+s+.7)}
const MUSIK={leiser,SONGS,VOICES,score,voice,chord,set,get now(){return live?.key||null}};
if(typeof module!=='undefined')module.exports=MUSIK;
else{window.MUSIK=MUSIK;
 const wake=()=>{if(awake)return;awake=true;if(!live)begin(.1)};for(const e of['pointerup','keydown'])document.addEventListener(e,wake,true);
 document.addEventListener('visibilitychange',()=>document.hidden?hush():live||begin(.1))}
}
