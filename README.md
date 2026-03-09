# Telegram Mini App - Boutique E-commerce

Une mini application Telegram complète pour une boutique en ligne avec panel d'administration intégré.

## 🚀 Fonctionnalités

### Mini App Utilisateur
- **Intégration SDK Telegram** : Expérience native dans Telegram
- **Catalogue produits** : Grille responsive avec filtres catégories
- **Recherche temps réel** : Recherche instantanée des produits
- **Panier intelligent** : Gestion des quantités et calcul automatique
- **Commande simplifiée** : Pré-remplissage automatique des infos utilisateur
- **Design noir transparent** : Interface moderne avec effets glassmorphism
- **Animations fluides** : Transitions et micro-interactions soignées

### Panel Admin
- **Authentification sécurisée** : Token JWT avec mot de passe admin
- **Dashboard statistiques** : Vue d'ensemble des ventes et produits
- **Gestion produits** : CRUD complet avec upload d'images
- **Gestion commandes** : Suivi des statuts et détails clients
- **Notifications Telegram** : Alertes automatiques pour nouvelles commandes

## 🛠 Stack Technique

- **Frontend** : HTML5, CSS3, JavaScript Vanilla
- **Backend** : Node.js + Express
- **Base de données** : JSONBin.io
- **Hébergement** : Railway
- **Authentification** : JWT
- **Notifications** : Telegram Bot API

## 📁 Structure du Projet

```
project/
├── backend/
│   ├── server.js              # Serveur principal Express
│   ├── routes/
│   │   ├── products.js        # Routes API produits
│   │   └── orders.js          # Routes API commandes
│   ├── helpers/
│   │   └── jsonbin.js         # Helper JSONBin.io
│   ├── .env.example           # Variables d'environnement
│   └── package.json           # Dépendances backend
├── frontend/
│   ├── index.html             # Mini app utilisateur
│   ├── admin.html             # Panel admin
│   ├── css/
│   │   └── style.css          # Styles complets
│   └── js/
│       ├── app.js             # Logique utilisateur
│       └── admin.js           # Logique admin
├── railway.toml                # Configuration Railway
├── package.json               # Dépendances racine
└── README.md                  # Documentation
```

## 🚀 Installation et Déploiement

### 1. Cloner le projet

```bash
git clone <repository-url>
cd telegram-mini-app
```

### 2. Configuration JSONBin.io

1. Créez un compte sur [JSONBin.io](https://jsonbin.io)
2. Créez deux bins :
   - Un pour les produits
   - Un pour les commandes
3. Récupérez vos API keys et bin IDs

### 3. Configuration Bot Telegram

1. Créez un bot via [@BotFather](https://t.me/BotFather)
2. Obtenez votre `BOT_TOKEN`
3. Récupérez votre `ADMIN_CHAT_ID` (envoyez un message à votre bot et utilisez `/getChatID`)
4. Configurez le menu button :
   ```
   /setmenubutton
   Choisissez votre bot
   Texte: "🛒 Boutique"
   URL: https://votre-app-railway.app
   ```

### 4. Variables d'Environnement

Créez un fichier `.env` dans le dossier `backend/` :

```env
PORT=3000
JSONBIN_API_KEY=votre_jsonbin_api_key
BIN_PRODUCTS_ID=votre_bin_id_produits
BIN_ORDERS_ID=votre_bin_id_commandes
BOT_TOKEN=votre_bot_token
ADMIN_CHAT_ID=votre_admin_chat_id
ADMIN_PASSWORD=votre_mot_de_passe_admin
JWT_SECRET=votre_cle_secrete_jwt
```

### 5. Installation des dépendances

```bash
# Installer les dépendances backend
cd backend
npm install

# Revenir au dossier racine
cd ..
```

### 6. Déploiement sur Railway

1. Connectez-vous à [Railway](https://railway.app)
2. Créez un nouveau projet
3. Connectez votre repository GitHub
4. Configurez les variables d'environnement dans Railway
5. Déployez le projet

## 🎨 Personnalisation

### Logo et Images

Remplacez les URLs des images par vos propres assets :

- **Logo** : Remplacez `https://picsum.photos/40/40?random=logo` dans les fichiers HTML
- **Produits** : Utilisez vos propres URLs d'images dans le panel admin
- **Design** : Modifiez les variables CSS dans `frontend/css/style.css`

### Couleurs et Thème

Personnalisez le thème en modifiant les variables CSS dans `style.css` :

```css
:root {
  --tg-theme-bg-color: #votre_couleur_fond;
  --tg-theme-button-color: #votre_couleur_bouton;
  /* ... autres variables */
}
```

## 📱 Utilisation

### Pour les clients

1. Ouvrez Telegram
2. Trouvez le menu button de votre bot
3. Parcourez le catalogue
4. Ajoutez des produits au panier
5. Validez votre commande

### Pour l'administrateur

1. Accédez à `https://votre-app-railway.app/admin`
2. Connectez-vous avec votre mot de passe admin
3. Gérez les produits et commandes
4. Recevez les notifications Telegram

## 🔧 API Endpoints

### Produits
- `GET /api/products` - Lister tous les produits
- `GET /api/products/:id` - Obtenir un produit
- `POST /api/products` - Ajouter un produit (admin)
- `PUT /api/products/:id` - Modifier un produit (admin)
- `DELETE /api/products/:id` - Supprimer un produit (admin)

### Commandes
- `GET /api/orders` - Lister les commandes (admin)
- `POST /api/orders` - Créer une commande
- `PUT /api/orders/:id/status` - Modifier le statut (admin)

### Authentification
- `POST /api/admin/login` - Connexion admin

## 🚨 Dépannage

### Problèmes courants

1. **Erreur 403 JSONBin** : Vérifiez votre API key et bin IDs
2. **Notifications Telegram** : Assurez-vous que le bot a accès au chat admin
3. **Menu button ne fonctionne pas** : Vérifiez l'URL de déploiement
4. **Styles ne s'affichent pas** : Vérifiez les chemins des fichiers CSS

### Logs et Debugging

Pour activer les logs de développement :

```bash
cd backend
npm run dev
```

## 📄 License

Ce projet est sous licence MIT.

## 🤝 Support

Pour toute question ou problème :
- Consultez la documentation
- Vérifiez les logs d'erreur
- Contactez le support technique

---

**Développé avec ❤️ pour Telegram**
