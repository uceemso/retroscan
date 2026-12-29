# RétroScan 0.8.0

Application personnelle gratuite de numérisation des tirages photographiques. Traitement intégral dans le navigateur, sans compte, sans service externe et sans serveur de traitement.

**Application : https://uceemso.github.io/retroscan/**

## Installation sur iPhone

1. Ouvrir l’application dans Safari.
2. Attendre la mention « Prêt pour une utilisation hors ligne ».
3. Choisir Partager → Sur l’écran d’accueil, puis Ajouter. Activer « Ouvrir comme app web » si cette option est proposée.
4. Ouvrir ensuite RétroScan depuis son icône. Après cette première ouverture en ligne, l’application peut fonctionner sans réseau, sous réserve de la conservation du cache par iOS.

## Utilisation

- Toucher « Importer des photos », puis sélectionner une ou plusieurs images dans Photos.
- Toutes les images apparaissent immédiatement dans la galerie. Elles sont traitées une par une : recadrage avec correction de perspective, orientation selon les visages puis JPEG 98 % à la résolution du recadrage. Aucun réglage de luminosité, contraste, saturation, ratio ou date mémorisé n’est appliqué.
- Il n’y a pas d’étape de validation. Les images prêtes sont sélectionnées automatiquement. « Tout sélectionner » et les cases permettent de choisir un lot.
- Toucher le bouton fixe « Enregistrer N photos dans Photos… », puis « Enregistrer les images » dans la feuille iOS. L’application ne peut ni choisir cette action iOS à ta place, ni confirmer que Photos a enregistré les fichiers. Si le navigateur refuse un gros lot, sélectionner moins d’images.
- Les dimensions exactes du résultat sont visibles sous chaque miniature. Les fichiers haute résolution sont distincts des miniatures.
- Si les contours ne sont pas trouvés, le cadre complet est conservé. Si le sens est incertain, l’orientation est conservée et signalée. « Tourner ↻ » permet une correction facultative. Une erreur sur une image ne bloque pas les suivantes.
- « Ajouter des photos » conserve les images déjà présentes. « Retirer » enlève une image de la galerie de cette session sans modifier l’original.
- La galerie reste en mémoire pendant la session. Enregistrer avant de fermer ou recharger la page. Les originaux restent inchangés dans Photos.

## Confidentialité

Aucune photographie n’est envoyée par l’application. Les images sont décodées depuis un fichier local et les résultats sont créés dans des canvas puis proposés via des URL `blob:` ou la feuille de partage du système. Aucun formulaire d’envoi, API distante, outil de suivi, police distante ou bibliothèque chargée à distance n’est utilisé.

Une politique de sécurité bloque les connexions réseau depuis la page (`connect-src 'none'`) ainsi que les soumissions de formulaire. Le service worker télécharge et conserve uniquement les onze ressources statiques nécessaires à l’application. Il ne stocke aucune photo. Seuls les réglages couleur peuvent être conservés dans le stockage local, sur demande.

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
- Les fichiers sources restent inchangés.
- Absence de ressource externe pendant le traitement, présence de la politique réseau et cache contenant uniquement les onze ressources de l’application.
- Aucune erreur JavaScript.

Le navigateur cloud n’expose pas WebGL : les exports ont exercé le mode de secours CPU. Le rendu GPU, la caméra, l’installation et la feuille de partage sur un iPhone réel restent à vérifier sur l’appareil.

Le test `node sw.test.cjs` simule une coupure réseau et vérifie le démarrage hors ligne, le repli de navigation, l’absence de mise en cache des photos et des requêtes POST, la limitation du périmètre à `/retroscan/` et la conservation des caches sans rapport. Ce test a réussi.

## Limites

Safari décide du format et de la résolution transmis par le sélecteur photo. Une capture directe de 48 Mpx n’est pas garantie. Pour la meilleure résolution, prendre la photo dans l’app Appareil photo puis l’importer et vérifier les dimensions affichées. Certains fichiers HEIC peuvent nécessiter une conversion JPEG par Photos.

La détection combine le contraste du fond et la recherche de quatre bords droits. Un fond uni et mat reste conseillé. Les quatre coins restent réglables. L’application ne supprime pas les reflets et ne restaure pas les détails manquants.

La sortie est calculée selon les dimensions des côtés du recadrage. Les capacités GPU et mémoire du navigateur peuvent limiter les grandes images. En cas d’échec, sélectionner explicitement 12 Mpx ou 16 Mpx. Le mode de secours CPU limite sa surface de travail à environ 16 Mpx et peut refuser un recadrage nécessitant un agrandissement artificiel.

Les exports recadrés ne conservent pas les métadonnées EXIF de la source. Une date historique peut être renseignée dans l’application et inscrite dans le fichier exporté. Conserver les originaux séparément. Les réglages couleur sont des ajustements RVB, sans calibration colorimétrique personnalisée.

## Publication

GitHub Pages : branche `main`, dossier racine. HTTPS imposé sur le domaine `uceemso.github.io`. Aucun service payant ni secret nécessaire.

