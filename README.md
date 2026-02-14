# SmartPricing Transport

Application mobile-first (PWA) pour le transport par taxis et motos-taxis à Douala, Cameroun.

## 🎯 Fonctionnalités

### Pour les Passagers
- ✅ Estimation transparente des prix de course
- 🚖 Recherche de conducteurs à proximité
- 💳 Paiement Mobile Money
- ⭐ Notation des conducteurs
- 📍 Suivi de course en temps réel

### Pour les Conducteurs
- 📊 Tableau de bord avec statistiques
- 🔔 Réception de demandes de course
- 🗺️ Navigation GPS
- 💰 Suivi des gains quotidiens
- ⭐ Notation des passagers

## 🚀 Installation

### Prérequis
- Node.js (v14 ou supérieur)
- npm ou yarn

### Étapes d'installation

1. **Cloner ou télécharger le projet**
```bash
cd smartpricing-transport
```

2. **Installer les dépendances**
```bash
npm install
```

3. **Lancer l'application en développement**
```bash
npm start
```

L'application sera accessible sur `http://localhost:3000`

## 📱 Utilisation

### Mode Passager
1. Sur la page d'accueil, cliquez sur "Je suis passager"
2. Saisissez vos adresses de départ et d'arrivée
3. Choisissez le type de véhicule (Taxi ou Moto)
4. Ajustez la distance et les paramètres (jour/nuit, zone)
5. Cliquez sur "Estimer le prix"
6. Consultez la liste des conducteurs disponibles
7. Sélectionnez un conducteur
8. Confirmez votre réservation
9. Suivez votre course en temps réel
10. Notez votre expérience

### Mode Conducteur
1. Sur la page d'accueil, cliquez sur "Je suis conducteur"
2. Activez votre statut "En ligne"
3. Consultez les demandes de course à proximité
4. Acceptez ou refusez les demandes
5. Naviguez vers le passager puis vers la destination
6. Marquez les étapes (passager récupéré, course terminée)
7. Notez le passager

## 🏗️ Structure du Projet

```
smartpricing-transport/
├── public/
│   ├── index.html
│   └── manifest.json
├── src/
│   ├── components/
│   │   ├── Header.js
│   │   ├── Footer.js
│   │   ├── LoadingSpinner.js
│   │   └── ErrorBoundary.js
│   ├── pages/
│   │   ├── HomePage.js
│   │   ├── PassengerSearchPage.js
│   │   ├── PassengerDriversPage.js
│   │   ├── PassengerConfirmPage.js
│   │   ├── PassengerTrackingPage.js
│   │   ├── PassengerRatingPage.js
│   │   ├── DriverDashboardPage.js
│   │   ├── DriverNavigationPage.js
│   │   └── DriverRatingPage.js
│   ├── context/
│   │   └── AppContext.js
│   ├── services/
│   │   └── api.js
│   ├── styles/
│   │   └── global.css
│   ├── App.js
│   ├── index.js
│   └── serviceWorkerRegistration.js
├── package.json
└── README.md
```

## 🔌 API Backend

L'application communique avec le backend déployé sur Render:
**Base URL:** `https://transport-api.onrender.com/api`

### Endpoints disponibles:
- `GET /users` - Liste des utilisateurs
- `GET /users/:id` - Détail d'un utilisateur
- `GET /drivers/nearby` - Conducteurs à proximité
- `POST /estimate` - Calcul du prix
- `POST /rides` - Création d'une course
- `POST /ratings` - Notation

## 🎨 Charte Graphique

- **Couleur primaire:** #1a237e (Bleu foncé)
- **Couleur secondaire:** #ff6b35 (Orange)
- **Succès:** #4caf50 (Vert)
- **Erreur:** #f44336 (Rouge)
- **Police:** Système (Inter, -apple-system, sans-serif)

## 📦 Build pour Production

```bash
npm run build
```

Les fichiers optimisés seront générés dans le dossier `build/`.

## 🌐 PWA (Progressive Web App)

L'application est configurée comme PWA et peut être installée sur mobile:
- Installation directe sur l'écran d'accueil
- Fonctionnement hors ligne (avec service worker)
- Notifications push (à venir)

## 🔧 Technologies Utilisées

- **React 18** - Interface utilisateur
- **React Router v6** - Navigation
- **Context API** - Gestion d'état
- **CSS pur** - Styles mobile-first
- **Service Worker** - Fonctionnalités PWA
- **Fetch API** - Appels HTTP

## 📝 Scripts Disponibles

- `npm start` - Lance le serveur de développement
- `npm run build` - Crée un build optimisé
- `npm test` - Lance les tests
- `npm run eject` - Éjecte la configuration (irreversible)

## 🤝 Contribution

Ce projet a été développé pour le hackathon SmartPricing Transport.

## 📄 Licence

MIT

## 👥 Auteurs

Équipe SmartPricing Transport - Douala, Cameroun

## 🐛 Rapport de Bugs

Pour signaler un bug, veuillez ouvrir une issue sur le dépôt du projet.

## 📞 Support

Pour toute question ou support, contactez l'équipe de développement.