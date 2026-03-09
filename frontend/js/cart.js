// Cart Page - Luxury Shop
// Page dédiée pour le panier sans problèmes d'overlay

// Variables globales
let telegram = null;
let cart = [];
let adminToken = null;
let isAdminLoggedIn = false;

// Initialisation
document.addEventListener('DOMContentLoaded', async () => {
    console.log('🛒 Initialisation de la page panier...');
    
    // Initialisation Telegram
    if (window.Telegram && window.Telegram.WebApp) {
        telegram = window.Telegram.WebApp;
        telegram.expand();
        telegram.ready();
        setupTelegramTheme();
        prefillUserData();
    }
    
    // Charger le panier
    loadCart();
    renderCartPage();
    
    // Vérifier le statut admin
    checkAdminLoginStatus();
    
    // Configuration des écouteurs
    setupEventListeners();
    
    console.log('✅ Page panier prête!');
});

// Configuration du thème Telegram
function setupTelegramTheme() {
    const theme = telegram.themeParams;
    document.documentElement.style.setProperty('--tg-theme-bg-color', theme.bg_color || '#0a0a0a');
    document.documentElement.style.setProperty('--tg-theme-text-color', theme.text_color || '#ffffff');
    document.documentElement.style.setProperty('--tg-theme-button-color', theme.button_color || '#007AFF');
    document.documentElement.style.setProperty('--tg-theme-hint-color', theme.hint_color || '#999999');
}

// Pré-remplir les données utilisateur
function prefillUserData() {
    if (telegram.initDataUnsafe && telegram.initDataUnsafe.user) {
        const user = telegram.initDataUnsafe.user;
        const firstNameField = document.getElementById('firstName');
        const lastNameField = document.getElementById('lastName');
        
        if (firstNameField) firstNameField.value = user.first_name || '';
        if (lastNameField) lastNameField.value = user.last_name || '';
    }
}

// Navigation
function goBack() {
    window.location.href = '/index-new.html';
}

function goToHome() {
    window.location.href = '/index-new.html';
}

// Gestion du panier
function loadCart() {
    const savedCart = localStorage.getItem('luxuryCart');
    if (savedCart) {
        cart = JSON.parse(savedCart);
    }
    updateCartCount();
}

function saveCart() {
    localStorage.setItem('luxuryCart', JSON.stringify(cart));
}

function updateCartCount() {
    const count = cart.reduce((sum, item) => sum + item.quantity, 0);
    document.getElementById('cartItemCount').textContent = count;
}

function renderCartPage() {
    const container = document.getElementById('cartItemsPage');
    const emptyState = document.getElementById('emptyCartState');
    const summary = document.getElementById('cartSummaryPage');
    
    if (cart.length === 0) {
        container.style.display = 'none';
        emptyState.style.display = 'block';
        summary.style.display = 'none';
        return;
    }
    
    container.style.display = 'block';
    emptyState.style.display = 'none';
    summary.style.display = 'block';
    
    container.innerHTML = cart.map(item => `
        <div class="cart-item-page">
            <img src="${item.image}" alt="${item.name}" class="cart-item-image">
            <div class="cart-item-info">
                <h4 class="cart-item-name">${item.name}</h4>
                <div class="cart-item-price">${item.price}€</div>
                <div class="cart-item-quantity">
                    <button class="cart-quantity-btn" onclick="updateCartQuantity(${item.id}, -1)">−</button>
                    <span>${item.quantity}</span>
                    <button class="cart-quantity-btn" onclick="updateCartQuantity(${item.id}, 1)">+</button>
                    <button class="cart-item-remove" onclick="removeFromCart(${item.id})">🗑️</button>
                </div>
            </div>
        </div>
    `).join('');
    
    updateCartSummary();
}

function updateCartQuantity(productId, change) {
    const item = cart.find(item => item.id === productId);
    if (!item) return;
    
    item.quantity += change;
    
    if (item.quantity <= 0) {
        removeFromCart(productId);
    } else {
        saveCart();
        updateCartCount();
        renderCartPage();
    }
}

function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    saveCart();
    updateCartCount();
    renderCartPage();
}

function updateCartSummary() {
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const shipping = subtotal > 50 ? 0 : 5.99;
    const total = subtotal + shipping;
    
    document.getElementById('subtotal').textContent = subtotal.toFixed(2) + '€';
    document.getElementById('shipping').textContent = shipping === 0 ? 'GRATUIT' : shipping.toFixed(2) + '€';
    document.getElementById('cartTotal').textContent = total.toFixed(2) + '€';
}

