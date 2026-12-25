# Les illustrations de « L'Âme des Dragons »

Dix **paquets** dessinent les mêmes sujets, chacun dans son style : cinq premiers, puis cinq de plus en plus steampunk. Le créateur choisit ensuite, sujet par sujet, dans la galerie du jeu (Réglages → Développement).

| Paquet | Nom affiché | Idée |
|---|---|---|
| `vitrail` | Vitrail | Verre coloré traversé par la lumière, plombs de laiton, rosaces d'horlogerie |
| `papier` | Papier découpé | Théâtre de papier : couches superposées, ombres portées douces, teintes d'aube |
| `encre` | Encre vive | Manga d'aventure : trait d'encre modulé, ombres en aplats, regards forts, énergie |
| `songe` | Songe étoilé | Peinture lumineuse sans contour : halos, constellations, orbites de rouages, aurore |
| `figurine` | Figurines | Petites figurines brillantes à grosse tête, volumes doux, lumière de studio |
| `affiche` | Belle Époque (1) | Affiche Art nouveau : longues courbes, aplats frais, auréoles de fleurs et de rouages |
| `aeronef` | Aéronefs (2) | Aventure en plein ciel : ombres franches, vent, dirigeables, tenues de pilotes |
| `vapeur` | Cité-vapeur (3) | Gouache sans contour : lumière dorée, vapeurs, cuivre, prothèses et tuyaux |
| `automate` | Automates (4) | Porcelaine et laiton ajouré : tous sont des automates à remontoir |
| `machine` | Grande Machine (5) | Plaques rivetées, pistons, fournaises et lampes : armures et engins colossaux |

L'ambiance commune : **fantasy et steampunk, l'imaginaire, le rêve, le dragon, le mystère — jamais sombre, jamais vieillot.** Des rouages, des montres à gousset, des tuyaux de cuivre, présents mais discrets.

## Un dessin = des calques nommés

Un paquet est un module `art/packs/<paquet>/index.mjs` :

```js
export default {
  id: "papier",
  // 512 × 512. opts = { skin, wounded, elite }
  heroes: { pierre: (opts) => calques, /* … les 8 héros et les 6 vétérans */ },
  troops: { fantassins: () => calques },            // 512 × 512
  foes: { troll: () => calques },                   // 640 × 640, fond transparent
  scenes: { ravin: () => calques },                 // 960 × 540
  frame: ({ band, tier }) => calques,               // 512 × 512, trou transparent au centre
  backdrop: () => calques,                          // 720 × 1440
};
```

`calques` = `[{ id, svg, defs? }, …]`, du fond vers l'avant. Noms des calques d'un personnage, dans cet ordre (on n'en met que d'utiles) :
`fond`, `aura`, `cape`, `corps`, `tenue`, `tete`, `cheveux`, `accessoire`, `arme`, `blessure`, `eclat`.

C'est ce qui permet les **apparences** : une saison, une boutique ou un équipement remplace un calque (la cape, l'arme) ou la palette, et le reste du dessin ne bouge pas. `skin` vaut `"base"` ou le nom d'une apparence déclarée dans `HERO_SKINS` (`art/subjects.mjs`). Les états aussi sortent du même dessin : `wounded` (blessé), `elite` (niveau élevé).

