// Base de données en mémoire robuste pour la Mini App Telegram
class Database {
  constructor() {
    this.products = [];
    this.orders = [];
    this.users = [];
    this.categories = ['premium', 'mode', 'tech', 'accessoires', 'essentiel'];
    this.initializeData();
  }

  initializeData() {
    // Produits de démo magnifiques
    this.products = [
      {
        id: 1,
        name: "iPhone 15 Pro Max",
        description: "Le dernier smartphone Apple avec titane et chip A17 Pro. Design luxueux et performances inégalées.",
        price: 1299.99,
        category: "tech",
        stock: true,
        image: "https://picsum.photos/400/400?random=iphone15",
        featured: true,
        rating: 4.8,
        reviews: 245
      },
      {
        id: 2,
        name: "Montre Connectée Premium",
        description: "Montre intelligente avec suivi fitness, notifications et design élégant en acier inoxydable.",
        price: 399.99,
        category: "accessoires",
        stock: true,
        image: "https://picsum.photos/400/400?random=watch",
        featured: true,
        rating: 4.6,
        reviews: 189
      },
      {
        id: 3,
        name: "Sac à Main Luxe",
        description: "Sac en cuir véritable avec finition artisanale. Parfait pour le quotidien et les occasions spéciales.",
        price: 599.99,
        category: "mode",
        stock: true,
        image: "https://picsum.photos/400/400?random=bag",
        featured: true,
        rating: 4.9,
        reviews: 312
      },
      {
        id: 4,
        name: "Écouteurs Sans Fil Pro",
        description: "Réduction de bruit active, qualité audio exceptionnelle et autonomie de 30 heures.",
        price: 249.99,
        category: "tech",
        stock: true,
        image: "https://picsum.photos/400/400?random=earbuds",
        featured: false,
        rating: 4.7,
        reviews: 156
      },
      {
        id: 5,
        name: "Lunettes de Soleil Designer",
        description: "Protection UV 400 avec verres polarisés et monture en titane. Style intemporel garanti.",
        price: 189.99,
        category: "accessoires",
        stock: false,
        image: "https://picsum.photos/400/400?random=glasses",
        featured: false,
        rating: 4.5,
        reviews: 98
      },
      {
        id: 6,
        name: "Portefeuille en Cuir",
        description: "Portefeuille minimaliste avec RFID protection et compartiments pour cartes et espèces.",
        price: 79.99,
        category: "essentiel",
        stock: true,
        image: "https://picsum.photos/400/400?random=wallet",
        featured: false,
        rating: 4.4,
        reviews: 67
      },
      {
        id: 7,
        name: "Bouteille Thermos Premium",
        description: "Garde vos boissons au chaud pendant 12h ou au froid pendant 24h. Design éco-responsable.",
        price: 49.99,
        category: "essentiel",
        stock: true,
        image: "https://picsum.photos/400/400?random=bottle",
        featured: false,
        rating: 4.6,
        reviews: 134
      },
      {
        id: 8,
        name: "Camera 4K Ultra HD",
        description: "Camera professionnelle 4K avec stabilisation et mode nuit. Capturez vos souvenirs en qualité cinéma.",
        price: 899.99,
        category: "tech",
        stock: true,
        image: "https://picsum.photos/400/400?random=camera",
        featured: true,
        rating: 4.8,
        reviews: 201
      }
    ];

    // Commandes de démo
    this.orders = [
      {
        id: 1,
        firstName: "Marie",
        lastName: "Dupont",
        username: "marie_d",
        phone: "+33 6 12 34 56 78",
        address: "123 Avenue des Champs-Élysées, 75008 Paris",
        notes: "Livraison après 18h",
        items: [
          { id: 1, name: "iPhone 15 Pro Max", price: 1299.99, quantity: 1 },
          { id: 4, name: "Écouteurs Sans Fil Pro", price: 249.99, quantity: 1 }
        ],
        total: 1549.98,
        status: "Livrée",
        createdAt: new Date('2024-01-15T10:30:00').toISOString(),
        trackingNumber: "TR123456789FR"
      },
      {
        id: 2,
        firstName: "Jean",
        lastName: "Martin",
        username: "jean_m",
        phone: "+33 6 98 76 54 32",
        address: "45 Rue de la République, 69002 Lyon",
        notes: "",
        items: [
          { id: 3, name: "Sac à Main Luxe", price: 599.99, quantity: 1 }
        ],
        total: 599.99,
        status: "En cours",
        createdAt: new Date('2024-01-16T14:20:00').toISOString(),
        trackingNumber: "TR987654321FR"
      }
    ];
  }

  // Produits
  getProducts() {
    return this.products;
  }

  getProductById(id) {
    return this.products.find(p => p.id === parseInt(id));
  }

  addProduct(productData) {
    const newProduct = {
      id: this.products.length > 0 ? Math.max(...this.products.map(p => p.id)) + 1 : 1,
      ...productData,
      featured: false,
      rating: 0,
      reviews: 0
    };
    this.products.push(newProduct);
    return newProduct;
  }

  updateProduct(id, productData) {
    const index = this.products.findIndex(p => p.id === parseInt(id));
    if (index === -1) return null;
    
    this.products[index] = { ...this.products[index], ...productData };
    return this.products[index];
  }

  deleteProduct(id) {
    const index = this.products.findIndex(p => p.id === parseInt(id));
    if (index === -1) return false;
    
    this.products.splice(index, 1);
    return true;
  }

  getProductsByCategory(category) {
    if (category === 'all') return this.products;
    return this.products.filter(p => p.category === category);
  }

  searchProducts(query) {
    const searchTerm = query.toLowerCase();
    return this.products.filter(p => 
      p.name.toLowerCase().includes(searchTerm) || 
      p.description.toLowerCase().includes(searchTerm)
    );
  }

  getFeaturedProducts() {
    return this.products.filter(p => p.featured);
  }

  // Commandes
  getOrders() {
    return this.orders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }

  getOrderById(id) {
    return this.orders.find(o => o.id === parseInt(id));
  }

  addOrder(orderData) {
    const newOrder = {
      id: this.orders.length > 0 ? Math.max(...this.orders.map(o => o.id)) + 1 : 1,
      ...orderData,
      status: "En attente",
      createdAt: new Date().toISOString(),
      trackingNumber: `TR${Date.now()}FR`
    };
    this.orders.push(newOrder);
    return newOrder;
  }

  updateOrderStatus(id, status) {
    const order = this.getOrderById(id);
    if (!order) return null;
    
    order.status = status;
    return order;
  }

  // Statistiques
  getStats() {
    const totalProducts = this.products.length;
    const totalOrders = this.orders.length;
    const totalRevenue = this.orders
      .filter(order => order.status !== 'Annulée')
      .reduce((sum, order) => sum + order.total, 0);
    
    const ordersByStatus = {
      "En attente": this.orders.filter(o => o.status === "En attente").length,
      "En cours": this.orders.filter(o => o.status === "En cours").length,
      "Livrée": this.orders.filter(o => o.status === "Livrée").length,
      "Annulée": this.orders.filter(o => o.status === "Annulée").length
    };

    const productsByCategory = {};
    this.categories.forEach(cat => {
      productsByCategory[cat] = this.products.filter(p => p.category === cat).length;
    });

    return {
      totalProducts,
      totalOrders,
      totalRevenue,
      ordersByStatus,
      productsByCategory,
      averageOrderValue: totalOrders > 0 ? totalRevenue / totalOrders : 0
    };
  }
}

module.exports = new Database();
