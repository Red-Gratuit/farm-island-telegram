// In-memory database for demo purposes
let inMemoryDB = {
  products: [],
  orders: []
};

class JsonBinHelper {
  constructor() {
    this.apiKey = process.env.JSONBIN_API_KEY;
    this.baseUrl = 'https://api.jsonbin.io/v3/b';
    
    // Initialize demo data if empty
    if (inMemoryDB.products.length === 0) {
      inMemoryDB.products = [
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
        }
      ];
    }
  }

  async read(binId) {
    try {
      // Use in-memory data for demo
      if (binId === process.env.BIN_PRODUCTS_ID || binId === 'demo_products') {
        return inMemoryDB.products;
      }
      if (binId === process.env.BIN_ORDERS_ID || binId === 'demo_orders') {
        return inMemoryDB.orders;
      }
      
      // Fallback to real JSONBin if available
      if (this.apiKey && this.apiKey !== 'demo_key') {
        const response = await fetch(`${this.baseUrl}/${binId}/latest`, {
          headers: {
            'X-Master-Key': this.apiKey,
            'X-Bin-Meta': false
          }
        });

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        return data;
      }
      
      return [];
    } catch (error) {
      console.log('Using in-memory data (JSONBin unavailable)');
      // Return in-memory data as fallback
      if (binId === process.env.BIN_PRODUCTS_ID || binId === 'demo_products') {
        return inMemoryDB.products;
      }
      if (binId === process.env.BIN_ORDERS_ID || binId === 'demo_orders') {
        return inMemoryDB.orders;
      }
      return [];
    }
  }

  async write(binId, data) {
    try {
      // Use in-memory data for demo
      if (binId === process.env.BIN_PRODUCTS_ID || binId === 'demo_products') {
        inMemoryDB.products = data;
        return { success: true };
      }
      if (binId === process.env.BIN_ORDERS_ID || binId === 'demo_orders') {
        inMemoryDB.orders = data;
        return { success: true };
      }
      
      // Fallback to real JSONBin if available
      if (this.apiKey && this.apiKey !== 'demo_key') {
        const response = await fetch(`${this.baseUrl}/${binId}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'X-Master-Key': this.apiKey
          },
          body: JSON.stringify(data)
        });

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const result = await response.json();
        return result;
      }
      
      return { success: true };
    } catch (error) {
      console.log('Using in-memory data (JSONBin unavailable)');
      // Save to in-memory data as fallback
      if (binId === process.env.BIN_PRODUCTS_ID || binId === 'demo_products') {
        inMemoryDB.products = data;
      }
      if (binId === process.env.BIN_ORDERS_ID || binId === 'demo_orders') {
        inMemoryDB.orders = data;
      }
      return { success: true };
    }
  }
}

module.exports = new JsonBinHelper();
