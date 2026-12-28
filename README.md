# RétroScan 0.1

Application web statique, en français, pour numériser des tirages photographiques. Aucun serveur de traitement, aucune dépendance externe et aucune photo d'exemple personnelle.

## Installation sur iPhone

1. Créer un dépôt GitHub distinct (par exemple `retroscan`). Pour GitHub Pages gratuit, le dépôt doit être public ; le site est public, mais les photos restent locales.
2. Décompresser l'archive et charger `index.html`, `manifest.webmanifest`, `sw.js`, `icon-192.png`, `icon-512.png` à la racine du dépôt. Le README est optionnel.
3. Dans Settings > Pages, choisir Deploy from a branch, main, /(root), puis Save.
4. Ouvrir l'adresse fournie par GitHub Pages dans Safari sur l'iPhone. Dans le menu Partager, choisir Sur l'écran d'accueil, puis Ouvrir comme app web si proposé.
5. Après une première visite réussie et la mise en cache, la PWA peut être utilisée hors ligne, sous réserve de la conservation du cache par iOS.

## Utilisation

- Placer le tirage sur un fond mat uniforme qui contraste avec ses bords ; laisser une marge autour.
- Prendre une photo ou importer depuis Photos. Vérifier la résolution source affichée.
- Vérifier les quatre coins proposés, les déplacer si nécessaire, choisir le format du tirage ou laisser Automatique. Redresser.
- Ajuster la couleur si nécessaire. Les réglages sont neutres par défaut, et peuvent être mémorisés localement pour les photos suivantes.
- Choisir une résolution d'export et JPEG (qualité demandée 0,98) ou PNG. Enregistrer/partager, puis utiliser le bouton Partager le fichier prêt ou le lien Enregistrer le fichier. L'original peut être partagé sans réencodage.

## Limites de la version 0.1

- La capture utilise le sélecteur photo HTML natif (`capture=environment`). Safari choisit la résolution et peut convertir certains formats, notamment HEIC ; 48 Mpx non garantis. Importer une image prise avec l'app Appareil photo est une alternative.
- La détection repose sur le contraste avec un fond uniforme et un ajustement géométrique de contours ; pas de détection de reflets ni de restauration intelligente. Les quatre coins restent modifiables.
- La résolution de sortie dépend du recadrage et des limites GPU/mémoire du navigateur. Les exports maximum ne sont pas artificiellement agrandis au-delà des dimensions estimées des côtés. Le mode de secours CPU peut refuser une grande source ; les limites explicites 16/12 Mpx peuvent aider.
- L'export recadré ne conserve pas les métadonnées EXIF originales ni les dates historiques ; conserver les originaux séparément.
- Les ajustements couleurs ne sont pas une calibration colorimétrique. Ils sont appliqués à une représentation RVB décodée par le navigateur, sans gestion personnalisée du profil couleur.
- Tests automatisés Chromium (import, détection sur photo synthétique inclinée, recadrage, export JPEG par CPU, rotation, original), pas de test sur un iPhone réel ni sur le GPU iOS. Le traitement GPU n'a pas pu être testé dans l'environnement de test.

## Hébergement

Aucune clé API ni installation de dépendance. Pour modifier la version hors ligne, incrémenter le nom du cache dans sw.js lors de chaque publication.
