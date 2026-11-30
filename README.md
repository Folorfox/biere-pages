# BrewMaster — TP 05

## Architecture

```text
index.html                 Structure et chargement du module principal
manifest.webmanifest       Identité PWA et raccourcis Mes bières / Ajouter
sw.js                      Cache de l'interface et réponse aux navigations hors ligne
style.css                  Présentation et états de focus accessibles
js/
  main.js                  Point d'entrée, démarrage du SW et de l'application
  app/beerController.js    Orchestration, états métier et événements
  services/beerApi.js      Requêtes à l'API distante
  services/beerDb.js       Ouverture IndexedDB et opérations sur les bières
  services/serviceWorker.js Enregistrement du Service Worker
  ui/beerView.js           Affichage DOM, vues, statut et état réseau
icons/                     Icônes PWA 192 et 512 pixels
```

Les modules séparent les appels réseau, le stockage local, l'affichage et l'orchestration. Les identifiants API stables sont conservés. `put()` met à jour une bière de même identifiant sans créer de doublon, tandis que les bières saisies localement reçoivent un identifiant unique.

## Démarrage

Ouvrez le dossier avec Live Server ou un autre serveur HTTP local, puis visitez `http://localhost` sur le port choisi par le serveur. N'ouvrez pas la page avec `file://`. L'installation PWA nécessite localhost ou HTTPS.

## Cache et mode hors ligne

Le Service Worker utilise le cache versionné `brewmaster-static-v2`. Il précache la page, le manifeste, le style, le point d'entrée et tous ses modules JavaScript, ainsi que les icônes. Les requêtes GET de même origine suivent une stratégie cache-first. En cas d'échec réseau lors d'une navigation, le Service Worker sert `index.html`. Les requêtes vers l'API distante ne sont pas mises en cache. IndexedDB conserve les bières et le formulaire local fonctionne sans réseau.

Après une modification incompatible de la liste des ressources ou du format du cache, augmentez le numéro de version dans `sw.js`. L'événement `activate` retire uniquement les anciens caches dont le nom commence par `brewmaster-static-`.

## Raccourcis PWA

- `./?view=library` ouvre la liste des bières.
- `./?view=add` ouvre le formulaire d'ajout.

Le module principal lit le paramètre `view` et sélectionne l'écran correspondant. Les raccourcis sont proposés par les navigateurs qui les prennent en charge.

## Tests à effectuer

1. Lancez l'application via localhost, ouvrez DevTools puis **Application > Manifest**. Vérifiez les deux raccourcis, le nom et les icônes.
2. Dans **Application > Service Workers**, vérifiez que le Service Worker est actif. Dans **Cache Storage**, vérifiez `brewmaster-static-v2` et les modules.
3. Ajoutez une bière, rechargez et vérifiez sa présence dans IndexedDB.
4. Activez **Network > Offline**, rechargez la page, puis ouvrez `?view=library` et `?view=add`.
5. En mode hors ligne, ajoutez une bière, rechargez, puis confirmez qu'elle est encore visible.
6. Essayez une recherche ou une découverte aléatoire hors ligne. Le message indique que l'accès distant nécessite le réseau.
7. Désactivez Offline et vérifiez le retour des appels distants.
8. Publiez une nouvelle version locale du SW ou changez le nom de cache, rechargez et vérifiez dans **Cache Storage** que l'ancien cache BrewMaster est retiré.
9. Testez les raccourcis depuis le menu de l'application installée si le navigateur les affiche.
10. Parcourez les contrôles au clavier, vérifiez les libellés des champs et l'indicateur de focus.

Les contrôles de navigateur, la capture du manifeste et celle de Cache Storage doivent être faits dans DevTools. Ils dépendent du profil et du serveur local utilisés.

## Audit du prototype

| Responsabilité | Avant | Refactorisation |
| --- | --- | --- |
| Appels réseau | Mélangés à l'interface dans le script principal | `js/services/beerApi.js` |
| Base locale | Ouverture, transactions et données de démonstration dans le script principal | `js/services/beerDb.js`, sans insertion de bière de test au démarrage |
| Affichage DOM | Création des cartes dans le script principal | `js/ui/beerView.js` |
| Cache et installation | Enregistrement du SW et code d'installation mélangés au script | `js/services/serviceWorker.js` et contrôleur applicatif |
| Orchestration | Événements et logique de chargement dans un seul fichier | `js/app/beerController.js` |

## Réponses

### Q1. Pourquoi une fonction qui récupère, enregistre et crée directement une carte est-elle difficile à tester ?

Elle combine plusieurs effets indépendants : réseau, IndexedDB et DOM. Un test doit alors simuler plusieurs APIs à la fois. En séparant ces responsabilités, on peut vérifier la requête, l'enregistrement et le rendu séparément, puis contrôler leur orchestration.

### Q2. Qu'est-ce qu'une régression fonctionnelle ? Quels sont deux risques de cette refactorisation ?

Une régression fonctionnelle est un comportement qui marchait avant et qui ne marche plus après une modification. Deux risques sont de casser la création ou la lecture IndexedDB pendant le déplacement du code, et de ne plus précacher un module JavaScript nécessaire, ce qui briserait l'application hors ligne.

### Q3. Quelle différence entre export et import ? Pourquoi ne pas tout mettre dans `main.js` ?

`export` rend une fonction ou une valeur accessible aux autres modules. `import` récupère cette valeur depuis un autre fichier. Garder un point d'entrée mince rend les responsabilités plus faciles à repérer, vérifier et faire évoluer.

### Q4. Pourquoi versionner le nom du cache ? Quel risque si on ne le nettoie jamais ?

Changer la version force le Service Worker à préparer un nouveau jeu de ressources cohérent. Sans nettoyage, les anciens caches restent sur l'appareil, utilisent du stockage et peuvent contenir des fichiers périmés qui compliquent le diagnostic.

### Q5. Pourquoi le manifeste et les raccourcis ne suffisent-ils pas à rendre l'application disponible hors ligne ?

Le manifeste décrit l'identité, l'installation et les raccourcis. Il ne stocke pas les fichiers de l'interface. Le Service Worker et Cache Storage doivent conserver les ressources nécessaires, tandis qu'IndexedDB conserve les bières.

### Q6. Quel est l'intérêt de séparer IndexedDB de Cache Storage ?

Cache Storage conserve des réponses HTTP pour les ressources et pages web. IndexedDB conserve des données structurées que l'application peut lire, rechercher ou modifier. Les séparer permet d'adapter la mise à jour des fichiers de l'interface sans effacer les bières de l'utilisateur.