Après toute modification des fichiers de l’application, incrémenter le nom du cache dans `sw.js` et mettre à jour le nom attendu dans `selftest.html`. Une nouvelle publication sera téléchargée lors d’une ouverture en ligne.

## Version 0.3 : utilisation tactile

La zone photo autorise le défilement vertical. Seules les poignées capturent le glissement pour ajuster les coins. Le bouton « Valider le cadre » est disponible au-dessus de la photo et dans une barre fixe en bas de l’écran. Après validation, cette barre propose « Enregistrer la photo ».

La détection des quatre coins se lance à chaque import. La recherche de bords droits complète la segmentation couleur sur les fonds éclairés de manière inégale. Les points restent modifiables. Des cas synthétiques portrait, paysage et avec un éclairage en dégradé et des lignes internes ont été vérifiés à moins de 3 pixels des coins attendus sur les images de test réduites.

## Version 0.4 : orientation locale et enregistrement simplifié

Après validation du cadre, la rotation automatique analyse des copies réduites à 480 pixels de côté maximum dans les quatre sens. Le détecteur pico.js et son modèle facefinder sont inclus dans `face-detector.js`, téléchargé avec l’application et conservé dans le cache hors ligne. Aucune API de détection distante, télémétrie, identité, empreinte faciale ou photo n’est envoyée ou conservée par ce détecteur.

La rotation n’est appliquée que si un sens obtient un score suffisamment fort et une avance suffisante sur les trois autres. Les scores du modèle ne sont pas des probabilités. Les profils, visages masqués et bébés allongés peuvent donner un résultat incertain ou incorrect. « Tourner ↻ 90° », « Annuler la rotation auto » et la case de désactivation permettent de garder la main. Le fichier original n’est pas modifié. La rotation finale est intégrée à la transformation haute résolution, sans agrandir ou réduire l’original.

Le fichier est préparé automatiquement après le recadrage et après les changements de réglages. Le bouton fixe propose ensuite « Enregistrer dans Photos… » si le partage de fichiers est disponible. La feuille iOS s’ouvre et l’utilisateur doit choisir « Enregistrer l’image ». Une webapp ne peut pas choisir directement la photothèque à la place de l’utilisateur. Sur les navigateurs sans partage de fichiers, ce même bouton télécharge l’image. L’application n’annonce pas qu’une photo a été enregistrée quand elle a simplement ouvert la feuille de partage.

Bibliothèques et modèle open source sous licence MIT, attribution et révisions exactes dans `THIRD_PARTY_NOTICES.txt`. Le script et le modèle sont hébergés dans ce dépôt : aucune ressource externe ne sera appelée à l’exécution.

Tests : `node orientation.test.cjs` vérifie les quatre rotations, les cas confiant, ambigu, faible et sans visage, ainsi que l’exécution du modèle sur une image uniforme. Un échantillon privé local a aussi permis de vérifier une rotation de 270° ; cet échantillon n’est pas inclus dans le dépôt. La page selftest vérifie également les dimensions et les couleurs de l’export après rotation, le comportement sans visage et la préparation automatique du fichier.

## Version 0.4.1 : confirmation du sens

La recherche balaie plus finement les positions de visage et exige une confirmation dans deux tailles d’analyse distinctes avant de tourner l’image. Les seuils de score restent inchangés. Un désaccord entre les tailles conserve l’orientation actuelle. Une troisième taille est essayée si nécessaire.



## Versions et travail en parallèle

`VERSION` est la référence unique du numéro de publication. Les versions suivent MAJOR.MINOR.PATCH : une nouvelle fonctionnalité change MINOR, une correction change PATCH. Ne jamais republier un même numéro avec un contenu différent.

Avant une modification, récupérer le dernier `main` et préserver les changements des autres sessions. Avant publication, vérifier à nouveau que `main` n’a pas avancé ; sinon réintégrer les nouveautés avant de publier.

Utiliser `python3 release.py 0.4.3` pour une version explicite ou `python3 release.py` pour le prochain correctif. Ce script synchronise le numéro affiché, l’URL du détecteur, le cache hors ligne, les tests et le titre de ce document. `python3 release.py --check` contrôle leur cohérence.

## Version 0.4.2 : un seul enregistrement

Le bouton fixe est conservé, le bouton d’enregistrement en double et le lien de téléchargement sont supprimés. Sur les navigateurs sans partage de fichiers, le bouton fixe déclenche lui-même le téléchargement.

## Version 0.4.3 : actualisation du détecteur

La confirmation de l’orientation sur plusieurs tailles et l’interface à un seul bouton sont conservées. Le détecteur utilise désormais une URL versionnée ; la préparation du cache demande une revalidation des ressources statiques. Les tests vérifient la version réellement chargée et l’absence des doublons d’enregistrement.

Les boutons « Préparer le fichier » et « Original » sont également supprimés dans la version 0.4.3. La préparation reste automatique et le bouton fixe permet de relancer une préparation si nécessaire.

## Version 0.5.0 : date historique et dictée au clavier

