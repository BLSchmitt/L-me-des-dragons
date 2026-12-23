# L'Âme des Dragons

Jeu mobile de gestion de héros, adapté d'un livre en cours d'écriture. On envoie un héros
en mission ; la mission dure un temps réel et continue application fermée ; une notification locale
prévient du retour ; le héros revient avec de l'expérience, de l'or et parfois un objet.

Portrait. Cible : **Android**, hors ligne ; une version web de démonstration existe (voir plus bas).
Expo SDK 58, React Native, TypeScript strict.

## Ce que contient le jeu après le Jalon 1

- **3 héros** : Pierre, la Chamane, le Prince. Un seul héros par mission ; un héros envoyé est
  indisponible jusqu'à ce que son résultat soit récupéré.
- **6 contrats**, tous ouverts dès le départ et rejouables. Les durées sont des durées de test.

  | Contrat | Lieu | Durée | Objet (une fois pour l'équipe) |
  |---|---|---|---|
  | Le camp des gnolls (choix d'approche) | La route des Messagers | 30 s | Armure de cuir |
  | Les golems de sable | Les plaines | 45 s | Dent de golem |
  | Le troll des ruines | RustaKuchek | 1 min | Totem de tempête |
  | Les assassins de la secte | Lunasplendida | 1 min 30 s | Poignard à fiole |
  | Rituel dans la clairière (choix, refus possible) | La clairière en creux | 2 min | Fiole de poison |
  | D'un point d'eau à l'autre | Le territoire du dragon voleur | 2 min | Relique du culte |

- **Issue tirée au lancement** : chance = puissance / (puissance + difficulté), entre 5 et 95 %.
  Réussite : XP, or, objet. Échec : un tiers de l'XP, ni or ni objet.
- **9 objets** (arme, armure, bijou) ; chaque héros a son inventaire et son équipement.
- **Onglet Histoire** : 7 chroniques de lieux. « Le pays de Pierre » se lit dès le départ ; les six
  autres affichent « ??? » et un indice, et se révèlent à la première réussite du contrat du lieu.
  Pastille « Nouveau » et point sur l'onglet tant qu'une chronique révélée n'a pas été ouverte.
- **Sauvegarde locale** automatique ; les sauvegardes des versions précédentes sont reprises.

Pas dans le jeu à ce stade : l'histoire de Pierre en chapitres, l'équilibrage final, les visuels
définitifs, la fiche Play Store. L'or s'accumule mais ne se dépense pas.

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

## Parcours de test

### Parcours officiel (environ une minute)

1. Onglet **Missions** → « Le camp des gnolls ».
2. Approche « Attaquer de nuit, pendant la tempête » → héros **Pierre** (83 % de réussite) →
   « Lancer la mission » (30 s). Au premier lancement, le jeu demande la permission de notification
   (Android seulement).
3. Fermer l'application, attendre la fin des 30 s, la rouvrir (avec Expo Go : rouvrir le projet
   depuis Expo Go, le serveur `npx expo start` tournant toujours ; manipulation non vérifiée sur
   téléphone).
4. Accueil → « À récupérer » → « Voir le résultat » : +20 XP, +5 pièces, « Armure de cuir » et
   « Nouvelle chronique : La route des Messagers ».
5. « Équiper » sur l'écran de résultat, ou plus tard : onglet **Héros** → Pierre → Inventaire →
   « Équiper ». La puissance de Pierre passe de 15 à 17.

En cas d'échec (17 % des cas) : 6 XP, ni or, ni objet, ni chronique. Le contrat se relance tout de suite.

### Parcours du Jalon 1 (moins de 5 minutes)

1. Onglet **Histoire** (il porte un point). Sur une partie neuve : « Chroniques 1 / 7 »,
   « Le pays de Pierre » avec la pastille « Nouveau », six lignes « ??? » avec leur indice. Ouvrir
   la chronique, revenir avec le bouton Retour d'Android : la pastille et le point ont disparu.
2. **Missions** → « Les golems de sable » (lieu « Les plaines », pastille « Objet ») → **Le Prince**
   (63 %) → « Lancer la mission » (45 s).
3. Au retour, récupérer le résultat : « Dent de golem » (Bijou · +3 Puissance) et
   « Nouvelle chronique : Les plaines ». En cas d'échec, relancer.
4. **Histoire** : le compteur a monté d'un cran, « Les plaines » porte « Nouveau » ; la lire.
5. Fermer puis rouvrir l'application : héros, or, objets, chroniques révélées et chroniques lues
   sont retrouvés.
6. Relancer le même contrat avec le Prince : le détail du contrat indique « Objet déjà obtenu »
   sous son nom, et le résultat affiche « Objet déjà obtenu : Dent de golem. »

Pour repartir de zéro : Accueil → Réglages → « Réinitialiser la partie ».

## Contrôles

```
npx tsc --noEmit
npx jest
npx expo-doctor@latest
CI=1 npx expo export --platform android --output-dir /tmp/lmd-export-check
CI=1 npx expo export --platform web
```

Au 24/12/2026, lot « Équipes » en cours : aucune erreur de type, 13 tests de `createGameStore.test.ts` restent à adapter à la sauvegarde v3 ; au lot précédent, expo-doctor 20/20,
exports Android et web réussis, APK construit. L'export Android se met hors du dépôt ; `dist/`
(export web) est ignoré par git.

## Organisation du code

- `src/game/` : moteur pur et testé (missions, progression, sauvegarde, validation du contenu).
- `src/data/` : contenu du jeu (héros, objets, contrats, chroniques, règles) et registre de ce qui
  s'écarte du livre (`invented.ts`).
- `src/state/` : état de l'application, sauvegarde, préférences ; `src/services/` : notifications.
- `src/screens/`, `src/components/`, `src/nav/`, `src/theme.ts` : interface.
- `scripts/make_icons.py` : génère les pictogrammes de `assets/ui/` et `assets/emblems/`.

Les tests (`src/**/*.test.ts`) tournent sous Node, sans React Native. Le dossier `doc/` est ignoré
par git et ne doit jamais être publié.
