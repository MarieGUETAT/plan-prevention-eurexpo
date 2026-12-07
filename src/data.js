/* ===== Pictogrammes (SVG dessinés à la main, style signalisation ISO 7010) ===== */
const K='#111';
const P={ // pictogrammes de danger, repère 100x100, noir
vehicle:`<g fill="${K}"><rect x="4" y="30" width="56" height="40" rx="4"/><path d="M62 40h19l15 17v13H62z"/></g><path d="M68 45h11l9 10H68z" fill="#ffd200"/><g fill="${K}" stroke="#ffd200" stroke-width="5"><circle cx="24" cy="74" r="11"/><circle cx="78" cy="74" r="11"/></g>`,
trip:`<g fill="none" stroke="${K}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"><path d="M62 34 38 58"/><path d="M58 40 78 46M52 44 40 30"/><path d="M38 58 22 66M38 58 30 80"/></g><circle cx="72" cy="24" r="9" fill="${K}"/><rect x="50" y="78" width="40" height="14" rx="2" fill="${K}"/><rect x="2" y="92" width="96" height="6" fill="${K}"/>`,
fall:`<path d="M2 30h38v68H2z" fill="${K}"/><g fill="none" stroke="${K}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"><path d="M70 30 64 62"/><path d="M68 40 52 26M68 40 88 30"/><path d="M64 62 56 84M64 62 80 80"/></g><circle cx="74" cy="18" r="9" fill="${K}"/><path d="M50 92h46" stroke="${K}" stroke-width="6"/>`,
elec:`<path d="M60 2 22 56h26L36 98l44-58H54L66 2z" fill="${K}"/>`,
lift:`<rect x="18" y="8" width="64" height="24" rx="3" fill="${K}"/><circle cx="50" cy="0" r="0"/><g stroke="${K}" stroke-width="6" fill="none"><path d="M26 34 74 54 26 74 74 92"/><path d="M74 34 26 54 74 74"/></g><rect x="10" y="88" width="80" height="8" fill="${K}"/>`,
manual:`<g fill="none" stroke="${K}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"><path d="M30 34 46 60"/><path d="M46 60 40 92M46 60 58 92"/><path d="M34 40 56 56"/></g><circle cx="24" cy="24" r="9" fill="${K}"/><rect x="54" y="42" width="34" height="30" rx="3" fill="${K}"/><path d="M76 8l8 12-8 12" fill="none" stroke="${K}" stroke-width="5"/><path d="M84 8l8 12-8 12" fill="none" stroke="${K}" stroke-width="5"/>`,
ladder:`<g stroke="${K}" stroke-width="7" stroke-linecap="round"><path d="M30 96 52 4M58 96 80 4"/><path d="M36 74h26M41 52h26M46 30h26"/></g><g fill="none" stroke="${K}" stroke-width="7" stroke-linecap="round"><path d="M14 48 6 72M14 48 26 64"/></g><circle cx="16" cy="36" r="8" fill="${K}"/>`,
pressure:`<path d="M4 62h40l8-8h14v20H52l-8-8H4z" fill="${K}"/><g stroke="${K}" stroke-width="6" stroke-linecap="round"><path d="M74 58h22M72 48l20-12M72 70l20 12M72 40l12-22M72 78l12 22"/></g>`,
forklift:`<path d="M14 40h36l10 20v18H14z" fill="${K}"/><path d="M22 46h22l6 12H22z" fill="#ffd200"/><rect x="64" y="6" width="7" height="76" fill="${K}"/><path d="M71 76h26v6H71z" fill="${K}"/><rect x="74" y="56" width="22" height="18" fill="${K}"/><g fill="${K}" stroke="#ffd200" stroke-width="4"><circle cx="26" cy="82" r="11"/><circle cx="54" cy="84" r="9"/></g>`,
fire:`<path d="M50 4c4 18 26 28 26 54a26 26 0 0 1-52 0c0-14 8-22 12-30 2 10 6 14 10 16-2-16 0-28 4-40z" fill="${K}"/><path d="M50 58c2 8 12 12 12 22a12 12 0 0 1-24 0c0-8 8-12 12-22z" fill="#ffd200"/>`,
engine:`<g fill="${K}"><circle cx="40" cy="54" r="26"/><g stroke="${K}" stroke-width="11"><path d="M40 20v68M6 54h68M16 30l48 48M64 30 16 78"/></g></g><circle cx="40" cy="54" r="10" fill="#ffd200"/><g fill="none" stroke="${K}" stroke-width="5" stroke-linecap="round"><path d="M80 36q10 18 0 36M90 26q16 28 0 56"/></g>`,
chemical:`<path d="M36 4h28v8h-4v24l26 44c4 8-2 16-10 16H24c-8 0-14-8-10-16l26-44V12h-4z" fill="${K}"/><path d="M28 72h44l8 14H20z" fill="#ffd200"/><circle cx="46" cy="62" r="4" fill="#ffd200"/><circle cx="58" cy="54" r="3" fill="#ffd200"/>`,
crush:`<rect x="10" y="4" width="80" height="22" fill="${K}"/><rect x="10" y="78" width="80" height="18" fill="${K}"/><path d="M50 28v14M42 34l8 10 8-10" stroke="${K}" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M22 60c0-6 6-8 10-6l8 4V46c0-4 6-4 6 0v10h2V44c0-4 6-4 6 0v12h2V46c0-4 6-4 6 0v12h2v-8c0-4 6-4 6 0v18c0 6-4 10-10 10H40z" fill="${K}"/>`,
slip:`<g fill="none" stroke="${K}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"><path d="M44 30 56 58"/><path d="M56 58 82 66M56 58 34 74"/><path d="M48 38 28 30M50 40 70 26"/></g><circle cx="38" cy="18" r="9" fill="${K}"/><rect x="2" y="90" width="96" height="6" fill="${K}"/><path d="M14 80q4-8 8 0a4 4 0 0 1-8 0zM70 82q4-8 8 0a4 4 0 0 1-8 0z" fill="${K}"/>`,
explosion:`<path d="M50 2l9 26 24-14-10 26 26 4-22 14 18 20-26-4 2 26-21-18-21 18 2-26-26 4 18-20L4 44l26-4-10-26 24 14z" fill="${K}"/><circle cx="50" cy="52" r="12" fill="#ffd200"/>`,
radiation:`<circle cx="50" cy="52" r="9" fill="${K}"/><g fill="${K}"><path d="M50 40 34 12a42 42 0 0 1 32 0z"/><path d="M60 58l32 0a42 42 0 0 1-16 28z"/><path d="M40 58 24 86a42 42 0 0 1-16-28z"/></g>`,
bio:`<circle cx="50" cy="52" r="24" fill="${K}"/><g stroke="${K}" stroke-width="6" stroke-linecap="round"><path d="M50 22V8M50 82v14M20 52H6M80 52h14M29 31l-10-10M71 73l10 10M71 31l10-10M29 73 19 83"/></g><g fill="${K}"><circle cx="50" cy="6" r="6"/><circle cx="50" cy="96" r="6"/><circle cx="4" cy="52" r="6"/><circle cx="96" cy="52" r="6"/><circle cx="17" cy="19" r="6"/><circle cx="83" cy="85" r="6"/><circle cx="83" cy="19" r="6"/><circle cx="17" cy="85" r="6"/></g><g fill="#ffd200"><circle cx="42" cy="46" r="5"/><circle cx="58" cy="58" r="4"/><circle cx="56" cy="42" r="3"/></g>`,
heat:`<circle cx="36" cy="40" r="16" fill="${K}"/><g stroke="${K}" stroke-width="6" stroke-linecap="round"><path d="M36 8v8M36 64v8M4 40h8M60 40h8M14 18l6 6M52 56l6 6M58 18l-6 6M14 62l6-6"/></g><path d="M74 14a8 8 0 0 1 16 0v52a14 14 0 1 1-16 0z" fill="${K}"/><circle cx="82" cy="78" r="7" fill="#ffd200"/><rect x="80" y="30" width="4" height="44" fill="#ffd200"/>`
};
function hazardSign(k){return `<svg viewBox="0 0 220 200" role="img" aria-hidden="true"><path d="M110 12c6 0 11 3 14 8l86 150c6 11-2 24-14 24H24c-12 0-20-13-14-24L96 20c3-5 8-8 14-8z" fill="#ffd200" stroke="${K}" stroke-width="10" stroke-linejoin="round"/><g transform="translate(66 84) scale(.88)">${P[k]||P.fall}</g></svg>`}
const MI={ // pictogrammes d'obligation (rond bleu), repère 100x100 blanc
epi:`<path d="M20 64c0-20 12-34 30-34s30 14 30 34z" fill="#fff"/><rect x="14" y="62" width="72" height="9" rx="4" fill="#fff"/><path d="M44 30h12v12H44z" fill="#1565c0"/>`,
gloves:`<path d="M30 84V50c0-4 6-4 6 0v-24c0-4 7-4 7 0v20-26c0-4 7-4 7 0v26-22c0-4 7-4 7 0v26-16c0-4 7-4 7 0v34c0 12-6 22-18 22H34z" fill="#fff"/><path d="M30 60l-8-8c-3-3-8 1-5 5l13 15" fill="#fff"/>`,
boots:`<path d="M30 16h22v36l26 10c6 2 8 8 8 14v6H22V60z" fill="#fff"/><rect x="20" y="82" width="68" height="8" fill="#fff"/>`,
card:`<rect x="14" y="26" width="72" height="50" rx="6" fill="#fff"/><circle cx="34" cy="46" r="8" fill="#1565c0"/><path d="M22 66c2-8 22-8 24 0z" fill="#1565c0"/><path d="M54 42h22M54 52h22M54 62h14" stroke="#1565c0" stroke-width="5"/>`,
barrier:`<rect x="12" y="34" width="76" height="22" rx="3" fill="#fff"/><path d="M24 34 14 56M44 34 34 56M64 34 54 56M84 34 74 56" stroke="#1565c0" stroke-width="7"/><path d="M22 56v28M78 56v28" stroke="#fff" stroke-width="7"/>`,
duo:`<circle cx="34" cy="30" r="10" fill="#fff"/><circle cx="66" cy="30" r="10" fill="#fff"/><path d="M18 78V54c0-8 6-12 16-12s16 4 16 12v24zM50 78V54c0-8 6-12 16-12s16 4 16 12v24z" fill="#fff"/>`,
doc:`<path d="M26 12h34l16 16v60H26z" fill="#fff"/><path d="M36 40h30M36 52h30M36 64h22" stroke="#1565c0" stroke-width="5"/>`,
speed:`<circle cx="50" cy="50" r="32" fill="#fff"/><circle cx="50" cy="50" r="25" fill="#fff" stroke="#d90f0f" stroke-width="8"/><text x="50" y="59" text-anchor="middle" font-size="26" font-weight="700" font-family="Arial,sans-serif" fill="#111">30</text>`,
lock:`<rect x="24" y="44" width="52" height="40" rx="5" fill="#fff"/><path d="M34 44V32a16 16 0 0 1 32 0v12" fill="none" stroke="#fff" stroke-width="8"/><circle cx="50" cy="62" r="6" fill="#1565c0"/><path d="M50 62v10" stroke="#1565c0" stroke-width="5"/>`,
water:`<path d="M50 14c10 18 24 30 24 46a24 24 0 0 1-48 0c0-16 14-28 24-46z" fill="#fff"/>`,
ear:`<path d="M20 50a30 30 0 0 1 60 0" fill="none" stroke="#fff" stroke-width="9"/><rect x="12" y="46" width="18" height="30" rx="6" fill="#fff"/><rect x="70" y="46" width="18" height="30" rx="6" fill="#fff"/>`,
check:`<path d="M24 52l18 18 34-36" fill="none" stroke="#fff" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/>`,
eye:`<path d="M10 50q40-40 80 0-40 40-80 0z" fill="#fff"/><circle cx="50" cy="50" r="12" fill="#1565c0"/>`
};
function mandSign(k){return `<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="48" fill="#1565c0"/><g transform="translate(10 10) scale(.8)">${MI[k]}</g></svg>`}
function mesIcon(t){t=t.toLowerCase();
 if(/km\/h|vitesse/.test(t))return 'speed';
 if(/gants/.test(t))return 'gloves';
 if(/chaussures|bottes/.test(t))return 'boots';
 if(/acoustique/.test(t))return 'ear';
 if(/epi|tenue de protection|harnais|masque/.test(t))return 'epi';
 if(/mains|hydroalcoolique/.test(t))return 'water';
 if(/caces|habilit|formé|sensibilisé/.test(t))return 'card';
 if(/balisage|enclos/.test(t))return 'barrier';
 if(/à 2|2 personnes/.test(t))return 'duo';
 if(/hors tension|consignation|absence de tension|stop|ne doivent pas être ouverts/.test(t))return 'lock';
 if(/boire|eau/.test(t))return 'water';
 if(/permis|consignes|consultation|recommandations|affichage|étiquetage|connaissances|code de la route|plan de continuité|fumer|consignes de sécurité/.test(t))return 'doc';
 if(/vigilance|avertir|cheminements|acheminements|évacuation/.test(t))return 'eye';
 return 'check'}
