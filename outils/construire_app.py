"""Construit le formulaire à partir du dossier src/.
Usage (depuis la racine du dépôt) :
  python outils/construire_app.py            -> docs/ (site GitHub Pages : index.html + lib/ + modele.pdf)
  python outils/construire_app.py --autonome -> PPRV_2027_Eurexpo_formulaire.html (un seul fichier, fonctionne hors ligne)"""
import sys,shutil
import base64,json,re,os
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'); S=os.path.join(R,'src')
f=lambda p:os.path.join(S,p)
B=lambda p:base64.b64encode(open(f(p),'rb').read()).decode()
T=lambda p:open(f(p),encoding='utf-8').read()
reg=T('reglement.html'); n=[0]
def num(m): n[0]+=1; return f'<h3>{n[0]}. {m.group(1)}</h3>'
reg=re.sub(r'<h3>(.*?)</h3>',num,reg)
rep={'__FONT_REG__':B('assets/Inter-Regular.otf'),'__FONT_SEMI__':B('assets/Inter-SemiBold.otf'),'__FONT_BOLD__':B('assets/Inter-Bold.otf'),
 '__FONT_REG_TTF__':B('assets/Inter-Regular.ttf'),'__FONT_BOLD_TTF__':B('assets/Inter-Bold.ttf'),
 '__TEMPLATE_PDF__':B('assets/template.pdf'),'__PDFJS_WORKER__':T('vendor/pdf.worker.min.js'),'__PDFLIB__':T('vendor/pdf-lib.min.js'),
 '__FONTKIT__':T('vendor/fontkit.umd.min.js'),'__PDFJS__':T('vendor/pdf.min.js'),
 '__REGLEMENT_JSON__':json.dumps(reg,ensure_ascii=False).replace('</','<\\/'),
 '__LAYOUT_JSON__':json.dumps(json.load(open(f('layout.json'),encoding='utf-8')),ensure_ascii=False),
 '__DATA_JS__':T('data.js'),'__PDF_JS__':T('pdfgen.js'),'__APP_JS__':T('app.js')}
for k in ['logo','hero','sanitaires','bureaux','acces','parc1','parc2']:
    rep[f'__IMG_{k}__']=B(f'assets/{k}.'+('png' if k=='logo' else 'jpg'))
for k in ('__DATA_JS__','__PDF_JS__','__APP_JS__','__PDFLIB__','__FONTKIT__','__PDFJS__','__PDFJS_WORKER__'):
    assert '</script' not in rep[k].lower(),k
AUTO='--autonome' in sys.argv
if not AUTO:
    rep['__TEMPLATE_PDF__']='';rep['__PDFJS_WORKER__']=''
    for k,fn in (('__PDFLIB__','pdf-lib.min.js'),('__FONTKIT__','fontkit.umd.min.js'),('__PDFJS__','pdf.min.js')): rep[k]='@@SRC@@lib/'+fn
pat=re.compile('|'.join(re.escape(k) for k in sorted(rep,key=len,reverse=True)))
out=pat.sub(lambda m:rep[m.group(0)],T('shell.html'))
if AUTO:
    dst=os.path.join(R,'PPRV_2027_Eurexpo_formulaire.html')
else:
    out=re.sub(r'<script>@@SRC@@(lib/[^<]+)</script>',r'<script src="\1"></script>',out)
    D=os.path.join(R,'docs'); os.makedirs(os.path.join(D,'lib'),exist_ok=True)
    for fn in ('pdf-lib.min.js','fontkit.umd.min.js','pdf.min.js','pdf.worker.min.js'): shutil.copy(f('vendor/'+fn),os.path.join(D,'lib',fn))
    shutil.copy(f('assets/template.pdf'),os.path.join(D,'modele.pdf'))
    if not os.path.exists(os.path.join(D,'merci.html')): shutil.copy(f('merci.html'),os.path.join(D,'merci.html'))
    dst=os.path.join(D,'index.html')
open(dst,'w',encoding='utf-8').write(out)
print(os.path.relpath(dst,R),': %.1f Mo'%(len(out.encode())/1e6))
