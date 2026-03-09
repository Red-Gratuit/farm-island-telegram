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

// GET all products
router.get('/', async (req, res) => {
  try {
    const products = await jsonbin.read(process.env.BIN_PRODUCTS_ID);
    res.json(products || []);
  } catch (error) {
    res.status(500).json({ error: 'Erreur lors de la récupération des produits' });
  }
});

// GET single product
router.get('/:id', async (req, res) => {
  try {
    const products = await jsonbin.read(process.env.BIN_PRODUCTS_ID);
    const product = products.find(p => p.id === parseInt(req.params.id));
    
    if (!product) {
      return res.status(404).json({ error: 'Produit non trouvé' });
    }
    
    res.json(product);
  } catch (error) {
    res.status(500).json({ error: 'Erreur lors de la récupération du produit' });
  }
});

// POST new product (admin only)
router.post('/', authenticateToken, async (req, res) => {
  try {
    const products = await jsonbin.read(process.env.BIN_PRODUCTS_ID);
    const newProduct = {
      id: products.length > 0 ? Math.max(...products.map(p => p.id)) + 1 : 1,
      ...req.body
    };
    
    products.push(newProduct);
    await jsonbin.write(process.env.BIN_PRODUCTS_ID, products);
    
    res.status(201).json(newProduct);
  } catch (error) {
    res.status(500).json({ error: 'Erreur lors de l\'ajout du produit' });
  }
});

// PUT update product (admin only)
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const products = await jsonbin.read(process.env.BIN_PRODUCTS_ID);
    const index = products.findIndex(p => p.id === parseInt(req.params.id));
    
    if (index === -1) {
      return res.status(404).json({ error: 'Produit non trouvé' });
    }
    
    products[index] = { ...products[index], ...req.body };
    await jsonbin.write(process.env.BIN_PRODUCTS_ID, products);
    
    res.json(products[index]);
  } catch (error) {
    res.status(500).json({ error: 'Erreur lors de la mise à jour du produit' });
  }
});

// DELETE product (admin only)
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const products = await jsonbin.read(process.env.BIN_PRODUCTS_ID);
    const filteredProducts = products.filter(p => p.id !== parseInt(req.params.id));
    
    if (products.length === filteredProducts.length) {
      return res.status(404).json({ error: 'Produit non trouvé' });
    }
    
    await jsonbin.write(process.env.BIN_PRODUCTS_ID, filteredProducts);
    res.json({ message: 'Produit supprimé avec succès' });
  } catch (error) {
    res.status(500).json({ error: 'Erreur lors de la suppression du produit' });
  }
});

module.exports = router;
