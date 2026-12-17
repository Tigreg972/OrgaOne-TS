# TypeScript : notions du cours et barème

| Critère | Points du barème | Exemples |
|---|---:|---|
| Respect des consignes | 4 | Démonstration du front et des routes réelles ; voir RECETTE.md |
| Typage des données | 2 | string, number, boolean, objets, tableaux et littéraux |
| Types et interfaces | 3 | ID, User, Role, Administrator, CreateDocument |
| Sécurité du typage | 2 | unknown, narrowing et type guards dans les validations |
| Génériques | 2 | Repository<T>, MemoryRepository<T> et request<T> |
| Types utilitaires | 2 | Pick, Partial, Omit dans les contrats de création/modification |
| Qualité du code | 3 | Présentation, service, repository, données partagées |
| Documentation | 2 | TSDoc et README |

Les usages sont réels : le repository gère documents, échéances, organismes et changements ; les guards vérifient les données aux frontières HTTP ; le mode strict est actif. Les types des variables simples sont déduits par TypeScript.

Ce document explique où montrer le travail, pas une note attribuée. Objectif personnel : 18/20. Les consignes exactes du TP restent à confirmer.

## Exemples à expliquer

- Alias : ID est un number.
- Union : Role vaut admin ou user.
- Interface : User définit la structure d'un utilisateur.
- Intersection : Administrator combine User et des permissions.
- unknown : le corps d'une requête est vérifié avant d'être utilisé.
- Type guard : isCreateChange(value: unknown): value is CreateChange.
- Générique : Repository<T> évite la duplication entre modèles.
- Pick sélectionne les champs d'entrée ; Partial rend certains champs facultatifs ; Omit exclut l'identifiant généré.
- TSDoc explique le contrat d'une fonction avec @param, @returns ou @remarks.