// Checkout
function proceedToCheckout() {
    if (cart.length === 0) return;
    
    document.getElementById('checkoutModal').classList.add('show');
    
    const checkoutItems = document.getElementById('checkoutItems');
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const shipping = subtotal > 50 ? 0 : 5.99;
    const total = subtotal + shipping;
    
    checkoutItems.innerHTML = cart.map(item => `
        <div class="checkout-item">
            <span>${item.name} x${item.quantity}</span>
            <span>${(item.price * item.quantity).toFixed(2)}€</span>
        </div>
    `).join('');
    
    document.getElementById('checkoutTotal').textContent = total.toFixed(2) + '€';
}

function closeCheckoutModal() {
    document.getElementById('checkoutModal').classList.remove('show');
}

async function handleCheckout(e) {
    e.preventDefault();
    
    const orderData = {
        firstName: document.getElementById('firstName').value,
        lastName: document.getElementById('lastName').value,
        phone: document.getElementById('phone').value,
        address: document.getElementById('address').value,
        notes: document.getElementById('notes').value,
        items: cart.map(item => ({
            id: item.id,
            name: item.name,
            price: item.price,
            quantity: item.quantity
        })),
        total: parseFloat(document.getElementById('checkoutTotal').textContent.replace('€', ''))
    };
    
    try {
        const response = await fetch('/api/orders', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(orderData)
        });
        
        if (response.ok) {
            const newOrder = await response.json();
            
            // Vider le panier
            cart = [];
            saveCart();
            
            // Fermer le modal de checkout
            closeCheckoutModal();
            
            // Afficher le modal de succès
            showSuccessModal(newOrder.trackingNumber);
            
            // Configurer le bouton principal Telegram
            if (telegram && telegram.MainButton) {
                telegram.MainButton.text = 'Commande confirmée!';
                telegram.MainButton.show();
                setTimeout(() => telegram.MainButton.hide(), 3000);
            }
        } else {
            throw new Error('Erreur lors de la commande');
        }
    } catch (error) {
        console.error('❌ Erreur commande:', error);
        alert('Une erreur est survenue. Veuillez réessayer.');
    }
}

function showSuccessModal(trackingNumber) {
    document.getElementById('trackingNumber').textContent = trackingNumber;
    document.getElementById('successModal').classList.add('show');
}

// ============ ADMIN PANEL ============

function toggleAdminPanel() {
    const panel = document.getElementById('adminPanel');
    panel.classList.toggle('show');
    
    if (panel.classList.contains('show') && isAdminLoggedIn) {
        loadAdminData();
    }
}

function checkAdminLoginStatus() {
    adminToken = localStorage.getItem('luxuryAdminToken');
    if (adminToken) {
        isAdminLoggedIn = true;
        document.getElementById('adminLoginSection').style.display = 'none';
        document.getElementById('adminContent').style.display = 'block';
    }
}

async function adminLogin() {
    const password = document.getElementById('adminPassword').value;
    
    try {
        const response = await fetch('/api/admin/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ password })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            adminToken = data.token;
            isAdminLoggedIn = true;
            localStorage.setItem('luxuryAdminToken', adminToken);
            
            document.getElementById('adminLoginSection').style.display = 'none';
            document.getElementById('adminContent').style.display = 'block';
            document.getElementById('adminError').style.display = 'none';
            
            loadAdminData();
        } else {
            document.getElementById('adminError').style.display = 'block';
        }
    } catch (error) {
        console.error('❌ Erreur connexion admin:', error);
        document.getElementById('adminError').style.display = 'block';
    }
}

async function loadAdminData() {
    await Promise.all([
        loadAdminProducts(),
        loadAdminOrders(),
        loadAdminStats()
    ]);
}

async function loadAdminProducts() {
    try {
        const response = await fetch('/api/products');
        const products = await response.json();
        renderAdminProducts(products);
    } catch (error) {
        console.error('❌ Erreur chargement produits admin:', error);
    }
}

