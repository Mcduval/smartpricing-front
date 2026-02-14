# 🚀 Guide de Démarrage Rapide - SmartPricing Transport

## Installation en 3 étapes

### 1️⃣ Installer les dépendances
```bash
npm install
```

### 2️⃣ Lancer l'application
```bash
npm start
```

### 3️⃣ Ouvrir dans le navigateur
L'application s'ouvrira automatiquement sur `http://localhost:3000`

---

## 📱 Test de l'Application

### Tester le Mode Passager

1. **Page d'accueil** → Cliquez sur "Je suis passager"

2. **Recherche de course:**
   - Départ: "Bonapriso, Douala"
   - Arrivée: "Akwa, Douala"
   - Type: Taxi ou Moto
   - Distance: Ajuster avec le slider (ex: 5 km)
   - Mode: Jour/Nuit
   - Zone: Centre/Périphérie
   - → Cliquez "Estimer le prix"

3. **Liste des conducteurs:**
   - Consultez les conducteurs disponibles
   - Triez par distance, note ou prix
   - → Sélectionnez un conducteur

4. **Confirmation:**
   - Vérifiez les détails
   - → Cliquez "Confirmer la réservation"

5. **Suivi:**
   - Suivez la course en temps réel
   - Statut s'actualise automatiquement
   - → Cliquez "Terminer la course" quand prêt

6. **Notation:**
   - Attribuez 1-5 étoiles
   - Ajoutez un commentaire
   - → Cliquez "Soumettre la notation"

### Tester le Mode Conducteur

1. **Page d'accueil** → Cliquez sur "Je suis conducteur"

2. **Tableau de bord:**
   - Activez le statut "En ligne"
   - Consultez vos gains du jour
   - Voir les demandes disponibles

3. **Accepter une course:**
   - → Cliquez "Accepter" sur une demande

4. **Navigation:**
   - Étape 1: → Cliquez "J'ai récupéré le passager"
   - Étape 2: → Cliquez "Course terminée"

5. **Notation du passager:**
   - Attribuez des étoiles
   - → Cliquez "Terminer et noter"

---

## 🌐 Test sur Mobile

### Option 1: Même réseau WiFi
1. Trouvez l'adresse IP de votre ordinateur:
   - Windows: `ipconfig`
   - Mac/Linux: `ifconfig` ou `ip addr`
2. Sur votre mobile, ouvrez: `http://[VOTRE-IP]:3000`
   (ex: `http://192.168.1.10:3000`)

### Option 2: Tunnel (ngrok)
```bash
# Installer ngrok
npm install -g ngrok

# Dans un autre terminal
ngrok http 3000
```
Utilisez l'URL HTTPS fournie sur votre mobile.

---

## 🔧 Résolution de Problèmes

### Le serveur ne démarre pas
```bash
# Nettoyer les dépendances
rm -rf node_modules package-lock.json
npm install
npm start
```

### Erreur "port 3000 already in use"
```bash
# Tuer le processus sur le port 3000
# Windows
netstat -ano | findstr :3000
taskkill /PID [PID] /F

# Mac/Linux
lsof -ti:3000 | xargs kill -9
```

### Erreurs API
- Vérifiez que l'URL du backend est correcte dans `src/services/api.js`
- L'URL actuelle: `https://transport-api.onrender.com/api`
- Les services Render peuvent être en veille, attendez quelques secondes

---

## 📦 Build pour Production

```bash
# Créer un build optimisé
npm run build

# Les fichiers seront dans le dossier /build

# Pour tester le build localement
npm install -g serve
serve -s build
```

---

## 🎨 Personnalisation

### Changer les couleurs
Éditez `src/styles/global.css` → Variables CSS (`:root`)

### Modifier l'API Backend
Éditez `src/services/api.js` → `API_BASE_URL`

### Ajouter des fonctionnalités
- Composants: `src/components/`
- Pages: `src/pages/`
- État global: `src/context/AppContext.js`

---

## 📊 Structure des Données

### Estimation de prix (POST /estimate)
```json
{
  "distance": 5,
  "vehicleType": "taxi",
  "isNight": false,
  "zone": "centre"
}
```

### Création de course (POST /rides)
```json
{
  "passengerId": "1",
  "driverId": "2",
  "pickupAddress": "Bonapriso, Douala",
  "destinationAddress": "Akwa, Douala",
  "distance": 5,
  "estimatedPrice": 2500,
  "vehicleType": "taxi"
}
```

### Notation (POST /ratings)
```json
{
  "rideId": "1",
  "fromUserId": "1",
  "toDriverId": "2",
  "score": 5,
  "comment": "Excellent!",
  "type": "passenger_to_driver"
}
```

---

## 🎯 Checklist pour le Hackathon

- ✅ Application installée et fonctionne
- ✅ Mode passager testé de bout en bout
- ✅ Mode conducteur testé de bout en bout
- ✅ Design responsive vérifié sur mobile
- ✅ API backend connectée
- ✅ PWA installable testée
- ✅ README et documentation complétés

---

## 💡 Conseils pour la Démo

1. **Préparez 2 navigateurs** (ou 2 appareils):
   - Un pour le passager
   - Un pour le conducteur

2. **Scénario de démonstration:**
   - Passager: Recherche → Sélection → Confirmation
   - Conducteur: Acceptation → Navigation → Complétion
   - Notation mutuelle

3. **Points à mettre en avant:**
   - Interface mobile-first intuitive
   - Prix transparents
   - Notation bidirectionnelle
   - Design moderne et professionnel

---

## 📞 Aide

Si vous rencontrez des problèmes, vérifiez:
1. Node.js est bien installé: `node --version`
2. Les dépendances sont installées: dossier `node_modules` existe
3. Le port 3000 est libre
4. Votre connexion internet fonctionne (pour les appels API)

**Bon hackathon! 🚀**