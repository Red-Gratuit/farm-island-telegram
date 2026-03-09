const express = require('express');
const router = express.Router();
const jsonbin = require('../helpers/jsonbin');
const jwt = require('jsonwebtoken');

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

// GET all orders (admin only)
router.get('/', authenticateToken, async (req, res) => {
  try {
    const orders = await jsonbin.read(process.env.BIN_ORDERS_ID);
    res.json(orders || []);
  } catch (error) {
    res.status(500).json({ error: 'Erreur lors de la récupération des commandes' });
  }
});

// POST new order
router.post('/', async (req, res) => {
  try {
    const orders = await jsonbin.read(process.env.BIN_ORDERS_ID);
    const newOrder = {
      id: orders.length > 0 ? Math.max(...orders.map(o => o.id)) + 1 : 1,
      ...req.body,
      status: 'En attente',
      createdAt: new Date().toISOString()
    };
    
    orders.push(newOrder);
    await jsonbin.write(process.env.BIN_ORDERS_ID, orders);
    
    // Send Telegram notification
    await sendTelegramNotification(newOrder);
    
    res.status(201).json(newOrder);
  } catch (error) {
    res.status(500).json({ error: 'Erreur lors de la création de la commande' });
  }
});

// PUT update order status (admin only)
router.put('/:id/status', authenticateToken, async (req, res) => {
  try {
    const orders = await jsonbin.read(process.env.BIN_ORDERS_ID);
    const index = orders.findIndex(o => o.id === parseInt(req.params.id));
    
    if (index === -1) {
      return res.status(404).json({ error: 'Commande non trouvée' });
    }
    
    orders[index].status = req.body.status;
    await jsonbin.write(process.env.BIN_ORDERS_ID, orders);
    
    res.json(orders[index]);
  } catch (error) {
    res.status(500).json({ error: 'Erreur lors de la mise à jour du statut' });
  }
});

// Send Telegram notification
async function sendTelegramNotification(order) {
  try {
    if (!process.env.BOT_TOKEN || !process.env.ADMIN_CHAT_ID) {
      console.log('Variables Telegram manquantes, notification non envoyée');
      return;
    }
    
    const message = `
🛒 **NOUVELLE COMMANDE**

👤 Client: ${order.firstName} ${order.lastName}
📱 Telegram: @${order.username || 'N/A'}
📞 Téléphone: ${order.phone}
📍 Adresse: ${order.address}

📦 **Articles commandés:**
${order.items.map(item => `- ${item.name} x${item.quantity} = ${item.price * item.quantity}€`).join('\n')}

💰 **Total: ${order.total}€**

📝 Notes: ${order.notes || 'Aucune'}
🕐 Date: ${new Date(order.createdAt).toLocaleString('fr-FR')}
    `;
    
    const response = await fetch(`https://api.telegram.org/bot${process.env.BOT_TOKEN}/sendMessage`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        chat_id: process.env.ADMIN_CHAT_ID,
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

module.exports = router;