function renderAdminProducts(products) {
    const container = document.getElementById('adminProductsList');
    
    if (products.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: var(--tg-theme-hint-color);">Aucun produit</p>';
        return;
    }
    
    container.innerHTML = products.map(product => `
        <div class="admin-product-card">
            <img src="${product.image}" alt="${product.name}" class="admin-product-image">
            <div class="admin-product-info">
                <div class="admin-product-name">${product.name}</div>
                <div class="admin-product-price">${product.price}€</div>
                <div class="admin-product-category">${product.category}</div>
                ${product.featured ? '<span style="color: var(--gold); font-size: 12px;">⭐ Vedette</span>' : ''}
            </div>
            <div class="admin-product-actions">
                <button class="admin-action-btn" onclick="editProduct(${product.id})">✏️</button>
                <button class="admin-action-btn delete" onclick="deleteProduct(${product.id})">🗑️</button>
            </div>
        </div>
    `).join('');
}

async function loadAdminOrders() {
    try {
        const response = await fetch('/api/orders', {
            headers: {
                'Authorization': `Bearer ${adminToken}`
            }
        });
        const orders = await response.json();
        renderAdminOrders(orders);
    } catch (error) {
        console.error('❌ Erreur chargement commandes admin:', error);
    }
}

function renderAdminOrders(orders) {
    const container = document.getElementById('adminOrdersList');
    
    if (orders.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: var(--tg-theme-hint-color);">Aucune commande</p>';
        return;
    }
    
    container.innerHTML = orders.map(order => `
        <div class="admin-order-card">
            <div class="admin-order-header">
                <div class="admin-order-customer">${order.firstName} ${order.lastName}</div>
                <div class="admin-order-total">${order.total}€</div>
            </div>
            <div class="admin-order-items">
                ${order.items.map(item => `${item.name} x${item.quantity}`).join(', ')}
            </div>
            <div class="admin-order-status status-${order.status.toLowerCase().replace(' ', '-')}">${order.status}</div>
            <div style="margin-top: 8px; font-size: 12px; color: var(--tg-theme-hint-color);">
                📦 ${order.trackingNumber}
            </div>
        </div>
    `).join('');
}

async function loadAdminStats() {
    try {
        const response = await fetch('/api/stats', {
            headers: {
                'Authorization': `Bearer ${adminToken}`
            }
        });
        const stats = await response.json();
        
        document.getElementById('statProducts').textContent = stats.totalProducts;
        document.getElementById('statOrders').textContent = stats.totalOrders;
        document.getElementById('statRevenue').textContent = stats.totalRevenue.toFixed(2) + '€';
    } catch (error) {
        console.error('❌ Erreur chargement statistiques:', error);
    }
}

function switchAdminTab(tabName) {
    document.querySelectorAll('.admin-tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    document.querySelector(`[onclick="switchAdminTab('${tabName}')"]`).classList.add('active');
    
    document.querySelectorAll('.admin-tab-content').forEach(content => {
        content.classList.remove('active');
    });
    document.getElementById('admin' + tabName.charAt(0).toUpperCase() + tabName.slice(1) + 'Tab').classList.add('active');
}

function openAddProductModal() {
    document.getElementById('productModalTitle').textContent = 'Ajouter un Produit';
    document.getElementById('productFormAdmin').reset();
    document.getElementById('productIdAdmin').value = '';
    document.getElementById('productModalAdmin').classList.add('show');
}

function editProduct(productId) {
    // Implementation would need product data
    console.log('Edit product:', productId);
}

function closeProductModalAdmin() {
    document.getElementById('productModalAdmin').classList.remove('show');
}

async function deleteProduct(productId) {
    if (!confirm('Êtes-vous sûr de vouloir supprimer ce produit ?')) return;
    
    try {
        const response = await fetch(`/api/products/${productId}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${adminToken}`
            }
        });
        
        if (response.ok) {
            await loadAdminProducts();
        }
    } catch (error) {
        console.error('❌ Erreur suppression produit:', error);
    }
}

// Configuration des écouteurs
function setupEventListeners() {
    document.getElementById('checkoutForm').addEventListener('submit', handleCheckout);
    document.getElementById('productFormAdmin').addEventListener('submit', handleProductSubmit);
    
    document.querySelectorAll('.modal').forEach(modal => {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.classList.remove('show');
            }
        });
    });
}

async function handleProductSubmit(e) {
    e.preventDefault();
    // Implementation for product submission
    console.log('Product submitted');
}

