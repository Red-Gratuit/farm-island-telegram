const express = require('express');
const cors = require('cors');
const fs = require('fs').promises;
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('frontend'));

// Data file path
const DATA_FILE = path.join(__dirname, 'data.json');

// Initialize data file
async function initializeData() {
    try {
        const data = await fs.readFile(DATA_FILE, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        // Create default data if file doesn't exist
        const defaultData = {
            products: [
                {
                    id: 1,
                    name: "Tomates Fraîches",
                    price: 2.99,
                    image: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 200'%3E%3Crect width='200' height='200' fill='%23ff6b6b'/%3E%3Ctext x='100' y='100' text-anchor='middle' dy='.3em' fill='white' font-size='20' font-family='Arial'%3E�%3C/text%3E%3C/svg%3E",
                    category: "vegetables",
                    description: "Tomates rouges juteuses de notre ferme",
                    rating: 4.8,
                    reviews: 156,
                    stock: 50,
                    featured: true
                },
                {
                    id: 2,
                    name: "Salades Bio",
                    price: 1.99,
                    image: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 200'%3E%3Crect width='200' height='200' fill='%234ade80'/%3E%3Ctext x='100' y='100' text-anchor='middle' dy='.3em' fill='white' font-size='20' font-family='Arial'%3E�%3C/text%3E%3C/svg%3E",
                    category: "vegetables",
                    description: "Salades fraîchement cueillies",
                    rating: 4.6,
                    reviews: 89,
                    stock: 75,
                    featured: true
                },
                {
                    id: 3,
                    name: "Œufs Fermiers",
                    price: 4.49,
                    image: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 200'%3E%3Crect width='200' height='200' fill='%23fbbf24'/%3E%3Ctext x='100' y='100' text-anchor='middle' dy='.3em' fill='white' font-size='20' font-family='Arial'%3E�%3C/text%3E%3C/svg%3E",
                    category: "dairy",
                    description: "Œufs frais de nos poules élevées en plein air",
                    rating: 4.9,
                    reviews: 203,
                    stock: 30,
                    featured: false
                },
                {
                    id: 4,
                    name: "Pommes de Terre",
                    price: 3.99,
                    image: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 200'%3E%3Crect width='200' height='200' fill='%23d97706'/%3E%3Ctext x='100' y='100' text-anchor='middle' dy='.3em' fill='white' font-size='20' font-family='Arial'%3E�%3C/text%3E%3C/svg%3E",
                    category: "vegetables",
                    description: "Pommes de terre nouvelles récoltées",
                    rating: 4.7,
                    reviews: 67,
                    stock: 100,
                    featured: true
                },
                {
                    id: 5,
                    name: "Pain Artisanal",
                    price: 3.49,
                    image: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 200'%3E%3Crect width='200' height='200' fill='%23f59e0b'/%3E%3Ctext x='100' y='100' text-anchor='middle' dy='.3em' fill='white' font-size='20' font-family='Arial'%3E🍞%3C/text%3E%3C/svg%3E",
                    category: "bakery",
                    description: "Pain cuit au four à bois de notre ferme",
                    rating: 4.8,
                    reviews: 156,
                    stock: 25,
                    featured: false
                }
            ],
            orders: [],
            infoCards: [
                {
                    id: 1,
                    title: "Qualité Supérieure",
                    content: "Nous cultivons chaque produit avec passion et soin pour garantir une qualité exceptionnelle.",
                    icon: "⭐"
                },
                {
                    id: 2,
                    title: "Production Locale",
                    content: "Tous nos produits sont cultivés directement sur notre ferme pour une fraîcheur garantie.",
                    icon: "🌾"
                },
                {
                    id: 3,
                    title: "Agriculture Durable",
                    content: "Nous pratiquons une agriculture respectueuse de l'environnement et de la biodiversité.",
                    icon: "🌱"
                }
            ],
            contactCards: [
                {
                    id: 1,
                    title: "Téléphone",
                    content: "+33 1 23 45 67 89",
                    icon: "📞",
                    type: "phone"
                },
                {
                    id: 2,
                    title: "Email",
                    content: "contact@farmisland.com",
                    icon: "📧",
                    type: "email"
                },
                {
                    id: 3,
                    title: "Adresse",
                    content: "123 Route de la Ferme, 75008 Paris",
                    icon: "📍",
                    type: "address"
                },
                {
                    id: 4,
                    title: "Heures d'Ouverture",
                    content: "Lun-Dim: 8h-20h",
                    icon: "🕒",
                    type: "hours"
                }
            ],
            pages: {
                home: {
                    title: "Bienvenue chez Farm Island",
                    subtitle: "Découvrez notre île de produits frais et naturels",
                    aboutTitle: "À Propos de Nous",
                    aboutText: "Farm Island est votre destination privilégiée pour des produits frais et naturels. Nous cultivons avec passion chaque produit pour vous offrir la meilleure expérience possible."
                },
                info: {
                    historyTitle: "Notre Histoire",
                    historyText: "Fondée en 2024, Farm Island est née de notre passion pour l'agriculture durable et les produits de qualité.",
                    valuesTitle: "Nos Valeurs",
                    valuesText: "Qualité: Chaque produit est cultivé avec amour et soin.\nNature: Nous respectons l'environnement et pratiquons une agriculture durable.\nFraîcheur: Nos produits sont récoltés quotidiennement.\nTransparence: Nous partageons ouvertement nos méthodes de culture."
                },
                contact: {
                    title: "Contactez-nous",
                    email: "contact@farmisland.com",
                    phone: "+33 1 23 45 67 89",
                    address: "123 Route de la Ferme, 75008 Paris",
                    hours: "Lun-Dim: 8h-20h"
                }
            }
        };
        
        await fs.writeFile(DATA_FILE, JSON.stringify(defaultData, null, 2));
        return defaultData;
    }
}

// Save data to file
async function saveData(data) {
    try {
        await fs.writeFile(DATA_FILE, JSON.stringify(data, null, 2));
        return true;
    } catch (error) {
        console.error('Error saving data:', error);
        return false;
    }
}

// API Routes
app.get('/api/data', async (req, res) => {
    try {
        const data = await initializeData();
        res.json(data);
    } catch (error) {
        res.status(500).json({ error: 'Failed to load data' });
    }
});

app.post('/api/data', async (req, res) => {
    try {
        const success = await saveData(req.body);
        if (success) {
            res.json({ success: true });
        } else {
            res.status(500).json({ error: 'Failed to save data' });
        }
    } catch (error) {
        res.status(500).json({ error: 'Failed to save data' });
    }
});

// Health check
app.get('/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Serve the frontend
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'frontend', 'index-autonome.html'));
});

// Start server
app.listen(PORT, () => {
    console.log(`🚀 Farm Island Server running on port ${PORT}`);
    console.log(`📱 Telegram WebApp ready at: https://your-app.railway.app`);
    console.log(`🔧 API available at: /api/data`);
});

// Handle graceful shutdown
process.on('SIGTERM', async () => {
    console.log('SIGTERM received, shutting down gracefully');
    process.exit(0);
});

process.on('SIGINT', async () => {
    console.log('SIGINT received, shutting down gracefully');
    process.exit(0);
});
