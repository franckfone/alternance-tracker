# 🎯 Alternance Tracker

🔗 **Démo en ligne : [alternance-tracker-twe5.onrender.com](https://alternance-tracker-twe5.onrender.com)** (hébergement gratuit : le premier chargement peut prendre ~50 s le temps que le serveur se réveille)

Application web **full stack MEAN** (MongoDB, Express, Angular, Node.js) pour suivre ses candidatures d'alternance : envoi, relances, entretiens et offres, avec un tableau de bord de progression.

![Angular](https://img.shields.io/badge/Angular-22-DD0031?logo=angular&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-6-3178C6?logo=typescript&logoColor=white)
![RxJS](https://img.shields.io/badge/RxJS-7-B7178C?logo=reactivex&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-22-339933?logo=node.js&logoColor=white)
![Express](https://img.shields.io/badge/Express-5-000000?logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose-47A248?logo=mongodb&logoColor=white)

## Fonctionnalités

- **Authentification JWT** : inscription, connexion, session restaurée au démarrage, déconnexion automatique quand le token expire.
- **CRUD des candidatures** : entreprise, poste, ville, lien de l'offre, contact, dates d'envoi et de relance, notes.
- **Suivi par statut** : À postuler → Postulée → Relancée → Entretien → Offre / Refusée, modifiable directement depuis la liste.
- **Recherche, filtres, tri et pagination** côté serveur, synchronisés avec l'URL (liens partageables).
- **Tableau de bord** : total, taux de réponse, relances en retard, répartition par statut (agrégation MongoDB).
- **Données isolées par utilisateur** : chaque utilisateur ne voit que ses propres candidatures.

## Stack technique et points clés

### Front-end — Angular 22 (`client/`)

| Notion | Où la voir |
| --- | --- |
| Composants standalone, nouveau control flow (`@if`, `@for`) | `src/app/features/**` |
| Routing avec lazy loading, guards fonctionnels, titres de page | `app.routes.ts`, `core/guards/auth.guard.ts` |
| Paramètres de route injectés en `input()` (`withComponentInputBinding`) | `features/applications/form` |
| **Formulaires réactifs** typés, validateurs intégrés et validateur de groupe personnalisé | `features/auth/register`, `features/applications/form` |
| **RxJS** : `combineLatest`, `debounceTime`, `distinctUntilChanged`, `switchMap` (annulation des requêtes obsolètes), `catchError`, `finalize`, `BehaviorSubject` | `features/applications/list/application-list.ts` |
| Services + `HttpClient`, **intercepteur HTTP** (ajout du JWT, gestion du 401) | `core/services`, `core/interceptors` |
| Signals (`signal`, `computed`, `toSignal`) et mode zoneless | partout |
| Pipe personnalisé | `shared/status-label.pipe.ts` |
| Tests unitaires (Vitest + `HttpTestingController`) | `*.spec.ts` |

### Back-end — Node.js / Express 5 (`server/`)

| Notion | Où la voir |
| --- | --- |
| API REST structurée en routes / contrôleurs / modèles / middlewares | `src/` |
| **Mongoose** : schémas, validation, index, hooks `pre('save')`, `aggregate` | `src/models`, `application.controller.js` |
| Auth **JWT** + mots de passe hashés avec **bcrypt** | `auth.controller.js`, `middleware/auth.js` |
| Validation des entrées avec `express-validator` | `src/routes` |
| Gestion d'erreurs centralisée (400, 401, 404, 409, 422) | `middleware/error.js` |
| Sécurité : `helmet`, CORS restreint, limite de taille du body | `src/app.js` |
| Tests d'intégration (Jest + Supertest + MongoDB en mémoire) | `tests/` |

### Qualité

- **CI GitHub Actions** : tests de l'API sur un vrai MongoDB, tests et build Angular à chaque push.

## API REST

Toutes les routes `/api/applications` nécessitent le header `Authorization: Bearer <token>`.

| Méthode | Route | Description |
| --- | --- | --- |
| `POST` | `/api/auth/register` | Créer un compte |
| `POST` | `/api/auth/login` | Se connecter, renvoie un JWT |
| `GET` | `/api/auth/me` | Utilisateur connecté |
| `GET` | `/api/applications?search=&status=&sort=&page=&limit=` | Lister (filtres + pagination) |
| `GET` | `/api/applications/stats` | Statistiques du tableau de bord |
| `GET` | `/api/applications/:id` | Détail d'une candidature |
| `POST` | `/api/applications` | Créer |
| `PUT` | `/api/applications/:id` | Modifier |
| `DELETE` | `/api/applications/:id` | Supprimer |

## Lancer le projet en local

Prérequis : **Node.js 22+** et **MongoDB** (local ou via Docker).

```bash
# 1. MongoDB (si tu n'en as pas déjà un)
docker compose up -d

# 2. API
cd server
cp .env.example .env
npm install
npm run seed     # optionnel : crée un compte démo avec des candidatures
npm run dev      # http://localhost:3000

# 3. Front Angular (dans un autre terminal)
cd client
npm install
npm start        # http://localhost:4200 (les appels /api sont proxifiés vers l'API)
```

Compte de démonstration après `npm run seed` : `demo@alternance.dev` / `demo1234`.

## Déploiement

L'application est déployée en **un seul service** sur [Render](https://render.com) : Express sert l'API sous `/api` et le build Angular pour toutes les autres routes. La base est hébergée sur **MongoDB Atlas** (offre gratuite M0).

- `render.yaml` : blueprint Render (build, démarrage, health check, variables d'environnement)
- Variables à définir : `MONGODB_URI` (chaîne de connexion Atlas). `JWT_SECRET` est généré automatiquement par Render.

```bash
npm run build   # installe l'API, installe et build le front Angular
npm start       # démarre l'API en servant client/dist
```

## Tests

```bash
cd server && npm test                 # API : Jest + Supertest + MongoDB en mémoire
cd client && npx ng test --watch=false  # Angular : Vitest
```

## Structure

```
alternance-tracker/
├── client/                 # Angular 22
│   └── src/app/
│       ├── core/           # modèles, services, intercepteur, guards
│       ├── features/       # auth, dashboard, applications (liste + formulaire)
│       └── shared/         # pipe, helpers
├── server/                 # Node.js / Express 5 / Mongoose
│   ├── src/
│   │   ├── config/  models/  controllers/  routes/  middleware/  utils/
│   │   └── app.js, server.js
│   └── tests/
├── docker-compose.yml      # MongoDB local
└── .github/workflows/ci.yml
```

## Pistes d'amélioration

- Rappels par email pour les relances
- Vue Kanban avec glisser-déposer entre statuts
- Import d'offres depuis une URL
- Déploiement (Render / Railway + MongoDB Atlas)

---

Réalisé par **Franck** — [github.com/franckfone](https://github.com/franckfone)
