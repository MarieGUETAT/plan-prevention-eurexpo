"""Relève sur le modèle PDF les positions des zones à remplir et écrit layout.json.
Usage : python outils/extraire_positions.py modele/template.pdf src/layout.json"""
import sys,json,re,logging
logging.getLogger('pdfminer').setLevel(logging.ERROR)
import pdfplumber
src,dst=sys.argv[1],sys.argv[2]
pdf=pdfplumber.open(src)
P=pdf.pages
def text(i): return P[i].extract_text() or ''
def find_page(pat,start=2):
    for i in range(start,len(P)):
        if re.search(pat,text(i),re.M): return i+1
    raise SystemExit('Introuvable : '+pat)
L={}
# pages des sections (numérotation 1 = couverture)
sec=[('1 \\| PARTIES PRENANTES','^1 \\| PARTIES'),('2','^2 \\| PRESCRIPTIONS'),('3','^3 \\| INSPECTION'),('3.1','^3\\.1 Délimitation'),('3.2','^3\\.2 Énumération'),('3.3','^3\\.3 Condition'),('3.4','^3\\.4 Localisation'),('4','^4 \\| DÉFINITION'),('4.1','^4\\.1 Consignes'),('5','^5 \\| INFORMATIONS'),('5.1','^5\\.1'),('6','^6 \\| MESURES'),('6.1','^6\\.1'),('7','^7 \\| PENDANT'),('7.1','^7\\.1'),('8','^8 \\| APPROBATION'),('9','^9 \\| DOCUMENTS'),('A1','^ANNEXE 1'),('A2','^ANNEXE 2'),('A3','^ANNEXE 3'),('A4','^ANNEXE 4'),('A5','^ANNEXE 5'),('A6','^ANNEXE 6'),('A7','^ANNEXE 7')]
L['tocPages']=[find_page(p) for _,p in sec]
L['pages']={k:find_page(p) for k,p in [('p3','^1 \\| PARTIES'),('approb','^8 \\| APPROBATION'),('docs','^9 \\| DOCUMENTS'),('a2','^ANNEXE 2'),('a3','^ANNEXE 3')]}
L['pageCount']=len(P)
# sommaire : position et valeur des numéros de page en fin de ligne
toc=[]
for w in P[1].extract_words():
    if w['x1']>550 and w['top']<700:
        m=re.search(r'(\d+)$',w['text'])
        if m: toc.append([round(w['top'],1),m.group(1)])
assert len(toc)==len(sec),('sommaire',len(toc))
L['toc']=toc
# tableau des risques
p4=L['tocPages'][7]; rows=[]; extra=[]; inExtra=False
for pi in (p4-1,p4):
    p=P[pi]
    for tb in p.find_tables():
        for r in tb.rows:
            c=[x for x in r.cells if x]
            t0=(p.crop(r.cells[0]).extract_text() or '').strip() if r.cells[0] else ''
            if t0.startswith('DOMAINE DES RISQUES'): continue
            if t0.startswith('Domaines de risques compl'): inExtra=True; continue
            if inExtra: extra.append([pi+1,round(r.bbox[1],1),round(r.bbox[3],1)]); continue
            if not t0: continue   # suite d'une ligne coupée par le saut de page
            rows.append([pi+1,round(r.bbox[1],1),round(r.bbox[3],1),t0.replace('\n',' ')])
L['riskRows']=[r[:3] for r in rows]; L['riskNames']=[r[3] for r in rows]; L['extraRows']=extra[:5]
xs=sorted({round(x,1) for tb in P[p4-1].find_tables() for r in tb.rows for c in r.cells if c for x in (c[0],c[2])})
L['riskCols']=xs[-6:]
# annexes 2 et 3 : lignes vides du tableau du personnel
def body_rows(page,minc):
    p=P[page-1]; out=[]
    for tb in p.find_tables():
        rs=[r for r in tb.rows if len([c for c in r.cells if c])>=minc]
        if len(rs)>10:
            for r in rs:
                if r.cells[0] and not (p.crop(r.cells[0]).extract_text() or '').strip() and r.bbox[3]-r.bbox[1]<30: out.append(round(r.bbox[1],1)); last=round(r.bbox[3],1)
            cols=sorted({round(x,1) for r in rs for c in r.cells if c for x in (c[0],c[2])})
            return out,last,cols
a2,b2,c2=body_rows(L['pages']['a2'],4); a3,b3,c3=body_rows(L['pages']['a3'],5)
L['a2']={'top':a2[0],'h':round((b2-a2[0])/len(a2),3),'rows':len(a2),'cols':c2}
L['a3']={'top':a3[0],'h':round((b3-a3[0])/len(a3),3),'rows':len(a3),'cols':c3}
json.dump(L,open(dst,'w'),ensure_ascii=False,indent=1)
print(len(L['riskRows']),'risques ;',len(L['extraRows']),'lignes complémentaires ; annexe 2 :',L['a2']['rows'],'lignes ; annexe 3 :',L['a3']['rows'],'lignes ;',L['pageCount'],'pages')
