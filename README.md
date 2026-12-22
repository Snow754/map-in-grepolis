# Map in Grepolis

Script JavaScript qui crée une carte interactive des villes, joueurs, alliances et temples à partir d'une note Grepolis.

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

Clique sur un marqueur de ville pour ouvrir la ville dans Grepolis et accéder à ses actions. Tu peux aussi zoomer avec les boutons `+` et `−`, réinitialiser le zoom ou déplacer la carte par glisser-déposer.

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
- `ViewVF = true` affiche les villes fantômes (VF). Avec `AllTowns = true`, la légende permet de masquer ou réafficher le reste des villes.
- `TownsSize` règle la taille des marqueurs de ville; les marqueurs de temple sont deux fois plus grands.
- `showLegend = false` masque la légende. L'ancien nom `showLegende` reste accepté.

![Étape 6 : paramètres AllTowns et ViewVF](image/tuto/Etape%206.png)

## Autres exemples

### Note vide : afficher toutes les villes

Une note dont le titre commence par `map` peut rester vide : la carte affiche alors automatiquement toutes les villes normales du monde. Les villes fantômes restent contrôlées par `ViewVF`. Pour afficher des temples, ajoute leurs liens BBCode dans la note.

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
| `showLegend` | `true` | Affiche la légende. `showLegende` reste accepté pour les anciennes notes. |

Dans un bloc de couleur, `LegendName = "Nom"` regroupe les entrées de cette couleur sous un seul nom dans la légende.

## Carte

- La carte couvre les secteurs 22 à 77.
- Les marqueurs de joueurs, alliances, villes et temples reprennent les liens et profils du jeu.
- Les noms des secteurs gardent une taille lisible pendant le zoom.
- Les données du monde doivent être disponibles dans la session Grepolis.
