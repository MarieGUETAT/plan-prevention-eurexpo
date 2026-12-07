# Plan de Prévention 2027 – Formulaire prestataire SEPEL EUREXPO

Formulaire en ligne qui guide les prestataires pas à pas et génère automatiquement le **Plan de Prévention 2027** au format PDF, avec la charte graphique du document officiel.

- Site statique dans `docs/` (sans serveur, sans base de données), publié par GitHub Pages.
- Les saisies restent dans le navigateur du prestataire ; seul le PDF final est transmis par e-mail à Eurexpo Lyon (voir ci-dessous).
- Fonctionne sur ordinateur, tablette et smartphone.

## Mettre le formulaire en ligne avec GitHub Pages

1. Créez un dépôt sur GitHub (bouton **New repository**), par exemple `pprv-2027`.
2. Déposez-y l'ensemble des fichiers de ce dossier (bouton **Add file → Upload files**, puis glisser-déposer), et validez avec **Commit changes**.
3. Dans le dépôt : **Settings → Pages**. Sous *Build and deployment*, choisissez **Source : Deploy from a branch**, branche **main**, dossier **/docs**, puis **Save**.
4. Après une à deux minutes, le formulaire est accessible à l'adresse :
   `https://<votre-compte>.github.io/pprv-2027/`
   C'est ce lien que vous envoyez aux prestataires.

> Sur un compte GitHub gratuit, GitHub Pages nécessite un dépôt **public** : le contenu du plan de prévention (y compris les numéros de téléphone qu'il contient) sera donc consultable par toute personne disposant du lien. Avec GitHub Team ou Enterprise, la page peut être restreinte.

Version en un seul fichier : `python outils/construire_app.py --autonome` produit `PPRV_2027_Eurexpo_formulaire.html`, à déposer sur n'importe quel hébergement web (site d'Eurexpo, intranet…) ; elle fonctionne aussi hors ligne.

## Envoi automatique des plans par e-mail

Au clic sur « Télécharger », le PDF est enregistré chez le prestataire **et** envoyé automatiquement à l'adresse définie dans `src/app.js` :

```js
const MAIL_TO='marie.guetat@gl-events.com';
```

L'envoi passe par le service gratuit [FormSubmit](https://formsubmit.co) (pièces jointes jusqu'à 10 Mo, non conservées par le service). Le formulaire n'annonce « transmis » qu'après confirmation (page `docs/merci.html`) ; sinon il demande au prestataire d'envoyer le PDF lui-même à cette adresse.

**Activation (une seule fois, avant de diffuser le lien)** : ouvrez `https://marieguetat.github.io/plan-prevention-eurexpo/#activation`, cliquez sur « Envoyer un e-mail de test », puis sur le lien de confirmation reçu de FormSubmit. Tant que l'adresse n'est pas confirmée, les PDF envoyés sont perdus. Après activation, FormSubmit propose un alias aléatoire à mettre dans `MAIL_TO` à la place de l'adresse (pour qu'elle n'apparaisse pas dans le code de la page).

Pour changer d'adresse, modifiez `MAIL_TO`, reconstruisez le site (`python outils/construire_app.py`) et refaites l'activation.

## Mettre à jour le document Word

Le PDF généré est construit à partir du Word officiel (`modele/`). Après une modification du Word :

```bash
pip install -r requirements.txt
python -m playwright install chromium      # une seule fois
# LibreOffice doit être installé (commande soffice)

# 1. Remplacer modele/PPRV_2027_Eurexpo_VF_-_Prestataire.docx par la nouvelle version
# 2. Reconstruire le modèle PDF et relever les positions des zones à remplir
python outils/construire_modele.py modele/PPRV_2027_Eurexpo_VF_-_Prestataire.docx
# 3. Reconstruire le site (docs/)
python outils/construire_app.py
```

Le script contrôle l'absence de page blanche et affiche le nombre de risques trouvés dans le tableau de la partie 4.
**Si vous ajoutez, retirez ou renommez un risque**, mettez aussi à jour la liste `RISKS` dans `src/data.js` (libellé, nature, mesures, pictogramme), dans le même ordre que le tableau du Word. La console du navigateur signale toute différence de nombre.

Les annexes 4 et 5 (modèles à compléter à la main) sont mises en page séparément pour tenir chacune sur une page : leur texte se modifie dans `modele/annexes_4_5.html`.

## Structure

| Dossier / fichier | Rôle |
|---|---|
| `docs/` | Le site publié : `index.html`, bibliothèques `lib/`, `modele.pdf`, `merci.html` (confirmation d'envoi) |
| `src/app.js` | Parcours, validations, signature, aperçu, téléchargement et envoi par e-mail |
| `src/data.js` | Risques de la partie 4, zones 3.2/3.3, pictogrammes |
| `src/pdfgen.js` | Remplissage du PDF à partir du modèle |
| `src/shell.html` | Mise en page et styles du formulaire |
| `src/layout.json` | Positions des zones à remplir (générées automatiquement) |
| `src/assets/template.pdf` | Modèle PDF issu du Word (généré) |
| `src/vendor/` | Bibliothèques PDF (pdf-lib, fontkit, pdf.js) intégrées au fichier final |
| `modele/` | Word officiel et mise en page des annexes 4 et 5 |
| `outils/` | Scripts de construction |

## Signature électronique

Signature électronique simple (règlement eIDAS, art. 25 ; Code civil, art. 1366-1367). Le PDF se termine par un certificat qui contient l'identité et l'e-mail du signataire, l'horodatage de chaque attestation et de chaque signature, et une empreinte SHA-256 des données saisies et des pièces jointes.
