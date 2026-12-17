# 🍷 JD-cercle

**Le party game des votes secrets, des tirages au sort et des révélations.**
De **2 à 12 joueurs**, sur un seul téléphone, dans une ambiance lounge sombre et festive ✨

---

## 🚀 Démarrage

```bash
npm install
npm run dev      # http://localhost:5173
```

```bash
npm run build    # typecheck strict + bundle de production (dist/)
npm run preview  # sert le build de production
```

> **Sur mobile :** le serveur démarre avec `host: true`, l'URL réseau locale
> (`http://192.168.x.x:5173`) est affichée dans le terminal. Ouvre-la sur le
> téléphone connecté au même Wi-Fi — l'app est **installable** sur l'écran
> d'accueil (PWA, manifest fourni).

---

## 🎮 Déroulé d'une manche

| Écran | Ce qui se passe |
|---|---|
| 🎲 **Tirage** | Les avatars défilent avec un projecteur qui ralentit puis se pose sur un joueur tiré au sort (flash + confetti + sonnerie). |
| 🔒 **Secret** | Le joueur désigné appuie sur **Prêt** : sa question secrète s'affiche **immédiatement**, en solo. |
| 👉 **Désignation** | Il revient au cercle et **pointe** un participant — la question reste cachée. |
| 🍷 **Choix** | La cible décide : **« Je découvre »** (elle finit son verre → la question s'affiche pour tous) ou **« Je refuse »** (elle passe son tour). |
| ✅ **Fin** | Le joueur actif clique sur **« Fin de la manche »** → nouveau tirage aléatoire. |

Le rail d'étapes en haut de chaque écran indique toujours où en est la manche.
Le tirage et la question évitent de rejouer la même paire que la manche précédente.
**Tirage équitable** : un joueur n'est jamais choisi plus de **3 fois** tant que
les autres ne l'ont pas été (les compteurs remis à zéro ensuite).

---

## ⚙️ Espace administrateur (easter egg)

1. Sur l'écran d'inscription, un **bouton « ? » discret** flotte en bas à droite.
2. Un **code PIN à 4 chiffres** est demandé (clavier numérique maison, secousse en cas d'erreur).

   ### 🔑 Code : `1357`
3. La **console d'administration** s'ouvre :
   - **Ajouter** une question personnalisée (jouable immédiatement) ;
   - **Supprimer** n'importe quelle question — *suppression en deux taps*
     (le bouton devient « Supprimer ? ») pour éviter les accidents 🗑️ ;
   - **Retour** fluide vers l'inscription.

Les questions ajoutées sont conservées en `localStorage` et intégrées au tirage
au sort comme les questions par défaut.

---

## 🛠️ Stack technique

| Élément | Choix |
|---|---|
| Build | **Vite 6** + **TypeScript** (mode strict, `noUnusedLocals`) |
| UI | **React 19** |
| Animations | **Framer Motion** (transitions d'écrans, ressorts, press-effects) |
| État | **Zustand** + persistance `localStorage` |
| Styles | **CSS maison** (design tokens, dark mode, glassmorphism) |
| Son | **Web Audio API** synthétisé (zéro fichier audio, commutable 🔊/🔇) |
| Haptique | Vibration mobile (`navigator.vibrate`), protégée |

**Aucune dépendance d'animation CSS lourde, aucun service externe :** le jeu
fonctionne hors-ligne une fois chargé.

### Structure

```
src/
├── App.tsx                  # coquille + transitions AnimatePresence
├── types.ts                 # Phase, Player, Question, limites (2–12)
├── store/useGameStore.ts    # machine à états du jeu + persistance
├── data/
│   ├── avatars.ts           # 12 avatars max (humains, animaux, joker) — usage unique
│   └── defaultQuestions.ts  # questions de base
├── lib/
│   ├── admin.ts             # code PIN
│   ├── sfx.ts               # moteur sonore Web Audio
│   ├── haptics.ts           # vibrations
│   └── id.ts                # identifiants uniques
├── components/
│   ├── ui/                  # Button, Modal, Avatar, StepRail
│   ├── TopBar.tsx           # marque, manche, son, quitter
│   ├── PinGate.tsx          # modale code PIN + pavé numérique
│   └── ConfettiBurst.tsx    # canvas de confetti (zéro dépendance)
├── screens/                 # 8 écrans du cycle de jeu
└── styles/global.css        # design system complet
```

---

## ✨ Détails d'ergonomie

- **Responsive de bout en bout** : colonne de 480 px sur téléphone, qui s'élargit
  automatiquement — 560 px dès 600 px de large, **700 px sur tablette** (page
  d'accueil et admin passent en **2 colonnes**), 960 px en paysage/desktop.
  Les blocs (grille de tirage, cartes, boutons) sont bornés et centrés pour ne
  jamais devenir interminables.
- **Paysage optimisé** : sous 560 px de haut tout se compacte (avatars
  réduits, panneau du vainqueur en bandeau horizontal, choix côte à côte) —
  les écrans de jeu tiennent **sans défiler** sur un téléphone en paysage.
- **Zones sûres** (`env(safe-area-inset-*)`), cibles tactiles ≥ 48 px,
  zoom iOS évité (inputs à 16 px), retours haptiques sur les actions clés.
- **`prefers-reduced-motion`** respecté (animations CSS et confetti désactivés).
- **Accessibilité** : rôles ARIA, `aria-live` sur le tirage, focus visible,
  navigation clavier, confirmation avant de quitter une partie.
- Le bouton **« ? »** ne dépend d'aucun état de jeu et n'existe **que** sur
  l'écran d'inscription ; son emplacement est décalé pour ne jamais recouvrir
  le bouton « Lancer la partie ».

---

## 📱 Application Android (APK)

L'app est empaquetée avec **Capacitor 9** : même code web, coquille native
Android (rotation libre, icône et splash générés).

```bash
npm run apk          # build web + sync + APK release signé
```

ou étape par étape :

```bash
npm run android:sync # build dist/ + copie dans android/
npm run android:apk  # gradle assembleRelease
```

**Sortie :** `android/app/build/outputs/apk/release/app-release.apk`
→ à transférer sur le téléphone et à installer (« Sources inconnues » à
autoriser une fois).

| Élément | Valeur |
|---|---|
| Package | `com.jdcercle.app` |
| Min SDK | 26 (Android 8.0+) |
| Signature | `android/jd-cercle.keystore` (alias `jd-cercle`) |
| Mot de passe keystore | `JD-Cercle-2026` — **à conserver** : toute mise à jour doit être signée avec la même clé |

> Les secrets de signature (`keystore.properties`, `*.keystore`) sont ignorés
> par Git. Pour régénérer les icônes après changement du logo :
> `npx sharp-cli -i public/icon.svg -o assets/icon.png resize 1024 1024` puis
> `npx @capacitor/assets generate --android --iconBackgroundColor "#0A0A14"`.