const warnMini=`<svg viewBox="0 0 24 22" aria-hidden="true"><path d="M12 1 23 21H1z" fill="#ffd200" stroke="#111" stroke-width="2" stroke-linejoin="round"/><path d="M12 8v6" stroke="#111" stroke-width="2.4"/><circle cx="12" cy="17" r="1.4" fill="#111"/></svg>`;

/* ===== Partie 4 – Tableau d'analyse des risques (repris du document) ===== */
const RISKS=[
['Circulation accès halls',['Heurt, collision avec véhicules ou engins'],['Respect du code de la route','Vitesse limitée à 30 km/h pour tous les véhicules ou camions','Vitesse limitée à 25 km/h pour les chariots et nacelles'],'vehicle'],
['Circulation au sol sur halls (chute, choc, heurt, encombrement, …)',['Chute de plain-pied','Heurt avec véhicules et engins'],['Rangement des allées','Vigilance','Port des EPI'],'trip'],
['Circulation de niveau (dénivellation, caniveaux, service, plafond, échelle, échafaudage, …)',['Chute dans fouille','Chute dans escalier','Chute d’échelle, échafaudage','Chute de la toiture'],['Utilisation de matériel conforme','Port des EPI','Balisage des zones'],'fall'],
['Raccordement électrique',['Électrisation'],['Vérification d’absence de tension','Personnel habilité HT/MT','Consignation du poste HT','Matériel de sécurité dans poste HT (gants, tabouret, perche, …)'],'elec'],
['Élingage, pont de lumière',['Chute','Travaux à la nacelle'],['CACES','Intervention à 2','Balisage de la zone','Port des EPI'],'lift'],
['Travaux sur nacelle',['Collision'],['CACES','Respect des acheminements','Nacelle conforme à la réglementation'],'lift'],
['Tirage de câble en caniveau',['Chute','Effort violent'],['Port de gants de manutention','Port de chaussures de sécurité','Utilisation de dérouleuse à galets','Intervention à 2'],'manual'],
['Travaux sur tableaux et circuits électriques',['Électrisation'],['Travail hors tension','Personnel habilité MT'],'elec'],
['Travaux en toiture',['Chute de hauteur'],['Port des EPI','Utilisation des lignes de vie','2 personnes minimum'],'fall'],
['Pose et dépose rideaux',['Chute d’échelle / échafaudage'],['Utilisation de matériel conforme','Port des EPI','Balisage de la zone'],'ladder'],
['Manutention manuelle',['Effort violent','Mal de dos'],['Charge adaptée','Utilisation de matériel de levage si possible'],'manual'],
['Travail à la haute pression',['Chute / glissade','Brûlure'],['Port des gants et tenue de protection','Bottes'],'pressure'],
['Manutention chariot élévateur',['Accident'],['Personnel habilité','Respect des cheminements','Interdiction de passage sous charge'],'forklift'],
['Travaux par point chaud',['Brûlure','Feu','Projection'],['Port des EPI','Permis de feu'],'fire'],
['Accès terrasse',['Chute de hauteur'],['Accès par échelle','Avertir le PCC lors de l’accès','Suivre les cheminements tracés sur les terrasses'],'fall'],
['Utilisation de matériel à moteur thermique',['Blessure','Brûlure'],['Port des EPI','Port de protections acoustiques'],'engine'],
['Désherbage',['Intoxication'],['Port des EPI','Connaissances des préconisations d’utilisation des produits'],'chemical'],
['Travail sur toit de cabine',['Chute','Écrasement et cisaillement'],['Consultation des consignes d’accès et de travail sur toit de cabine à chaque prise de poste','Bouton stop coupé (PES)'],'crush'],
['Travail en cuvette',['Écrasement et cisaillement'],['Consultation des consignes d’accès et de travail en cuvette à chaque prise de poste','Bouton stop coupé (PES)'],'crush'],
['Nettoyage de vitre',['Chute'],['Travail à l’échelle – hauteur inférieure à 3 m si pas de possibilité d’utiliser un échafaudage ou nacelle','2 personnes minimum'],'ladder'],
['Nettoyage des bassins',['Chute','Glissade'],['Port des gants et bottes'],'slip'],
['Balayage / lavage mécanisés',['Accident'],['Personnel formé'],'vehicle'],
['Utilisation de produits chimiques',['Brûlure','Intoxication'],['Étiquetage des produits','Port des EPI','Personnel sensibilisé aux risques'],'chemical'],
['Stockage des déchets',['Accident'],['Enclos fermé avec zone de manœuvre pour les PL','Balisage supplémentaire si nécessaire'],'vehicle'],
['Branchement d’eau et d’air en caniveau',['Écrasement','Chute','Mal de dos'],['Balisage des zones','Port des EPI'],'manual'],
['Intervention sur compresseur',['Électrisation','Éclatement d’un tuyau'],['Intervention sur les compresseurs hors tension','Branchement électrique par du personnel habilité','Utilisation de tuyaux armés suivant la réglementation'],'pressure'],
['Intervention sur réseaux gaz',['Explosion'],['Consignation et purge du réseau si nécessaire'],'explosion'],
['Intervention sur détecteurs incendie',['Radiation'],['Les détecteurs ne doivent pas être ouverts (recyclage par la société CERBERUS)'],'radiation'],
['Risque Infectieux',['Contamination avec symptômes'],['Hygiène des mains : lavages fréquents, mise à disposition de solution hydroalcoolique','Hygiène respiratoire','Propreté des postes de travail','Aération des locaux','Equipement de protection : port du masque'],'bio'],
['Risque Canicule',['Coup de chaleur, déshydratation'],['Boire régulièrement de l’eau','Mouiller son corps et se ventiler','Manger en quantité suffisante','Limiter les efforts physiques','Ne pas boire d’alcool','Passer du temps dans un local frais','Adapter sa tenue de travail','Adapter ses horaires de travail'],'heat'],
['Risque incendie',['Départ de feu'],['Interdiction de fumer dans l’enceinte du site','Connaître les consignes de sécurité','Être capable d’appliquer les consignes d’évacuation'],'fire']
];

