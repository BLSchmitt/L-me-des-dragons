# L'Âme des Dragons

Jeu mobile de gestion de héros, adapté d'un livre en cours d'écriture. On envoie un héros
en mission ; la mission dure un temps réel et continue application fermée ; une notification locale
prévient du retour ; le héros revient avec de l'expérience, de l'or et parfois un objet.

Portrait. Cible : **Android**, hors ligne ; une version web de démonstration existe (voir plus bas).
Expo SDK 58, React Native, TypeScript strict.

## Ce que contient le jeu

- **Un héros au départ** : Pierre. La Chamane et le Prince sont annoncés (« bientôt »). Cinq
  **compagnons** se rencontrent en mission : à la fin, on accueille le compagnon (le choix lui donne aussi
  des points) ou on le refuse contre autre chose. Ce choix est définitif.
- **Quatre caractéristiques** : Force, Agilité, Magie, Meneur. Chaque mission en demande une ou deux, dans des
  proportions affichées. Elles montent avec le niveau (7 au plus), l'équipement, le don de la rencontre et,
  pour Pierre, ses serments. Le meilleur Meneur de l'équipe
  renforce les bataillons ; sur une mission de Meneur, ils servent avec leur meilleure caractéristique.
  Quatre capacités par héros, apprises aux niveaux 1, 3, 5 et 7.
- **Serments** : trois fois dans l'histoire (avant les chapitres 3, 5 et 7), Pierre doit choisir. Chaque choix
  est définitif, le pousse vers une **voie** (le marteau, la tempête, le bâtisseur), et change ses points, ses
  capacités, son apparence, la suite des textes et certaines approches. On peut mélanger les voies ; deux
  serments sur la même donnent un objet qui n'existe pas autrement.
- **Points de vie** : un héros ne meurt jamais ; sous 40 %, il se repose. Un échec blesse beaucoup plus
  qu'une réussite. Le cadre du portrait s'abîme avec la vie. On guérit avec le temps, ou avec une **potion**
  payée en or, qui soigne peu à peu : le héros reste au camp pendant ce temps.
- **Bataillons** recrutés avec l'or commun (fantassins, archers-chasseurs, apprentis mages), chacun
  débloqué par une mission secondaire : ils ne partent qu'avec un héros, gagnent de l'expérience, subissent
  des pertes, fusionnent. Nombre limité par type ; la limite s'agrandit contre de l'or.
- **Du bataillon au héros** : un bataillon de niveau 6 peut disparaître pour qu'un de ses soldats devienne un
  héros à part entière. Deux vétérans possibles par type, tirés au sort.
- **Inventaire commun** à tous les héros ; quelques objets sont réservés à l'un d'eux.
- **Consommables**, utilisés pour une seule mission.
- **Missions secondaires**, du niveau 1 au niveau 7, ouvertes peu à peu par l'histoire. La plupart sont
  **uniques** : réussies une fois, elles disparaissent ; ratées, elles se retentent. Les camps de gnolls, les
  golems de sable et « Un millier d'autels » se refont à volonté.
- **Approches** : souvent plusieurs façons de faire la même mission, avec chacune ses caractéristiques, sa
  durée, ses risques et parfois ses récompenses. La plus prudente demande plus d'agilité et moins de force,
  blesse moins et dure plus longtemps. De 25 secondes à quelques minutes (durées de test).
- **Mission sur une seule page** : adversaires, durée, coffre, chance de réussite, équipe, choix. On
  glisse les héros, les bataillons et les objets dans les ronds, ou on les touche.
- **Coffres** : vert, bleu, violet ou or selon la meilleure récompense (objet, sinon or). Avant de
  partir, un appui montre le contenu exact.
- **Fin de mission** : une courte scène montre l'équipe face à l'adversaire de la mission, puis le coffre :
  barré d'une croix rouge, ou triomphe et coche verte. On la passe d'un appui ; elle se coupe dans les Réglages.
- **Dix styles d'illustrations** au choix : cinq premiers (vitrail, papier découpé, encre vive, songe étoilé,
  figurines), puis cinq de plus en plus steampunk (Belle Époque, Aéronefs, Cité-vapeur, Automates, Grande Machine) :
  Réglages → « Illustrations » les compare sur tous les personnages, adversaires et décors, avec leurs états.
- **Issue tirée au lancement** : chance = puissance de l'équipe / (puissance + difficulté), entre 5 et
  95 %. Échec : un tiers de l'XP, ni or ni objet, des blessés et des pertes.
- **L'histoire de Pierre**, « Le marteau et la pierre » : 7 chapitres à la suite. Trois d'entre eux
  attendent aussi une mission secondaire.
- **Onglet Histoire** : « Récit » (les chapitres, relisibles une fois terminés) et « Chroniques »
  (des pages révélées par les missions et les niveaux) ; on les lit au retour de mission ou plus tard.
- **Sons** : de courts bruitages, générés par `scripts/make_sounds.py`. Ils se coupent dans les Réglages.
- **Sauvegarde locale** automatique, format v4 (clé `lmd_save_v4`). Les parties des formats v1 à v3 ne sont
  pas reprises : le jeu ne les lit pas et ne les efface pas. Une sauvegarde illisible ou réparée est d'abord
  copiée sous `lmd_save_corrupt`.

Ce qui ne vient pas du livre (chiffres, bataillons, consommables, raretés) est consigné dans
`src/data/invented.ts`.

## Tester sur un téléphone Android

Sur l'ordinateur, à la racine du dépôt :

```
npm install
npx expo start
```

Sur le téléphone : installer **Expo Go** depuis le Play Store, puis scanner le QR code affiché dans
le terminal (téléphone et ordinateur sur le même réseau Wi-Fi).

