"""Transforme le Word officiel en modèle PDF utilisé par le formulaire.
Prérequis : LibreOffice (soffice), Python avec pillow, pikepdf, pdfplumber, playwright (+ Chromium).
Usage (depuis la racine du dépôt) :
    python outils/construire_modele.py modele/PPRV_2027_Eurexpo_VF_-_Prestataire.docx
Produit src/assets/template.pdf et src/layout.json, puis lancez outils/construire_app.py."""
import sys,os,re,shutil,subprocess,tempfile,base64,asyncio,logging
from PIL import Image
import pikepdf,pdfplumber
logging.getLogger('pdfminer').setLevel(logging.ERROR)
R=os.path.abspath(os.path.join(os.path.dirname(__file__),'..'))
docx=os.path.abspath(sys.argv[1]); tmp=tempfile.mkdtemp(); T=os.path.join(tmp,'t'); W=T+'/word/'
subprocess.run(['unzip','-q',docx,'-d',T],check=True)
# 1. zones à remplir vidées (pointillés et soulignés), pagination retirée du pied de page (recalculée par le formulaire)
s=open(W+'document.xml',encoding='utf-8').read()
s=s.replace('………………..  ','  ')
s=re.sub(r'(<w:t(?: [^>]*)?>)\s*_{3,}\s*(</w:t>)',r'\1\2',s)
# 2. sauts de page manuels placés juste après une page pleine -> page blanche : on supprime ceux de la partie 3
i=s.find('3 | INSPECTION COMMUNE',s.find('Table des mati')+5000); j=s.find('3.4 Localisation',i)
if i>0 and j>0:
    seg=s[i:j]
    seg=re.sub(r'<w:p [^>]*>(?:(?!</w:p>).)*?<w:br w:type="page"/>(?:(?!</w:p>).)*?</w:p>',lambda m:m.group(0) if '<w:t' in m.group(0) else '',seg,flags=re.S)
    s=s[:i]+seg+s[j:]
open(W+'document.xml','w',encoding='utf-8').write(s)
f=open(W+'footer1.xml',encoding='utf-8').read(); k=f.find('<w:t xml:space="preserve">Page </w:t>')
if k>0: f=f[:f.rfind('<w:r ',0,k)]+f[f.find('</w:p>',k):]; open(W+'footer1.xml','w',encoding='utf-8').write(f)
# 3. images allégées
rels=open(W+'_rels/document.xml.rels',encoding='utf-8').read()
for fn in os.listdir(W+'media'):
    p=W+'media/'+fn
    if fn.endswith('.png') and os.path.getsize(p)>150000 and ('media/'+fn) in rels:
        im=Image.open(p).convert('RGBA'); mw=1400
        if im.width>mw: im=im.resize((mw,int(im.height*mw/im.width)),Image.LANCZOS)
        bg=Image.new('RGB',im.size,'white'); bg.paste(im,mask=im.split()[3]); nf=fn[:-4]+'.jpeg'
        bg.save(W+'media/'+nf,quality=82,optimize=True); os.remove(p); rels=rels.replace('media/'+fn,'media/'+nf)
open(W+'_rels/document.xml.rels','w',encoding='utf-8').write(rels)
ct=open(T+'/[Content_Types].xml',encoding='utf-8').read()
if 'Extension="jpeg"' not in ct: open(T+'/[Content_Types].xml','w',encoding='utf-8').write(ct.replace('<Default ','<Default Extension="jpeg" ContentType="image/jpeg"/><Default ',1))
subprocess.run('cd "%s" && zip -q -r ../tpl.docx .'%T,shell=True,check=True)
subprocess.run(['soffice','--headless','--convert-to','pdf','--outdir',tmp,tmp+'/tpl.docx'],check=True,capture_output=True)
lo=tmp+'/tpl.pdf'
# 4. annexes 4 et 5 recomposées sur une page chacune (modele/annexes_4_5.html imprimé par Chromium)
html=open(R+'/modele/annexes_4_5.html',encoding='utf-8').read().replace('__LOGO__',base64.b64encode(open(R+'/modele/logo_entete.png','rb').read()).decode())
for k,fp in [('__FONT_R__','/src/assets/Inter-Regular.ttf'),('__FONT_B__','/src/assets/Inter-Bold.ttf'),('__FONT_I__','/modele/Inter-Italic.ttf'),('__FONT_BI__','/modele/Inter-BoldItalic.ttf')]:
    html=html.replace(k,base64.b64encode(open(R+fp,'rb').read()).decode())
open(tmp+'/a45.html','w',encoding='utf-8').write(html)
async def pr():
    from playwright.async_api import async_playwright
    async with async_playwright() as p:
        exe=shutil.which('google-chrome') or shutil.which('chromium')
        b=await p.chromium.launch(**({'executable_path':exe} if exe else {}),args=['--no-sandbox'])
        pg=await b.new_page(); await pg.goto('file://'+tmp+'/a45.html'); await pg.wait_for_timeout(500)
        await pg.pdf(path=tmp+'/a45.pdf',prefer_css_page_size=True,print_background=True,margin={'top':'0','bottom':'0','left':'0','right':'0'}); await b.close()
asyncio.run(pr())
pl=pdfplumber.open(lo); txt=[(p.extract_text() or '') for p in pl.pages]
a4=next(i for i,t in enumerate(txt) if i>2 and re.search(r'^ANNEXE 4',t,re.M)); a6=next(i for i,t in enumerate(txt) if i>a4 and re.search(r'^ANNEXE 6',t,re.M))
t=pikepdf.open(lo); a=pikepdf.open(tmp+'/a45.pdf'); o=pikepdf.new()
for i in range(a4): o.pages.append(t.pages[i])
for p in a.pages: o.pages.append(p)
for i in range(a6,len(t.pages)): o.pages.append(t.pages[i])
# 5. contrôle : aucune page vide
o.save(R+'/src/assets/template.pdf',compress_streams=True)
chk=pdfplumber.open(R+'/src/assets/template.pdf')
for i,p in enumerate(chk.pages):
    body=[w for w in p.extract_words() if 45<w['top']<800]
    if not body and not p.images[1:]: print('ATTENTION : page %d vide'%(i+1))
subprocess.run([sys.executable,R+'/outils/extraire_positions.py',R+'/src/assets/template.pdf',R+'/src/layout.json'],check=True)
print('Modèle :',len(o.pages),'pages -> src/assets/template.pdf')
