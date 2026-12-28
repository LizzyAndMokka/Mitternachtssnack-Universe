// Tulpenbeet: Entwurf vom 28.12.2026, aufgehoben für später (Bild: tulpenbeet.png). Kachel 200 × 17 Punkte, im Spiel doppelt so groß (400px 34px).
// mal(name, breite, höhe, r => …), r(farbe, x, y, breite, höhe); x muss über den Rand der Kachel umlaufen: ((x % B) + B) % B.
// A oben an der Wiese:   .wiese:has(.f-garten)::before{top:-32px;height:32px;background:var(--rasen) 50% 100%/144px 24px repeat-x,var(--tulpen) 50% 0/400px 34px repeat-x}
// B rund um die Maus:    .f-garten{background:var(--tulpen) 8px 100%/400px 34px repeat-x}.f-garten .tasse{margin-left:14px}.f-garten .frg{margin-bottom:44px}
 // Farben: hell, mitte, dunkel
 const F=[['#ff9a80','#f0644c','#b83f34'],['#ffe28a','#f2bb3f','#b98324'],['#ffc4dc','#ee8db4','#b45c88'],['#d3b8ff','#a583e0','#7355ad'],['#fff3d8','#e8d2a6','#b59c70']];
 mal('--tulpen',200,17,r=>{let z=11;const n=m=>(z=z*48271%2147483647)%m;let vor=-1;
  for(let x=4;x<200;x+=10){let c;do c=n(5);while(c===vor||(x>190&&c===0));vor=c;const[h,m,d]=F[c],s=n(4),k=n(3)-1,o=s,X=x+k;
   // Stiel und Blätter
   for(let y=o+7;y<17;y++){const a=y>o+9?x:X;r('#5da348',a,y);r('#2f6b3a',a+1,y)}
   const l=n(2)?1:-1;for(let t=0;t<5;t++){r('#6cbf4f',x+l*(1+(t>1)+(t>3)),15-t);r('#3f8a40',x+l*(1+(t>1)+(t>3))+(l<0?1:0)*0,16-t)}
   r('#4f9a45',x-l*2,13,1,2);r('#3f8a40',x-l,14,1,3);
   // Kelch: drei Spitzen, bauchig, unten schmal
   r(h,X-3,o+1);r(h,X-3,o+2,1,3);r(m,X-2,o+2);r(h,X-1,o+1);r(m,X+1,o+1);r(m,X+3,o+1);r(d,X+3,o+2,1,3);r(d,X+2,o+5);r(m,X-2,o+5);r(h,X,o);r(m,X,o+1);r(m,X+2,o+1);r(d,X+2,o+2);
   r(h,X-2,o+3,1,2);r(m,X-1,o+2,3,4);r(h,X-1,o+3,1,2);r(d,X+2,o+3,1,2);r(d,X+1,o+3,1,3);r(d,X-1,o+6,3,1);r(m,X,o+6);r(h,X,o+2,1,1)}});