Le projet est en Expo SDK 58 : il faut une version d'Expo Go qui ouvre les projets SDK 58 (non
vérifié sur un téléphone Android). Si Expo Go refuse le projet, passer par un build EAS du profil
`preview` (APK, profil déclaré dans `eas.json`).

### Construire un APK sur l'ordinateur

Sans compte Expo, avec un JDK 17 et le SDK Android installés :

```
npx expo prebuild --platform android --no-install
cd android
./gradlew assembleRelease -PreactNativeArchitectures=arm64-v8a
```

L'APK sort dans `android/app/build/outputs/apk/release/app-release.apk` (environ 22 Mo). Le dossier
`android/` est généré : `.gitignore` l'écarte du dépôt. Cet APK est signé avec la clé de test du gabarit
Android, la même pour tout le monde : il sert à essayer le jeu, pas à le publier. Un APK signé avec
une autre clé (build EAS, Play Store) ne s'installe pas par-dessus : il faut d'abord désinstaller,
ce qui efface la partie.

Un APK construit ainsi a été installé sur un Pixel 7a. Le reste du jeu est vérifié par les contrôles
ci-dessous (types, tests automatiques, export du bundle Android) et dans un navigateur au format téléphone.

## Version web

Le même code s'exporte en site statique, publié sur Netlify : <https://ame-des-dragons.netlify.app>.
C'est une démonstration dans un navigateur ; la cible du jeu reste Android.

```
npx expo export --platform web
```

Le site sort dans `dist/` ; `netlify.toml` donne à Netlify cette commande et ce dossier.

Ce qui change par rapport à l'application Android :

- **pas de notification à la fin d'une mission** : un navigateur ne sait pas en programmer une pour
  plus tard. Les missions se terminent quand même page fermée ; l'écran Réglages le dit ;
- la partie est enregistrée dans le navigateur, séparément de celle de l'application ; effacer les
  données de navigation l'efface ;
- il faut du réseau pour ouvrir la page ;
- le bouton Retour du navigateur ferme la feuille ouverte, sinon recule d'un écran, comme celui d'Android ;
- sur un écran d'ordinateur, le jeu reste une colonne de la largeur d'un téléphone.

## Parcours de test (deux minutes)

1. Choisir **Pierre**. **Missions** → « Le camp des gnolls ». Toucher le coffre : de l'or, de l'XP et
   « Armure de cuir ».
2. Choisir « Attaquer de front », glisser **Pierre** dans le grand rond, puis « Lancer ». Sur Android, le
   premier lancement demande la permission de notification.
3. Fermer l'application, attendre 25 s, la rouvrir : **Accueil** → « Ouvrir le coffre ».
4. Coche verte : toucher le coffre, équiper l'armure, lire la page « La route des Messagers » ou la
   garder pour l'onglet **Histoire**. Croix rouge : un peu d'expérience, des blessés ; « Réessayer ».
5. **Héros** : glisser un objet de l'inventaire commun sur le héros ; toucher un rond pour le détail.
6. Réussir « Des épées sans solde » débloque les fantassins. **Camp** : « + » recrute un bataillon ; glisser
   un bataillon sur un autre du même type les fusionne.
7. Le chapitre 2 ouvre « Le pont à péage » : au bout, la première rencontre.

Pour repartir de zéro : Accueil → Réglages → « Réinitialiser la partie ».

**Outils de développement** (Réglages, section « Développement ») : « Missions 10× plus courtes », pour les
prochains départs ; « Tout au maximum » donne héros, objets, bataillons et histoire, et toute mission devient
relançable. Cela remplace la progression ; seule une remise à zéro revient en arrière. La
section disparaît avec `DEV_TOOLS` à `false` (`src/devTools.ts`).

## Contrôles

```
npx tsc --noEmit
npx jest
npx expo-doctor@latest
CI=1 npx expo export --platform android --output-dir /tmp/lmd-export-check
CI=1 npx expo export --platform web
```

L'export Android se met hors du dépôt ; `dist/` (export web) est ignoré par git.

## Organisation du code

- `src/game/` : moteur pur et testé (missions, progression, sauvegarde, validation du contenu).
- `src/data/` : contenu du jeu (héros, rencontres, objets, missions, chroniques) et registre de ce qui
  s'écarte du livre (`invented.ts`). **Tout l'équilibrage est dans `balance.ts`** : règles, points des objets,
  difficulté, XP, or et durée des missions, approches, capacités.
- `src/state/` : état de l'application, sauvegarde, préférences ; `src/services/` : notifications et sons.
- `src/screens/`, `src/components/`, `src/nav/`, `src/theme.ts` : interface.
- `src/art/` : catalogue des illustrations (qui est dessiné, dans quel style, quel état, quelle apparence) et
  choix de l'image à afficher. `images.ts` est généré.
- `art/packs/<style>/` : les dessins, écrits en SVG par calques (corps, visage, tenue, accessoires, cadre).
  `node scripts/render_art.mjs` les transforme en images dans `assets/art/` (il faut Chrome) ; `--check` vérifie
  qu'il n'en manque aucune, `--registry` refait `images.ts`. Pour ajouter une apparence à un héros (saison, boutique,
  équipement), suivre l'en-tête de `src/art/catalog.ts` ; le format des dessins est dans `art/README.md`.
- `scripts/` : `make_icons.py`, `make_scenes.py`, `make_chests.py` et `make_sounds.py` génèrent les
  pictogrammes, les décors, les coffres et les sons d'`assets/` ; `--check` vérifie qu'ils sont à jour.
  `make_decor.mjs` dessine les rouages et la montre de l'interface.

Les tests (`src/**/*.test.ts`) tournent sous Node, sans React Native. Le dossier `doc/` (le livre
et les notes de conception) est suivi par git et public, comme le reste du dépôt : n'y mets rien de privé.
