# TP 04 — BrewMaster hors connexion

## Question 1

IndexedDB conserve les fiches de bières, mais le navigateur doit d'abord charger le document HTML, le JavaScript et le CSS pour afficher l'interface. Sans cache des fichiers de l'application, la base peut contenir les bières alors que la page ne peut pas s'ouvrir hors connexion.

## Mission 1 — Rôle des trois stockages

| Mécanisme | Contenu stocké | Utilité hors connexion |
| --- | --- | --- |
| Service Worker | Code d'interception des requêtes et logique de réponse | Intercepte les requêtes et choisit une réponse en cache ou le réseau. Il n'est pas lui-même une base de données de bières. |
| Cache Storage | Réponses HTTP de ressources comme HTML, CSS, JavaScript et icônes | Fournit les fichiers nécessaires pour afficher l'application sans réseau. |
| IndexedDB | Données structurées, ici les fiches de bières | Permet de relire les bières déjà enregistrées et d'en ajouter localement. |

## Question 2

Le Service Worker ne manipule pas directement le DOM, car il s'exécute dans un contexte séparé de la page. Il n'a pas non plus accès à IndexedDB par l'intermédiaire du DOM. Il est techniquement possible d'ouvrir IndexedDB depuis un Service Worker avec les API disponibles dans ce contexte, mais l'application lit ici la base depuis le JavaScript de la page, ce qui garde la logique des données métier dans l'interface.

## Mission 2 — Cache de démarrage

Le cache `brewmaster-static-v1` contient la racine, `index.html`, `manifest.webmanifest`, `style.css`, `app.js` et les deux icônes. Le Service Worker les met en cache lors de son installation. Le suffixe de version permet de créer un nouveau cache lorsque la liste des fichiers évolue, puis l'événement `activate` supprime les anciens caches BrewMaster.

## Question 3

Le numéro permet de distinguer le cache courant des versions précédentes. Quand le contenu ou les chemins des ressources changent, incrémenter la version crée un cache neuf et évite de servir d'anciens fichiers. L'événement `activate` supprime ensuite les caches obsolètes de l'application.

## Mission 3 — Réponses aux requêtes

Le Service Worker ne traite que les requêtes `GET` de la même origine. Il cherche d'abord une réponse dans le cache, puis utilise le réseau si la ressource n'y figure pas. Les appels à l'API distante sont exclus, car leur origine est différente. Les requêtes qui ne sont pas des `GET` passent directement au navigateur.

## Question 4

Le navigateur peut installer le Service Worker en arrière-plan après le premier chargement. La page déjà ouverte n'est pas nécessairement contrôlée par lui tout de suite. Un rechargement permet au navigateur de charger la page sous le contrôle du Service Worker et de vérifier le comportement du cache.

## Mission 4 — Données métier hors connexion

Au démarrage, BrewMaster lit IndexedDB et affiche immédiatement les fiches locales. Si la base est vide et que le réseau est disponible, elle télécharge le catalogue puis l'enregistre. Le formulaire « Ajouter une bière locale » écrit directement dans IndexedDB sans appel à l'API. Une recherche ou une fiche aléatoire nécessite toujours l'API et affiche un message si la requête échoue.

## Question 5

Consulter une bière déjà stockée signifie lire une copie présente dans IndexedDB sur cet appareil. Récupérer une nouvelle bière depuis l'API demande une connexion au serveur distant. Hors connexion, les fiches déjà enregistrées restent consultables, mais les nouvelles données de l'API ne sont pas accessibles.

## Mission 5 — Grille de validation

| Test | Résultat attendu | Vérifié dans le navigateur |
| --- | --- | --- |
| Premier chargement connecté | Page et ressources statiques chargées | À effectuer |
| Rechargement hors ligne | Interface visible sans erreur fatale | À effectuer |
| Consultation locale hors ligne | Bières IndexedDB affichées | À effectuer |
| Ajout hors ligne | Bière affichée après enregistrement | À effectuer |
| Appel API hors ligne | Message d'erreur maîtrisé | À effectuer |
| Retour en ligne | Accès distant rétabli | À effectuer |

Les tests doivent être effectués avec DevTools en mode Offline, puis Online. L'inscription du Service Worker, le cache Storage et la liste des bières doivent être vérifiés dans l'onglet Application.

## Bilan

Une PWA hors connexion combine Cache Storage pour conserver les fichiers de l'interface et IndexedDB pour garder les données métier de l'utilisateur. Le Service Worker relie les requêtes aux réponses en cache, tandis que le JavaScript de la page lit et met à jour les données locales.
