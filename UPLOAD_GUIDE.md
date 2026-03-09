# 🚀 FARM ISLAND - GUIDE D'UPLOAD RAILWAY + TELEGRAM

## � PRÉ-REQUIS

### ✅ Fichiers prêts
- ✅ `.env` - Configuration environnementale optimisée
- ✅ `.gitignore` - Fichiers sensibles ignorés
- ✅ `package.json` - Dépendances Node.js
- ✅ `server.js` - Backend Express complet
- ✅ `frontend/index-autonome.html` - App Telegram optimisée iPhone
- ✅ `railway.toml` - Configuration Railway

## 🔧 ÉTAPE 1: CRÉER BOT TELEGRAM

### 1. Via BotFather
```
1. Ouvrir Telegram → Rechercher "@BotFather"
2. /newbot
3. Nom: "Farm Island"
4. Username: "farm_island_bot" (doit finir par _bot)
5. Copier le BOT_TOKEN reçu
```

### 2. Configurer les commandes
```
/setcommands → Coller ce texte:
start - Bienvenue et menu principal
shop - Voir les produits
contact - Nous contacter
info - À propos de Farm Island
admin - Accès administrateur
```

### 3. Configurer la description
```
/setdescription → "Mini app Farm Island pour produits premium"
/setabouttext → "Découvrez nos produits de qualité supérieure"
```

## 🌐 ÉTAPE 2: UPLOAD GITHUB

### 1. Initialiser Git (dans le dossier du projet)
```bash
git init
git add .
git commit -m "Farm Island - Initial commit with categories management"
```

### 2. Créer repo GitHub
1. Aller sur github.com → "New repository"
2. Nom: `farm-island-telegram`
3. Public ou Private (votre choix)
4. NE PAS cocher "Add README"
5. Copier le lien: `https://github.com/VOTRE_USERNAME/farm-island-telegram.git`

### 3. Push vers GitHub
```bash
git remote add origin https://github.com/VOTRE_USERNAME/farm-island-telegram.git
git branch -M main
git push -u origin main
```

## 🚂 ÉTAPE 3: DÉPLOIEMENT RAILWAY

### 1. Créer projet Railway
1. Aller sur railway.app → "New Project"
2. Choisir "Deploy from GitHub repo"
3. Sélectionner `farm-island-telegram`
4. Cliquer "Deploy Now"

### 2. Configurer les variables Railway
1. Dans Railway → Settings → Variables
2. Ajouter ces variables:
```env
NODE_ENV=production
PORT=3000
ADMIN_PASSWORD=admin123
JWT_SECRET=farm_island_jwt_secret_2024_secure_key_here
SESSION_SECRET=farm_island_session_secret_2024_secure_key_here
SITE_NAME=Farm Island
SITE_URL=https://votre-app-name.railway.app
SUPPORT_EMAIL=contact@farmisland.com
```

### 3. Attendre le déploiement
- Railway va builder et déployer (2-3 minutes)
- Une fois déployé, copier l'URL: `https://votre-app-name.railway.app`

## 📱 ÉTAPE 4: CONFIGURATION WEBAPP TELEGRAM

### 1. Configurer BotFather pour WebApp
```
1. Retourner sur @BotFather
2. /myapps → Add WebApp
3. Nom: "Farm Island"
4. URL: https://votre-app-name.railway.app
5. Description: "Découvrez nos produits premium"
```

### 2. Tester l'app
1. Ouvrir Telegram → Rechercher "@farm_island_bot"
2. Cliquer "Start"
3. Cliquer "Ouvrir l'app"
4. Vérifier que tout fonctionne

## 🔧 ÉTAPE 5: PERSONNALISATION FINALE

### 1. Mettre à jour les variables Railway
Dans Railway → Settings → Variables:
```env
BOT_TOKEN=votre_bot_token_ici (de BotFather)
ADMIN_CHAT_ID=votre_chat_id_ici (optionnel)
WEBHOOK_URL=https://votre-app-name.railway.app/webhook
```

### 2. Ajouter votre logo (optionnel)
1. Placer `logo.png` dans le dossier racine
2. Commit et push:
```bash
git add logo.png
git commit -m "Add logo"
git push origin main
```

### 3. Redéployer Railway
- Railway va automatiquement redéployer
- Attendre 1-2 minutes

## ✅ ÉTAPE 6: VÉRIFICATION FINALE

### Tests à effectuer sur l'app Telegram:
- ✅ Navigation entre pages (Accueil/Boutique/Contact/Info)
- ✅ Filtre catégories (Weed/CBD/Hash/Edibles)
- ✅ Panel admin accessible (admin123)
- ✅ Ajout/suppression catégories fonctionnelles
- ✅ Persistance des données après rechargement
- ✅ Responsive iPhone 1080x1920

### Tests admin:
1. Cliquer "Admin" → Mot de passe: `admin123`
2. Onglet "Catégories" → Ajouter une catégorie
3. Onglet "Produits" → Modifier un produit
4. Vérifier que les changements sont persistés

## 🎯 RÉSULTAT FINAL

Votre Farm Island est maintenant :
- 📱 **Disponible sur Telegram** via @farm_island_bot
- 🌿 **Catégories 100% personnalisables** via admin
- 💾 **Persistance automatique** des données
- 📱 **Optimisé pour iPhone** 1080x1920
- 🔧 **Admin complet** avec gestion catégories
- 🚀 **Hébergé sur Railway** avec SSL gratuit

## 📞 URLs Finales
- **App Telegram**: `@farm_island_bot`
- **WebApp**: `https://votre-app-name.railway.app`
- **Admin**: Mot de passe `admin123`

## 🆘 SUPPORT EN CAS DE PROBLÈME

### Problèmes courants:
1. **Bot ne répond pas**: Vérifier BOT_TOKEN dans Railway
2. **App ne s'ouvre pas**: Vérifier URL WebApp dans BotFather
3. **Persistance ne marche pas**: Vérifier les variables Railway
4. **Admin inaccessible**: Vérifier ADMIN_PASSWORD

### Commandes utiles:
```bash
# Vérifier les logs Railway
railway logs

# Redéployer manuellement
git push origin main

# Tester en local
npm start
```

---

**🎉 FÉLICITATIONS ! Votre Farm Island est maintenant en ligne !**

L'app est prête à être utilisée par vos clients sur Telegram ! 🌿🚀
