# Orbitalweb — site vitrine

Site statique en une page : HTML, CSS et JavaScript, sans build ni dépendance.
Trois langues (français, espagnol, anglais) avec détection automatique.

```
orbitalweb/
├── index.html              tout le contenu de la page
├── assets/
│   ├── css/style.css       styles, tokens de design, responsive
│   ├── js/i18n.js          les trois dictionnaires (fr / es / en)
│   ├── js/main.js          orbites, navigation, formulaire
│   └── img/*.svg           les cinq illustrations
└── _section-tarifs.html.bak   section « Tarifs » retirée, à recoller si besoin
```

## Lancer le site en local

```bash
python3 -m http.server 4321 --directory /Users/knzo/Desktop/orbitalweb
```

Puis ouvrir <http://localhost:4321>. Un simple double-clic sur `index.html`
fonctionne aussi.

## Mettre en ligne

Le site est entièrement statique : déposez le dossier tel quel sur Netlify,
Vercel, Cloudflare Pages, GitHub Pages ou n'importe quel hébergeur mutualisé.
Rien à compiler.

## Les langues

Le français est écrit en dur dans `index.html` : si le JavaScript ne se charge
pas, la page reste lisible. `assets/js/i18n.js` contient les trois
dictionnaires et `main.js` remplace les textes marqués `data-i18n`.

À l'arrivée d'un visiteur :

1. si une langue a déjà été choisie, elle est réutilisée (localStorage) ;
2. sinon la langue du navigateur décide, entre `fr`, `es` et `en` ;
3. pour toute autre langue, l'anglais s'affiche.

Le sélecteur FR / ES / EN de la barre de navigation force le choix.

**Pour modifier un texte**, changez-le à la fois dans `index.html` (version
française) et dans les trois blocs de `i18n.js`. Les clés doivent rester
identiques des deux côtés.

## Le formulaire de contact

Par défaut, `FORM_ENDPOINT` en haut de `main.js` est vide : le formulaire
ouvre le logiciel de messagerie du visiteur avec la demande déjà écrite.
Rien n'est envoyé sans son action.

Pour recevoir les demandes directement, créez un point d'entrée chez Formspree,
Basin, Resend ou votre propre serveur, puis renseignez son adresse :

```js
var FORM_ENDPOINT = 'https://formspree.io/f/VOTRE_ID';
```

Les données partent en JSON (`name`, `email`, `company`, `type`, `budget`,
`message`, `lang`).

## À remplacer avant la mise en ligne

Le site est livré avec du contenu de démonstration. Ces éléments sont
**inventés** et doivent être remplacés par vos vraies informations :

| Où | Quoi |
| --- | --- |
| Section « Réalisations » | Les 4 projets et leurs illustrations SVG |
| Section « Avis » | Les 5 témoignages (`avis.q1` à `avis.q5` dans `i18n.js`) |
| Bandeau chiffré (section Méthode) | 48 projets, 14 jours, 98 %, 6 ans — voir `data-count` dans `index.html` |
| Contact et pied de page | `contact@orbitalweb.fr`, `+504 0000 0000` |
| Pied de page | Les liens « Mentions légales » et « Confidentialité » pointent sur `#` |

Publier des témoignages ou des références clients qui n'existent pas est
trompeur pour vos visiteurs, et interdit par la publicité mensongère dans la
plupart des pays. Remplacez-les par de vrais retours, ou retirez la section :
supprimez le bloc `<!-- ══ TESTIMONIALS ══ -->` de `index.html` et le lien
« Avis » de la barre de navigation.

## Remettre la section « Tarifs »

Elle a été retirée du site. Pour la remettre, recollez le contenu de
`_section-tarifs.html.bak` dans `index.html`, juste avant le commentaire
`<!-- ══ TESTIMONIALS ══ -->`. Les styles correspondants sont toujours dans
`style.css`.

## Le système de design

Tout se règle depuis les variables en haut de `style.css` :

| Variable | Valeur | Rôle |
| --- | --- | --- |
| `--void` | `#0B1020` | bleu nuit : texte et sections sombres |
| `--paper` | `#F2F2EE` | fond de page |
| `--ignition` | `#FF5A1F` | boutons d'action et accents |
| `--plasma` | `#6E56F8` | accents secondaires |
| `--line` | `#DFDDD5` | filets et bordures |

Typographies (Google Fonts) : **Bricolage Grotesque** pour les titres,
**Instrument Sans** pour le texte courant, **Martian Mono** pour les étiquettes
et les chiffres.

L'élément signature est le système orbital du haut de page : quatre satellites
tournent sur deux ellipses autour du titre. Les réglages sont dans le tableau
`ORBITS` de `main.js` (rayons, inclinaison, vitesse). Quand un satellite passe
derrière le titre, il s'estompe pour ne pas gêner la lecture. Sous 820 px de
large, les orbites laissent place à une grille de quatre pastilles.

## Accessibilité

- Navigation au clavier avec contour de focus visible.
- Lien « Aller au contenu » en tête de page.
- La FAQ utilise `<details>` : elle fonctionne sans JavaScript.
- `prefers-reduced-motion` arrête les orbites, les bandeaux défilants et les
  apparitions au défilement.
- Les illustrations portent un texte alternatif décrivant ce qu'elles montrent.