- Le calque `fond` est opaque et couvre tout. Sans lui, le dessin doit tenir seul, détouré : le jeu s'en sert dans les scènes de combat.
- Un héros détouré « sort de son cadre » : prolonge ce qui dépasse (hampe, marteau, cape) jusqu'à 40 unités hors du carré de 512. Le rendu découpe le bas par le rond et fond les bords tout seul.
- Un portrait est recadré **en rond** (rayon 256, centre 256;256) et souvent vu en petit (48 px). Le visage est au centre, vers 256;215, haut d'environ 200 unités ; la silhouette doit se reconnaître sans détail. Rien d'important dans les coins.
- Un adversaire est détouré, posé au sol vers y = 600, tourné vers la gauche.
- Un décor laisse le tiers bas plus calme (un titre s'y pose, sur un voile) et le centre libre (l'adversaire s'y tient).
- Un cadre est un anneau : trou transparent de rayon 212, matière de 212 à 246, ornements jusqu'à 256. Bandes : `intact`, `raye` (rayures, un éclat), `brise` (fissures nettes, une pièce manque), `grave` (éclats, morceaux de travers, lueur rouge). Rangs : `simple`, puis `orne` (aiguilles, dents de rouage, petite couronne de laiton). On doit distinguer les bandes à 64 px.
- Le fond d'écran (`backdrop`) passe DERRIÈRE toute l'interface : clair-obscur bleu crépuscule, calme, peu contrasté, texte clair lisible partout par-dessus. Un ciel, des nuages, un grand rouage à peine visible, un dragon lointain.
- Pas de texte dans les images. Pas de `<image>`, pas de police, pas de réseau. Tout est déterministe (pas de `Math.random` ni de date).

## Peindre

```
node scripts/render_art.mjs papier --only=heroes/pierre --sheet=/tmp/planche.png   # planche de contrôle
node scripts/render_art.mjs papier                                                 # écrit assets/art/papier/
node scripts/render_art.mjs --check                                                # rien ne manque ?
```

Google Chrome doit être installé (il dessine le SVG, sans fenêtre). Les images écrites et le registre `src/art/images.ts` sont versionnés : le jeu n'a pas besoin de cet outil.

**Des images venues d'ailleurs** (un illustrateur, par exemple) marchent aussi : il suffit de poser des fichiers `.webp` du même nom dans `assets/art/<paquet>/`, puis `node scripts/render_art.mjs --registry`.

## Les personnages

Le même personnage doit se reconnaître d'un paquet à l'autre. Les pages renvoient au livre.

**Pierre** (`pierre`, accent bleu pluie `#5FAEEA`, gouttes de pluie). Jeune charpentier, 25 ans, large d'épaules, bon regard, peau claire, cheveux bruns en bataille plaqués par le vent, barbe courte, yeux verts. Long marteau hérité, tablier et sangles de cuir, cape « à toute épreuve » bleu-gris. Il est toujours un peu mouillé. Une petite équerre ou un fil à plomb de laiton.
- `marteau` : plus massif, épaulière et gantelet de laiton riveté, énorme marteau à piston, cape courte. Force.
- `tempete` : cheveux soulevés, mèches blanches électriques, yeux qui brillent, éclairs autour de la main, le marteau devient un paratonnerre de cuivre ; cape en nuage d'orage. Magie.
- `batisseur` : redingote de maître d'œuvre, plans roulés, compas de laiton, casque ou lunettes relevées, petite bannière à l'emblème de la goutte ; posé, on a envie de le suivre. Meneur.

**La Chamane** (`chamane`, accent jaune éclair `#FFDD3C`). Jeune femme rousse, peau hâlée, yeux bruns, peintures claires sur les pommettes, tresses et perles, tenue de draps plissés, sauvage et mécano. Gant de cuivre à la main gauche, long fil de cuivre qui court jusqu'à la ceinture. Un petit totem.

**Le Prince** (`prince`, accent rouge guerre `#F2727A`). Jeune homme fin, peau claire, cheveux noirs, yeux noirs, demi-sourire, cape rouge très élégante, collier où pendent une clef, un engrenage et une boussole. Épée fine et longue, garde en demi-engrenage, deux tuyaux et des fioles.

**Aldric** (`mercenaire`, acier `#C6D0DE`). La cinquantaine, peau mate, cheveux gris courts, cicatrice au sourcil, barbe de trois jours, gorgerin d'acier cabossé, trois rubans de drapeaux différents, espadon à l'épaule. Las, solide, honnête.

**Ysaline** (`eclaireuse`, feuillage `#8FCF5F`). Vingt ans, peau brune, cheveux noirs courts et ondulés, capuche verte, plume, longue-vue de laiton, arc. Attentive, elle ne sourit pas.

**Le Champion** (`champion_nuit`, violet `#A88BFF`). On ne voit pas son visage : capuche profonde, masque lisse au croissant de lune, deux lueurs dorées pour les yeux, manteau de nuit piqué d'étoiles, lame courbe. Mystérieux, pas menaçant.

**Grands-Yeux** (`gnoll`, fauve `#EE9A4D`). Petit gnoll trapu (tête de hyène), pelage fauve tacheté, oreilles immenses dont une déchirée, d'énormes yeux ronds étonnés, massue cloutée trop grande, un jambon à la ceinture. Attachant et drôle.

**Faustine** (`apprentie`, rose étincelle `#F08FD0`). Dix-neuf ans, peau claire à taches de rousseur, cheveux châtains en chignon qui fume, sourcils roussis, grosses lunettes d'atelier sur le front, tablier brûlé, bâton de noisetier dont le bout fait des étincelles. Elle a toujours une excuse.

Les vétérans (survivants d'un bataillon, donc un peu plus âgés, tenue de troupe usée, un souvenir du bataillon) :
- **Hermance** (`veteran_porte_etendard`, `#E8B25A`) : la quarantaine, peau noire, cheveux ras, étendard déchiré sur l'épaule, plastron de fantassin.
- **Gaspard** (`veteran_bouclier`, `#9FB4C8`) : colosse chauve à moustache rousse, grand bouclier rond à neuf encoches.
- **Isaure** (`veteran_oeil_de_faucon`, `#7FD1C1`) : trente ans, cheveux blancs tressés, œil droit derrière une lunette de laiton à trois lentilles, arc.
- **Colin** (`veteran_braconnier`, `#B7A05A`) : maigre, malin, chapeau à plume cassée, collet et piège à mâchoires à la ceinture, foulard.
- **Octavie** (`veteran_horlogere`, `#D9A7FF`) : soixante ans, chignon gris, monocle, montres à gousset qui flottent autour d'elle.
- **Anselme** (`veteran_brumes`, `#9AD8E8`) : souffleur de verre, longue barbe tressée, fioles de brume, vapeur qui s'enroule autour de lui.

Les bataillons (trois ou quatre silhouettes serrées, lisibles en rond) : `fantassins` (boucliers ronds, épées, casques), `archers_chasseurs` (capuches, arcs, un chien possible), `mages` (apprentis, robes trop longues, bâtons étoilés).

**Blessé** (`wounded`) : le même personnage, bandage ou pansement, traits tirés, un œil mi-clos, couleurs un peu éteintes, tenue abîmée. Pas de sang, rien de cru.
**Élite** (`elite`) : le même, grandi : tenue plus belle, laiton et lumière, aura discrète, port de tête plus fier.

## Les adversaires

`gnolls` (bande de trois pillards hyènes), `golem` (golem de sable), `troll` (gros troll des montagnes, yeux gris énormes, mal réveillé, un toit de temple sur la tête), `soudards` (trois mercenaires d'employeur louche), `loups` (meute), `brume` (piste perdue : brume qui dessine des formes, empreintes), `chantier` (pierres et poutres d'un autel à relever, cordes, palan à rouages), `assassins` (deux encapuchonnés de la secte), `cerf` (grand cerf blanc, presque irréel), `cultistes` (cercle de fidèles autour d'une lueur verte), `baton` (bâton vivant qui avale les flammes), `statue` (statue voilée de la déesse de la nuit, plâtre qui se fend, or dessous), `ogres` (deux ogres), `grolls` (deux brutes des cavernes au nez énorme), `tempete` (tempête faite créature : nuage, vent, œil d'éclair), `incendie` (flammes vivantes sur des toits).

## Les décors

`ravin` (camp de tentes au bord d'un ravin), `sable` (dunes et vestiges), `ruines` (temple écroulé dans une plaine), `ville` (toits et cheminées au crépuscule, horloge), `clairiere` (cercle de pierres en forêt), `oasis` (point d'eau, palmiers), `temple_tempete` (vieux temple au bord d'une falaise, orage au loin), `montagnes` (cimes bleues, pluie), `temple_nuit` (nef immense, statues, lueurs d'or).
