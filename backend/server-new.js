require('dotenv').config();
const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const path = require('path');
const database = require('./database');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors({
  origin: ['http://127.0.0.1:5500', 'http://localhost:5500'],
  credentials: true
}));
app.use(express.json());
app.use(express.static(path.join(__dirname, '../frontend')));

// JWT Middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Token requis' });
  }

  jwt.verify(token, process.env.JWT_SECRET || 'demo_jwt_secret', (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Token invalide' });
    }
    req.user = user;
    next();
  });
};

// Routes API Produits
app.get('/api/products', (req, res) => {
  try {
    const { category, search, featured } = req.query;
    let products = database.getProducts();
    
    if (category && category !== 'all') {
      products = database.getProductsByCategory(category);
    }
    
    if (search) {
      products = database.searchProducts(search);
    }
    
    if (featured === 'true') {
      products = database.getFeaturedProducts();
    }
    
    res.json(products);
  } catch (error) {
    res.status(500).json({ error: 'Erreur lors de la récupération des produits' });
  }
});

app.get('/api/products/:id', (req, res) => {
  try {
    const product = database.getProductById(req.params.id);
    if (!product) {
      return res.status(404).json({ error: 'Produit non trouvé' });
    }
    res.json(product);
  } catch (error) {
    res.status(500).json({ error: 'Erreur lors de la récupération du produit' });
  }
});

app.post('/api/products', authenticateToken, (req, res) => {
  try {
    const newProduct = database.addProduct(req.body);
    res.status(201).json(newProduct);
  } catch (error) {
    res.status(500).json({ error: 'Erreur lors de l\'ajout du produit' });
  }
});

app.put('/api/products/:id', authenticateToken, (req, res) => {
  try {
    const updatedProduct = database.updateProduct(req.params.id, req.body);
    if (!updatedProduct) {
      return res.status(404).json({ error: 'Produit non trouvé' });
    }
    res.json(updatedProduct);
  } catch (error) {
    res.status(500).json({ error: 'Erreur lors de la mise à jour du produit' });
  }
});

app.delete('/api/products/:id', authenticateToken, (req, res) => {
  try {
    const deleted = database.deleteProduct(req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: 'Produit non trouvé' });
    }
    res.json({ message: 'Produit supprimé avec succès' });
  } catch (error) {
    res.status(500).json({ error: 'Erreur lors de la suppression du produit' });
  }
});

// Routes API Commandes
app.get('/api/orders', authenticateToken, (req, res) => {
  try {
    const orders = database.getOrders();
    res.json(orders);
  } catch (error) {
    res.status(500).json({ error: 'Erreur lors de la récupération des commandes' });
  }
});

app.post('/api/orders', async (req, res) => {
  try {
    // Envoyer notification Telegram
    await sendTelegramNotification(req.body);
    
    const newOrder = database.addOrder(req.body);
    res.status(201).json(newOrder);
  } catch (error) {
    res.status(500).json({ error: 'Erreur lors de la création de la commande' });
  }
});

app.put('/api/orders/:id/status', authenticateToken, (req, res) => {
  try {
    const { status } = req.body;
    const updatedOrder = database.updateOrderStatus(req.params.id, status);
    if (!updatedOrder) {
      return res.status(404).json({ error: 'Commande non trouvée' });
    }
    res.json(updatedOrder);
  } catch (error) {
    res.status(500).json({ error: 'Erreur lors de la mise à jour du statut' });
  }
});

// Route Authentification Admin
app.post('/api/admin/login', (req, res) => {
  const { password } = req.body;
  
  console.log('Tentative de connexion admin avec:', password);
  console.log('Mot de passe attendu:', process.env.ADMIN_PASSWORD);
  
  if (password === (process.env.ADMIN_PASSWORD || 'admin123')) {
    const token = jwt.sign({ role: 'admin' }, process.env.JWT_SECRET || 'demo_jwt_secret', { expiresIn: '24h' });
    res.json({ token });
  } else {
    res.status(401).json({ error: 'Mot de passe incorrect' });
  }
});

// Routes Statistiques
app.get('/api/stats', authenticateToken, (req, res) => {
  try {
    const stats = database.getStats();
    res.json(stats);
  } catch (error) {
    res.status(500).json({ error: 'Erreur lors de la récupération des statistiques' });
  }
});

// Routes Categories
app.get('/api/categories', (req, res) => {
  try {
    const categories = database.categories;
    const categoryStats = {};
    
    categories.forEach(cat => {
      categoryStats[cat] = {
        name: cat.charAt(0).toUpperCase() + cat.slice(1),
        count: database.getProductsByCategory(cat).length
      };
    });
    
    res.json(categoryStats);
  } catch (error) {
    res.status(500).json({ error: 'Erreur lors de la récupération des catégories' });
  }
});

// Notification Telegram
async function sendTelegramNotification(order) {
  try {
    const botToken = process.env.BOT_TOKEN;
    const adminChatId = process.env.ADMIN_CHAT_ID;
    
    if (!botToken || !adminChatId || botToken === 'demo_token') {
      console.log('Notification Telegram simulée (configuration démo)');
      console.log('=== NOUVELLE COMMANDE ===');
      console.log(`Client: ${order.firstName} ${order.lastName}`);
      console.log(`Téléphone: ${order.phone}`);
      console.log(`Adresse: ${order.address}`);
      console.log(`Total: ${order.total}€`);
      console.log('Articles:', order.items.map(item => `${item.name} x${item.quantity}`).join(', '));
      console.log('========================');
      return;
    }
    
    const message = `
🛒 **NOUVELLE COMMANDE**

👤 **Client:** ${order.firstName} ${order.lastName}
📱 **Telegram:** @${order.username || 'N/A'}
📞 **Téléphone:** ${order.phone}
📍 **Adresse:** ${order.address}

📦 **Articles commandés:**
${order.items.map(item => `- ${item.name} x${item.quantity} = ${item.price * item.quantity}€`).join('\n')}

💰 **Total: ${order.total}€**

📝 **Notes:** ${order.notes || 'Aucune'}
🕐 **Date:** ${new Date(order.createdAt).toLocaleString('fr-FR')}
📦 **Suivi:** ${order.trackingNumber}
    `;
    
    const response = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        chat_id: adminChatId,
        text: message,
        parse_mode: 'Markdown'
      })
    });
    
    if (!response.ok) {
      console.error('Erreur lors de l\'envoi de la notification Telegram');
    }
  } catch (error) {
    console.error('Erreur notification Telegram:', error);
  }
}

// Servir le frontend
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/index-complete.html'));
});

app.get('/index-complete.html', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/index-complete.html'));
});

app.get('/cart', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/index-complete.html'));
});

app.get('/admin', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/index-complete.html'));
});

// Route de santé
app.get('/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    timestamp: new Date().toISOString(),
    products: database.getProducts().length,
    orders: database.getOrders().length
  });
});

// Démarrer le serveur
app.listen(PORT, () => {
  console.log(`
🚀 **Mini App Telegram - Serveur Démarré**
📍 Port: ${PORT}
🔐 Admin Password: ${process.env.ADMIN_PASSWORD || 'admin123'}
📦 Produits: ${database.getProducts().length}
🛒 Commandes: ${database.getOrders().length}
🌐 URL: http://localhost:${PORT}
📱 Admin: http://localhost:${PORT}/admin
  `);
});

module.exports = { app, authenticateToken };
