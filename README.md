# FilMatch

Application mobile de gestion de films avec mise en relation des utilisateurs qui ont les mêmes goûts.
Projet réalisé en binôme avec Ionic et Angular, les données sont stockées dans Firebase.

## Fonctionnalités

**Utilisateur**
- Inscription avec nom, prénom, âge et photo de profil prise à la caméra
- Connexion et déconnexion
- Catalogue de films avec recherche (titre, genre, acteur), filtre par genre et bouton « Voir plus »
- Playlist de films favoris
- Matching : liste des utilisateurs dont les goûts correspondent aux siens à plus de 75 %

**Administrateur**
- Recherche de films sur l'API TMDB et ajout à la base de l'application
- Activation et désactivation des comptes utilisateurs (un compte désactivé n'est jamais supprimé)

## Technologies

| Technologie | Rôle |
|---|---|
| Ionic 9 | Composants visuels, style iOS |
| Angular 22 | Pages, services et composants standalone |
| Firebase Authentication | Comptes e-mail et mot de passe |
| Cloud Firestore | Base de données en temps réel (profils et films) |
| AngularFire 22 (version candidate) | Liaison entre Angular et Firebase |
| API TMDB (v3) | Titres, affiches, genres et acteurs des films |
| Capacitor 8 | Caméra et stockage local (plugin Preferences) |
| RxJS | Flux de données en temps réel |

## Architecture

```
Application Ionic/Angular ──┬──► Firebase Authentication (comptes)
(pages, services, guards)   ├──► Firestore : users, movies (protégés par des règles de sécurité)
                            └──► API TMDB (recherche de films par l'administrateur)
```

Il n'y a pas de serveur propre au projet : Firebase joue le rôle de backend et les règles Firestore
(`firestore.rules`) assurent la sécurité côté serveur.

### Structure du projet

```
src/
  app/
    components/     header.component.ts (en-tête), navbar.component.ts (barre d'onglets)
    pages/          login, register, movies, playlist, matches, admin
    services/       auth, photo, admin, movie, matching, similarity
    guards.ts       protection des pages (connecté, administrateur)
    models.ts       modèles UserProfile et Movie
    app.routes.ts   routes de l'application
  environments/     environment.example.ts (modèle), environment.ts (non versionné)
  theme/            variables.scss (palette noire et rouge, style Netflix)
firestore.rules     règles de sécurité Firestore
```

### Données Firestore

- `users/{uid}` : `nom`, `prenom`, `age`, `email`, `photo` (base64), `role` (`user` ou `admin`), `active`, `favorites` (identifiants TMDB), `createdAt`
- `movies/{tmdbId}` : `id`, `title`, `year`, `poster`, `genres`, `actors` (5 premiers), `overview`

## Installation

### Prérequis

- Node.js 22.22 ou plus récent (24 LTS recommandé)
- Ionic CLI : `npm install -g @ionic/cli`
- Un compte Google (Firebase) et un compte TMDB

### Étapes

1. Cloner le dépôt puis installer les dépendances :

   ```bash
   git clone https://github.com/siwarmejri1/filmatch.git
   cd filmatch
   npm install
   ```

   En cas de conflit de dépendances, lancer d'abord `npm config set legacy-peer-deps true`.

2. Créer un projet Firebase (console.firebase.google.com) :
   - activer **Authentication**, méthode **Adresse e-mail/Mot de passe** ;
   - créer une base **Firestore** en mode production ;
   - dans l'onglet **Rules** de Firestore, coller le contenu de `firestore.rules` puis publier ;
   - enregistrer une application Web et copier son objet de configuration.

3. Demander une clé d'API v3 sur themoviedb.org (Paramètres, API).

4. Créer le fichier de configuration :
   - copier `src/environments/environment.example.ts` en `src/environments/environment.ts` ;
   - renseigner la configuration Firebase et la clé TMDB (`tmdbKey`).

   Ce fichier est exclu de Git pour ne pas publier les clés.

5. Lancer l'application :

   ```bash
   ionic serve
   ```

   L'application s'ouvre sur `http://localhost:8100`. La caméra fonctionne dans le navigateur grâce à
   pwa-elements ; le mode téléphone s'active avec `Ctrl + Maj + M` dans les outils de développement.

### Créer le premier administrateur

Les règles de sécurité interdisent de s'inscrire directement en administrateur. Pour obtenir un premier compte admin :

1. S'inscrire normalement dans l'application.
2. Dans la console Firebase, ouvrir Firestore, collection `users`, puis le document de cet utilisateur.
3. Passer le champ `role` de `user` à `admin`.
4. Se déconnecter puis se reconnecter : l'espace administrateur s'ouvre.

L'administrateur peut ensuite ajouter des films depuis l'onglet **Films** de son espace.

## Le matching

Pour deux utilisateurs, on compare quatre critères construits à partir de leurs films favoris :

| Critère | Poids | Mesure |
|---|---|---|
| Films en commun | 35 % | Similarité de Dice |
| Genres | 30 % | Similarité de Jaccard |
| Acteurs | 20 % | Similarité de Jaccard |
| Époques (décennies de sortie) | 15 % | Similarité de Jaccard |

- Le score est la somme pondérée des quatre similarités, arrondie en pourcentage.
- Un match est affiché si le score est **strictement supérieur à 75 %**.
- Chaque utilisateur doit avoir au moins 3 films favoris valides, pour éviter les faux matchs.
- Les administrateurs et les comptes désactivés sont exclus du matching.
- Le calcul est refait automatiquement dès qu'un profil, un favori ou un film change (temps réel).

Le code se trouve dans `src/app/services/matching.service.ts` et `src/app/services/similarity.ts`.

## Sécurité

1. **Interface** : la barre d'onglets n'affiche que les onglets autorisés selon le rôle.
2. **Application** : les guards (`authGuard`, `adminGuard`) protègent les routes, et la connexion refuse un compte désactivé.
3. **Serveur** : les règles Firestore interdisent de créer un profil autre que `user`, de modifier son propre rôle ou son état actif, d'écrire dans `movies` sans être administrateur, et de lire les films avec un compte désactivé.

Les mots de passe sont gérés et chiffrés par Firebase Authentication.

## Photo de profil

La photo est prise avec le plugin Capacitor Camera, réduite à 400 pixels et compressée en JPEG (qualité 70 %), puis :
- enregistrée dans le profil Firestore (en base64), pour être visible par les autres utilisateurs ;
- copiée dans le stockage local de l'appareil avec le plugin Preferences (SharedPreferences sur Android).


## Organisation du travail

| Membre | Parties du projet |
|---|---|
| Mejri Siwar | Authentification, caméra, guards, routes, barre d'onglets, en-tête, règles Firestore, espace administrateur, thème |
| Derouiche Fatma | Catalogue, favoris et playlist, matching |

- Branche `develop` commune, une branche `feature/...` par fonctionnalité, Pull Requests relues avant fusion.
- Messages de commit conventionnels : `feat`, `fix`, `docs`, `style`, `chore`.
- Version finale fusionnée dans `main`.
## Aperçu

<p>
<img src="docs/register.png" alt="Inscription" width="250">
<img src="docs/login.png" alt="Connexion" width="250">
<img src="docs/catalogue.png" alt="Catalogue" width="250">
<img src="docs/catalogue2.png" alt="Catalogue" width="250">
<img src="docs/films.png" alt="Films" width="250">
<img src="docs/playlist.png" alt="Favoris" width="250">
<img src="docs/matchs.png" alt="Matchs" width="250">
<img src="docs/users.png" alt="Utilisateurs" width="250">
</p>

## Équipe

- [Mejri Siwar ] 
- [Derouiche Fatma]

Projet réalisé dans le cadre du mini-projet Ionic, Mastère ISIDS, FSEGT, Université de Tunis El Manar.
