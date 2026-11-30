# TP 03 — BrewMaster devient une PWA

## Question 1

Enregistrer une bière dans IndexedDB consiste à stocker des données localement dans le navigateur pour une origine donnée. Installer BrewMaster ajoute l'application au système ou à l'écran d'accueil avec son nom, son icône et une fenêtre dédiée. L'installation ne remplace pas le stockage des données.

## Question 2

- `name` indique le nom complet de l'application installée.
- `short_name` fournit un nom court lorsque la place disponible est limitée, par exemple sous l'icône.
- `start_url` indique la page ouverte au lancement de l'application installée.
- `display` définit le mode d'affichage. La valeur `standalone` ouvre l'application dans une fenêtre dédiée, sans l'interface habituelle du navigateur comme la barre d'adresse.
- `theme_color` donne au navigateur la couleur principale de l'application pour certains éléments d'interface.
- `background_color` définit la couleur de fond utilisée pendant le démarrage de l'application.
- `icons` liste les images utilisées pour l'écran d'accueil, le lanceur d'applications et d'autres interfaces du système.
- `id` fournit un identifiant stable à l'application. Il permet au navigateur de reconnaître la même PWA lorsque certaines URL du manifeste évoluent.

## Question 3

`start_url` définit l'URL chargée lorsque l'utilisateur lance BrewMaster depuis son icône. Ici, `./` désigne la racine correspondant au dossier du manifeste. Si les fichiers d'icônes sont absents ou inaccessibles, le navigateur signale des erreurs de ressources. Selon le navigateur, l'installation peut être refusée ou une icône générique peut être affichée.

## Question 4

Le manifeste décrit l'identité, l'apparence et le lancement de la PWA. Il ne télécharge ni ne conserve les fichiers nécessaires à l'interface. Une expérience hors connexion exige généralement un Service Worker avec une stratégie de cache et une gestion adaptée des données indisponibles.

## Question 5

Les fenêtres classiques et la fenêtre installée partagent IndexedDB lorsqu'elles utilisent la même origine et le même profil navigateur. Elles accèdent alors à la même base `biereDB`. Le PC et le téléphone disposent de stockages séparés. Les données ne sont donc pas partagées entre ces appareils sans mécanisme de synchronisation distant.

Résultat attendu du test : la bière enregistrée doit être retrouvée après la fermeture et la réouverture de BrewMaster sur le même appareil, avec la même origine et le même profil. Ce résultat doit être confirmé manuellement dans le navigateur utilisé pour les captures.

## Question 6

Un Service Worker peut intercepter les requêtes réseau, servir des ressources mises en cache, permettre certaines fonctions hors connexion et gérer des tâches en arrière-plan prises en charge par le navigateur. L'événement `install` ajouté dans ce TP écrit seulement un message dans la console. Il ne met aucun fichier en cache et ne répond à aucune requête. L'interface ne peut donc pas être chargée hors connexion avec ce seul événement.

## Vérifications à réaliser dans le navigateur

1. Servir le dossier avec un serveur HTTP sur `localhost`.
2. Ouvrir DevTools, puis **Application > Manifest** et vérifier le nom, les deux icônes et `start_url`.
3. Ouvrir `manifest.webmanifest` directement et vérifier que le JSON est affiché.
4. Ouvrir **Application > Service Workers** et vérifier que `sw.js` est enregistré.
5. Installer BrewMaster et vérifier qu'elle s'ouvre dans une fenêtre autonome.
6. Vérifier dans **Application > IndexedDB > biereDB** que les données sont encore présentes après fermeture et réouverture.
7. Activer le mode hors connexion et constater que l'interface n'est pas garantie, puisqu'aucune stratégie de cache n'est implémentée.

Les deux captures demandées par le TP doivent être réalisées pendant ces vérifications : le manifeste sans erreur bloquante et l'application installée.
