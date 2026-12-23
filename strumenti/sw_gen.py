# Ricalcola sw.js dell'app: esegui dalla cartella del repository (python3 strumenti/sw_gen.py)
# FILES = file dell'app (riscaricati a ogni versione); MEDIA = video/3D/immagini/modelli con la loro impronta (riscaricati solo se cambiano)
import hashlib,subprocess,re,json
SKIP=('sw.js','.nojekyll','README.md','robots.txt','.gitignore')
files=sorted(f for f in subprocess.check_output(['git','ls-files','-z','--others','--cached','--exclude-standard'],text=True).split('\0') if f and f not in SKIP and not f.startswith('strumenti/'))
med=[f for f in files if f.split('/')[0] in ('video','glb','img','models')]; core=[f for f in files if f not in med]
h=hashlib.sha1()
for f in core: h.update(f.encode()); h.update(open(f,'rb').read())
M={f:hashlib.sha1(open(f,'rb').read()).hexdigest()[:8] for f in med}
h.update(json.dumps(M).encode())
s=open('sw.js',encoding='utf8').read(); h.update(re.sub(r'(?m)^const (V|FILES|MEDIA)=.*$','',s).encode())
V=h.hexdigest()[:8]
for k,v in (('V',"'%s'"%V),('FILES',json.dumps(['./']+core)),('MEDIA',json.dumps(M))):
    s,n=re.subn(r'(?m)^const %s=.*$'%k,lambda m:'const %s=%s;'%(k,v),s); assert n==1,k
open('sw.js','w',encoding='utf8').write(s); print(V,len(core),'app',len(med),'media')
