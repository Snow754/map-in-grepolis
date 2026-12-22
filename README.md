# Map in Grepolis

Script JavaScript qui crée une carte interactive des villes, joueurs, alliances et temples à partir d'une note Grepolis.

## Installation

Le code complet se trouve dans [`mapInGrepo_Tampermonkey.user.js`](mapInGrepo_Tampermonkey.user.js). Choisis l'une des deux méthodes suivantes.

### Méthode 1 — Lancer le script depuis la console

1. Ouvre Grepolis dans le navigateur et entre dans ton monde.
2. Ouvre les outils de développement (`F12`), puis l'onglet **Console**.
3. Copie tout le contenu de [`mapInGrepo_Tampermonkey.user.js`](mapInGrepo_Tampermonkey.user.js), colle-le dans la console et exécute-le.

Cette méthode est temporaire : le script ne sera pas conservé après le rechargement de la page. Il faudra le coller et l'exécuter à nouveau dans chaque page où tu veux l'utiliser. Si le navigateur bloque le collage, suis les instructions affichées dans la console.

### Méthode 2 — Installer le script avec Tampermonkey (recommandée)

Installe d'abord l'extension [Tampermonkey depuis son site officiel](https://www.tampermonkey.net/), puis suis les trois étapes :

1. Ouvre le tableau de bord Tampermonkey et clique sur le bouton **+** pour créer un nouveau script.

   ![Étape 1 : créer un nouveau script Tampermonkey](image/TamperMonkey/Etape%201.png)

2. Remplace le modèle de code par tout le contenu de [`mapInGrepo_Tampermonkey.user.js`](mapInGrepo_Tampermonkey.user.js), puis enregistre avec `Ctrl+S`.

   ![Étape 2 : ajouter le code et l'enregistrer](image/TamperMonkey/Etape%202.png)

3. Vérifie que **Map in Grepolis** apparaît dans la liste des scripts installés et qu'il est activé. Ouvre ensuite Grepolis et recharge la page.

   ![Étape 3 : script installé et activé](image/TamperMonkey/Etape%203.png)

## Tutoriel

### Étape 1 — Ouvrir les notes

Dans Grepolis, ouvre la fenêtre des notes avec l'icône indiquée.

![Étape 1 : ouvrir les notes](image/tuto/Etape%201.png)

### Étape 2 — Créer une note de carte

Crée une nouvelle note et donne-lui un nom qui commence par `map`, par exemple `map`, `map mes villes` ou `Map Olympus`. Le nom est insensible aux majuscules et minuscules, mais `map` doit être au début du titre.

![Étape 2 : créer une note nommée Map](image/tuto/Etape%202.png)

### Étape 3 — Ouvrir la carte

Sélectionne l'onglet de cette note. Le bouton **Créer la carte** apparaît en bas de la fenêtre des notes. Clique dessus pour afficher la carte.

![Étape 3 : cliquer sur Créer la carte](image/tuto/Etape%203.png)

### Étape 4 — Ajouter des joueurs, alliances et villes

Dans le texte de la note, regroupe les liens BBCode du jeu dans des blocs de couleur. Insère les joueurs, alliances et villes avec les outils de liens de l'éditeur de notes : taper simplement leur nom en texte brut ne suffit pas.

Exemple de structure (remplace chaque indication par le lien BBCode correspondant) :

```text
yellow{
  [lien BBCode d'un joueur]
}

blue{
  [lien BBCode d'une alliance]
  [lien BBCode d'une ville]
}
```

Le nom du bloc (`yellow`, `blue`, `red`, `green`, `orange`, `purple`, `pink`, `cyan`, `white`, `black`, `grey` ou `gray`) détermine la couleur des marqueurs. Les villes des joueurs de l'alliance sont ajoutées automatiquement.

![Étape 4 : exemple de note avec joueurs et alliances](image/tuto/Etape%204.png)

### Étape 5 — Interagir avec une ville

Clique sur un marqueur de ville pour ouvrir la ville dans Grepolis et accéder à ses actions. Tu peux zoomer avec les boutons `+` et `−` ou la molette de la souris, réinitialiser le zoom et déplacer la carte par glisser-déposer.

![Étape 5 : interaction avec une ville sur la carte](image/tuto/Etape%205.png)

### Étape 6 — Régler les villes fantômes et toutes les villes

Ajoute un bloc `param` au début de la note pour régler l'affichage :

```text
param{
  AllTowns = true
  ViewVF = true
  TownsSize = 1.15
  showLegend = true
}
```

- `AllTowns = true` affiche aussi les villes qui ne sont pas explicitement sélectionnées.
- `ViewVF = true` affiche les villes fantômes (VF).
- `TownsSize` règle la taille des marqueurs de ville; les marqueurs de temple sont deux fois plus grands.
- `showLegend = false` masque la légende.

Quand `AllTowns = true`, utilise la case « Reste des villes » dans la légende pour les masquer ou les réafficher.

![Étape 6 : paramètres AllTowns et ViewVF](image/tuto/Etape%206.png)

## Autres exemples

### Note vide : afficher toutes les villes

Une note dont le titre commence par `map` peut rester vide : la carte affiche alors automatiquement toutes les villes normales du monde. Les villes fantômes restent contrôlées par `ViewVF`.

![Carte produite à partir d'une note vide](image/Map%20note%20vide.png)

### Monde Olympus : afficher les temples

Pour afficher les temples, ajoute leurs liens BBCode dans un bloc de couleur. Pour les voir tous, ajoute un lien vers chaque temple voulu : le script affiche les temples présents dans la note, il ne les ajoute pas automatiquement.

`LegendName` permet de regrouper les marqueurs sous un nom unique dans la légende :

```text
pink{
  LegendName = "Temples"
  [lien BBCode du temple Naxos]
  [lien BBCode du temple Same]
  [lien BBCode des autres temples]
}
```

![Exemple de note avec des liens vers les temples](image/Exemple%20temple.png)

### Exemple : spécialisation des villes

Utilise des blocs de couleurs distincts pour classer les villes par rôle. Ici, les villes de défense sont bleues et les villes `OT` orange. Remplace les indications par les liens BBCode des villes de ta note :

```text
param{
  AllTowns = false
  ViewVF = false
  TownsSize = 6
}

blue{
  LegendName = "Def"
  [liens BBCode des villes de défense]
}

orange{
  LegendName = "OT"
  [liens BBCode des villes OT]
}
```

![Exemple de carte avec spécialisation des villes](image/Exemple%20visualisation%20de%20spe%20de%20ville.png)

## Paramètres

| Paramètre | Valeur par défaut | Description |
| --- | --- | --- |
| `AllTowns` | `false` | Affiche aussi les villes qui ne sont pas explicitement sélectionnées. Une note sans sélection affiche toutes les villes normales. |
| `ViewVF` | `false` | Affiche les villes fantômes. |
| `TownsSize` | `1.15` | Taille des marqueurs de ville. Les temples sont deux fois plus grands. |
| `showLegend` | `true` | Affiche ou masque la légende. |

Dans un bloc de couleur, `LegendName = "Nom"` regroupe les entrées de cette couleur sous un seul nom dans la légende.

## Carte

- La carte couvre les mers de la 22 à la 77.
- Les marqueurs de joueurs, alliances, villes et temples reprennent les liens et profils du jeu.
- Les noms des secteurs gardent une taille lisible pendant le zoom.
- Les données du monde doivent être disponibles dans la session Grepolis.

## Crédits

- [GrepolisMap](https://github.com/Turun/GrepolisMap) — données de décalage des emplacements de ville adaptées depuis [`offset_data.rs`](https://github.com/Turun/GrepolisMap/blob/master/src/model/offset_data.rs). Ce projet est sous licence MIT; la notice de copyright et de licence est conservée dans le script.
- [Grepolis](https://www.grepolis.com/) — jeu et données du monde utilisés par la carte.
- [Tampermonkey](https://www.tampermonkey.net/) — gestionnaire utilisé pour installer et exécuter la version userscript.

Le script n'utilise pas d'autre bibliothèque JavaScript externe.
