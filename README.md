# Map in Grepolis

Script JavaScript qui crée une carte interactive des villes dans Grepolis à partir d'une note du jeu.

## Utilisation

1. Ouvre les notes dans Grepolis et sélectionne une note dont le nom commence par `map` (par exemple `map mes villes`).
2. Ajoute un bloc `param` au début de la note pour régler l'affichage :

   ```text
   param{
   AllTowns = false
   ViewVF = false
   TownsSize = 1.15
   showLegend = true
   }
   ```

3. Ajoute les joueurs, alliances, villes ou temples dans les blocs de couleur de la note, en utilisant les liens BBCode du jeu.
4. Clique sur **Créer la carte** dans la fenêtre des notes.

Le script doit être exécuté dans une session Grepolis où les données et les API du jeu sont disponibles.

## Paramètres

| Paramètre | Valeur par défaut | Description |
| --- | --- | --- |
| `AllTowns` | `false` | Affiche aussi les villes qui ne sont pas explicitement sélectionnées. |
| `ViewVF` | `false` | Affiche les villes fantômes. |
| `TownsSize` | `1.15` | Taille des marqueurs de ville. Les temples sont deux fois plus grands. |
| `showLegend` | `true` | Affiche la légende. `showLegende` reste accepté pour les anciennes notes. |

Dans un bloc de couleur, `LegendName = "Nom"` remplace les entrées détaillées de cette couleur par un seul nom dans la légende.

Quand `AllTowns` et `ViewVF` sont tous deux activés, la légende distingue les villes fantômes des autres villes et permet de masquer ou réafficher ces dernières.

## Carte

- La carte couvre les secteurs 22 à 77.
- Le zoom et le déplacement par glisser sont disponibles.
- Les marqueurs de joueurs, alliances, villes et temples reprennent les liens et profils du jeu.
- Les noms des secteurs gardent une taille lisible pendant le zoom.
