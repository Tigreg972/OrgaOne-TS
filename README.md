# OrgaOne — Version pédagogique M1 DEV

Une reprise des modules principaux du projet OrgaOne V2, avec React, Vite et NestJS, dans les trois workspaces frontend/backend/shared .

## Démarrage

Depuis la racine OrgaOne-TS (Node.js 24 LTS recommandé) :

```powershell
npm install
npm run typecheck
npm run build
.\DEMARRER.bat
```

Si le projet est déjà installé, appliquer le correctif à la place : les dépendances sont inchangées.

Frontend : http://localhost:5173. Backend : http://localhost:3000/api.

## Modules

- Tableau de bord : compteurs, documents récents, échéances et avancement UpdateOnce.
- Documents : ajouter une fiche ou joindre PDF/PNG/JPEG (4 Mo maximum), modifier, supprimer, rechercher, filtrer, télécharger.
- Échéances : ajout, modification, date limite et validation de réalisation.
- Calendrier : vue mensuelle des échéances et navigation par mois.
- UpdateOnce : saisie d'un changement d'adresse, d'email ou de téléphone ; proposition d'organismes selon le type ; suivi manuel individuel et progression. L'application conserve la nouvelle information dans le profil local. Aucun organisme réel n'est contacté.
- Notifications : alertes calculées pour les échéances proches et les changements actifs.
- Recherche globale : recherche par titre et détail dans les documents, échéances, organismes et changements.
- Mon espace : profil et liste des organismes fictifs.

## Architecture et typage

- shared/index.d.ts : types partagés (primitifs, alias, interfaces, unions, intersections, types utilitaires).
- backend/src/app.controller.ts : routes HTTP et contrôle des entrées unknown.
- backend/src/app.service.ts : cas d'usage.
- backend/src/types/repository.ts : interface Repository<T>.
- backend/src/infrastructure/memory.repository.ts : stockage générique réutilisable.
- frontend/src/services/api.ts : appel HTTP générique et contrôle des réponses.
- frontend/src/pages : pages React, composants et formulaires typés.

## API

| Méthode | Route | Fonction |
|---|---|---|
| GET | /api | Profil |
| GET | /api/dashboard | Données du tableau de bord |
| POST | /api/documents | Ajouter document / fichier |
| PATCH | /api/documents/:id | Modifier les métadonnées |
| DELETE | /api/documents/:id | Supprimer |
| GET | /api/documents/:id/file | Télécharger |
| POST | /api/deadlines | Créer une échéance |
| PATCH | /api/deadlines/:id | Modifier une échéance |
| POST | /api/changes | Déclarer un changement |
| PATCH | /api/changes/:id/targets/:targetId | Mettre à jour un statut |

Voir TYPAGE-SIMPLE.md pour les notions évaluées, et RECETTE.md pour le parcours de démonstration.

## Limites

Ce n'est pas le produit OrgaOne complet de production. Les données, y compris les fichiers joints, sont conservées uniquement en mémoire et disparaissent au redémarrage du backend. Le serveur écoute en local uniquement. Utiliser des exemples fictifs, jamais de vrais justificatifs sensibles. Aucun compte réel, authentification, chiffrement, OCR, IA, connecteur email, paiement ou transmission à de vrais organismes. La proposition des organismes repose sur des règles simples de démonstration, pas un annuaire officiel.

Le logo et les icônes sont repris de la version OrgaOne V2 fournie par l'utilisateur. La charte violet/vert est conservée.
