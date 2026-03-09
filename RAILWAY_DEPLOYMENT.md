# 🚀 Déploiement Railway - Luxury Shop Telegram Mini App

## 📋 Prérequis
- Compte Railway (gratuit pour commencer)
- Bot Telegram créé
- Repository GitHub avec le code

## 🔧 Étape 1: Préparation du Repository

1. **Push sur GitHub** :
```bash
git add .
git commit -m "Add Railway backend support"
git push origin main
```

2. **Structure des fichiers** :
```
minii-app-2/
├── server.js              # Backend Express
├── package.json           # Dépendances
├── railway.toml           # Config Railway
├── frontend/
│   └── index-autonome.html # Frontend hybride
└── backend/               # (optionnel)
```

## 🌐 Étape 2: Configuration Railway

1. **Créer un nouveau projet Railway** :
   - Connectez votre compte GitHub
   - Sélectionnez votre repository
   - Railway détectera automatiquement le Node.js project

2. **Variables d'environnement** :
   - Pas besoin de variables pour cette version simple
   - Railway utilise automatiquement le PORT

3. **Configuration du build** :
   - Railway installera automatiquement les dépendances
   - La commande `npm start` lancera `server.js`

## 📱 Étape 3: Configuration Telegram

1. **URL du WebApp** :
   - Une fois déployé, Railway vous donnera une URL comme : `https://your-app-name.railway.app`
   - Allez dans BotFather → `/mybots` → Menu Bot → Web App Settings
   - Entrez cette URL dans "Webapp URL"

2. **URL de retour** :
   - Dans les mêmes settings, configurez "Return URLs"
   - Ajoutez : `https://your-app-name.railway.app`

## ⚙️ Étape 4: Vérification

1. **Test du serveur** :
   - Visitez : `https://your-app-name.railway.app/health`
   - Devrait afficher : `{"status":"ok","timestamp":"..."}`

2. **Test de l'API** :
   - Visitez : `https://your-app-name.railway.app/api/data`
   - Devrait retourner les données JSON

3. **Test du frontend** :
   - Visitez : `https://your-app-name.railway.app/`
   - L'app devrait fonctionner en mode "SERVER"

## 🔒 Persistance des Données

### **Comment ça marche** :
- **Mode Local** : LocalStorage (développement)
- **Mode Railway** : Fichier `data.json` sur le serveur
- **Détection automatique** : Le code choisit le bon mode

### **Où sont stockées les données sur Railway** :
- Dans un fichier `data.json` à la racine du projet
- Persiste entre les redéploiements
- Accessible via l'API `/api/data`

### **Backup des données** :
- Le fichier `data.json` est dans votre repository
- Vous pouvez l'exporter via le panel admin
- Railway a un système de fichiers persistant

## 🚨 Dépannage

### **Problème : L'app ne démarre pas**
- Vérifiez les logs Railway
- Assurez-vous que `package.json` a `"start": "node server.js"`
- Vérifiez que tous les fichiers sont bien dans le repo

### **Problème : Les données ne se sauvegardent pas**
- Vérifiez la console du navigateur
- Le mode doit être "SERVER" et non "LOCAL"
- Testez l'API : `/api/data` (GET et POST)

### **Problème : Telegram n'affiche pas l'app**
- Vérifiez l'URL dans BotFather
- Assurez-vous que l'URL est HTTPS
- Testez l'URL directement dans le navigateur

## 📊 Monitoring Railway

1. **Logs** : Voir les logs de l'application
2. **Metrics** : Usage CPU, mémoire, réseau
3. **Deployments** : Historique des déploiements
4. **Settings** : Variables d'environnement

## 🔄 Mises à jour

Pour mettre à jour l'app :
1. Faites vos changements en local
2. Commit et push sur GitHub
3. Railway déploie automatiquement
4. Les données sont préservées

## 💡 Conseils

- **Test local** : Utilisez `npm run dev` pour le développement
- **Production** : Railway gère automatiquement le HTTPS
- **Scaling** : Railway peut scaler si besoin
- **Domain** : Vous pouvez ajouter un domaine personnalisé

## 🎉 Résultat

Une fois déployé, votre app Telegram :
- ✅ Fonctionne sur Railway avec persistance
- ✅ Garde toutes les modifications admin
- ✅ Est accessible via Telegram WebApp
- ✅ A un backend API robuste
- ✅ Peut gérer de multiples utilisateurs

---

**URL finale** : `https://your-app-name.railway.app`
**Bot Telegram** : Votre bot avec WebApp configuré
**Admin** : Mot de passe `admin123`
