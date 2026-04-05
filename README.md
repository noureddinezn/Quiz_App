# Quiz Multi Niveaux - Vue 3 + TypeScript

Application frontend de Quiz/QCM avec consommation API REST via Fetch, gestion d'etat Pinia, timer global et progression sur 3 niveaux.

## Stack

- Vue 3 (Composition API)
- TypeScript
- Vite
- Pinia
- Vue Router
- Fetch API (sans Axios)

## Fonctionnalites implementees

- Page d'accueil avec demarrage de partie
- Selection de categorie (optionnelle)
- Quiz en 3 niveaux
- 5 questions par niveau
- 4 choix par question (QCM)
- 20 points par bonne reponse
- Conditions de passage:
  - Niveau 1: minimum 40/100
  - Niveau 2: minimum 60/100
  - Niveau 3: minimum 80/100
- Timer global de 5 minutes (300s) pour toute la partie
- Fin de partie automatique:
  - GAME OVER si temps ecoule
  - YOU WIN !! si 3 niveaux valides
  - Echec sinon
- Page resultat dediee avec recapitulatif

## API REST utilisee

Open Trivia DB:

https://opentdb.com/api.php?amount=5&type=multiple&difficulty=<difficulty>&category=<category>

Le parametre category est optionnel.

## Lancer le projet

1. Installer les dependances

	npm install

2. Lancer en developpement

	npm run dev

3. Build production

	npm run build

4. Preview du build

	npm run preview

## Structure principale

- src/views/Home.vue: ecran d'accueil
- src/views/Quiz.vue: logique de jeu, questions, score, timer
- src/views/Result.vue: ecran de resultat final
- src/stores/quiz.ts: etat global et actions du jeu
- src/router/index.ts: navigation

## Regles de scoring

- 1 bonne reponse = 20 points
- 5 questions par niveau = 100 points max par niveau
- 3 niveaux = 300 points max au total
