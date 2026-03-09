require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const jwt = require('jsonwebtoken');

const productsRouter = require('./routes/products');
const ordersRouter = require('./routes/orders');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../frontend')));

// JWT Middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Token requis' });
  }

  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Token invalide' });
    }
    req.user = user;
    next();
  });
};

// Routes
app.use('/api/products', productsRouter);
app.use('/api/orders', ordersRouter);

// Admin auth route
app.post('/api/admin/login', (req, res) => {
  const { password } = req.body;
  
  console.log('Tentative de connexion avec:', password);
  console.log('Mot de passe attendu:', process.env.ADMIN_PASSWORD);
  
  if (password === process.env.ADMIN_PASSWORD) {
    const token = jwt.sign({ role: 'admin' }, process.env.JWT_SECRET, { expiresIn: '24h' });
    res.json({ token });
  } else {
    res.status(401).json({ error: 'Mot de passe incorrect' });
  }
});

// Serve frontend
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

app.get('/admin', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/admin.html'));
});

// Initialize demo data
const initializeDemoData = async () => {
  const jsonbin = require('./helpers/jsonbin');
  
  try {
    // Check if products exist
    const products = await jsonbin.read(process.env.BIN_PRODUCTS_ID);
    
    if (!products || products.length === 0) {
      // Create demo products
      const demoProducts = [
        {
          id: 1,
          name: "Produit Premium",
          description: "Produit de haute qualité avec finition premium",
          price: 299.99,
          category: "premium",
          stock: true,
          image: "https://picsum.photos/400/400?random=1"
        },
        {
          id: 2,
          name: "Article Élégant",
          description: "Design moderne et épuré pour un look sophistiqué",
          price: 149.99,
          category: "mode",
          stock: true,
          image: "https://picsum.photos/400/400?random=2"
        },
        {
          id: 3,
          name: "Gadget Tech",
          description: "Dernière technologie avec fonctionnalités innovantes",
          price: 399.99,
          category: "tech",
          stock: false,
          image: "https://picsum.photos/400/400?random=3"
        },
        {
          id: 4,
          name: "Accessoire Deluxe",
          description: "Luxe et raffinement pour votre quotidien",
          price: 89.99,
          category: "accessoires",
          stock: true,
          image: "https://picsum.photos/400/400?random=4"
        },
        {
          id: 5,
          name: "Collection Spéciale",
          description: "Édition limitée avec numéro de série unique",
          price: 599.99,
          category: "premium",
          stock: true,
          image: "https://picsum.photos/400/400?random=5"
        },
        {
          id: 6,
          name: "Essentiel Quotidien",
          description: "Pratique et fonctionnel pour tous les jours",
          price: 49.99,
          category: "essentiel",
          stock: true,
          image: "https://picsum.photos/400/400?random=6"
        }
      ];
      
      await jsonbin.write(process.env.BIN_PRODUCTS_ID, demoProducts);
      console.log('Données de démo initialisées pour les produits');
    }
    
    // Initialize orders bin if empty
    const orders = await jsonbin.read(process.env.BIN_ORDERS_ID);
    if (!orders) {
      await jsonbin.write(process.env.BIN_ORDERS_ID, []);
      console.log('Bin des commandes initialisé');
    }
  } catch (error) {
    console.error('Erreur lors de l\'initialisation des données:', error);
  }
};

// Start server
app.listen(PORT, async () => {
  console.log(`Serveur démarré sur le port ${PORT}`);
  console.log(`Mot de passe admin: ${process.env.ADMIN_PASSWORD}`);
  
  // Initialize demo data after server starts
  if (process.env.JSONBIN_API_KEY && process.env.BIN_PRODUCTS_ID && process.env.BIN_ORDERS_ID) {
    await initializeDemoData();
  } else {
    console.log('Variables d\'environnement JSONBin manquantes. Veuillez configurer .env');
  }
});

module.exports = { app, authenticateToken };
