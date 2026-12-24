# L'Âme des Dragons

Jeu mobile de gestion de héros, adapté d'un livre en cours d'écriture. On envoie un héros
en mission ; la mission dure un temps réel et continue application fermée ; une notification locale
prévient du retour ; le héros revient avec de l'expérience, de l'or et parfois un objet.

Portrait. Cible : **Android**, hors ligne ; une version web de démonstration existe (voir plus bas).
Expo SDK 58, React Native, TypeScript strict.

## Ce que contient le jeu

- **3 héros** : Pierre, la Chamane, le Prince. Points de vie, niveau, équipement (arme, armure,
  bijou), capacités. Un héros ne meurt jamais : sous la moitié de ses points de vie, il se repose.
- **Bataillons** achetés avec l'or commun (fantassins, archers-chasseurs, apprentis mages) : ils ne
  partent qu'avec un héros, gagnent de l'expérience, subissent des pertes, fusionnent. Nombre limité
  par type ; la limite s'agrandit contre de l'or.
- **Inventaire commun** à tous les héros ; quelques objets sont réservés à l'un d'eux.
- **Consommables**, utilisés pour une seule mission.
- **6 contrats** rejouables dès le départ. Les durées sont des durées de test.

  | Contrat | Lieu | Durée | Objet (une fois) |
  |---|---|---|---|
  | Le camp des gnolls (choix d'approche) | La route des Messagers | 30 s | Armure de cuir |
  | Les golems de sable | Les plaines | 45 s | Dent de golem |
  | Le troll des ruines | RustaKuchek | 1 min | Totem de tempête |
  | Les assassins de la secte | Lunasplendida | 1 min 30 s | Poignard à fiole |
  | Rituel dans la clairière (choix, refus possible) | La clairière en creux | 2 min | Fiole de poison |
  | D'un point d'eau à l'autre | Le territoire du dragon voleur | 2 min | Relique du culte |

- **Mission sur une seule page** : adversaires, durée, coffre, chance de réussite, équipe, choix. On
  glisse les héros, les bataillons et les objets dans les ronds, ou on les touche.
- **Coffres** : vert, bleu, violet ou or selon la meilleure récompense (objet, sinon or). Avant de
  partir, un appui montre le contenu exact. Au retour : coche verte ou croix rouge, puis ouverture du
  coffre. L'animation se coupe dans les Réglages.
- **Issue tirée au lancement** : chance = puissance de l'équipe / (puissance + difficulté), entre 5 et
  95 %. Échec : un tiers de l'XP, ni or ni objet, des blessés et des pertes.
- **L'histoire de Pierre**, « Le marteau et la pierre » : 7 chapitres à la suite. Trois d'entre eux
  attendent aussi un contrat, dont « Un millier d'autels », que l'histoire ouvre.
- **Onglet Histoire** : « Récit » (les chapitres, relisibles une fois terminés) et « Chroniques »
  (35 pages, révélées par les missions et les niveaux) ; on les lit au retour de mission ou plus tard.
- **Sauvegarde locale** automatique ; les sauvegardes des versions précédentes sont reprises.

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

**Rien n'a encore été exécuté sur un appareil Android.** Le jeu est vérifié par les contrôles
ci-dessous (types, tests automatiques, export du bundle Android, construction de l'APK), pas encore
sur un vrai téléphone.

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
- le bouton Retour du navigateur recule d'un écran, comme le bouton Retour d'Android ;
- sur un écran d'ordinateur, le jeu reste une colonne de la largeur d'un téléphone.

## Parcours de test (deux minutes)

1. **Missions** → « Le camp des gnolls ». Toucher le coffre : +5 pièces, +20 XP, « Armure de cuir ».
2. Choisir « Attaquer de nuit », glisser **Pierre** et **la Chamane** dans les grands ronds, puis
   « Lancer ». Sur Android, le premier lancement demande la permission de notification.
3. Fermer l'application, attendre 30 s, la rouvrir : **Accueil** → « Ouvrir le coffre ».
4. Coche verte : toucher le coffre, équiper l'armure, lire la page « La route des Messagers » ou la
   garder pour l'onglet **Histoire**. Croix rouge : un peu d'expérience, des blessés ; « Réessayer ».
5. **Héros** : glisser un objet de l'inventaire commun sur le héros ; toucher un rond pour le détail.
6. **Camp** : « + » recrute un bataillon ; glisser un bataillon sur un autre du même type les fusionne.

Pour repartir de zéro : Accueil → Réglages → « Réinitialiser la partie ».

## Contrôles

```
npx tsc --noEmit
npx jest
npx expo-doctor@latest
CI=1 npx expo export --platform android --output-dir /tmp/lmd-export-check
CI=1 npx expo export --platform web
```

Au 24/12/2026 : aucune erreur de type, 1 282 tests réussis, exports Android et web réussis.
L'export Android se met hors du dépôt ; `dist/` (export web) est ignoré par git.

## Organisation du code

- `src/game/` : moteur pur et testé (missions, progression, sauvegarde, validation du contenu).
- `src/data/` : contenu du jeu (héros, objets, contrats, chroniques, règles) et registre de ce qui
  s'écarte du livre (`invented.ts`).
- `src/state/` : état de l'application, sauvegarde, préférences ; `src/services/` : notifications.
- `src/screens/`, `src/components/`, `src/nav/`, `src/theme.ts` : interface.
- `scripts/` : `make_icons.py`, `make_scenes.py` et `make_chests.py` génèrent les pictogrammes, les décors
  et les coffres d'`assets/` ; `--check` vérifie qu'ils sont à jour.

Les tests (`src/**/*.test.ts`) tournent sous Node, sans React Native. Le dossier `doc/` est ignoré
par git et ne doit jamais être publié.
