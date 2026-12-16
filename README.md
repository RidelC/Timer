# Timer - Régie d'examen

Timer pour la salle de classe, avec adaptation pour le tiers-temps. Une page web, sans installation ni serveur : on ouvre `index.html` dans un navigateur et on projette l'écran aux élèves.

**Version actuelle : 1.09**

## Les cinq modes

### Timer simple
Un seul décompte géant, au format HH:MM. Pour une activité chronométrée sans besoin de tiers-temps.

### Temps flexible
Deux chronomètres : un pour le temps standard, un pour le tiers-temps (durée standard + 1/3).

### Temps fixe
Un chronomètre central, pour les cas où l'on ne peut pas donner plus de temps aux élèves bénéficiant d'un tiers-temps. On définit des tâches avec leur durée (une liste pour le temps standard, une pour le tiers-temps), et le niveau de progression de chaque tâche se met à jour en temps réel. Le bouton de démarrage n'apparaît que lorsque le total des tâches est exactement égal à la durée de l'épreuve.

### Double épreuve
Le mode « Temps flexible » en double, quand deux épreuves se déroulent en même temps dans la même salle : quatre chronomètres (standard et tiers-temps pour chaque épreuve).

### DS et Compositions
Pour plusieurs épreuves dans la même salle, avec des durées différentes.

- **Configuration :** on ajoute ou supprime des épreuves, avec un nom et une durée standard en heures et minutes. Le tiers-temps est calculé automatiquement.
- **Départ :** toutes les épreuves démarrent au moment où l'on clique sur « Démarrer la projection ».
- **Affichage :** l'heure qu'il est (HH:MM), puis, pour chaque épreuve, l'heure de début, l'heure de fin du temps standard et l'heure de fin du tiers-temps, avec une barre de progression.
- **Barres à échelle commune :** la barre de l'épreuve la plus longue occupe toute la largeur, les autres sont proportionnelles à leur durée. La partie standard est en bleu, l'extension du tiers-temps en violet.
- **Fin des temps :** lorsque le temps standard est écoulé, le bloc « Fin standard » passe en rouge et une pastille rouge apparaît sur la barre. Même chose pour le tiers-temps.
- **Affichage sans défilement :** les cartes s'adaptent au nombre d'épreuves et à la taille de l'écran. Au-delà de 4 ou 5 épreuves, les caractères deviennent plus petits.

## Utilisation

1. Ouvrir `index.html` dans un navigateur (ou la page GitHub Pages du dépôt).
2. Choisir un mode dans le menu.
3. Configurer l'épreuve, puis cliquer sur « Démarrer la projection ».
4. Passer en plein écran avec le petit bouton en bas à droite de l'écran de projection (il est très discret), ou avec F11.

Pour revenir au menu, recharger la page.

## Fichiers

| Fichier | Rôle |
|---|---|
| `index.html` | Structure de la page et textes de l'interface |
| `style.css` | Mise en forme |
| `script.js` | Logique des chronomètres et des modes |

Les trois fichiers doivent rester dans le même dossier.

## Personnalisation

- **Logo :** dans `index.html`, ligne 12, remplacer l'adresse de l'image (`src="…"`) par le lien vers votre logo.
- **Icônes :** elles viennent de Font Awesome, chargé depuis internet. Sans connexion, les icônes du menu et du bandeau du bas ne s'affichent pas.

## Mise en ligne avec GitHub Pages

Dans *Settings > Pages*, choisir « Deploy from a branch », la branche `main` et le dossier `/ (root)`. Le fichier `index.html` doit être à la racine du dépôt. Pour que GitHub serve les fichiers tels quels, on peut ajouter à la racine un fichier vide nommé `.nojekyll`.

## Licence

Voir le fichier `LICENSE`.
