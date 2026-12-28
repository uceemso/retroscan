# RétroScan 0.3

Application personnelle gratuite de numérisation des tirages photographiques. Traitement intégral dans le navigateur, sans compte, sans dépendance externe et sans serveur de traitement.

**Application : https://uceemso.github.io/retroscan/**

## Installation sur iPhone

1. Ouvrir l’application dans Safari.
2. Attendre la mention « Prêt pour une utilisation hors ligne ».
3. Choisir Partager → Sur l’écran d’accueil, puis Ajouter. Activer « Ouvrir comme app web » si cette option est proposée.
4. Ouvrir ensuite RétroScan depuis son icône. Après cette première ouverture en ligne, l’application peut fonctionner sans réseau, sous réserve de la conservation du cache par iOS.

## Utilisation

- Poser le tirage sur un fond mat uniforme qui contraste avec ses bords. Garder une marge autour.
- Prendre une photo ou importer depuis Photos. La résolution réellement reçue est affichée.
- Vérifier les quatre coins détectés et les déplacer si nécessaire. Choisir le format du tirage ou laisser Automatique.
- Appuyer sur « Valider le cadre », puis ajuster les couleurs si nécessaire. Les réglages sont neutres par défaut.
- Choisir une résolution et le format JPEG 98 % ou PNG. Appuyer sur « Enregistrer / partager », puis sur « Partager le fichier prêt » et « Enregistrer l’image » si iOS le propose. Le lien « Enregistrer le fichier » permet aussi de télécharger le résultat.
- « Original » prépare le fichier source sans réencodage.

## Confidentialité

Aucune photographie n’est envoyée par l’application. Les images sont décodées depuis un fichier local et les résultats sont créés dans des canvas puis proposés via des URL `blob:` ou la feuille de partage du système. Aucun formulaire d’envoi, API distante, outil de suivi, police distante ou bibliothèque externe n’est utilisé.

Une politique de sécurité bloque les connexions réseau depuis la page (`connect-src 'none'`) ainsi que les soumissions de formulaire. Le service worker télécharge et conserve uniquement les six ressources statiques nécessaires à l’application. Il ne stocke aucune photo. Seuls les réglages couleur peuvent être conservés dans le stockage local, sur demande.

GitHub reçoit les requêtes habituelles de chargement du site, sans les images choisies. Si l’utilisateur choisit une destination dans la feuille de partage iOS, ce partage est sous son contrôle. La synchronisation iCloud des Photos ou Fichiers relève également des réglages de l’iPhone.

Le code et le site sont publics pour utiliser GitHub Pages gratuitement. Aucune photographie personnelle n’est incluse dans le dépôt. Le projet est indépendant de Les Petits Bugs.

## Vérifications du 28 décembre 2026

La page [selftest.html](https://uceemso.github.io/retroscan/selftest.html) permet de relancer les vérifications avec une image synthétique, sans photo personnelle.

Tests réussis dans Chrome cloud sur la version déployée :

- Import d’une image synthétique de 4032 × 3024 pixels.
- Détection des quatre coins à moins de 65 pixels de leur position connue sur la source.
- Transformation projective retrouvant exactement les quatre coins de référence.
- Recadrage et prévisualisation.
- Export JPEG redressé de 3348 × 2350 pixels, soit 7,9 Mpx.
- Export PNG plein cadre de 4032 × 3024 pixels, soit 12,2 Mpx.
- Rotation à 90°, dimensions portrait et orientation des couleurs.
- Original sans réencodage.
- Absence de ressource externe pendant le traitement, présence de la politique réseau et cache contenant uniquement les six ressources de l’application.
- Aucune erreur JavaScript.

Le navigateur cloud n’expose pas WebGL : les exports ont exercé le mode de secours CPU. Le rendu GPU, la caméra, l’installation et la feuille de partage sur un iPhone réel restent à vérifier sur l’appareil.

Le test `node sw.test.cjs` simule une coupure réseau et vérifie le démarrage hors ligne, le repli de navigation, l’absence de mise en cache des photos et des requêtes POST, la limitation du périmètre à `/retroscan/` et la conservation des caches sans rapport. Ce test a réussi.

## Limites

Safari décide du format et de la résolution transmis par le sélecteur photo. Une capture directe de 48 Mpx n’est pas garantie. Pour la meilleure résolution, prendre la photo dans l’app Appareil photo puis l’importer et vérifier les dimensions affichées. Certains fichiers HEIC peuvent nécessiter une conversion JPEG par Photos.

La détection combine le contraste du fond et la recherche de quatre bords droits. Un fond uni et mat reste conseillé. Les quatre coins restent réglables. L’application ne supprime pas les reflets et ne restaure pas les détails manquants.

La sortie est calculée selon les dimensions des côtés du recadrage. Les capacités GPU et mémoire du navigateur peuvent limiter les grandes images. En cas d’échec, sélectionner explicitement 12 Mpx ou 16 Mpx. Le mode de secours CPU limite sa surface de travail à environ 16 Mpx et peut refuser un recadrage nécessitant un agrandissement artificiel.

Les exports recadrés ne conservent pas les métadonnées EXIF originales ni les dates historiques. Conserver les originaux séparément. Les réglages couleur sont des ajustements RVB, sans calibration colorimétrique personnalisée.

## Publication

GitHub Pages : branche `main`, dossier racine. HTTPS imposé sur le domaine `uceemso.github.io`. Aucun service payant ni secret nécessaire.

Après toute modification des fichiers de l’application, incrémenter le nom du cache dans `sw.js` et mettre à jour le nom attendu dans `selftest.html`. Une nouvelle publication sera téléchargée lors d’une ouverture en ligne.

## Version 0.3 : utilisation tactile

La zone photo autorise le défilement vertical. Seules les poignées capturent le glissement pour ajuster les coins. Le bouton « Valider le cadre » est disponible au-dessus de la photo et dans une barre fixe en bas de l’écran. Après validation, cette barre propose « Enregistrer la photo ».

La détection des quatre coins se lance à chaque import. La recherche de bords droits complète la segmentation couleur sur les fonds éclairés de manière inégale. Les points restent modifiables. Des cas synthétiques portrait, paysage et avec un éclairage en dégradé et des lignes internes ont été vérifiés à moins de 3 pixels des coins attendus sur les images de test réduites.