Le champ facultatif « Date de la photo » accepte notamment « premier mai 1988 », « le 1er mai 1988 », « premier mai mille neuf cent quatre-vingt-huit », « 01/05/1988 » et « 1988-05-01 ». Les dates impossibles et les années ambiguës à deux chiffres sont refusées. La date reconnue s’affiche avant l’export. La case de conservation de la date vaut pour les prochains imports de la session ; elle n’est pas cochée par défaut.

Sur iPhone, toucher le champ puis le micro du clavier pour dicter. RétroScan n’ouvre pas le microphone et n’appelle aucun service de transcription. La dictée et ses réglages de confidentialité relèvent d’iOS. Le texte dicté est ensuite interprété localement.

La date est inscrite dans DateTimeOriginal, DateTimeDigitized et DateTime des fichiers JPEG, ainsi que dans le bloc standard eXIf des PNG. Comme seule la date est connue, l’heure est fixée à 12 h sans fuseau horaire inventé, ce que le champ indique. Les pixels ne sont pas réencodés lors de l’ajout de métadonnées. Le nom du fichier contient également la date ISO. Une date vide n’ajoute pas de métadonnées historiques. Une date invalide bloque l’export pour éviter d’enregistrer un ancien fichier.

La reprise de cette date dans Photos dépend d’iOS et du chemin d’import. Vérifier les informations de la photo après enregistrement ; aucun test sur un iPhone réel n’est revendiqué. RétroScan ne peut pas modifier la date d’une image déjà présente dans la photothèque. Le fichier source reste inchangé.

Validation : `node photo-date.test.cjs`, décodage indépendant JPEG/PNG et lecture des métadonnées avec Pillow, puis tests de l’application via selftest.html.

## Version 0.6.0 : dates en français et en anglais

La saisie et la dictée acceptent les mois français et anglais, avec ou sans accents, leurs abréviations, les ordinaux et les nombres en toutes lettres. Exemples : `1 May 1988`, `May 1st, 1988`, `the first of May nineteen eighty-eight`, `1Mai1988`, `1 05 1988`, `01/05/1988`, `1988-05-01` et `19880501`.

Les dates chiffrées ambiguës restent en ordre jour/mois/année, indépendamment de la langue du clavier : `05/01/1988` donne le 5 janvier 1988. Cette convention est affichée près du champ, et la date reconnue est affichée en français avant export. L’ordre américain est accepté lorsqu’il n’est pas ambigu, par exemple `12/31/1988`. Pour un mois en premier sans ambiguïté, utiliser un mois écrit (`May 1, 1988`). Aucune année sur deux chiffres n’est devinée.

La métadonnée exportée, le fonctionnement hors ligne, l’absence d’envoi de photos et l’unique bouton fixe restent identiques. Les tests couvrent les captures utilisateur (`1 May 1988`, `1Mai 1988`, `1 05 1988`), les deux langues, les formats numériques et les refus d’entrées invalides.

## Caméra expérimentale avec choix de résolution

Le bouton classique reste inchangé. Ouvrir « Caméra avec choix de résolution · Essai », puis autoriser la caméra. Le mode utilise `getUserMedia`, `ImageCapture.getPhotoCapabilities()` et `ImageCapture.takePhoto()` pour demander les dimensions photo annoncées par le navigateur. Les choix 12, 24 et 48 Mpx sont proposés lorsque les plages annoncées les incluent. Ces plages ne garantissent pas chaque combinaison de dimensions.

Le maximum annoncé, la photo demandée, la photo réellement décodée et l’aperçu vidéo sont affichés séparément. Si Safari ne communique pas les capacités, une prise avec ses réglages par défaut reste possible. Aucun instantané vidéo ni agrandissement artificiel ne remplace une photo. Les refus et différences de résolution sont signalés. La caméra s’arrête après la prise, à la fermeture du panneau et lorsque la page passe en arrière-plan.

Les blocs « Photo reçue » et « Fichier enregistré » montrent les Mpx en grand, ainsi que les dimensions exactes. Le recadrage peut réduire le nombre de pixels du résultat. L’accès aux 48 Mpx et le traitement photographique effectif doivent être vérifiés sur l’iPhone réel, ils ne sont pas garantis par la présence de l’API.

## Version 0.8.0 : galerie automatique

L’import multiple est le parcours principal. La prise de vue classique et la caméra expérimentale alimentent aussi cette galerie. Le traitement ne réutilise pas l’état de l’ancien éditeur : chaque image a ses propres dimensions, coins et orientation. Les rendus GPU utilisent des réglages couleur neutres ; le secours CPU applique seulement la transformation géométrique. Aucun agrandissement artificiel ni réduction silencieuse en cas de manque de mémoire. Les images dépassant les capacités graphiques sont signalées individuellement. Les miniatures sont limitées à 420 pixels ; les fichiers à enregistrer gardent les dimensions calculées du recadrage. Le navigateur traite séquentiellement les images pour limiter les surfaces graphiques simultanées. Les images en mémoire ne sont pas ajoutées au cache hors ligne.

Validation : `node gallery.test.cjs`, tests existants et `selftest.html` (lot synthétique, couleurs neutres malgré les anciens réglages, absence de validation, sélection et erreur isolée). Le partage de plusieurs fichiers dans Photos reste à vérifier sur l’iPhone réel.
