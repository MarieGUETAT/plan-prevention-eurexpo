/* ===== Génération du Plan de Prévention PDF à partir du modèle Word (rendu fidèle) ===== */
const PDFGEN=(()=>{
const {PDFDocument,rgb}=PDFLib;
const H=841.89, W=595.3, BLACK=rgb(0,0,0), WHITE=rgb(1,1,1), GREEN=rgb(0,75/255,70/255), GREY=rgb(.35,.4,.4), G237=rgb(237/255,237/255,237/255);
let tplBytes=null;
function b64(s){const bin=atob(s.replace(/\s/g,''));const u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);return u}
function dataUrlBytes(d){return b64(d.slice(d.indexOf(',')+1))}
const fmtD=d=>{if(!d)return'';const[y,m,dd]=d.split('-');return `${dd}/${m}/${y}`};
// caractères disponibles dans la police intégrée
function clean(s){return String(s??'').replace(/[\r\n\t]+/g,' ').replace(/[‘’]/g,'’').replace(/[^\x20-\x7E -ÿŒœŸ‐-‧‰-›€]/g,'?').trim()}

// Positions relevées automatiquement sur le modèle (outils/extraire_positions.py -> src/layout.json)
const L=LAYOUT, RC=L.riskCols, OUI=[RC[3],RC[4]], NON=[RC[4],RC[5]];
const A2_ROWS=L.a2.rows, A2_TOP=L.a2.top, A2_H=L.a2.h, A2_COLS=L.a2.cols;
const A3_ROWS=L.a3.rows, A3_TOP=L.a3.top, A3_H=L.a3.h, A3_COLS=L.a3.cols;
const PA2=L.pages.a2, PA3=L.pages.a3;

async function build(S,meta){
 if(!tplBytes){const el=document.getElementById('tplPdf');if(el&&el.textContent.trim())tplBytes=b64(el.textContent);else{const r=await fetch('modele.pdf');if(!r.ok)throw new Error('Modèle PDF introuvable (modele.pdf)');tplBytes=new Uint8Array(await r.arrayBuffer())}}
 const src=await PDFDocument.load(tplBytes);
 const doc=await PDFDocument.create();
 doc.registerFontkit(window.fontkit);
 const R=await doc.embedFont(b64(FONTS.reg),{subset:false});
 const B=await doc.embedFont(b64(FONTS.bold),{subset:false});
 const logo=await doc.embedPng(b64(ASSET.logo));

 const a2rows=S.a2.rows, a3on=S.a3.concerne==='oui', a3rows=a3on?S.a3.rows:[];
 const k2=Math.max(1,Math.ceil(a2rows.length/A2_ROWS)), k3=Math.max(1,Math.ceil(a3rows.length/A3_ROWS));
 const order=[];for(let i=0;i<PA2-1;i++)order.push(i);for(let i=0;i<k2;i++)order.push(PA2-1);for(let i=0;i<k3;i++)order.push(PA3-1);for(let i=PA3;i<L.pageCount;i++)order.push(i);
 const copied=await doc.copyPages(src,order);copied.forEach(p=>doc.addPage(p));
 const idx=(p,c=0)=>p<PA2?p-1:p===PA2?PA2-1+c:p===PA3?PA2-1+k2+c:p-1+(k2-1)+(k3-1);
 const pg=(p,c=0)=>doc.getPage(idx(p,c));

 // ---------- utilitaires de dessin ----------
 function fit(f,s,size,maxW,min=5.5){while(size>min&&f.widthOfTextAtSize(s,size)>maxW)size-=.25;return size}
 function t(p,s,x,top,o={}){s=clean(s);if(!s)return;const f=o.f||R;let sz=o.size||10;if(o.maxW)sz=fit(f,s,sz,o.maxW,o.min);const w=f.widthOfTextAtSize(s,sz);const xx=o.align==='c'?x-w/2:o.align==='r'?x-w:x;p.drawText(s,{x:xx,y:H-top-sz*.8,size:sz,font:f,color:o.color||BLACK})}
 function wrap(f,s,size,maxW){const words=clean(s).split(/\s+/).filter(Boolean),lines=[];let cur='';for(const w of words){const tr=cur?cur+' '+w:w;if(f.widthOfTextAtSize(tr,size)<=maxW)cur=tr;else{if(cur)lines.push(cur);cur=w;while(f.widthOfTextAtSize(cur,size)>maxW&&cur.length>1){let k=cur.length-1;while(k>1&&f.widthOfTextAtSize(cur.slice(0,k),size)>maxW)k--;lines.push(cur.slice(0,k));cur=cur.slice(k)}}}if(cur)lines.push(cur);return lines}
 // texte ajusté dans une case : taille réduite si besoin, retour à la ligne, centré verticalement
 function box(p,s,x0,x1,top,bot,o={}){s=clean(s);if(!s)return;const f=o.f||R,pad=o.pad??3,maxW=x1-x0-2*pad,hh=bot-top-2;let sz=o.size||9,lines;for(;;){lines=wrap(f,s,sz,maxW);if(lines.length*sz*1.18<=hh||sz<=(o.min||5.5))break;sz-=.25}const lh=sz*1.18,blockH=lines.length*lh;let y=top+(bot-top-blockH)/2;for(const l of lines){const w=f.widthOfTextAtSize(l,sz);const x=o.align==='c'?(x0+x1-w)/2:x0+pad;p.drawText(l,{x,y:H-y-sz*.86,size:sz,font:f,color:o.color||BLACK});y+=lh}}
 function X(p,x0,x1,top,bot){const s='X',sz=12,w=B.widthOfTextAtSize(s,sz);p.drawText(s,{x:(x0+x1-w)/2,y:H-(top+bot)/2-sz*.36,size:sz,font:B,color:BLACK})}
 const imgCache=new Map();
 async function img(d){if(!d)return null;if(imgCache.has(d))return imgCache.get(d);const by=dataUrlBytes(d);const im=d.startsWith('data:image/png')?await doc.embedPng(by):await doc.embedJpg(by);imgCache.set(d,im);return im}
 function drawFit(p,im,x0,top,x1,bot,ph=H){const bw=x1-x0,bh=bot-top,s=Math.min(bw/im.width,bh/im.height);const w=im.width*s,h=im.height*s;p.drawImage(im,{x:x0+(bw-w)/2,y:ph-top-(bh+h)/2,width:w,height:h})}
 function checkbox(p,cx,cy,on,bg){p.drawRectangle({x:cx-6,y:H-cy-9,width:12,height:18,color:bg});p.drawRectangle({x:cx-4.6,y:H-cy-4.6,width:9.2,height:9.2,borderColor:BLACK,borderWidth:.8,color:WHITE});if(on){p.drawLine({start:{x:cx-3,y:H-cy+.2},end:{x:cx-.8,y:H-cy-2.6},thickness:1.5,color:GREEN});p.drawLine({start:{x:cx-.8,y:H-cy-2.6},end:{x:cx+3.6,y:H-cy+3.4},thickness:1.5,color:GREEN})}}
 function header(p){const ph=p.getHeight(),pw=p.getWidth();p.drawImage(logo,{x:36,y:ph-30,width:76,height:76*58/375});const s='PLAN DE PRÉVENTION 2027';p.drawText(s,{x:pw/2-B.widthOfTextAtSize(s,18)/2+18,y:ph-34,size:18,font:B,color:BLACK})}
 function verFooter(p){p.drawText('Version du 7 décembre 2026',{x:36.1,y:p.getHeight()-813.6-5.6,size:7,font:R,color:BLACK})}
 const sigNote=(when)=>`Signé électroniquement le ${when}`;

 // ---------- Couverture ----------
 box(pg(1),S.ent.societe.toUpperCase(),262,556,724,800,{f:B,size:20,min:9,align:'c'});

 // ---------- Sommaire (numéros recalculés) ----------
 {const p=pg(2);L.toc.forEach(([top,old],i)=>{const nv=String(idx(L.tocPages[i]));const ow=R.widthOfTextAtSize(old,10),nw=R.widthOfTextAtSize(nv,10);p.drawRectangle({x:558.9-Math.max(ow,nw)-1,y:H-top-11,width:Math.max(ow,nw)+2,height:12,color:WHITE});t(p,nv,558.9,top+.5,{align:'r'})})}

 // ---------- 1 | Parties prenantes & 2 | Prescriptions ----------
 {const p=pg(L.pages.p3),e=S.ent,r=S.presc;
  t(p,e.societe,82,220.2,{f:B,maxW:470});
  t(p,e.adresse,85.6,232.3,{f:B,maxW:470});
  t(p,e.representant,125,244.4,{f:B,maxW:430});
  t(p,`${e.representant} – ${e.qualite}`,326,268.6,{f:B,maxW:232,min:6});
  box(p,r.nature,143,559,351,374,{f:B,size:10,min:6.5,pad:0});
  t(p,r.zone,121,378.6,{f:B,maxW:438});
  t(p,`${r.respNom} – ${r.respTel}`,308,402.8,{f:B,maxW:251});
  t(p,String(r.effectif)+(Number(r.effectif)>1?' personnes':' personne'),130,427,{f:B});
  t(p,r.st==='oui'?r.stNom:'Aucun',108,451.2,{f:B,maxW:451});
 }

 // ---------- 4 | Tableau des risques ----------
 L.riskRows.forEach(([pp,top,bot],i)=>{const v=S.risks[i];if(!v)return;const c=v==='oui'?OUI:NON;X(pg(pp),c[0],c[1],top,bot)});
 S.extra.filter(x=>x.domaine||x.nature||x.mesures).slice(0,L.extraRows.length).forEach((x,i)=>{const [pp,top,bot]=L.extraRows[i],p=pg(pp);
  box(p,x.domaine,RC[0],RC[1],top,bot,{size:8.5});box(p,x.nature,RC[1],RC[2],top,bot,{size:8.5});box(p,x.mesures,RC[2],RC[3],top,bot,{size:8.5});
  if(x.rep){const c=x.rep==='oui'?OUI:NON;X(p,c[0],c[1],top,bot)}});

 // ---------- 8 | Approbation ----------
 {const p=pg(L.pages.approb),s=S.sign8;
  t(p,s.nom,139,238,{f:B,size:11,align:'c',maxW:195});t(p,s.qualite,139,256,{size:9.5,align:'c',maxW:195});t(p,S.ent.societe,139,272,{size:9.5,align:'c',maxW:195});
  t(p,fmtD(s.date),284.1,262,{f:B,align:'c'});
  if(s.cachet&&!s.noCachet)drawFit(p,await img(s.cachet),331,213,437,318);
  if(s.sig){drawFit(p,await img(s.sig),441,214,555,300);t(p,sigNote(s.signedAtTxt),494,306,{size:5.6,align:'c',color:GREY,maxW:104})}
 }

 // ---------- 9 | Documents à joindre ----------
 {const p=pg(L.pages.docs),hab=k=>a3rows.some(r=>k.includes(r.type));
  [153.1,192.7,223.9].forEach(cy=>checkbox(p,373,cy,true,WHITE));
  const iv=[[349.9,WHITE,a2rows.length>0,347.65],[390.7,G237,a3on,388.5],[444.6,G237,hab(['elec']),442.4],[475.8,WHITE,hab(['r486']),473.6],[507.0,G237,hab(['r489','r485']),504.8]];
  for(const [cy,bg,on,ry] of iv){checkbox(p,454.7,cy,on,bg);if(!on)t(p,'RAS',521.3,ry-4,{f:B,size:9,align:'c'})}
 }

 // ---------- Annexe 2 ----------
 const sigA2=S.a2.sig?await img(S.a2.sig):null, cachA2=(S.a2.cachet&&!S.a2.noCachet)?await img(S.a2.cachet):null;
 for(let c=0;c<k2;c++){const p=pg(PA2,c),a=S.a2;
  t(p,a.soussigne,160,75.6,{size:9.5,f:B,maxW:395});
  t(p,a.qualite,160,89.7,{size:9.5,f:B,maxW:395});
  t(p,a.entreprise,160,103.9,{size:9.5,f:B,maxW:395});
  t(p,a.faitA,160,157.6,{size:9.5,f:B,maxW:185});
  t(p,fmtD(a.le),372,157.6,{size:9.5,f:B});
  if(cachA2)drawFit(p,cachA2,160,172,262,215);
  if(sigA2)drawFit(p,sigA2,268,172,420,215);
  if(sigA2)box(p,sigNote(a.signedAtTxt)+(k2>1?` – feuillet ${c+1}/${k2}`:''),424,557,172,215,{size:6.5,color:GREY});
  a2rows.slice(c*A2_ROWS,(c+1)*A2_ROWS).forEach((r,i)=>{const top=A2_TOP+i*A2_H,bot=top+A2_H,C=A2_COLS;
   box(p,r.nom.toUpperCase(),C[0],C[1],top,bot,{size:9});box(p,r.prenom,C[1],C[2],top,bot,{size:9});
   box(p,fmtD(r.embauche),C[2],C[3],top,bot,{size:9,align:'c'});
   box(p,(r.contrat==='Autre'?(r.contratAutre||'Autre'):r.contrat==='Apprentissage'?'Apprentissage':r.contrat==='Professionnalisation'?'Contrat pro.':r.contrat)+(r.contrat!=='CDI'&&r.fin?` – fin ${fmtD(r.fin)}`:''),C[3],C[4],top,bot,{size:9,align:'c'})});
 }

 // ---------- Annexe 3 ----------
 for(let c=0;c<k3;c++){const p=pg(PA3,c),C=A3_COLS;
  if(!a3on){for(let j=0;j<5;j++)box(p,'RAS',C[j],C[j+1],A3_TOP,A3_TOP+A3_H,{f:B,size:10,align:'c'});continue}
  a3rows.slice(c*A3_ROWS,(c+1)*A3_ROWS).forEach((r,i)=>{const top=A3_TOP+i*A3_H,bot=top+A3_H;
   const ty=HAB_TYPES.find(h=>h[0]===r.type),lab=[ty&&ty[2],r.precision].filter(Boolean).join(' ');
   box(p,r.nom.toUpperCase(),C[0],C[1],top,bot,{size:8.5});box(p,r.prenom,C[1],C[2],top,bot,{size:8.5});box(p,r.fonction,C[2],C[3],top,bot,{size:8.5});
   box(p,`${lab} – ${fmtD(r.obtention)}`,C[3],C[4],top,bot,{size:8.5,align:'c'});box(p,fmtD(r.visite),C[4],C[5],top,bot,{size:8.5,align:'c'})});
  if(k3>1)t(p,`Feuillet ${c+1}/${k3}`,545,600,{size:7,align:'r',color:GREY});
 }

 // ---------- Justificatifs de l'annexe 3 ----------
 for(const [i,r] of a3rows.entries()){const f=r.file;if(!f)continue;const label=`Justificatif annexe 3 – ${r.nom.toUpperCase()} ${r.prenom} – ${(HAB_TYPES.find(h=>h[0]===r.type)||[,'',''])[1]} ${r.precision||''}`;
  if(f.type==='application/pdf'){try{const jd=await PDFDocument.load(dataUrlBytes(f.data),{ignoreEncryption:true});const ps=await doc.copyPages(jd,jd.getPageIndices());ps.forEach(pp=>{doc.addPage(pp);const ph=pp.getHeight(),pw=pp.getWidth();pp.drawRectangle({x:0,y:ph-16,width:pw,height:16,color:GREEN});pp.drawText(clean(label),{x:8,y:ph-11.5,size:7.5,font:B,color:WHITE,maxWidth:pw-16})})}catch(e){console.warn(e)}}
  else{const p=doc.addPage([W,H]);header(p);verFooter(p);t(p,'JUSTIFICATIF – ANNEXE 3',36,52,{f:B,size:12,color:GREEN});box(p,label.replace('Justificatif annexe 3 – ',''),36,559,66,96,{size:10,pad:0});drawFit(p,await img(f.data),36,104,559,800)}
 }

 // ---------- Certificat de signature électronique ----------
 {const p=doc.addPage([W,H]);header(p);verFooter(p);let y=54;
  const L=(s,o={})=>{const f=o.f||R,sz=o.size||9;for(const l of wrap(f,s,sz,o.w||523)){p.drawText(l,{x:o.x||36,y:H-y-sz*.8,size:sz,font:f,color:o.color||BLACK});y+=sz*1.32}y+=(o.after??3)};
  const KV=(k,v)=>{const sz=9;p.drawText(clean(k),{x:36,y:H-y-sz*.8,size:sz,font:B,color:BLACK});const ls=wrap(R,v,sz,363);ls.forEach((l,j)=>p.drawText(l,{x:196,y:H-y-sz*.8-j*sz*1.32,size:sz,font:R,color:BLACK}));y+=Math.max(1,ls.length)*sz*1.32+2.5};
  p.drawRectangle({x:36,y:H-y-22,width:523,height:22,color:GREEN});p.drawText('CERTIFICAT DE SIGNATURE ÉLECTRONIQUE ET DOSSIER DE PREUVE',{x:44,y:H-y-15,size:11,font:B,color:WHITE});y+=32;
  L('Signature électronique simple au sens de l’article 25 du règlement (UE) n° 910/2014 « eIDAS » et des articles 1366 et 1367 du Code civil. Ce certificat est généré automatiquement et fait partie intégrante du présent Plan de Prévention.',{size:8.5,color:GREY,after:8});
  L('DOCUMENT',{f:B,size:10,color:GREEN});
  KV('Intitulé','Plan de Prévention 2027 – SEPEL EUREXPO / '+S.ent.societe);
  KV('Identifiant unique',meta.docId);KV('Date de génération',meta.generatedTxt);KV('Nombre de pages',String(doc.getPageCount()));
  KV('Empreinte SHA-256 des données',meta.hash);y+=6;
  L('SIGNATAIRE',{f:B,size:10,color:GREEN});
  KV('Nom',S.sign8.nom);KV('Qualité',S.sign8.qualite);KV('Entreprise',S.ent.societe+' – '+S.ent.adresse);KV('Adresse e-mail déclarée',S.sign8.email);y+=6;
  L('SIGNATURES APPOSÉES',{f:B,size:10,color:GREEN});
  KV('Partie 8 – Approbation',`${S.sign8.signedAtTxt} – cachet : ${S.sign8.noCachet?'déclaré sans cachet':'apposé'}`);
  KV('Annexe 2 – Liste du personnel',`${S.a2.signedAtTxt} – cachet : ${S.a2.noCachet?'déclaré sans cachet':'apposé'}`);y+=6;
  L('CONSENTEMENTS ET ATTESTATIONS RECUEILLIS (horodatage de l’appareil du signataire)',{f:B,size:10,color:GREEN});
  for(const a of meta.attLog)L(`• ${a[0]} : ${a[1]}`,{size:8.5,after:1});y+=6;
  L('ENVIRONNEMENT TECHNIQUE',{f:B,size:10,color:GREEN});
  KV('Navigateur',meta.ua);KV('Fuseau horaire / langue',meta.tz);y+=8;
  L('L’empreinte SHA-256 est calculée sur l’ensemble des informations saisies, des signatures, des cachets et des pièces justificatives. Toute modification ultérieure de ces éléments produit une empreinte différente. Le signataire a consulté l’intégralité du document généré avant d’attester de sa conformité et de le télécharger.',{size:8,color:GREY});
 }

 // ---------- Pagination (convention du document : couverture = page 0) ----------
 const N=doc.getPageCount()-1;
 doc.getPages().forEach((p,i)=>{if(!i)return;const pw=p.getWidth(),ph=p.getHeight(),base=ph-819.2;const parts=[['Page ',R,7],[String(i),B,8],[' sur ',R,7],[String(N),B,8]];let w=parts.reduce((a,[s,f,z])=>a+f.widthOfTextAtSize(s,z),0);let x=(pw>W+1||pw<W-1?pw-50:545.4)-w;for(const [s,f,z] of parts){p.drawText(s,{x,y:base,size:z,font:f,color:BLACK});x+=f.widthOfTextAtSize(s,z)}});

 doc.setTitle(`Plan de Prévention 2027 – ${clean(S.ent.societe)}`);doc.setAuthor(clean(S.sign8.nom+' – '+S.ent.societe));doc.setSubject('Plan de prévention prestataire – SEPEL EUREXPO');doc.setKeywords(['PPRV 2027','Eurexpo',meta.docId,'SHA-256:'+meta.hash]);doc.setProducer('Formulaire PPRV 2027 – SEPEL EUREXPO');doc.setCreator('Formulaire PPRV 2027');
 return await doc.save();
}
return {build};
})();
