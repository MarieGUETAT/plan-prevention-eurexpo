{
/* ================= État, sauvegarde ================= */
const KEY='pprv2027-eurexpo';
const pad=n=>String(n).padStart(2,'0');
const today=()=>{const d=new Date();return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`};
const fmtD=d=>{if(!d)return'';const[y,m,dd]=d.split('-');return `${dd}/${m}/${y}`};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function tzTxt(d=new Date()){const o=-d.getTimezoneOffset(),s=o>=0?'+':'-',a=Math.abs(o);return `UTC${s}${pad(Math.floor(a/60))}:${pad(a%60)}`}
const stamp=(d=new Date())=>`${d.toLocaleDateString('fr-FR',{day:'2-digit',month:'2-digit',year:'numeric'})} à ${d.toLocaleTimeString('fr-FR')} (${tzTxt(d)})`;
const pid=()=>'p'+Math.random().toString(36).slice(2,9);
const newA2=()=>({id:pid(),nom:'',prenom:'',embauche:'',contrat:'CDI',contratAutre:'',fin:''});
const newA3=()=>({pid:'',nom:'',prenom:'',fonction:'',type:'',precision:'',obtention:'',visite:'',file:null});
const CONTRATS=[['CDI','CDI'],['CDD','CDD'],['Intérim','Intérim'],['Stage','Stage'],['Apprentissage','Contrat d’apprentissage'],['Professionnalisation','Contrat de professionnalisation'],['Autre','Autre (à préciser)']];
const nbA2=()=>S.a2.rows.filter(r=>(r.nom||'').trim()||(r.prenom||'').trim()).length;
function syncA3(){const m=new Map(S.a2.rows.map(r=>[r.id,r]));S.a3.rows.forEach(r=>{const p=m.get(r.pid);if(p){r.nom=p.nom;r.prenom=p.prenom}else{r.pid='';r.nom='';r.prenom=''}})}
function fresh(){return{v:1,cur:0,max:0,att:{},
 ent:{societe:'',adresse:'',representant:'',qualite:''},
 presc:{nature:'',zone:'',respNom:'',respTel:'',effectif:'',st:'',stNom:''},
 risks:Array(RISKS.length).fill(''),extra:[{domaine:'',nature:'',mesures:'',rep:''}],
 sign8:{nom:'',qualite:'',email:'',date:today(),cachet:null,noCachet:false,sig:null,signedAtTxt:'',consent:false,consentAt:''},
 a2:{soussigne:'',qualite:'',entreprise:'',faitA:'',le:today(),cachet:null,noCachet:false,sig:null,signedAtTxt:'',rows:[newA2()]},
 a3:{concerne:'',rows:[]}}}
let S=fresh(),hadSaved=false,saveT=null,lostFiles=false,resumeAt=1;
try{const raw=localStorage.getItem(KEY);if(raw){const o=JSON.parse(raw);if(o&&o.v===1){S=Object.assign(fresh(),o);hadSaved=true;
 S.a3.rows.forEach(r=>{if(r.file&&r.file.lost){r.file=null;lostFiles=true}});if(S.risks.length!==RISKS.length)S.risks=RISKS.map((_,i)=>S.risks[i]||'');S.a2.rows.forEach(r=>{if(!r.id)r.id=pid();if(r.contratAutre==null)r.contratAutre=''});S.a3.rows.forEach(r=>{if(r.pid==null){const m=S.a2.rows.find(x=>x.nom.trim().toLowerCase()===(r.nom||'').trim().toLowerCase()&&x.prenom.trim().toLowerCase()===(r.prenom||'').trim().toLowerCase());r.pid=m?m.id:''}});resumeAt=Math.max(1,S.cur);S.cur=0}}}catch(e){}
function save(){clearTimeout(saveT);saveT=setTimeout(()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){try{const L=JSON.parse(JSON.stringify(S));L.a3.rows.forEach(r=>{if(r.file)r.file={name:r.file.name,lost:true}});localStorage.setItem(KEY,JSON.stringify(L))}catch(e2){}}},350)}
const get=(p)=>p.split('.').reduce((o,k)=>o==null?o:o[k],S);
function set(p,v){const ks=p.split('.'),last=ks.pop();const o=ks.reduce((o,k)=>o[k],S);o[last]=v;invalidateFinal();save()}
function invalidateFinal(){S.finalAt='';pdfCache=null}

/* ================= Étapes ================= */
const STEPS=[];
const add=(id,nav,grp,extra={})=>STEPS.push(Object.assign({id,nav,grp},extra));
add('welcome','Bienvenue','Démarrage');
add('p1','1 · Parties prenantes','Le plan de prévention');
add('p2','2 · Prescriptions générales','Le plan de prévention');
add('p31','3 · Inspection commune','Le plan de prévention',{att:true});
add('p33','3.3 · Accès et circulations','Le plan de prévention',{att:true});
add('p34','3.4 · Équipements sanitaires','Le plan de prévention',{att:true});
add('p4i','4 · Analyse des risques','Analyse des risques',{att:true});
RISKS.forEach((r,i)=>add('r'+i,'Les '+RISKS.length+' risques','Analyse des risques',{risk:i}));
add('p4x','Risques complémentaires','Analyse des risques');
add('p41','4.1 · Consignes du parc','Analyse des risques',{att:true});
add('p5','5 · Informations réciproques','Engagements',{att:true});
add('p6','6 · Mesures de protection','Engagements',{att:true});
add('p7','7 · Pendant l’opération','Engagements',{att:true});
add('p8','8 · Approbation et signature','Signature',{});
add('p9','9 · Documents joints','Signature',{att:true});
add('a1','Annexe 1 · Consignes particulières','Annexes',{att:true});
add('a2','Annexe 2 · Personnel sur site','Annexes');
add('a3','Annexe 3 · Personnel habilité','Annexes');
add('a6','Annexe 6 · Règlement intérieur','Annexes',{att:true});
add('a7','Annexe 7 · Plan du parc','Annexes',{att:true});
add('review','Vérification et téléchargement','Finalisation');
const LAST=STEPS.length-1, R0=STEPS.findIndex(s=>s.risk===0);
const ATT_LABEL={p31:'3 – Inspection commune (3.1 et 3.2)',p33:'3.3 – Accès et circulations',p34:'3.4 – Équipements sanitaires',p4i:'4 – Analyse des risques',p41:'4.1 – Consignes applicables dans tout le parc',p5:'5 – Informations réciproques',p6:'6 – Mesures de protection et de sécurité',p7:'7 – Pendant la durée de l’opération',p9:'9 – Documents à joindre',a1:'Annexe 1 – Consignes particulières',a6:'Annexe 6 – Règlement intérieur',a7:'Annexe 7 – Plan du parc'};

/* ================= Validation ================= */
const isDate=v=>/^\d{4}-\d{2}-\d{2}$/.test(v||'');
const notFuture=v=>isDate(v)&&v<=today();
const telOk=v=>(String(v).replace(/\D/g,'').length>=10);
const mailOk=v=>/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v||'');
function validate(i){const s=STEPS[i],e=[];const need=(k,cond,msg)=>{if(!cond)e.push([k,msg])};
 if(s.att&&!S.att[s.id])e.push(['att','Cochez la case d’attestation pour continuer.']);
 if(s.risk!=null&&!S.risks[s.risk])e.push(['risk','Répondez « Oui » ou « Non » pour continuer.']);
 switch(s.id){
 case'p1':{const x=S.ent;need('ent.societe',x.societe.trim(),'Indiquez le nom de votre société.');need('ent.adresse',x.adresse.trim(),'Indiquez l’adresse.');need('ent.representant',x.representant.trim(),'Indiquez le nom du représentant.');need('ent.qualite',x.qualite.trim(),'Indiquez sa fonction.');break}
 case'p2':{const x=S.presc;need('presc.nature',x.nature.trim(),'Décrivez la nature de l’opération.');need('presc.zone',x.zone.trim(),'Indiquez la zone de travaux.');need('presc.respNom',x.respNom.trim(),'Indiquez le nom du responsable.');need('presc.respTel',telOk(x.respTel),'Indiquez un numéro de téléphone valide (10 chiffres).');need('presc.effectif',Number(x.effectif)>=Math.max(1,nbA2()),nbA2()>0?`L’effectif maximum doit être au moins égal au nombre de salariés listés en annexe 2 (${nbA2()}).`:'Indiquez un effectif (1 ou plus).');need('presc.st',x.st,'Répondez par Oui ou Non.');if(x.st==='oui')need('presc.stNom',x.stNom.trim(),'Indiquez le nom du ou des sous-traitants.');break}
 case'p4x':S.extra.forEach((x,j)=>{if(x.domaine||x.nature||x.mesures||x.rep){need(`extra.${j}.domaine`,x.domaine.trim(),'Indiquez le domaine.');need(`extra.${j}.rep`,x.rep,'Répondez Oui ou Non.')}});break;
 case'p8':{const x=S.sign8;need('sign8.nom',x.nom.trim(),'Indiquez le nom du signataire.');need('sign8.qualite',x.qualite.trim(),'Indiquez la qualité du signataire.');need('sign8.email',mailOk(x.email),'Indiquez une adresse e-mail valide.');need('sign8.cachet',x.cachet||x.noCachet,'Ajoutez le cachet de l’entreprise (ou cochez « pas de cachet »).');need('sign8.sig',x.sig,'Signez dans le cadre.');need('sign8.consent',x.consent,'Cochez la case de consentement.');break}
 case'a2':{const x=S.a2;need('a2.soussigne',x.soussigne.trim(),'Indiquez votre nom.');need('a2.qualite',x.qualite.trim(),'Indiquez votre qualité.');need('a2.entreprise',x.entreprise.trim(),'Indiquez l’entreprise.');need('a2.faitA',x.faitA.trim(),'Indiquez la ville.');need('a2.le',isDate(x.le),'Indiquez la date.');need('a2.cachet',x.cachet||x.noCachet,'Ajoutez le cachet (ou cochez « pas de cachet »).');need('a2.sig',x.sig,'Signez dans le cadre.');
  if(!x.rows.length)e.push(['rows','Ajoutez au moins une personne.']);
  x.rows.forEach((r,j)=>{const p=`a2.rows.${j}.`;need(p+'nom',r.nom.trim(),'Nom requis');need(p+'prenom',r.prenom.trim(),'Prénom requis');need(p+'embauche',notFuture(r.embauche),'Date requise (passée)');if(r.contrat==='CDD')need(p+'fin',isDate(r.fin)&&r.fin>=r.embauche,'Date de fin requise');else if(r.fin)need(p+'fin',isDate(r.fin)&&r.fin>=r.embauche,'Date de fin incohérente');if(r.contrat==='Autre')need(p+'contratAutre',(r.contratAutre||'').trim(),'Précisez le type de contrat')});
  if(nbA2()>Number(S.presc.effectif||0))e.push(['effectif',`Vous avez listé ${nbA2()} personnes alors que l’effectif maximum déclaré en partie 2 est de ${Number(S.presc.effectif||0)}. Augmentez l’effectif (bouton ci-dessus) ou réduisez la liste.`]);break}
 case'a3':{const x=S.a3;need('a3.concerne',x.concerne,'Répondez par Oui ou Non.');if(x.concerne==='oui'){if(!x.rows.length)e.push(['rows','Ajoutez au moins une personne.']);
  syncA3();x.rows.forEach((r,j)=>{const p=`a3.rows.${j}.`;need(p+'pid',r.pid,'Choisissez le salarié dans la liste');need(p+'fonction',r.fonction.trim(),'Fonction requise');need(p+'type',r.type,'Type requis');if(r.type==='autre')need(p+'precision',r.precision.trim(),'Précisez l’habilitation');need(p+'obtention',notFuture(r.obtention),'Date requise (passée)');need(p+'visite',notFuture(r.visite),'Date de visite médicale obligatoire');need(p+'file',r.file&&r.file.data,'Justificatif obligatoire')})}break}
 }
 return e}
const stepOk=i=>validate(i).length===0;

/* ================= Rendu ================= */
const $=s=>document.querySelector(s), view=$('#view');
function field(k,label,o={}){const v=get(k)??'';const id='f_'+k.replace(/\./g,'_');const req=o.req===false?'':'<span class="req" aria-hidden="true"> *</span>';
 let ctl;if(o.type==='textarea')ctl=`<textarea id="${id}" data-k="${k}" ${o.ph?`placeholder="${esc(o.ph)}"`:''} aria-describedby="${id}_m">${esc(v)}</textarea>`;
 else if(o.type==='select')ctl=`<select id="${id}" data-k="${k}" aria-describedby="${id}_m"><option value="">Choisir…</option>${o.opts.map(([a,b])=>`<option value="${a}" ${a===v?'selected':''}>${esc(b)}</option>`).join('')}</select>`;
 else ctl=`<input id="${id}" data-k="${k}" type="${o.type||'text'}" value="${esc(v)}" ${o.ph?`placeholder="${esc(o.ph)}"`:''} ${o.ac?`autocomplete="${o.ac}"`:''} ${o.max?`max="${o.max}"`:''} ${o.min?`min="${o.min}"`:''} ${o.mode?`inputmode="${o.mode}"`:''} aria-describedby="${id}_m">`;
 return `<div class="f" data-f="${k}"><label for="${id}">${label}${req}</label>${o.hint?`<span class="hint">${o.hint}</span>`:''}${ctl}<span class="msg" id="${id}_m" role="alert"></span></div>`}
const help=(h,cls='')=>`<div class="help ${cls}"><span class="i" aria-hidden="true">${cls.includes('warn')||cls.includes('err')?'!':'i'}</span><div>${h}</div></div>`;
const attest=(txt='J’atteste avoir pris connaissance des éléments présentés')=>{const id=STEPS[S.cur].id;return `<label class="att" data-f="att"><input type="checkbox" id="attBox" ${S.att[id]?'checked':''}> <span>${txt}</span></label>`};
const head=(k,t,lead)=>`<p class="kicker">${k}</p><h2 tabindex="-1" id="h2">${t}</h2>${lead?`<p class="lead">${lead}</p>`:''}`;
const figure=(img,cap,alt)=>`<figure class="fig">${cap?`<figcaption>${cap}</figcaption>`:''}<button type="button" class="zoom" data-img="${img}" style="all:unset;cursor:zoom-in;display:block"><img src="data:image/jpeg;base64,${ASSET[img]}" alt="${esc(alt)}" loading="lazy"></button></figure>`;
function signHTML(k){return P[k]?hazardSign(k):mandSign(k)}
function zoneCards(list){return `<div class="zones">${list.map(([t,ic,ps])=>{const alert=ps.some(p=>p.startsWith('!'));let html='',ul=[];const flush=()=>{if(ul.length){html+=`<ul>${ul.join('')}</ul>`;ul=[]}};
 ps.forEach(p=>{if(p.startsWith('*'))ul.push(`<li>${esc(p.slice(1))}</li>`);else{flush();html+=p.startsWith('!')?`<p class="strong">${esc(p.slice(1))}</p>`:`<p>${esc(p).replace(/!(.*)$/,'<b class="tel">$1</b>')}</p>`}});flush();
 return `<article class="zone ${alert?'alert':''}"><h4>${signHTML(ic)}${esc(t)}</h4>${html}</article>`}).join('')}</div>`}
const ro=(rows)=>`<div class="ro"><dl>${rows.map(([a,b])=>`<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl></div>`;
const ynBtns=(k,yes='Oui',no='Non')=>{const v=get(k);return `<div class="yn" data-f="${k}" role="group"><button type="button" class="y" data-yn="${k}" data-v="oui" aria-pressed="${v==='oui'}">${yes}</button><button type="button" class="n" data-yn="${k}" data-v="non" aria-pressed="${v==='non'}">${no}</button></div><div class="f" data-f="${k}"><span class="msg" role="alert"></span></div>`};

const R={};
R.welcome=()=>`<div class="hero"><div class="tx"><span class="yr">2027</span><h2>Plan de prévention prestataire</h2><p>Bienvenue ! Ce formulaire vous guide pas à pas pour compléter le Plan de Prévention annuel de SEPEL EUREXPO. À la fin, votre document officiel est créé automatiquement au format PDF.</p>
 <button class="btn dl" type="button" data-go="next">${hadSaved&&S.max>0?'Reprendre où j’en étais →':'Commencer →'}</button></div><div class="ph" role="img" aria-label="Entrée d’Eurexpo Lyon de nuit"></div></div>
 <h3>Comment ça marche ?</h3>
 <ol class="how"><li><b>Je lis</b>Les règles de sécurité du site, une page à la fois.</li><li><b>Je réponds</b>Oui ou Non aux ${RISKS.length} risques, et je complète mes informations.</li><li><b>Je signe</b>Avec la souris ou le doigt, et j’ajoute mon cachet.</li><li><b>Je télécharge</b>Je vérifie le PDF puis je le télécharge et l’envoie par mail à Eurexpo Lyon.</li></ol>
 <h3>À préparer avant de commencer</h3>
 <ul class="prep"><li>Le cachet de votre entreprise en image (photo ou scan : JPG ou PNG)</li><li>La liste de votre personnel qui viendra sur le site (nom, prénom, date d’embauche, type de contrat)</li><li>Si vos intervenants ont des CACES ou habilitations : une copie de chaque justificatif (PDF ou photo) et la date de leur dernière visite médicale</li></ul>
 ${help('<b>Durée : environ 15 à 20 minutes.</b> Une fois commencé, merci de compléter le formulaire <b>jusqu’au bout, en une seule fois</b> : préparez vos documents avant de démarrer et évitez de quitter la page ou d’y revenir plus tard.')}
 ${location.hash==='#activation'?`<div class="final"><b>Activation de l’envoi automatique</b><p class="doc" style="margin:0">Envoie un e-mail de test avec un PDF à ${esc(MAIL_TO)}. Le premier envoi déclenche un e-mail de confirmation du service FormSubmit : cliquez sur le lien qu’il contient.</p><div><button class="btn pri sm" type="button" id="testMail">Envoyer un e-mail de test</button></div><div id="testMsg"></div></div>`:''}
 ${hadSaved&&S.max>0?`<p><button class="btn sec sm" type="button" id="restart">Effacer mes réponses et recommencer</button></p>`:''}
 ${lostFiles?help('Certains justificatifs n’avaient pas pu être mémorisés : il faudra les rajouter à l’annexe 3.','warn'):''}`;
R.p1=()=>`${head('Partie 1','Parties prenantes','Qui sont les deux entreprises concernées par ce plan ?')}
 <h3>L’entreprise utilisatrice</h3>${ro([['Société','SEPEL EUREXPO'],['Adresse','Avenue Louis Blériot BP 190 – 69680 CHASSIEU'],['Représentée par','Monsieur Yoann THEVENON'],['Ci-après nommée','Utilisatrice'],['Représentant','Monsieur Yoann THEVENON – Directeur des Bâtiments et de la Prévention des Risques']])}
 <h3>Votre entreprise (l’entreprise intervenante)</h3>
 ${field('ent.societe','Nom de la société',{ac:'organization',ph:'Ex : Durand Électricité SARL'})}
 ${field('ent.adresse','Adresse complète',{ac:'street-address',ph:'N°, rue, code postal, ville'})}
 <div class="grid2">${field('ent.representant','Représentée par (prénom et nom)',{ac:'name'})}${field('ent.qualite','Fonction du représentant',{ph:'Ex : Gérant, Directeur…',ac:'organization-title'})}</div>
 ${help('Validité du Plan de Prévention : <b>du 1<sup>er</sup> janvier au 31 décembre 2027</b>.')}`;
R.p2=()=>`${head('Partie 2','Prescriptions générales','Décrivez votre intervention sur le site d’Eurexpo.')}
 ${field('presc.nature','Nature de l’opération',{type:'textarea',ph:'Ex : maintenance électrique, nettoyage des halls, montage de stands…'})}
 ${field('presc.zone','Zone de travaux',{ph:'Ex : Halls 1 à 6, bureaux, totalité du parc…'})}
 <div class="grid2">${field('presc.respNom','Nom du responsable de site')}${field('presc.respTel','Téléphone du responsable',{type:'tel',ac:'tel',mode:'tel',ph:'06 12 34 56 78'})}</div>
 <div class="grid2">${field('presc.effectif','Effectif maximum présent sur site',{type:'number',min:1,mode:'numeric',ph:'Ex : 4'})}<div></div></div>
 ${help('<b>Effectif maximum :</b> il doit être <b>au moins égal au nombre de salariés que vous listerez en annexe 2</b> (personnel autorisé à venir sur le site). Vous pouvez indiquer plus de personnes, mais jamais moins.')}
 <div class="f"><span class="lab">Faites-vous appel à un sous-traitant ?<span class="req"> *</span></span></div>${ynBtns('presc.st')}
 ${S.presc.st==='oui'?field('presc.stNom','Nom du ou des sous-traitants',{ph:'Ex : Société Martin Levage'})+help('Tout sous-traitant doit être déclaré à SEPEL EUREXPO (loi n° 75-1334 du 31 décembre 1975). Un modèle de déclaration de sous-traitance est inclus dans le document final (Annexe 5).'):''}`;
R.p31=()=>`${head('Partie 3','Inspection commune','Les parties prenantes déclarent avoir procédé avant le début des travaux à l’inspection commune sur les lieux de travail des installations qui s’y trouvent, et avoir pris connaissance des points suivants :')}
 <h3>3.1 Délimitation du secteur d’intervention</h3><p class="doc">Totalité du parc des expositions (halls, salles de réunion, bureaux, sous-sols).</p>
 <h3>3.2 Énumération et matérialisation des zones dangereuses ou sensibles</h3>${zoneCards(ZONES)}${attest()}`;
R.p33=()=>`${head('Partie 3.3','Conditions d’accès à l’établissement et circulations à l’intérieur de celui-ci')}${zoneCards(ACCES)}${attest()}`;
R.p34=()=>`${head('Partie 3.4','Localisation des équipements sanitaires','Accessibles au personnel des entreprises intervenantes.')}${help('Les sanitaires des halls ou locaux concernés doivent être ouverts au début des travaux.')}
 ${figure('sanitaires','Plan général – sanitaires, défibrillateurs, poteaux incendie','Plan du parc indiquant les sanitaires, défibrillateurs et le PCC')}${figure('bureaux','PLAN BUREAUX 3ème ÉTAGE','Plan des bureaux du 3e étage avec le chemin vers le PCC et le défibrillateur')}<p class="readnote">Touchez un plan pour l’agrandir.</p>${attest()}`;
R.p4i=()=>`${head('Partie 4','Définition des phases d’activités, des installations et matériels dangereux et moyens de prévention spécifiques correspondants')}
 <p class="doc">L’Entreprise Extérieure doit compléter ce tableau d’analyse des risques en inscrivant les risques propres à ses activités, qu’elles soient en relation ou non avec les autres activités du site.</p>
 ${help(`<b>Comment répondre ?</b> Nous allons vous présenter les <b>${RISKS.length} risques</b> du tableau, un par un. Pour chacun, répondez <b>Oui</b> si vos intervenants peuvent y être confrontés, sinon <b>Non</b>. Le risque et les mesures de prévention associées sont illustrés pour vous aider. Astuce : sur ordinateur, appuyez sur la touche <b>O</b> ou <b>N</b>.`)}
 <div class="zones">${['vehicle','elec','fall','fire'].map(k=>`<div class="zone" style="align-items:center"><div style="width:110px">${hazardSign(k)}</div></div>`).join('')}</div>${attest()}`;
R.risk=(i)=>{const [dom,nat,mes,ic]=RISKS[i];const v=S.risks[i];
 return `<div class="qcount"><span>Risque ${i+1} sur ${RISKS.length}</span></div><div class="dots" aria-hidden="true" style="margin-bottom:18px">${S.risks.map((r,j)=>`<i class="${r==='oui'?'y':r==='non'?'n':''} ${j===i?'c':''}"></i>`).join('')}</div>
 <h2 class="q" tabindex="-1" id="h2">Vos intervenants sont-ils confrontés au risque <em>« ${esc(dom)} »</em> ?</h2>
 <div class="risk"><div class="sign">${hazardSign(ic)}</div><div>
  <p class="lbl">NATURE DU RISQUE</p><div class="nat">${nat.map(n=>`<span>${warnMini}${esc(n)}</span>`).join('')}</div>
  <p class="lbl">MESURES DE PRÉVENTION</p><ul class="mes">${mes.map(m=>`<li>${mandSign(mesIcon(m))}<span>${esc(m)}</span></li>`).join('')}</ul></div></div>
 <div class="yn" data-f="risk" role="group" aria-label="Votre réponse"><button type="button" class="y" data-risk="oui" aria-pressed="${v==='oui'}">Oui <kbd>O</kbd></button><button type="button" class="n" data-risk="non" aria-pressed="${v==='non'}">Non <kbd>N</kbd></button></div>
 <div class="riskq-foot"><span>Votre réponse sera reportée dans le tableau du plan (colonne OUI ou NON).</span></div>`};
R.p4x=()=>`${head('Partie 4','Domaines de risques complémentaires','Facultatif : ajoutez ici les risques propres à votre activité qui ne figurent pas dans la liste (5 au maximum).')}
 ${S.extra.map((x,j)=>`<div class="extra"><div class="person hd" style="border:0;padding:0;margin:0 0 6px"><b style="color:var(--g9)">Risque complémentaire ${j+1}</b>${S.extra.length>1||x.domaine?`<button type="button" class="del" data-delx="${j}">Retirer</button>`:''}</div>
  ${field(`extra.${j}.domaine`,'Domaine du risque',{req:false,ph:'Ex : Travail en espace confiné'})}<div class="grid2">${field(`extra.${j}.nature`,'Nature du risque',{req:false,ph:'Ex : Asphyxie'})}${field(`extra.${j}.mesures`,'Mesures de prévention',{req:false,ph:'Ex : Détecteur 4 gaz, surveillant'})}</div>
  <div class="f" data-f="extra.${j}.rep"><span class="lab">Vos intervenants y sont-ils confrontés ?</span><div class="ynm"><button type="button" data-yn="extra.${j}.rep" data-v="oui" aria-pressed="${x.rep==='oui'}">Oui</button><button type="button" data-yn="extra.${j}.rep" data-v="non" aria-pressed="${x.rep==='non'}">Non</button></div><span class="msg" role="alert"></span></div></div>`).join('')}
 ${S.extra.length<5?`<button type="button" class="btn lite sm" id="addX">+ Ajouter un risque complémentaire</button>`:''}
 ${help('Aucun risque à ajouter ? Laissez vide et cliquez sur « Suivant ».')}`;
R.p41=()=>`${head('Partie 4.1','Consignes applicables dans tout le parc')}<div class="zones"><article class="zone alert"><h4>${hazardSign('fire').replace('<svg','<svg style="width:46px;height:46px"')}Interdiction de fumer à l’intérieur des halls.</h4></article><article class="zone"><h4>${mandSign('check').replace('<svg','<svg style="width:40px;height:40px"')}Animaux</h4><p>Interdiction d’introduire des animaux de compagnie sur le parc, excepté la sécurité.</p></article></div>${attest()}`;
R.p5=()=>`${head('Partie 5','Informations réciproques')}<div class="doc"><p>Le chef de l’entreprise intervenante s’engage à informer tout son personnel, sous-traitant y compris, des mesures de sécurité à respecter sous peine de renvoi des salariés contrevenants ou de résiliation du contrat sans mise en demeure préalable.</p><p>Conformément aux dispositions de la loi n° 75-1334 du 31 décembre 1975 relative à la sous-traitance ; tout sous-traitant doit être agréé par le maître d’ouvrage. Ainsi, la déclaration d’un sous-traitant est obligatoire. Un modèle de Déclaration de Sous-Traitant figure dans le document final.</p></div>
 <h3>5.1 – L’entreprise utilisatrice informe l’entreprise intervenante</h3><div class="zones"><article class="zone"><h4>${hazardSign('vehicle').replace('<svg','<svg style="width:46px;height:46px"')}Des risques</h4><ul><li>Accidents liés à la coactivité</li><li>Risques électriques</li></ul></article><article class="zone"><h4>${mandSign('duo').replace('<svg','<svg style="width:40px;height:40px"')}Des spécificités liées à son activité</h4><ul><li>Présence du public</li></ul></article></div>${attest()}`;
R.p6=()=>`${head('Partie 6','Mesures de protection et de sécurité')}<h3>6.1 – Mesures prises par l’entreprise extérieure</h3>
 <div class="zones"><article class="zone"><h4>${mandSign('epi').replace('<svg','<svg style="width:40px;height:40px"')}Équipement de Protection Individuelle (EPI)</h4><ul><li>Port des chaussures de sécurité</li><li>Utilisation de vêtements de travail</li><li>Gants / lunettes</li><li>Casques anti-bruit</li><li>Harnais / stop chute</li></ul></article><article class="zone"><h4>${mandSign('card').replace('<svg','<svg style="width:40px;height:40px"')}Habilitation</h4><ul><li>Électrique</li><li>Nacelle</li><li>Chariot élévateur</li></ul></article></div>
 <p class="doc">L’entreprise intervenante déclare, par le présent document avoir reçu et pris connaissance des règles de sécurité en vigueur dans l’établissement de l’entreprise utilisatrice.</p>
 <div class="big-alert"><b>NB :</b> Si, au cours des travaux, les risques particuliers d’accident du travail ou d’affectations professionnelles qui résultent des installations ou des activités de chacune des parties intéressées viennent à se modifier, ou si de nouveaux risques apparaissent, l’employeur qui est à l’origine de la nouvelle situation en informe l’autre employeur, et les mesures de protection et de salubrité correspondants qui seront définies d’un commun accord feront l’objet d’un autre procès-verbal.</div>${attest()}`;
R.p7=()=>`${head('Partie 7','Pendant la durée de toute l’opération')}<h3>7.1 – L’accueil de l’entreprise extérieure</h3><div class="zones">${[['doc','Le chef de l’entreprise extérieure donne à son personnel les instructions définies dans le plan de prévention dans les rubriques.'],['epi','Le chef de l’entreprise extérieure doit mettre à disposition de son personnel des outils, matériels, et moyens de prévention conformes à la réglementation et est tenu de lui faire connaître les consignes particulières liées à leur emploi.'],['lock','Le chef de l’entreprise extérieure doit faire savoir à son personnel que les travaux seraient arrêtés si les consignes prévues n’étaient pas respectées.']].map(([i,t])=>`<article class="zone"><h4>${mandSign(i).replace('<svg','<svg style="width:40px;height:40px"')}</h4><p>${t}</p></article>`).join('')}</div>${attest()}`;
function stampHTML(k){const x=S[k];return `<div class="f" data-f="${k}.cachet"><span class="lab">Cachet de l’entreprise<span class="req"> *</span></span><span class="hint">Une photo ou un scan de votre tampon (JPG ou PNG). Astuce : posez le tampon sur une feuille blanche et prenez-le en photo.</span>
 <div class="drop" id="drop_${k}"><input type="file" accept="image/png,image/jpeg,image/webp" data-stamp="${k}" aria-label="Choisir l’image du cachet">${x.cachet?`<img class="prev" src="${x.cachet}" alt="Cachet ajouté">`:`<span class="ico" aria-hidden="true"><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#004B46" stroke-width="2"><path d="M12 16V4M6 10l6-6 6 6M4 20h16"/></svg></span>`}<div><div class="t">${x.cachet?'Cachet ajouté ✓ – cliquez pour le remplacer':'Cliquez ou déposez l’image de votre cachet ici'}</div><div class="s">JPG ou PNG, 10 Mo maximum</div></div></div>
 ${x.cachet?`<div class="sigtools"><button type="button" class="btn sec sm" data-unstamp="${k}">Retirer le cachet</button></div>`:''}
 <label class="chk"><input type="checkbox" data-k="${k}.noCachet" ${x.noCachet?'checked':''}> Mon entreprise ne possède pas de cachet</label><span class="msg" role="alert"></span></div>`}
function sigHTML(k,reuse){const x=S[k];return `<div class="f" data-f="${k}.sig"><span class="lab">Signature<span class="req"> *</span></span><span class="hint">Signez avec la souris, le pavé tactile ou le doigt.</span>
 <div class="sigwrap"><canvas id="sig_${k}" aria-label="Zone de signature"></canvas><div class="base"></div>${x.sig?'':'<div class="ph" id="ph_'+k+'">Signez ici</div>'}</div>
 <div class="sigtools"><button type="button" class="btn sec sm" data-clear="${k}">Effacer</button>${reuse&&S.sign8.sig?`<button type="button" class="btn lite sm" data-reuse="${k}">Réutiliser ma signature de la partie 8</button>`:''}<span class="signed" id="signed_${k}">${x.sig?'Signé le '+esc(x.signedAtTxt):''}</span></div><span class="msg" role="alert"></span></div>`}
R.p8=()=>{const x=S.sign8;if(!x.nom)x.nom=S.ent.representant;if(!x.qualite)x.qualite=S.ent.qualite;x.date=today();
 return `${head('Partie 8','Approbation du Plan de Prévention','Le représentant de votre entreprise approuve le plan en y apposant son cachet et sa signature.')}
 ${help('La partie « Pour SEPEL Eurexpo » sera signée par M. Yoann THEVENON à réception de votre document. Les cases « Avis du CHSCT » et « sous-traitant » restent à compléter à la main si vous êtes concerné.')}
 <div class="grid2">${field('sign8.nom','Nom et prénom du signataire',{ac:'name'})}${field('sign8.qualite','Qualité (fonction)')}</div>
 <div class="grid2">${field('sign8.email','Adresse e-mail du signataire',{type:'email',ac:'email',hint:'Elle figure dans le certificat de signature.'})}<div class="f"><span class="lab">Date</span><div class="ro" style="margin:0;min-height:50px;display:flex;align-items:center">${fmtD(x.date)}</div></div></div>
 ${stampHTML('sign8')}${sigHTML('sign8')}
 <label class="chk att" data-f="sign8.consent" style="font-weight:600;font-size:16px"><input type="checkbox" data-k="sign8.consent" ${x.consent?'checked':''}><span>Je déclare être habilité(e) à engager ${esc(S.ent.societe||'mon entreprise')} et j’accepte que ma signature électronique ait la même valeur juridique que ma signature manuscrite.</span></label>`};
function a3sum(){const r=S.a3.rows,on=S.a3.concerne==='oui',c=k=>on?r.filter(x=>k.includes(x.type)).length:0;return {on,elec:c(['elec']),nac:c(['r486']),char:c(['r489','r485'])}}
R.p9=()=>{const s=a3sum(),n2=S.a2.rows.length,cell=(ok,txt)=>ok?`<td class="c ok">✓ ${txt||''}</td>`:`<td class="c ras">RAS</td>`;
 return `${head('Partie 9','Documents complétés à joindre au Plan de Prévention','Voici la liste des documents qui accompagneront votre plan. Ils sont ajoutés automatiquement au PDF final.')}
 <table class="sum"><thead><tr><th>Annexe</th><th>Description</th><th>Fourni par</th><th>Statut</th></tr></thead><tbody>
 <tr><td>1</td><td><b>Consignes particulières</b><br><small>organisation des secours, consignes générales d’incendies, procédures de permis feu et de consignation électrique</small></td><td>SEPEL EUREXPO</td><td class="c ok">✓ inclus</td></tr>
 <tr><td>7</td><td><b>Règlement intérieur</b></td><td>SEPEL EUREXPO</td><td class="c ok">✓ inclus</td></tr>
 <tr><td>8</td><td><b>Plan du site</b></td><td>SEPEL EUREXPO</td><td class="c ok">✓ inclus</td></tr>
 <tr><td>4</td><td><b>Modèle d’autorisation de conduite</b></td><td>Si nécessaire</td><td class="c">modèle inclus</td></tr>
 <tr><td>6</td><td><b>Modèle de déclaration de sous-traitance</b></td><td>Si nécessaire</td><td class="c">modèle inclus</td></tr>
 <tr><td>2</td><td><b>Liste du personnel habilité sur site</b> et émargement</td><td>Votre entreprise</td><td class="c">à l’étape Annexe 2</td></tr>
 <tr><td>3</td><td><b>Liste du personnel soumis à habilitation</b></td><td>Votre entreprise</td><td class="c">à l’étape Annexe 3</td></tr>
 </tbody></table>
 ${help('Les cases « habilitation électrique / nacelle / chariot » du tableau sont cochées automatiquement d’après votre annexe 3 (sinon « RAS » est inscrit). Les modèles d’annexes 4 et 5 sont à compléter à la main uniquement si vous en avez besoin.')}${attest()}`};
R.a1=()=>`${head('Annexe 1','Consignes particulières')}
 <div class="zones"><article class="zone"><h4>${mandSign('doc').replace('<svg','<svg style="width:40px;height:40px"')}Accès aux locaux</h4><p>Interdiction de pénétrer sur le parc des expositions sans autorisation.</p><p>Respecter les accès piétons et engins définis dans le plan de prévention pour accéder à son poste de travail.</p></article>
 <article class="zone"><h4>${mandSign('speed').replace('<svg','<svg style="width:40px;height:40px"')}Circulation</h4><p>Respecter le Code de la route. Laisser la priorité aux piétons.</p><p>Limitations de vitesse applicable au parc des expositions :</p><ul><li>30 km/h pour les véhicules (2 roues, voitures, camions)</li><li>25 km/h pour les engins (nacelles, chariot)</li><li>5 km/h à l’intérieur des halls</li></ul></article></div>
 <h3>Consignes en cas d’incendie</h3><p class="doc">Déclencher l’alarme incendie en percutant le brise-glace.</p>
 <div class="big-alert"><b>Prévenir le PCC 04 72 22 33 32</b> (en relation avec les pompiers par ligne directe).<br><b>Prévenir le Directeur des Bâtiments et Prévention des Risques – M. Yoann THEVENON – 06 87 80 69 19</b></div><p class="doc">Évacuer. Se regrouper sur les parkings les plus proches.</p>${figure('acces','Points de regroupement – parkings','Plan des parkings du parc')}
 <h3>Consignes en cas d’accident</h3><div class="zones"><article class="zone"><h4>Accident bénin</h4><p>Trousse de secours de l’entreprise intervenante ou sous-traitante.</p></article><article class="zone alert"><h4>Accident grave</h4><p><b class="tel">Prévenir le PCC 04 72 22 33 32</b> (en relation avec les pompiers par ligne directe).</p><p><b class="tel">Prévenir M. Yoann THEVENON – 06 87 80 69 19</b></p><p>Prévenir le responsable de l’entreprise utilisatrice. Prévenir un Sauveteur Secouriste du Travail (SST). Fournir tous les renseignements nécessaires concernant les circonstances de l’accident.</p></article></div>
 <div class="zones"><article class="zone"><h4>${hazardSign('fire').replace('<svg','<svg style="width:44px;height:44px"')}Procédure pour permis feu</h4><p>Se rendre au PCC au 3<sup>ème</sup> étage avant toute intervention. Un permis feu sera délivré par l’agent présent.</p></article><article class="zone"><h4>${hazardSign('elec').replace('<svg','<svg style="width:44px;height:44px"')}Procédure pour consignation électrique</h4><p>Se rendre au PCC au 3<sup>ème</sup> étage avant toute intervention. L’autorisation sera délivrée après contact du conducteur de travaux responsable.</p><p>Coordonnées : M. Hervé DESGRANGES – 06 07 05 86 57 – herve.desgranges@gl-events.com</p></article></div>${attest()}`;
R.a2=()=>{const x=S.a2;if(!x.soussigne)x.soussigne=S.sign8.nom;if(!x.qualite)x.qualite=S.sign8.qualite;if(!x.entreprise)x.entreprise=S.ent.societe;if(!x.cachet&&!x.noCachet&&S.sign8.cachet)x.cachet=S.sign8.cachet;if(!x.cachet&&S.sign8.noCachet)x.noCachet=true;
 return `${head('Annexe 2','Liste du personnel habilité à se rendre sur site','Listez toutes les personnes de votre entreprise qui interviendront à Eurexpo en 2027.')}
 <div class="grid2">${field('a2.soussigne','Je soussigné(e)')}${field('a2.qualite','Agissant en qualité de')}</div>${field('a2.entreprise','Pour l’entreprise')}
 ${help('Je certifie que la liste ci-dessous est celle de mon personnel et m’engage à communiquer à SEPEL Eurexpo toute nouvelle personne intervenant pour mon compte au cours de l’année à venir. J’atteste que le personnel listé a été informé des instructions définies dans le plan de prévention et le règlement intérieur du site d’Eurexpo Lyon.')}
 <h3>Personnel <span class="count">(${nbA2()} ${nbA2()>1?'personnes':'personne'} / effectif maximum : ${Number(S.presc.effectif||0)})</span></h3>
 <div class="f" data-f="effectif">${help(`Votre effectif maximum déclaré en partie 2 est de <b>${Number(S.presc.effectif||0)}</b> personne(s). Le nombre de salariés listés ci-dessous ne peut pas le dépasser.${nbA2()>Number(S.presc.effectif||0)?` <br><button type="button" class="btn pri sm" id="fixEff" style="margin-top:8px">Porter l’effectif maximum à ${nbA2()}</button>`:''}`,nbA2()>Number(S.presc.effectif||0)?'warn':'')}<span class="msg" role="alert"></span></div>
 <div class="rowtools"><button type="button" class="btn lite sm" id="paste2">Coller une liste depuis Excel</button></div>
 <div data-f="rows"><span class="msg" role="alert" style="color:var(--red);font-weight:600"></span></div>
 ${x.rows.map((r,j)=>`<div class="person" data-f="a2.rows.${j}"><div class="hd"><b>Personne ${j+1}</b>${x.rows.length>1?`<button type="button" class="del" data-del2="${j}">Supprimer</button>`:''}</div><div class="p4">
  ${field(`a2.rows.${j}.nom`,'Nom')}${field(`a2.rows.${j}.prenom`,'Prénom')}${field(`a2.rows.${j}.embauche`,'Date d’embauche',{type:'date',max:today()})}
  ${field(`a2.rows.${j}.contrat`,'Contrat',{type:'select',opts:CONTRATS})}</div>${r.contrat!=='CDI'?`<div class="p4">${r.contrat==='Autre'?field(`a2.rows.${j}.contratAutre`,'Type de contrat',{ph:'Ex : contrat saisonnier'}):''}${field(`a2.rows.${j}.fin`,r.contrat==='CDD'?'Date de fin du CDD':'Date de fin du contrat',{type:'date',req:r.contrat==='CDD',hint:r.contrat==='CDD'?'':'Facultatif'})}</div>`:''}</div>`).join('')}
 <button type="button" class="btn lite" id="add2">+ Ajouter une personne</button>
 <h3>Fait à … le …</h3><div class="grid2">${field('a2.faitA','Fait à',{ph:'Ville'})}${field('a2.le','Le',{type:'date'})}</div>
 ${stampHTML('a2')}${sigHTML('a2',true)}`};
R.a3=()=>{const x=S.a3;syncA3();const opts=S.a2.rows.filter(r=>r.nom.trim()||r.prenom.trim()).map(r=>[r.id,`${r.nom.toUpperCase()} ${r.prenom}`]);return `${head('Annexe 3','Liste du personnel soumis à habilitation')}
 <p class="q" style="font-size:clamp(20px,2.4vw,24px)">Vos intervenants sur le site d’EUREXPO exercent-ils une activité soumise à habilitation (CACES, habilitations électriques, etc.) ?</p>${ynBtns('a3.concerne')}
 ${x.concerne==='non'?help('Parfait : « RAS » (rien à signaler) sera inscrit dans l’annexe 3. Cliquez sur « Suivant ».'):''}
 ${x.concerne==='oui'?`${help('<b>Ne déclarez que les salariés ayant des habilitations en cours de validité et susceptibles d’intervenir sur le site Eurexpo Lyon.</b> Chaque personne doit d’abord figurer dans la liste du personnel de l’annexe 2 : choisissez-la dans la liste déroulante. Si elle n’y figure pas, <button type="button" class="del" style="padding:0;min-height:0;color:var(--g9);text-decoration:underline" data-goid="a2">ajoutez-la d’abord à l’annexe 2</button>.')}${help('<b>Pour chaque personne</b> : une copie de l’habilitation ou du CACES (PDF ou photo) et la date de la dernière visite médicale sont <b>obligatoires</b>. Les justificatifs seront joints à la fin du PDF. Une ligne par habilitation : utilisez « + Autre habilitation » si une personne en a plusieurs.','warn')}
 <div data-f="rows"><span class="msg" role="alert" style="color:var(--red);font-weight:600"></span></div>
 ${x.rows.map((r,j)=>{const old=isDate(r.visite)&&(new Date(r.visite)<new Date(Date.now()-5*365.25*864e5));return `<div class="person" data-f="a3.rows.${j}"><div class="hd"><b>Personne ${j+1}${r.nom?' – '+esc(r.nom.toUpperCase()+' '+r.prenom):''}</b><span><button type="button" class="del" style="color:var(--g9)" data-dup3="${j}">+ Autre habilitation</button><button type="button" class="del" data-del3="${j}">Supprimer</button></span></div>
  <div class="p3"><div style="grid-column:span 2">${field(`a3.rows.${j}.pid`,'Salarié (issu de l’annexe 2)',{type:'select',opts})}</div>${field(`a3.rows.${j}.fonction`,'Fonction',{ph:'Ex : Électricien'})}</div>
  <div class="p3">${field(`a3.rows.${j}.type`,'CACES / Habilitation',{type:'select',opts:HAB_TYPES.map(h=>[h[0],h[1]])})}${field(`a3.rows.${j}.precision`,'Catégorie / niveau',{req:r.type==='autre',ph:r.type==='autre'?'Précisez l’habilitation':'Ex : B1V, Cat. 3…'})}${field(`a3.rows.${j}.obtention`,'Date d’obtention',{type:'date',max:today()})}</div>
  <div class="p3">${field(`a3.rows.${j}.visite`,'Date de la dernière visite médicale',{type:'date',max:today(),hint:'À renouveler tous les 5 ans (2 ans pour les risques SIR)'})}
  <div class="f" data-f="a3.rows.${j}.file" style="grid-column:span 2"><span class="lab">Justificatif (copie CACES / habilitation)<span class="req"> *</span></span><span class="hint">PDF, JPG ou PNG – 3 Mo maximum</span><div class="drop"><input type="file" accept="application/pdf,image/jpeg,image/png" data-file3="${j}" aria-label="Ajouter le justificatif de la personne ${j+1}"><span class="ico" aria-hidden="true"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#004B46" stroke-width="2"><path d="M14 3H6v18h12V7z"/><path d="M14 3v4h4"/></svg></span><div><div class="t">${r.file&&r.file.data?'✓ '+esc(r.file.name):'Ajouter le justificatif'}</div><div class="s">${r.file&&r.file.data?'Cliquez pour remplacer':'Cliquez ou déposez le fichier ici'}</div></div></div><span class="msg" role="alert"></span></div></div>
  ${old?help('Cette visite médicale date de plus de 5 ans : pensez à la faire renouveler.','warn'):''}</div>`}).join('')}
 <button type="button" class="btn lite" id="add3">+ Ajouter une personne</button>`:''}`};
R.a6=()=>`${head('Annexe 6','Règlement intérieur','Le règlement intérieur d’EUREXPO s’applique à toute personne présente sur le parc.')}<div class="longread" tabindex="0" aria-label="Texte du règlement intérieur">${REGLEMENT}</div><p class="readnote">Faites défiler le cadre pour lire l’ensemble du règlement.</p>${attest()}`;
R.a7=()=>`${head('Annexe 7','Plan du parc')}${figure('parc1','Plan général du parc','Plan général du parc Eurexpo')}${figure('parc2','Plan des halls','Plan des halls d’Eurexpo')}${attest()}`;
R.review=()=>`${head('Dernière étape','Vérifiez votre Plan de Prévention','Le document ci-dessous a été créé à partir de vos réponses. Parcourez-le avant de le télécharger.')}
 <div class="viewer" id="viewer"><div class="gen"><span class="spin"></span> Création de votre PDF…</div></div>
 <h3>Une information est erronée ?</h3><p class="doc">Revenez à la section concernée pour la corriger, puis revenez ici : le PDF sera recréé automatiquement.</p>
 <div class="edits">${[['p1','Société'],['p2','Prescriptions'],[STEPS[R0].id,'Risques'],['p4x','Risques complémentaires'],['p8','Signature'],['a2','Personnel (annexe 2)'],['a3','Habilitations (annexe 3)']].map(([id,l])=>`<button type="button" class="btn sec sm" data-goid="${id}">✎ ${l}</button>`).join('')}</div>
 <div class="final"><label class="att" data-f="final" style="margin:0"><input type="checkbox" id="finalBox" ${S.finalAt?'checked':''}> <span>J’atteste que les informations inscrites dans le document ci-joint sont conformes.</span></label>
 <p class="readnote" style="margin:0">En cliquant sur « Télécharger », votre plan est enregistré sur votre appareil et transmis automatiquement par e-mail à Eurexpo Lyon.</p>
 <div><button type="button" class="btn dl" id="dlBtn" aria-disabled="${S.finalAt?'false':'true'}">⬇ Télécharger</button></div><div id="dlMsg"></div></div>`;

/* ================= Navigation ================= */
function renderNav(){let html='',g='',seenRisk=false;STEPS.forEach((s,i)=>{if(s.risk!=null){if(seenRisk)return;seenRisk=true}
 if(s.grp!==g){g=s.grp;html+=`<li class="grp">${g}</li>`}
 let target=i,cur=S.cur===i,ok=stepOk(i)&&S.max>i;if(s.risk!=null){const f=S.risks.findIndex(v=>!v);target=R0+(f<0?0:f);cur=STEPS[S.cur].risk!=null;ok=S.risks.every(Boolean);}
 const lab=s.risk!=null?`${s.nav} (${S.risks.filter(Boolean).length}/${RISKS.length})`:s.nav;
 html+=`<li class="${ok?'ok':''}"><button type="button" data-goto="${target}" ${target>S.max?'disabled':''} ${cur?'aria-current="step"':''}><span class="dot"></span><span>${lab}</span></button></li>`});
 $('#stepList').innerHTML=html;const p=Math.round(S.max/LAST*100);$('#pct').textContent=p+' %';$('#barI').style.width=p+'%'}
function render(focus=true){const s=STEPS[S.cur];view.innerHTML=s.risk!=null?R.risk(s.risk):R[s.id]();renderNav();
 $('#prevBtn').style.visibility=S.cur===0?'hidden':'visible';
 const nb=$('#nextBtn');nb.style.display=(S.cur===LAST||S.cur===0)?'none':'';
 nb.textContent=S.cur===LAST-1?'Voir mon document →':'Suivant →';
 nb.setAttribute('aria-disabled',stepOk(S.cur)?'false':'true');
 bindSig();if(s.id==='review')buildPreview();
 if(focus){window.scrollTo({top:0});const h=$('#h2');if(h)h.focus({preventScroll:true})}}
function go(i){if(i<0||i>LAST)return;S.cur=i;S.max=Math.max(S.max,i);save();$('#steps').classList.remove('open');$('#menuBtn').setAttribute('aria-expanded','false');render()}
function next(){const e=validate(S.cur);if(e.length){showErrs(e);return}go(S.cur+1)}
function showErrs(e){document.querySelectorAll('.bad').forEach(n=>n.classList.remove('bad'));let first=null;
 e.forEach(([k,m])=>{document.querySelectorAll(`[data-f="${CSS.escape(k)}"]`).forEach(n=>{n.classList.add('bad');const msg=n.querySelector('.msg');if(msg)msg.textContent=m;first=first||n})});
 if(first){first.scrollIntoView({behavior:'smooth',block:'center'});const c=first.querySelector('input,select,textarea,button');if(c)setTimeout(()=>c.focus({preventScroll:true}),300)}
 toast(e.length===1?e[0][1]:`${e.length} éléments sont à compléter avant de continuer.`)}
function refreshNext(){$('#nextBtn').setAttribute('aria-disabled',stepOk(S.cur)?'false':'true');renderNav()}
let toastT;function toast(m){let t=$('.toast');if(!t){t=document.createElement('div');t.className='toast';t.setAttribute('role','status');document.body.appendChild(t)}t.textContent=m;clearTimeout(toastT);toastT=setTimeout(()=>t.remove(),3200)}

/* ================= Événements ================= */
document.addEventListener('input',e=>{const k=e.target.dataset.k;if(!k)return;const v=e.target.type==='checkbox'?e.target.checked:e.target.value;set(k,v);
 if(k==='sign8.consent')S.sign8.consentAt=v?stamp():'';
 const f=e.target.closest('.f,.att');if(f&&f.classList.contains('bad')){f.classList.remove('bad')}
 if(/\.(contrat|type|pid)$/.test(k)||/noCachet$/.test(k)||k==='presc.effectif'&&STEPS[S.cur].id==='a2'){render(false)}refreshNext()});
document.addEventListener('change',e=>{if(e.target.id==='attBox'){const id=STEPS[S.cur].id;S.att[id]=e.target.checked?stamp():'';invalidateFinal();save();e.target.closest('.att').classList.remove('bad');refreshNext()}
 if(e.target.id==='finalBox'){S.finalAt=e.target.checked?stamp():'';save();$('#dlBtn').setAttribute('aria-disabled',S.finalAt?'false':'true');e.target.closest('.att').classList.remove('bad')}
 if(e.target.dataset.stamp)onStamp(e.target);if(e.target.dataset.file3!=null)onFile3(e.target)});
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(b.id==='nextBtn'){next()}else if(b.id==='prevBtn'){go(S.cur-1)}else if(d.go==='next'){go(hadSaved&&S.max>0?resumeAt:1);hadSaved=false}
 else if(d.goto!=null){go(+d.goto)}else if(d.goid){go(STEPS.findIndex(s=>s.id===d.goid))}
 else if(d.yn){set(d.yn,d.v);render(false)}
 else if(d.risk){const i=STEPS[S.cur].risk;S.risks[i]=d.risk;invalidateFinal();save();render(false);setTimeout(()=>{if(STEPS[S.cur].risk===i)go(S.cur+1)},380)}
 else if(b.id==='addX'){S.extra.push({domaine:'',nature:'',mesures:'',rep:''});save();render(false)}
 else if(d.delx!=null){S.extra.splice(+d.delx,1);if(!S.extra.length)S.extra.push({domaine:'',nature:'',mesures:'',rep:''});invalidateFinal();save();render(false)}
 else if(b.id==='fixEff'){S.presc.effectif=String(nbA2());invalidateFinal();save();render(false);toast('Effectif maximum mis à jour : '+nbA2())}
 else if(b.id==='testMail'){testMail()}
 else if(b.id==='retryMail'){sendAndReport(lastPdf)}
 else if(b.id==='add2'){S.a2.rows.push(newA2());save();render(false);focusLast('a2')}
 else if(d.del2!=null){S.a2.rows.splice(+d.del2,1);invalidateFinal();save();render(false)}
 else if(b.id==='add3'){S.a3.rows.push(newA3());save();render(false);focusLast('a3')}
 else if(d.dup3!=null){const r=S.a3.rows[+d.dup3];S.a3.rows.splice(+d.dup3+1,0,Object.assign(newA3(),{pid:r.pid,nom:r.nom,prenom:r.prenom,fonction:r.fonction,visite:r.visite}));save();render(false)}
 else if(d.del3!=null){S.a3.rows.splice(+d.del3,1);invalidateFinal();save();render(false)}
 else if(d.unstamp){S[d.unstamp].cachet=null;invalidateFinal();save();render(false)}
 else if(d.clear){clearSig(d.clear)}
 else if(d.reuse){S[d.reuse].sig=S.sign8.sig;S[d.reuse].signedAtTxt=stamp();invalidateFinal();save();render(false)}
 else if(b.id==='restart'){showDialog(`<h2 style="margin-top:0;color:var(--g9)">Tout effacer ?</h2><p>Toutes vos réponses enregistrées sur cet appareil seront supprimées.</p><div class="sigtools"><button class="btn pri" type="button" id="doReset">Oui, tout effacer</button><button class="btn sec" type="button" data-close>Annuler</button></div>`)}
 else if(b.id==='doReset'){try{localStorage.removeItem(KEY)}catch(_){}S=fresh();hadSaved=false;$('#dlg').close();render()}
 else if(d.close!=null){$('#dlg').close()}
 else if(b.id==='paste2'){showDialog(`<h2 style="margin-top:0;color:var(--g9)">Coller une liste depuis Excel</h2><p>Dans Excel, sélectionnez les colonnes <b>NOM, PRÉNOM, DATE D’EMBAUCHE, TYPE DE CONTRAT (CDI, CDD, intérim, stage…), DATE DE FIN</b>, copiez (Ctrl+C) puis collez ici (Ctrl+V).</p><textarea id="pasteTa" placeholder="DUPONT	Marie	15/03/2019	CDI"></textarea><div class="sigtools"><button class="btn pri" type="button" id="doPaste">Ajouter à la liste</button><button class="btn sec" type="button" data-close>Annuler</button></div>`)}
 else if(b.id==='doPaste'){const n=importRows($('#pasteTa').value);$('#dlg').close();render(false);toast(n?`${n} personne(s) ajoutée(s). Vérifiez les dates.`:'Aucune ligne reconnue.')}
 else if(b.classList.contains('zoom')){showDialog(`<img src="data:image/jpeg;base64,${ASSET[d.img]}" alt="" style="width:100%;height:auto;display:block"><div class="sigtools"><button class="btn sec" type="button" data-close>Fermer</button></div>`,true)}
 else if(b.id==='dlBtn'){download()}
 else if(b.id==='menuBtn'){const n=$('#steps');n.classList.toggle('open');b.setAttribute('aria-expanded',n.classList.contains('open'))}
 else if(b.id==='again'){download(true)}
});
document.addEventListener('keydown',e=>{const s=STEPS[S.cur];if(s.risk==null||e.ctrlKey||e.metaKey||e.altKey||/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName))return;const k=e.key.toLowerCase();if(k==='o'||k==='n'){const b=document.querySelector(`[data-risk="${k==='o'?'oui':'non'}"]`);if(b)b.click()}});
['dragover','dragenter'].forEach(t=>document.addEventListener(t,e=>{const d=e.target.closest&&e.target.closest('.drop');if(d)d.classList.add('over')}));
['dragleave','drop'].forEach(t=>document.addEventListener(t,e=>{const d=e.target.closest&&e.target.closest('.drop');if(d)d.classList.remove('over')}));
function focusLast(k){const ps=document.querySelectorAll('.person');const p=ps[ps.length-1];if(p){p.scrollIntoView({behavior:'smooth',block:'center'});const i=p.querySelector('input');if(i)setTimeout(()=>i.focus({preventScroll:true}),250)}}
function showDialog(html,wide){const d=$('#dlg');d.innerHTML=html;d.style.maxWidth=wide?'1100px':'640px';d.showModal()}
function parseDate(s){s=(s||'').trim();let m;if(m=s.match(/^(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{2,4})$/)){let y=+m[3];if(y<100)y+=2000;return `${y}-${pad(+m[2])}-${pad(+m[1])}`}if(/^\d{4}-\d{2}-\d{2}$/.test(s))return s;if(/^\d{5}$/.test(s)){const d=new Date(Date.UTC(1899,11,30)+(+s)*864e5);return `${d.getUTCFullYear()}-${pad(d.getUTCMonth()+1)}-${pad(d.getUTCDate())}`}return''}
function importRows(txt){const rows=txt.split(/\r?\n/).map(l=>l.split(/\t|;/).map(c=>c.trim())).filter(c=>c[0]&&!/^nom$/i.test(c[0]));
 const kind=t=>{t=(t||'').trim();if(!t||/^cdi$/i.test(t))return['CDI',''];if(/^cdd/i.test(t))return['CDD',''];if(/int[ée]rim/i.test(t))return['Intérim',''];if(/stag/i.test(t))return['Stage',''];if(/apprenti/i.test(t))return['Apprentissage',''];if(/professionnalisation/i.test(t))return['Professionnalisation',''];return['Autre',t]};
 const list=rows.map(c=>{const [k,o]=kind(c[3]);return {id:pid(),nom:c[0]||'',prenom:c[1]||'',embauche:parseDate(c[2]),contrat:k,contratAutre:o,fin:parseDate(c[4])}});
 S.a2.rows=S.a2.rows.filter(r=>r.nom||r.prenom||r.embauche).concat(list);if(!S.a2.rows.length)S.a2.rows.push(newA2());invalidateFinal();save();return list.length}

/* ================= Images : cachet & justificatifs ================= */
function readURL(f){return new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(r.result);r.onerror=rej;r.readAsDataURL(f)})}
function loadImg(src){return new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=rej;i.src=src})}
async function normImg(url,max,keepAlpha){const im=await loadImg(url);const s=Math.min(1,max/Math.max(im.width,im.height));const c=document.createElement('canvas');c.width=Math.round(im.width*s);c.height=Math.round(im.height*s);const x=c.getContext('2d');if(!keepAlpha){x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height)}x.drawImage(im,0,0,c.width,c.height);return keepAlpha?c.toDataURL('image/png'):c.toDataURL('image/jpeg',.86)}
async function onStamp(inp){const f=inp.files[0];if(!f)return;if(!/^image\/(png|jpeg|webp)$/.test(f.type)){toast('Format non accepté : utilisez une image JPG ou PNG.');return}if(f.size>10*1024*1024){toast('Image trop lourde (10 Mo maximum).');return}
 try{const u=await readURL(f);S[inp.dataset.stamp].cachet=await normImg(u,900,f.type!=='image/jpeg');S[inp.dataset.stamp].noCachet=false;invalidateFinal();save();render(false);toast('Cachet ajouté ✓')}catch(e){toast('Impossible de lire cette image.')}}
async function onFile3(inp){const f=inp.files[0],j=+inp.dataset.file3;if(!f)return;if(f.size>3*1024*1024){toast('Fichier trop lourd (3 Mo maximum) : envoyez une photo ou un PDF plus léger.');inp.value='';return}
 try{const u=await readURL(f);let data;if(f.type==='application/pdf'){try{await PDFLib.PDFDocument.load(await f.arrayBuffer(),{ignoreEncryption:true})}catch(e){toast('Ce PDF est protégé ou illisible : envoyez une photo ou un autre PDF.');inp.value='';return}data=u}
  else if(/^image\/(jpeg|png)$/.test(f.type)){data=await normImg(u,1800,false)}else{toast('Format non accepté : PDF, JPG ou PNG.');inp.value='';return}
  S.a3.rows[j].file={name:f.name,type:f.type==='application/pdf'?'application/pdf':'image/jpeg',data};invalidateFinal();save();render(false);toast('Justificatif ajouté ✓')}catch(e){toast('Impossible de lire ce fichier.')}}

/* ================= Signature manuscrite ================= */
function bindSig(){['sign8','a2'].forEach(k=>{const c=document.getElementById('sig_'+k);if(!c)return;const dpr=Math.max(1,window.devicePixelRatio||1);const W=c.clientWidth,H=c.clientHeight;c.width=W*dpr;c.height=H*dpr;const x=c.getContext('2d');x.scale(dpr,dpr);x.lineCap='round';x.lineJoin='round';x.strokeStyle='#0b2a6f';
 if(S[k].sig){loadImg(S[k].sig).then(im=>{const s=Math.min((W-20)/im.width,(H-20)/im.height,1);x.drawImage(im,(W-im.width*s)/2,(H-im.height*s)/2,im.width*s,im.height*s)})}
 let drawing=false,last=null,dirty=false;
 const pos=e=>{const r=c.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top,p:e.pressure||.5}};
 c.onpointerdown=e=>{e.preventDefault();c.setPointerCapture(e.pointerId);if(S[k].sig&&!dirty){x.clearRect(0,0,W,H)}drawing=true;dirty=true;last=pos(e);const ph=document.getElementById('ph_'+k);if(ph)ph.remove();x.beginPath();x.arc(last.x,last.y,1.2,0,7);x.fillStyle='#0b2a6f';x.fill()};
 c.onpointermove=e=>{if(!drawing)return;const p=pos(e);x.lineWidth=1.6+p.p*2.2;x.beginPath();x.moveTo(last.x,last.y);x.lineTo(p.x,p.y);x.stroke();last=p};
 const end=()=>{if(!drawing)return;drawing=false;S[k].sig=trim(c);S[k].signedAtTxt=stamp();invalidateFinal();save();const s=document.getElementById('signed_'+k);if(s)s.textContent='Signé le '+S[k].signedAtTxt;const f=c.closest('.f');if(f)f.classList.remove('bad');refreshNext()};
 c.onpointerup=end;c.onpointercancel=end;c.onpointerleave=e=>{if(e.buttons===0)end()}})}
function trim(c){const x=c.getContext('2d'),{width:w,height:h}=c,d=x.getImageData(0,0,w,h).data;let a=w,b=h,cc=0,dd=0;for(let y=0;y<h;y++)for(let i=0;i<w;i++)if(d[(y*w+i)*4+3]>10){if(i<a)a=i;if(i>cc)cc=i;if(y<b)b=y;if(y>dd)dd=y}
 if(cc<a)return null;const m=8,o=document.createElement('canvas');o.width=cc-a+2*m;o.height=dd-b+2*m;o.getContext('2d').drawImage(c,a-m,b-m,o.width,o.height,0,0,o.width,o.height);return o.toDataURL('image/png')}
function clearSig(k){S[k].sig=null;S[k].signedAtTxt='';invalidateFinal();save();render(false)}

/* ================= Empreinte SHA-256 ================= */
function sha256js(bytes){const K=[0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
 let h=[0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];const l=bytes.length,n=((l+9+63)>>6)<<6,m=new Uint8Array(n);m.set(bytes);m[l]=0x80;const dv=new DataView(m.buffer);dv.setUint32(n-4,l*8>>>0);dv.setUint32(n-8,Math.floor(l/2**29));const w=new Uint32Array(64),r=(x,k)=>(x>>>k)|(x<<(32-k));
 for(let o=0;o<n;o+=64){for(let i=0;i<16;i++)w[i]=dv.getUint32(o+i*4);for(let i=16;i<64;i++){const s0=r(w[i-15],7)^r(w[i-15],18)^(w[i-15]>>>3),s1=r(w[i-2],17)^r(w[i-2],19)^(w[i-2]>>>10);w[i]=(w[i-16]+s0+w[i-7]+s1)|0}
  let [a,b,c,d,e,f,g,hh]=h;for(let i=0;i<64;i++){const t1=(hh+(r(e,6)^r(e,11)^r(e,25))+((e&f)^(~e&g))+K[i]+w[i])|0,t2=((r(a,2)^r(a,13)^r(a,22))+((a&b)^(a&c)^(b&c)))|0;hh=g;g=f;f=e;e=(d+t1)|0;d=c;c=b;b=a;a=(t1+t2)|0}
  h=h.map((v,i)=>(v+[a,b,c,d,e,f,g,hh][i])|0)}return h.map(v=>(v>>>0).toString(16).padStart(8,'0')).join('')}
async function sha256(str){const by=new TextEncoder().encode(str);try{if(crypto&&crypto.subtle){const d=await crypto.subtle.digest('SHA-256',by);return [...new Uint8Array(d)].map(b=>b.toString(16).padStart(2,'0')).join('')}}catch(e){}return sha256js(by)}
const uuid=()=>(crypto&&crypto.randomUUID)?crypto.randomUUID():'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g,c=>{const r=Math.random()*16|0;return(c==='x'?r:(r&3|8)).toString(16)});

/* ================= Aperçu & téléchargement ================= */
let pdfCache=null,building=null;
async function makeMeta(){const data=JSON.stringify({ent:S.ent,presc:S.presc,risks:S.risks,extra:S.extra,sign8:S.sign8,a2:S.a2,a3:S.a3,att:S.att});
 if(!S.docId)S.docId=uuid();const now=new Date();
 const attLog=Object.keys(ATT_LABEL).filter(k=>S.att[k]).map(k=>['Lecture : '+ATT_LABEL[k],S.att[k]]);
 if(S.sign8.consentAt)attLog.push(['Consentement à la signature électronique',S.sign8.consentAt]);
 attLog.push(['Attestation de conformité du document',S.finalAt||'en attente (cochée avant téléchargement)']);
 return{docId:S.docId,hash:await sha256(data),generatedTxt:stamp(now),attLog,ua:navigator.userAgent,tz:`${Intl.DateTimeFormat().resolvedOptions().timeZone||''} (${tzTxt(now)}) – ${navigator.language||''}`}}
async function makePdf(){syncA3();const meta=await makeMeta();return await PDFGEN.build(S,meta)}
async function buildPreview(){const v=$('#viewer');for(let i=0;i<STEPS.length-1;i++){const e=validate(i);if(e.length&&STEPS[i].id!=='welcome'){v.innerHTML=`<div class="gen" style="color:#fff;flex-direction:column;text-align:center">L’étape « ${esc(STEPS[i].risk!=null?'Risque '+(STEPS[i].risk+1):STEPS[i].nav)} » n’est pas complète.<button type="button" class="btn dl" data-goto="${i}">Compléter cette étape</button></div>`;return}}
 try{const bytes=pdfCache||(pdfCache=await makePdf());if(STEPS[S.cur].id!=='review')return;
  {const w=$('#pdfWorkerSrc');pdfjsLib.GlobalWorkerOptions.workerSrc=(w&&w.textContent.trim())?URL.createObjectURL(new Blob([w.textContent],{type:'text/javascript'})):'lib/pdf.worker.min.js'}
  const pdf=await pdfjsLib.getDocument({data:bytes.slice(0)}).promise;v.innerHTML='';const W=Math.min(v.clientWidth-32,820);
  for(let n=1;n<=pdf.numPages;n++){const page=await pdf.getPage(n);const vp0=page.getViewport({scale:1});const sc=W/vp0.width,dpr=Math.min(2,window.devicePixelRatio||1);const vp=page.getViewport({scale:sc*dpr});const c=document.createElement('canvas');c.width=vp.width;c.height=vp.height;c.style.width=W+'px';c.setAttribute('aria-label',`Page ${n} sur ${pdf.numPages}`);v.appendChild(c);const lab=document.createElement('div');lab.className='pg';lab.textContent=`${n} / ${pdf.numPages}`;v.appendChild(lab);await page.render({canvasContext:c.getContext('2d'),viewport:vp}).promise;if(STEPS[S.cur].id!=='review')return}
 }catch(e){console.error(e);v.innerHTML=`<div class="gen" style="color:#fff">Une erreur est survenue lors de la création du PDF : ${esc(e.message)}</div>`}}
let lastPdf=null;
async function download(again){const box=$('.final .att');if(!S.finalAt){box.classList.remove('bad');void box.offsetWidth;box.classList.add('bad');toast('Cochez d’abord l’attestation de conformité.');return}
 const btn=$('#dlBtn');btn.textContent='Préparation…';try{const bytes=again&&lastPdf?lastPdf.bytes:await makePdf();const name=('PPRV_2027_Eurexpo_'+S.ent.societe).normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^A-Za-z0-9 _.-]/g,'').trim().replace(/\s+/g,'_')+'.pdf';
  lastPdf={bytes,name};
  const url=URL.createObjectURL(new Blob([bytes],{type:'application/pdf'}));const a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);
  btn.textContent='⬇ Télécharger';if(again)return;
  $('#dlMsg').innerHTML=`<div class="done"><div class="big"><svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5L20 7"/></svg></div><h2 style="color:var(--g9);margin:0 0 8px">Bravo, c’est terminé !</h2><p>Votre Plan de Prévention <b>${esc(name)}</b> a été téléchargé.</p><div id="mailState"></div><p class="readnote">Le fichier n’apparaît pas ? Regardez dans votre dossier « Téléchargements » ou <button type="button" class="btn sec sm" id="again">téléchargez-le à nouveau</button></p></div>`;
  confetti();sendAndReport(lastPdf)}catch(e){console.error(e);btn.textContent='⬇ Télécharger';toast('Erreur lors de la création du PDF.')}}
/* ===== Envoi automatique par e-mail (FormSubmit : formulaire classique dans un cadre caché, confirmation par merci.html) ===== */
function sendMail(bytes,name,fields){return new Promise(res=>{
 if(bytes.length>9.5*1024*1024)return res('trop');
 let fin=false;const id='fs'+Date.now(),fr=document.createElement('iframe');fr.name=id;fr.title='envoi';fr.style.display='none';document.body.appendChild(fr);
 const f=document.createElement('form');f.method='POST';f.enctype='multipart/form-data';f.action='https://formsubmit.co/'+MAIL_TO;f.target=id;f.style.display='none';
 const add=(n,v)=>{const i=document.createElement('input');i.type='hidden';i.name=n;i.value=v;f.appendChild(i)};
 add('_captcha','false');add('_template','table');add('_next',new URL('merci.html',location.href).href);Object.entries(fields).forEach(([k,v])=>add(k,v));
 try{const fi=document.createElement('input');fi.type='file';fi.name='attachment';const dt=new DataTransfer();dt.items.add(new File([bytes],name,{type:'application/pdf'}));fi.files=dt.files;f.appendChild(fi)}catch(e){return res('fichier')}
 document.body.appendChild(f);
 const done=v=>{if(fin)return;fin=true;window.removeEventListener('message',onm);clearTimeout(to);setTimeout(()=>{f.remove();fr.remove()},2000);res(v)};
 const onm=e=>{if(e.data==='pprv-envoye')done('ok')};window.addEventListener('message',onm);
 const to=setTimeout(()=>done('delai'),45000);
 fr.addEventListener('load',()=>{let blank=false;try{blank=fr.contentWindow.location.href==='about:blank'}catch(e){}if(!blank)setTimeout(()=>done('nonconf'),3000)});
 try{f.submit()}catch(e){done('erreur')}})}
async function sendAndReport(p){const el=$('#mailState');if(!el||!p)return;
 el.innerHTML=`<div class="gen" style="padding:10px"><span class="spin"></span> Transmission de votre plan à Eurexpo Lyon…</div>`;
 const fields={_subject:`PPRV 2027 – ${S.ent.societe}`,'Société':S.ent.societe,'Adresse':S.ent.adresse,'Signataire':`${S.sign8.nom} – ${S.sign8.qualite}`,email:S.sign8.email,'Responsable de site':`${S.presc.respNom} – ${S.presc.respTel}`,'Effectif maximum':S.presc.effectif,'Personnel déclaré (annexe 2)':String(nbA2()),'Personnel habilité (annexe 3)':S.a3.concerne==='oui'?String(S.a3.rows.length):'RAS','Identifiant du document':S.docId||'','Fichier':p.name};
 const r=await sendMail(p.bytes,p.name,fields);
 if(r==='ok'){el.innerHTML=`<div class="help" style="justify-content:center;text-align:left"><span class="i" aria-hidden="true">✓</span><div><b>Votre Plan de Prévention a bien été transmis à Eurexpo Lyon.</b> Conservez le PDF téléchargé pour vos archives.</div></div>`;return}
 const why=r==='trop'?'Le document est trop volumineux pour l’envoi automatique (10 Mo maximum).':'L’envoi automatique n’a pas pu être confirmé.';
 el.innerHTML=`<div class="help warn" style="text-align:left"><span class="i" aria-hidden="true">!</span><div><b>${why}</b><br>Merci d’envoyer le PDF téléchargé par e-mail à <b>${esc(MAIL_TO)}</b> (en pièce jointe).<div class="sigtools"><a class="btn pri sm" href="mailto:${MAIL_TO}?subject=${encodeURIComponent('PPRV 2027 – '+S.ent.societe)}&body=${encodeURIComponent('Bonjour,\n\nVeuillez trouver ci-joint notre Plan de Prévention 2027 complété et signé.\n\nCordialement,\n'+S.sign8.nom+' – '+S.ent.societe)}" style="text-decoration:none">Écrire l’e-mail</a>${r!=='trop'?'<button type="button" class="btn sec sm" id="retryMail">Réessayer l’envoi automatique</button>':''}</div></div></div>`}
async function testMail(){const m=$('#testMsg');m.innerHTML='<div class="gen" style="padding:8px"><span class="spin"></span> Envoi…</div>';
 const d=await PDFLib.PDFDocument.create();const p=d.addPage([420,200]);p.drawText('Test - envoi automatique du formulaire PPRV 2027',{x:20,y:100,size:12});const b=await d.save();
 const r=await sendMail(b,'test_PPRV_2027.pdf',{_subject:'TEST – Formulaire PPRV 2027',Message:'E-mail de test du formulaire Plan de Prévention 2027.'});
 m.innerHTML=r==='ok'?help('<b>Envoi confirmé.</b> Vérifiez la boîte '+esc(MAIL_TO)+' (et les indésirables).'):help('<b>Envoi non confirmé.</b> Si c’est le premier envoi, un e-mail d’activation FormSubmit a dû arriver dans la boîte '+esc(MAIL_TO)+' : cliquez sur son lien, puis relancez ce test. Sinon, le réseau utilisé bloque peut-être formsubmit.co : essayez depuis un autre réseau (4G).','warn')}
function confetti(){if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;const c=document.createElement('canvas');c.className='confetti';document.body.appendChild(c);const x=c.getContext('2d');c.width=innerWidth;c.height=innerHeight;const cols=['#00AB89','#004B46','#ffd200','#d90f0f','#1565c0'];const ps=Array.from({length:140},()=>({x:Math.random()*c.width,y:-20-Math.random()*c.height*.5,vx:(Math.random()-.5)*3,vy:2+Math.random()*3,r:Math.random()*6.3,c:cols[Math.random()*5|0],s:5+Math.random()*6}));let t=0;(function f(){x.clearRect(0,0,c.width,c.height);ps.forEach(p=>{p.x+=p.vx;p.y+=p.vy;p.r+=.1;x.save();x.translate(p.x,p.y);x.rotate(p.r);x.fillStyle=p.c;x.fillRect(-p.s/2,-p.s/4,p.s,p.s/2);x.restore()});if(++t<220)requestAnimationFrame(f);else c.remove()})()}

/* adresse de retour (à personnaliser) */
/* adresse qui reçoit les plans complétés */
const MAIL_TO='marie.guetat@gl-events.com';
window.addEventListener('resize',()=>{clearTimeout(window._rz);window._rz=setTimeout(()=>{if(document.getElementById('sig_sign8')||document.getElementById('sig_a2'))bindSig()},200)});
if(LAYOUT.riskRows.length!==RISKS.length)console.error(`Incohérence : ${RISKS.length} risques dans data.js mais ${LAYOUT.riskRows.length} lignes dans le modèle PDF (layout.json).`);
render(false);
}
