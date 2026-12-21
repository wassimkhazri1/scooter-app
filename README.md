# 📱 TrottiGo — Application mobile (Front)

Application mobile de location de trottinettes électriques **TrottiGo**, destinée aux clients : inscription, connexion, réservation d'une trottinette et paiement de la course.

**Stack :** React Native · Expo · React Navigation · Axios · AsyncStorage · expo-location

> Cette application consomme l'API du projet **[scooter-backend](https://github.com/wassimkhazri1/scooter-backend.git)**. Le backend doit être installé et démarré avant de lancer l'application.

---

## ✅ Écrans disponibles

| Écran            | Description                                             | Statut                    |
| ---------------- | ------------------------------------------------------- | ------------------------- |
| **Login**        | Connexion par email et mot de passe (JWT)               | Livré                     |
| **Register**     | Création d'un compte client                             | Livré                     |
| **Réservation**  | Détail d'une trottinette et confirmation de réservation | Livré                     |
| **Payment**      | Récapitulatif de la course et choix du moyen de paiement | Livré                     |
| Home             | Liste des trottinettes disponibles                      | Prévu dans le PFE         |
| Ride             | Course en cours (durée, distance, coût estimé)          | Prévu dans le PFE         |
| Profile          | Informations du compte et déconnexion                   | Prévu dans le PFE         |

---

## 📋 Prérequis

| Outil                | Version minimale / remarque                              |
| -------------------- | -------------------------------------------------------- |
| Node.js              | 18 ou plus                                               |
| npm                  | 9 ou plus                                                |
| Git                  | —                                                        |
| Expo Go (téléphone)  | Application gratuite (Play Store / App Store)            |
| Backend TrottiGo     | Installé, initialisé (`npm run seed`) et démarré          |

Vérification :

```bash
node --version
npm --version
```

---

## 🚀 Installation et démarrage

### 1. Démarrer le backend

Suivez le README du backend, puis lancez le serveur :

```bash
cd scooter-backend
npm run seed     # création des tables et données de test (première fois uniquement)
npm start
```

Le serveur doit afficher `🚀 Serveur lancé sur http://0.0.0.0:3000`.

### 2. Récupérer le projet

```bash
git clone https://github.com/wassimkhazri1/scooter-app.git
cd scooter-app
```

### 3. Installer les dépendances

```bash
npm install
```

Si un module est signalé comme manquant au lancement, installez les packages spécifiques à Expo :

```bash
npx expo install @react-navigation/native @react-navigation/native-stack @react-navigation/bottom-tabs
npx expo install react-native-screens react-native-safe-area-context
npx expo install @react-native-async-storage/async-storage
npx expo install expo-location
npm install axios
```

### 4. Configurer l'adresse de l'API

Ouvrez le fichier `src/api/client.js` et adaptez la constante `API_URL` à votre environnement :

```javascript
const API_URL = "http://localhost:3000";
```

| Environnement               | Valeur de `API_URL`        |
| --------------------------- | -------------------------- |
| Expo Web (navigateur)       | `http://localhost:3000`    |
| Simulateur iOS (Mac)        | `http://localhost:3000`    |
| Émulateur Android           | `http://10.0.2.2:3000`     |
| Téléphone physique (Expo Go) | `http://<IP_DU_PC>:3000`  |

**Trouver l'IP de votre PC :**

- Windows : `ipconfig` → chercher « Adresse IPv4 » (ex : `192.168.1.10`)
- Mac / Linux : `ifconfig` ou `ip addr`

Exemple pour un téléphone physique :

```javascript
const API_URL = "http://192.168.1.10:3000";
```

> ⚠️ Le téléphone et le PC doivent être connectés **au même réseau Wi-Fi**.

### 5. Lancer l'application

```bash
npx expo start
```

Un QR code s'affiche dans le terminal. Trois options :

| Option | Cible                    | Procédure                                                              |
| ------ | ------------------------ | ---------------------------------------------------------------------- |
| A (recommandée) | Téléphone physique | Ouvrir Expo Go et scanner le QR code                              |
| B      | Émulateur Android        | Ouvrir un émulateur Android Studio, puis appuyer sur `a` dans le terminal |
| C      | Simulateur iOS (Mac)     | Appuyer sur `i` dans le terminal                                       |

Appuyez sur `w` pour ouvrir la version Web dans le navigateur.

---

## 🔑 Compte de test

Ces comptes sont créés par le seed du backend :

| Rôle   | Email                | Mot de passe |
| ------ | -------------------- | ------------ |
| Client | `wassim@example.com` | `123456`     |

