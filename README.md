# 🍽️ SmartMeal – Application de Restauration Intelligente

> Projet Agile – Groupe 5 | Cours : Gestion Agile de Projet | Pr. Youssef Lefdaoui

## 📋 Description

SmartMeal est une application web de restauration intelligente permettant aux utilisateurs de :
- Gérer leur profil nutritionnel (santé & préférences)
- Réserver des repas à l'avance
- Consulter les valeurs nutritionnelles de chaque plat
- Recevoir des suggestions personnalisées basées sur leur historique
- Suivre l'historique de leurs commandes

## 🏗️ Architecture

```
smartmeal/
├── frontend/          # React.js (SPA)
│   └── src/
│       ├── components/
│       ├── screens/
│       └── context/
├── backend/           # Node.js + Express REST API
│   ├── routes/
│   ├── middleware/
│   └── db/
└── docs/              # Documentation Agile
```

## 🚀 Installation & Lancement

### Prérequis
- Node.js >= 18
- npm >= 9

### Backend
```bash
cd backend
npm install
cp .env.example .env
npm start
# API disponible sur http://localhost:3001
```

### Frontend
```bash
cd frontend
npm install
npm start
# App disponible sur http://localhost:3000
```

## 🔗 API Endpoints

| Méthode | Route | Description |
|---------|-------|-------------|
| POST | `/api/auth/register` | Inscription |
| POST | `/api/auth/login` | Connexion |
| GET/PUT | `/api/profile` | Profil utilisateur |
| GET | `/api/meals` | Liste des repas |
| GET | `/api/meals/:id` | Détail + nutrition |
| POST | `/api/reservations` | Nouvelle réservation |
| GET | `/api/reservations` | Mes réservations |
| GET | `/api/history` | Historique repas |
| GET | `/api/suggestions` | Suggestions personnalisées |

## 👥 Équipe – Groupe 5

| Membre | Rôle |
|--------|------|
| Prénom NOM | Lead Frontend (React) |
| Prénom NOM | Lead Backend (Node.js) |
| Prénom NOM | Dev Mobile + QA |
| Prénom NOM | DevOps + Documentation |

## 📦 Stack Technique

- **Frontend** : React.js, React Router, Axios, CSS Modules
- **Backend** : Node.js, Express, JWT, bcrypt
- **Base de données** : SQLite (dev) → PostgreSQL (prod)
- **Tests** : Jest

## 📄 Licence

MIT – Projet académique 2026