// Styles additionnels pour la page panier
const cartPageStyles = `
    .cart-page {
        padding: 20px;
        max-width: 430px;
        margin: 0 auto;
    }
    
    .cart-page-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 24px;
    }
    
    .cart-page-header h2 {
        font-size: 24px;
        font-weight: 700;
        color: var(--tg-theme-text-color);
    }
    
    .cart-count-info {
        background: var(--glass-bg);
        border: 1px solid var(--glass-border);
        border-radius: 20px;
        padding: 8px 16px;
        color: var(--tg-theme-hint-color);
        font-size: 14px;
    }
    
    .cart-items-page {
        display: flex;
        flex-direction: column;
        gap: 16px;
        margin-bottom: 24px;
    }
    
    .cart-item-page {
        background: var(--glass-bg);
        border: 1px solid var(--glass-border);
        border-radius: 12px;
        padding: 16px;
        display: flex;
        gap: 16px;
        align-items: center;
    }
    
    .cart-item-image {
        width: 80px;
        height: 80px;
        border-radius: 8px;
        object-fit: cover;
    }
    
    .cart-item-info {
        flex: 1;
    }
    
    .cart-item-name {
        font-size: 16px;
        font-weight: 600;
        margin-bottom: 8px;
        color: var(--tg-theme-text-color);
    }
    
    .cart-item-price {
        font-size: 18px;
        font-weight: 700;
        color: var(--gold);
        margin-bottom: 8px;
    }
    
    .cart-item-quantity {
        display: flex;
        align-items: center;
        gap: 12px;
    }
    
    .cart-quantity-btn {
        width: 32px;
        height: 32px;
        background: var(--glass-bg);
        border: 1px solid var(--glass-border);
        border-radius: 6px;
        color: var(--tg-theme-text-color);
        font-size: 16px;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: all 0.3s var(--smooth-easing);
    }
    
    .cart-quantity-btn:hover {
        background: var(--accent-bg);
    }
    
    .cart-item-remove {
        color: #FF3B30;
        cursor: pointer;
        font-size: 18px;
        padding: 4px;
    }
    
    .cart-summary-page {
        margin-top: 32px;
    }
    
    .summary-card {
        background: var(--glass-bg);
        border: 1px solid var(--glass-border);
        border-radius: 16px;
        padding: 20px;
        backdrop-filter: blur(10px);
    }
    
    .summary-card h3 {
        font-size: 18px;
        font-weight: 600;
        margin-bottom: 16px;
        color: var(--tg-theme-text-color);
    }
    
    .summary-details {
        margin-bottom: 20px;
    }
    
    .summary-row {
        display: flex;
        justify-content: space-between;
        margin-bottom: 8px;
        font-size: 14px;
    }
    
    .summary-row.total {
        font-size: 18px;
        font-weight: 700;
        color: var(--gold);
        padding-top: 12px;
        border-top: 1px solid var(--border-color);
    }
    
    .checkout-btn-page {
        width: 100%;
        background: linear-gradient(135deg, var(--gold) 0%, var(--gold-light) 100%);
        color: var(--primary-bg);
        border: none;
        border-radius: 12px;
        padding: 16px;
        font-size: 16px;
        font-weight: 600;
        cursor: pointer;
        transition: all 0.3s var(--smooth-easing);
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
    }
    
    .checkout-btn-page:hover {
        transform: translateY(-2px);
        box-shadow: 0 8px 25px rgba(255, 215, 0, 0.3);
    }
    
    .continue-shopping-btn {
        background: var(--glass-bg);
        border: 1px solid var(--glass-border);
        color: var(--tg-theme-text-color);
        border-radius: 12px;
        padding: 12px 24px;
        font-size: 14px;
        font-weight: 600;
        cursor: pointer;
        transition: all 0.3s var(--smooth-easing);
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
        margin: 20px auto 0;
    }
    
    .continue-shopping-btn:hover {
        background: var(--accent-bg);
        transform: translateY(-1px);
    }
    
    .back-btn {
        background: var(--glass-bg);
        border: 1px solid var(--glass-border);
        border-radius: 12px;
        padding: 8px;
        color: var(--tg-theme-text-color);
        cursor: pointer;
        transition: all 0.3s var(--smooth-easing);
        width: 44px;
        height: 44px;
        display: flex;
        align-items: center;
        justify-content: center;
    }
    
    .back-btn:hover {
        background: var(--accent-bg);
        transform: translateY(-2px);
    }
`;

// Ajouter les styles
const styleSheet = document.createElement('style');
styleSheet.textContent = cartPageStyles;
document.head.appendChild(styleSheet);

console.log('🛒 Page panier terminée!');