Vous pouvez aussi créer votre propre compte depuis l'écran **Inscription** (email valide, téléphone à 8 chiffres).

---

## 💰 Tarification

| Élément                | Valeur       |
| ---------------------- | ------------ |
| Prix de déverrouillage | 1 DT         |
| Prix par minute        | 0,3 DT/min   |

Exemple : une course de 3 minutes coûte 1 + 3 × 0,3 = **1,9 DT**.

---

## 🔐 Autorisations demandées

Au premier lancement, l'application demande :

- **la localisation** : nécessaire pour les fonctions liées à la position des trottinettes et au trajet ;
- **l'accès à Internet** : indispensable pour communiquer avec l'API.

---

## 🧪 Parcours de test rapide

1. **S'inscrire** : créez un compte (email valide, téléphone à 8 chiffres).
2. **Se connecter** avec les identifiants créés (ou `wassim@example.com` / `123456`).
3. **Réserver** : ouvrez une trottinette disponible, puis appuyez sur « Réserver & Démarrer ».
4. **Payer** : à la fin de la course, vérifiez le récapitulatif (durée, distance, total) et choisissez un moyen de paiement.

---

## 🔌 Communication avec l'API

Toutes les requêtes passent par le client Axios défini dans `src/api/client.js` :

- le jeton JWT est enregistré dans **AsyncStorage** après la connexion ;
- il est ajouté automatiquement à chaque requête dans l'en-tête `Authorization: Bearer <token>` ;
- le délai maximal d'une requête est de **10 secondes**.

| Fonction              | Requête                                     |
| --------------------- | ------------------------------------------- |
| Connexion             | `POST /auth/login`                          |
| Inscription           | `POST /auth/register`                       |
| Profil                | `GET /auth/me`                              |
| Liste des trottinettes | `GET /scooters`                            |
| Réserver              | `POST /reservations`                        |
| Mes réservations      | `GET /reservations/mes-reservations`        |
| Annuler               | `PATCH /reservations/:id/annuler`           |
| Démarrer la location  | `POST /reservations/:id/demarrer`           |
| Terminer la location  | `POST /reservations/:id/terminer`           |
| Payer                 | `POST /payments`                            |
| Historique paiements  | `GET /payments/historique`                  |

---

## 📁 Structure du projet

```text
scooter-app/
├── App.js
├── app.json
├── package.json
└── src/
    ├── api/
    │   └── client.js              # Client Axios + endpoints
    ├── context/
    │   └── AuthContext.js         # Session utilisateur (JWT)
    ├── navigation/
    │   └── AppNavigator.js        # Navigation (pile + onglets)
    └── screens/
        ├── LoginScreen.js
        ├── RegisterScreen.js
        ├── HomeScreen.js
        ├── ReservationScreen.js
        ├── RideScreen.js
        ├── PaymentScreen.js
        └── ProfileScreen.js
```

---

## 🛠️ Dépannage

| Problème                                         | Cause probable et solution                                                                                         |
| ------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------ |
| `Network Error` ou délai dépassé                 | Le backend n'est pas démarré, ou `API_URL` est incorrecte. Sur téléphone, `localhost` ne fonctionne pas : utilisez l'IP du PC. |
| Le téléphone n'atteint pas le serveur            | PC et téléphone sur des réseaux différents, ou pare-feu : autorisez le port TCP 3000 (Windows Defender → Règle de trafic entrant). |
| Émulateur Android : connexion impossible         | Utilisez `http://10.0.2.2:3000` à la place de `localhost`.                                                         |
| `401 Unauthorized`                               | Jeton absent ou expiré : déconnectez-vous puis reconnectez-vous.                                                   |
| Connexion refusée avec le compte de test         | Le seed n'a pas été exécuté sur le backend : lancez `npm run seed` dans `scooter-backend`.                          |
| L'annulation d'une réservation échoue sur Expo Web | Ajoutez `"PATCH"` dans la liste `methods` du CORS du backend (`server.js`), puis redémarrez le serveur.          |
| Module introuvable                               | Exécutez `npm install`, puis les commandes `npx expo install ...` de l'étape 3.                                     |
| Comportement étrange après une modification      | Videz le cache : `npx expo start -c`.                                                                              |
| La localisation ne fonctionne pas                | Vérifiez que l'autorisation de localisation est accordée à Expo Go dans les paramètres du téléphone.               |

---

## 🔗 Projet associé

Backend (API REST Node.js / Express / MySQL) :
[scooter-backend](https://github.com/wassimkhazri1/scooter-backend.git)

---

## 👥 Projet

Projet de fin d'études — ISET Jendouba, 3ème année DSI (2026-2027).