/* ===== 3.2 / 3.3 – Zones et conditions d'accès (repris du document) ===== */
const ZONES=[
['Voies de circulation','vehicle',['Respecter les voies et les sens de circulation.','La priorité est donnée aux piétons.','Rester vigilant lors du passage des engins.','Respecter l’interdiction de stationnement sur les voies pompiers et abords de Halls']],
['Galeries techniques','lock',['Seules les personnes désignées par le chef de l’entreprise utilisatrice, et dûment habilitées sont autorisées à accéder aux galeries. L’ensemble des portes d’accès au sous-sol doivent restées fermées à clés.','Une personne seule peut accéder aux galeries techniques si, et seulement si elle est munie d’un moyen de communication.','!Les locaux techniques doivent être fermés à clef et inaccessibles au public.']],
['Monte-charge – Ascenseurs – Escaliers Mécaniques','crush',['Consigne d’intervention au PCC']],
['TGBT – Postes de transformation','elec',['Seuls les électriciens désignés par le chef de l’entreprise utilisatrice, et habilités HT/MT peuvent y accéder.']],
['Portes levantes des halls','crush',['Ouverture par du personnel formé.','Une fois la porte levée, s’assurer que le dispositif de sécurité est mis en place et que la porte ne peut pas se refermer sans une action volontaire et réfléchie.']],
['Travail isolé','duo',['Un travail isolé est autorisé si la personne est munie d’un moyen de communication (téléphone portable, talkie-walkie, etc.) conformément aux articles R4543-19 et suivants du Code du Travail.']],
['Travail par point chaud','fire',['Obligation d’établir un permis de feu avant tout travail par point chaud.','Les formulaires sont disponibles à la SEPEL EUREXPO auprès du PCC.']],
['Travail avec nacelle','lift',['La nacelle doit être utilisée par une personne habilitée et désignée par le chef d’entreprise. Elle doit également avoir un moyen de communication (téléphone, radio, …) avec une personne à proximité de la zone de travail.','La nacelle sera utilisée par du personnel en possession du CACES (Certificat d’Aptitude à la Conduite en Sécurité) et de l’attestation de non-contre-indication médicale ou équivalents.','Consulter le carnet d’entretien de la nacelle pour vérifier son bon état.','Sécuriser la zone de travail et rester vigilant lors des déplacements avec la nacelle.','Si l’intervention se fait sur un stand en exploitation ou en montage, sécuriser la zone avec la présence d’une personne veillant aux alentours de la nacelle.']],
['Utilisation d’un échafaudage','fall',['S’assurer que l’échafaudage est en bon état.','L’échafaudage doit obligatoirement être muni sur les côtés extérieurs :','*De garde-corps constitués par deux lisses placées l’un à 1 mètre, l’autre à 0,45 mètre au-dessus du plancher','*Des plinthes d’une hauteur de 15 cm','L’échafaudage roulant doit être calé et fixé pendant son utilisation de manière à ne pouvoir ni se déplacer, ni basculer.']],
['Travail sur échelle','ladder',['L’échelle n’est pas un poste de travail, mais un moyen d’accès au poste.','Cependant, l’utilisation de l’échelle est tolérée pour une hauteur de 3 marches uniquement pour des travaux ponctuels et non répétitifs.','Sinon, l’utilisation d’une nacelle ou d’un échafaudage est obligatoire.','Les échelles doubles doivent pendant leur emploi, avoir leurs montants reliés ou immobilisés afin d’éviter tout écartement accidentel.']]
];
const ACCES=[
['Horaires d’accès','doc',['7h – 19h : Présentation d’un badge à l’entrée du parc.','En salon, gestion de l’entrée suivant consigne des chefs de projet.']],
['Accès aux halls / salles','vehicle',['Le stationnement des véhicules de société doit s’effectuer sur les parkings exposants, !aucun véhicule n’est autorisé à pénétrer dans les halls.']],
['Clés','lock',['Remise des clés des halls par la RÉGIE durant la durée des travaux.','Une fiche de remise des clés doit être signée.']],
['Accès piéton','eye',['Longer les halls à l’arrière des bancs piétons.']],
['Accès véhicules légers – camion','vehicle',['Utiliser l’entrée Exposants.','Aucun véhicule dans les halls ou sur le périmètre du parc des expositions en phase d’exploitation (sauf dérogation des chefs de projet et sur autorisation de la direction Bâtiments et Préventions des Risques).','La sortie des véhicules doit se faire ½ heure avant l’ouverture au public.','Pour tout véhicule électrique, le stationnement pour recharge du véhicule se fait uniquement sur les Parkings P9, P3 et P5 VIP.']],
['Accès chariots de manutention','forklift',['Les chariots de manutention, nacelle et autres engins emprunteront les portes levantes uniquement si celles-ci sont levées.','La charge de chariots de manutention est autorisée uniquement dans les halls sprinklés, sous réserve de l’accord d’EUREXPO et dans le respect des consignes de recharge (balisage de l’engin en charge, chargeur adapté à la batterie…).']]
];
const HAB_TYPES=[['r486','CACES R486 – Nacelle (PEMP)','CACES R486'],['r489','CACES R489 – Chariot élévateur','CACES R489'],['r485','CACES R485 – Gerbeur','CACES R485'],['r482','CACES R482 – Engin de chantier','CACES R482'],['elec','Habilitation électrique','Hab. électrique'],['autre','Autre habilitation','']];
