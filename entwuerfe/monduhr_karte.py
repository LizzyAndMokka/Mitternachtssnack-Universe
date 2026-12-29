from PIL import Image
import math
C=dict(n='#1b2350',m='#2a3570',k='#3a2415',c='#b8693a',d='#7c4024',h='#f0b27a',w='#fff3d0',y='#ffe08a',v='#8f9ad8',b='#2f5a78',B='#24465f',l='#6fae5a',L='#3f7a35',r='#ff6a4a',V='#c9b6ff',p='#523a78',s='#4a5597')
rgb=lambda z:tuple(int(C[z][i:i+2],16) for i in(1,3,5))
class P:
    def __init__(s,bg): s.i=Image.new('RGB',(24,20),rgb(bg))
    def p(s,x,y,z):
        if 0<=x<24 and 0<=y<20:s.i.putpixel((x,y),rgb(z))
    def ring(s,cx,cy,r0,r1,f):
        for y in range(20):
            for x in range(24):
                d=math.hypot(x-cx,y-cy)
                if r0<=d<r1:s.p(x,y,f(x-cx,y-cy))
    def grid(s,x0,y0,t):
        for j,l in enumerate(t.strip('\n').split('\n')):
            for i,z in enumerate(l):
                if z!='.':s.p(x0+i,y0+j,z)
    def aus(s,n): s.i.save(f'{n}.png')
licht=lambda dx,dy:'h' if dx+dy<-5 else 'd' if dx+dy>6 else 'c'
# A Zifferblatt von nahem
a=P('n')
for x,y in[(1,2),(22,1),(2,17),(21,18),(0,10),(23,8)]:a.p(x,y,'y')
a.ring(11.5,9.5,0,10.2,lambda x,y:'k');a.ring(11.5,9.5,0,9.6,licht);a.ring(11.5,9.5,0,7.6,lambda x,y:'k');a.ring(11.5,9.5,0,7.1,lambda x,y:'n')
a.grid(10,3,".ww.\nwwww\nwwww\n.ww.")
a.grid(15,8,".sw.\nssww\nssww\n.sw.");a.grid(5,8,".ws.\nwwss\nwwss\n.ws.");a.grid(10,13,".ss.\nssss\nssss\n.ss.")
for q in[(11,8),(12,8),(11,11),(12,11),(10,9),(13,9),(10,10),(13,10)]:a.p(*q,'c')
for q in[(11,9),(12,9),(11,10),(12,10)]:a.p(*q,'h')
for q in[(13,8),(14,7),(15,6),(16,5)]:a.p(*q,'y')
for q in[(10,11),(9,12)]:a.p(*q,'h')
a.aus('a')
# B Uhrturm bei Nacht
b=P('n')
for x,y in[(2,3),(5,1),(20,2),(22,6),(1,9),(18,5),(22,12)]:b.p(x,y,'y')
for y in range(7,18):
    for x in range(5,19):b.p(x,y,'B' if (y%3==0 or (x+(y//3)*3)%6==0) else 'b')
for j in range(5):
    for x in range(11-2*j-0,13+2*j):b.p(x,5+j,'c' if j<4 else 'd')
    b.p(11-2*j,5+j,'h');b.p(12+2*j,5+j,'d')
b.grid(10,0,".hh.\nhh..\nhh.h\n.hh.\n.cc.")
b.ring(11.5,11.5,0,5.6,lambda x,y:'k');b.ring(11.5,11.5,0,5.1,licht);b.ring(11.5,11.5,0,3.9,lambda x,y:'n')
b.grid(9,9,".ww...\nww....\nww....\nwww..w\n.wwww."[:0]+"..ww..\n.ww...\n.ww.y.\n.ww...\n.wwww.\n..ww..")
for y in range(18,20):
    for x in range(24):b.p(x,y,'L' if y>18 or x%3 else 'l')
for x,y in[(5,15),(5,16),(6,16),(6,14),(18,16),(18,15),(17,16),(18,13),(5,12),(18,10)]:b.p(x,y,'l')
b.aus('b')
# C Taschenuhr mit Mond
c=P('p')
for y in range(20):
    for x in range(24):
        if (x+y)%8==0 and (x-y)%8==0:c.p(x,y,'V')
for x,y in[(14,1),(15,0),(16,1),(17,2),(18,1),(19,0),(20,1),(21,2),(22,3),(22,4),(21,5)]:c.p(x,y,'h' if x%2 else 'c')
c.grid(10,0,".kk.\nkhck\n.kk.")
c.ring(11.5,11,0,8.7,lambda x,y:'k');c.ring(11.5,11,0,8.1,licht);c.ring(11.5,11,0,6.5,lambda x,y:'k');c.ring(11.5,11,0,6.1,lambda x,y:'n')
c.grid(7,6,"...www...\n..www....\n.www.....\n.www.....\n.www.....\n.www....w\n.wwww..ww\n..wwwwww.\n...wwww..")
c.p(13,9,'y');c.p(12,9,'y');c.p(14,9,'y');c.p(13,8,'y');c.p(13,10,'y');c.p(15,7,'v');c.p(16,11,'v')
c.aus('c')
