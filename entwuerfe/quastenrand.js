// Teppichrand mit Quasten aus Version 1.36.6, aufgehoben. Dazu: .k-teppich::before{background:var(--fransen) 50% 0/384px 32px repeat-x;height:32px;top:-32px}
 // Teppichfransen: hinten eine dichte Reihe dunkler Fäden, davor Quasten mit Kopf, goldenem Band und Rock
 mal('--fransen',192,16,r=>{let z=11;const n=m=>(z=z*48271%2147483647)%m,W=192,f=(c,x,y)=>r(c,((x%W)+W)%W,y);
  for(let x=0;x<W;x+=2){const h=6+n(4),k=n(3)-1;for(let t=0;t<h;t++){const a=x+Math.round(k*t/7);f('#a0946c',a,13-t);f('#615e49',a+1,13-t)}}
  for(let x=6;x<W;x+=12){const k=(n(3)-1)*.8;for(let v=0;v<9;v++){const w=2,m=Math.round(x+k*v/8);for(let u=-3;u<=3;u++){if(Math.abs(u)>w)continue;if(v>7&&(u+x)%2)continue;f(['#8f7c50','#fff3d0','#b89f6c','#efdfb6','#a8915f','#dcc897','#8a7549'][u+3],m+u,10-v)}}
   for(let u=-2;u<=2;u++)f(['#c98a2a','#fff3d0','#ffd35c','#ffd35c','#a86a1c'][u+2],x+u,11);
   for(let u=-1;u<=1;u++){f(['#fff3d0','#efdfb6','#b89f6c'][u+1],x+u,12);f(['#efdfb6','#dcc897','#a8915f'][u+1],x+u,13)}}
r('#ffd35c',0,14,W,1);r('#c98a2a',0,15,W,1);for(let x=0;x<W;x+=6){r('#c98a2a',x,14,2,1);r('#ffd35c',x+3,15,2,1)}});
