# Baut aus der Website das Paket für itch.io: keine Ordner-Links, keine App-Installation, Schriften im Paket.
# Aufruf: python3 werkzeuge/itch.py [Zielordner]   (ohne Angabe: itch-paket/ neben dem Projektordner)
import os,re,shutil,urllib.request,zipfile,sys
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/';A=os.path.abspath(sys.argv[1] if len(sys.argv)>1 else R+'../itch-paket')+'/';Z=A+'itch/'
UA={'User-Agent':'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/130 Safari/537.36'}
hol=lambda u:urllib.request.urlopen(urllib.request.Request(u,headers=UA)).read()
def lies(p): return open(p,encoding='utf8',newline='').read()
def schreib(p,t):
    os.makedirs(os.path.dirname(p),exist_ok=True);open(p,'w',encoding='utf8',newline='').write(t)
def ers(s,a,b,n=1):
    assert s.count(a)==n,(s.count(a),a[:80]);return s.replace(a,b)
for d,l in(('app',None),('kartenduell',('bilder.js','index.html','karten.js','motive.js','musik.js','spiel.js','sprache.js','wald.js')),('mitternachtssnack',('index.html',))):
    os.makedirs(Z+d,exist_ok=True)
    for f in l or os.listdir(R+d): shutil.copy(R+d+'/'+f,Z+d+'/'+f)
shutil.copy(R+'index.html',Z+'index.html')
# Schriften
css=hol('https://fonts.googleapis.com/css2?family=Pixelify+Sans:wght@500;700&family=VT323&display=swap').decode();aus='';namen={}
os.makedirs(Z+'schrift',exist_ok=True)
for art,blk in re.findall(r'/\* ([\w-]+) \*/\s*(@font-face \{.*?\})',css,re.S):
    if art not in('latin','latin-ext'): continue
    u=re.search(r'url\((.*?)\)',blk)[1]
    if u not in namen:
        namen[u]=('pixelify' if 'pixelify' in u else 'vt323')+'-'+art+'.woff2';open(Z+'schrift/'+namen[u],'wb').write(hol(u))
    aus+=blk.replace(u,namen[u])+'\n'
schreib(Z+'schrift/schrift.css',aus)
for o,n in(('pixelifysans','Pixelify-Sans'),('vt323','VT323')): open(Z+f'schrift/{n}-OFL.txt','wb').write(hol(f'https://raw.githubusercontent.com/google/fonts/main/ofl/{o}/OFL.txt'))
LINK=re.compile(r'<link rel="stylesheet" href="https://fonts\.googleapis\.com[^"]*">')
def schrift(s,p):
    s,n=LINK.subn(f'<link rel="stylesheet" href="{p}schrift/schrift.css">',s);assert n==1;return s
s=schrift(lies(Z+'index.html'),'')
s=ers(s,'href="kartenduell/"','href="kartenduell/index.html"');s=ers(s,'href="mitternachtssnack/"','href="mitternachtssnack/index.html"')
s=ers(s,"'mitternachtssnack/','UPDATED'","'mitternachtssnack/index.html','UPDATED'")
s=ers(s,'<link rel="manifest" href="manifest.webmanifest">\n','')
i=s.index("if('serviceWorker'in navigator");j=s.index('\n',i);s=s[:i]+s[j+1:]
i=s.index("addEventListener('beforeinstallprompt'");j=s.index("// Mokka mauzt",i);s=s[:i]+s[j:]
s=ers(s,"// Installieren: Android und Computer melden sich selbst, auf iPhone und iPad geht es nur über das Teilen-Menü\n",'')
s=ers(s,"sprache(l==='en'?'en':'de')};lies();","if(!l&&!/^de/i.test(navigator.language||'de')){l='en';try{localStorage.setItem('mokka-sprache',l)}catch(e){}}sprache(l==='en'?'en':'de')};lies();")
schreib(Z+'index.html',s)
s=schrift(lies(Z+'mitternachtssnack/index.html'),'../')
i=s.index('/(^|\\.)github\\.io$/.test(location.hostname)');j=s.index("'https://claude.ai/artifact/TuPxZCvWZpAB6cNRnS56Zq'",i);s=s[:i]+"'../kartenduell/index.html'"+s[j+len("'https://claude.ai/artifact/TuPxZCvWZpAB6cNRnS56Zq'"):]
schreib(Z+'mitternachtssnack/index.html',s)
schreib(Z+'kartenduell/index.html',schrift(lies(Z+'kartenduell/index.html'),'../'))
s=lies(Z+'kartenduell/spiel.js')
s=ers(s,"SITE?'../mitternachtssnack/'+(location.protocol==='file:'?'index.html':''):'https://claude.ai/artifact/VoWSEDWDGUWV5vFtDigYZY'","'../mitternachtssnack/index.html'")
schreib(Z+'kartenduell/spiel.js',s)
v=re.search(r"VERSION='([\d.]+)'",s)[1]
with zipfile.ZipFile(A+f'mitternachtssnack-itch-{v}.zip','w',zipfile.ZIP_DEFLATED) as z:
    n=0
    for d,_,l in os.walk(Z):
        for f in sorted(l): p=os.path.join(d,f);z.write(p,os.path.relpath(p,Z));n+=1
print(v,n,'Dateien',os.path.getsize(A+f'mitternachtssnack-itch-{v}.zip')//1024,'KB')
