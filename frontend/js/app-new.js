// Luxury Shop - Mini App Telegram Magnifique
// Application complète avec toutes les fonctionnalités premium

// Variables globales
let telegram = null;
let cart = [];
let products = [];
let orders = [];
let currentProduct = null;
let selectedCategory = 'all';
let adminToken = null;
let isAdminLoggedIn = false;
let featuredProducts = [];

// Optimisations iOS
let isScrolling = false;
let scrollTimeout;

// Initialisation Telegram Web App
document.addEventListener('DOMContentLoaded', async () => {
    console.log('🚀 Initialisation de Luxury Shop...');
    
    // Optimisations iOS spécifiques
    setupiOSOptimizations();
    
    // Initialisation Telegram
    if (window.Telegram && window.Telegram.WebApp) {
        telegram = window.Telegram.WebApp;
        telegram.expand();
        telegram.ready();
        
        // Configuration du thème
        setupTelegramTheme();
        
        // Pré-remplir les données utilisateur
        prefillUserData();
        
        // Feedback haptique
        if (telegram.HapticFeedback) {
            telegram.HapticFeedback.impactOccurred('medium');
        }
    }
    
    // Charger les données
    await Promise.all([
        loadProducts(),
        loadCategories()
    ]);
    
    // Configuration des écouteurs d'événements
    setupEventListeners();
    
    // Charger le panier depuis localStorage
    loadCart();
    
    // S'assurer que le panier est fermé au chargement
    ensureCartClosed();
    
    // Vérifier le statut admin
    checkAdminLoginStatus();
    
    // Ajouter les classes iOS
    addiOSClasses();
    
    console.log('✅ Luxury Shop prêt!');
});

// Configuration des optimisations iOS
function setupiOSOptimizations() {
    if (window.navigator.userAgent.includes('iPhone') || window.navigator.userAgent.includes('iPad')) {
        document.body.classList.add('ios-device');
        
        // Prévenir le zoom sur double tap
        let lastTouchEnd = 0;
        document.addEventListener('touchend', (e) => {
            const now = Date.now();
            if (now - lastTouchEnd <= 300) {
                e.preventDefault();
            }
            lastTouchEnd = now;
        }, false);
        
        // Optimisation du scroll
        document.addEventListener('scroll', () => {
            if (!isScrolling) {
                document.body.classList.add('is-scrolling');
            }
            isScrolling = true;
            
            clearTimeout(scrollTimeout);
            scrollTimeout = setTimeout(() => {
                isScrolling = false;
                document.body.classList.remove('is-scrolling');
            }, 100);
        }, { passive: true });
    }
}

// Configuration du thème Telegram
function setupTelegramTheme() {
    const theme = telegram.themeParams;
    document.documentElement.style.setProperty('--tg-theme-bg-color', theme.bg_color || '#0a0a0a');
    document.documentElement.style.setProperty('--tg-theme-text-color', theme.text_color || '#ffffff');
    document.documentElement.style.setProperty('--tg-theme-button-color', theme.button_color || '#007AFF');
    document.documentElement.style.setProperty('--tg-theme-hint-color', theme.hint_color || '#999999');
    
    // Configuration du bouton principal
    telegram.MainButton.text = 'Confirmer la commande';
    telegram.MainButton.color = theme.button_color || '#007AFF';
    telegram.MainButton.textColor = theme.text_color || '#ffffff';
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

// Charger les produits
async function loadProducts() {
    try {
        showLoading(true);
        
        // Charger tous les produits
        const response = await fetch('/api/products');
        products = await response.json();
        
        // Séparer les produits vedettes
        featuredProducts = products.filter(p => p.featured);
        
        // Rendre les produits
        renderFeaturedProducts();
        renderProducts();
        
        showLoading(false);
        console.log(`📦 ${products.length} produits chargés`);
    } catch (error) {
        console.error('❌ Erreur chargement produits:', error);
        showLoading(false);
        showEmptyState();
    }
}

// Charger les catégories
async function loadCategories() {
    try {
        const response = await fetch('/api/categories');
        const categories = await response.json();
        console.log('🏷️ Catégories chargées:', categories);
    } catch (error) {
        console.error('❌ Erreur chargement catégories:', error);
    }
}

// Rendre les produits vedettes
function renderFeaturedProducts() {
    const container = document.getElementById('featuredCarousel');
    
    if (featuredProducts.length === 0) {
        container.style.display = 'none';
        return;
    }
    
    container.innerHTML = featuredProducts.map(product => `
        <div class="featured-card" onclick="openProductModal(${product.id})">
            <div class="featured-badge">VED</div>
            <div class="product-image-container">
                <img src="${product.image}" alt="${product.name}" class="product-image">
            </div>
            <div class="product-info">
                <h3 class="product-name">${product.name}</h3>
                <div class="product-price-stock">
                    <span class="product-price">${product.price}€</span>
                    ${product.stock ? '<span class="in-stock">✓ En stock</span>' : ''}
                </div>
                <div class="rating">
                    ${generateStars(product.rating)}
                    <span class="review-count">(${product.reviews})</span>
                </div>
            </div>
        </div>
    `).join('');
}

// Rendre tous les produits
function renderProducts() {
    const container = document.getElementById('productsGrid');
    const filteredProducts = getFilteredProducts();
    
    if (filteredProducts.length === 0) {
        showEmptyState();
        return;
    }
    
    hideEmptyState();
    
    container.innerHTML = filteredProducts.map(product => `
        <div class="product-card gpu-accelerated" onclick="openProductModal(${product.id})">
            <div class="product-image-container">
                <img src="${product.image}" alt="${product.name}" class="product-image">
                ${product.featured ? '<div class="product-ribbon">VED</div>' : ''}
                ${!product.stock ? '<div class="out-of-stock-badge">Rupture</div>' : ''}
            </div>
            <div class="product-info">
                <h3 class="product-name">${product.name}</h3>
                <div class="product-price-stock">
                    <span class="product-price">${product.price}€</span>
                    ${product.stock ? '<span class="in-stock">✓</span>' : ''}
                </div>
                <button class="add-to-cart-btn-small" onclick="event.stopPropagation(); addToCart(${product.id})" ${!product.stock ? 'disabled' : ''}>
                    ${product.stock ? 'Ajouter' : 'Indisponible'}
                </button>
            </div>
        </div>
    `).join('');
    
    // Ajouter les classes d'accélération GPU
    setTimeout(() => {
        document.querySelectorAll('.product-card').forEach(card => {
            card.classList.add('gpu-accelerated');
        });
    }, 100);
}

// Générer les étoiles de notation
function generateStars(rating) {
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;
    let stars = '';
    
    for (let i = 0; i < fullStars; i++) {
        stars += '⭐';
    }
    if (hasHalfStar) {
        stars += '✨';
    }
    
    return stars;
}

// Filtrer les produits
function getFilteredProducts() {
    let filtered = products;
    
    // Filtre par catégorie
    if (selectedCategory !== 'all') {
        filtered = filtered.filter(p => p.category === selectedCategory);
    }
    
    // Filtre par recherche
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    if (searchTerm) {
        filtered = filtered.filter(p => 
            p.name.toLowerCase().includes(searchTerm) || 
            p.description.toLowerCase().includes(searchTerm)
        );
    }
    
    return filtered;
}

// Configuration des écouteurs d'événements
function setupEventListeners() {
    // Recherche avec debouncing
    let searchTimeout;
    document.getElementById('searchInput').addEventListener('input', (e) => {
        clearTimeout(searchTimeout);
        searchTimeout = setTimeout(() => {
            renderProducts();
        }, 300);
    });
    
    // Filtres de catégorie
    document.querySelectorAll('.category-chip').forEach(chip => {
        chip.addEventListener('click', (e) => {
            triggerHaptic('light');
            document.querySelectorAll('.category-chip').forEach(c => c.classList.remove('active'));
            e.target.classList.add('active');
            selectedCategory = e.target.dataset.category;
            renderProducts();
        });
    });
    
    // Bouton panier - REDIRECTION VERS PAGE PANIER
    document.getElementById('cartBtn').addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        triggerHaptic('light');
        goToCart();
    });
    
    // Bouton admin
    document.getElementById('adminBtn').addEventListener('click', () => {
        triggerHaptic('medium');
        toggleAdminPanel();
    });
    
    // Formulaire de commande
    document.getElementById('checkoutForm').addEventListener('submit', handleCheckout);
    
    // Formulaire produit admin
    document.getElementById('productFormAdmin').addEventListener('submit', handleProductSubmit);
    
    // Fermer les modaux au clic extérieur
    document.querySelectorAll('.modal').forEach(modal => {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                triggerHaptic('light');
                modal.classList.remove('show');
            }
        });
    });
    
    // Optimisations tactiles iOS
    document.addEventListener('touchstart', () => {}, { passive: true });
}

// Ajouter les classes iOS
function addiOSClasses() {
    // Ajouter l'accélération GPU aux éléments clés
    const elementsToAccelerate = [
        '.product-card', 
        '.modal-content', 
        '.cart-drawer', 
        '.category-chip',
        '.featured-card'
    ];
    
    elementsToAccelerate.forEach(selector => {
        document.querySelectorAll(selector).forEach(el => {
            el.classList.add('gpu-accelerated');
        });
    });
    
    // Ajouter les animations iOS aux boutons
    document.querySelectorAll('button').forEach(btn => {
        btn.classList.add('ios-spring');
    });
    
    // Optimiser les images
    document.querySelectorAll('img').forEach(img => {
        img.loading = 'lazy';
        img.decoding = 'async';
    });
}

// Feedback haptique
function triggerHaptic(type = 'light') {
    if (telegram && telegram.HapticFeedback) {
        switch (type) {
            case 'light':
                telegram.HapticFeedback.impactOccurred('light');
                break;
            case 'medium':
                telegram.HapticFeedback.impactOccurred('medium');
                break;
            case 'heavy':
                telegram.HapticFeedback.impactOccurred('heavy');
                break;
            case 'success':
                telegram.HapticFeedback.notificationOccurred('success');
                break;
            case 'error':
                telegram.HapticFeedback.notificationOccurred('error');
                break;
        }
    }
}

// États de chargement
function showLoading(show) {
    document.getElementById('loadingState').style.display = show ? 'flex' : 'none';
    document.getElementById('productsGrid').style.display = show ? 'none' : 'grid';
}

function showEmptyState() {
    document.getElementById('emptyState').style.display = 'block';
    document.getElementById('productsGrid').style.display = 'none';
}

function hideEmptyState() {
    document.getElementById('emptyState').style.display = 'none';
    document.getElementById('productsGrid').style.display = 'grid';
}

// Modal produit
function openProductModal(productId) {
    currentProduct = products.find(p => p.id === productId);
    if (!currentProduct) return;
    
    triggerHaptic('medium');
    
    // Remplir les données du produit
    document.getElementById('modalImage').src = currentProduct.image;
    document.getElementById('modalTitle').textContent = currentProduct.name;
    document.getElementById('modalDescription').textContent = currentProduct.description;
    document.getElementById('modalPrice').textContent = currentProduct.price + '€';
    document.getElementById('modalRating').innerHTML = generateStars(currentProduct.rating);
    document.getElementById('modalReviews').textContent = `(${currentProduct.reviews} avis)`;
    
    // Badge de stock
    const stockBadge = document.getElementById('modalStock');
    if (currentProduct.stock) {
        stockBadge.textContent = '✓ En stock';
        stockBadge.className = 'stock-badge in-stock';
    } else {
        stockBadge.textContent = '✗ Rupture';
        stockBadge.className = 'stock-badge out-of-stock';
    }
    
    // Réinitialiser la quantité
    document.getElementById('quantityInput').value = 1;
    
    // Afficher le modal
    const modal = document.getElementById('productModal');
    modal.classList.add('show');
    
    // Animation d'entrée
    const modalContent = modal.querySelector('.modal-content');
    modalContent.classList.add('ios-bounce');
    setTimeout(() => modalContent.classList.remove('ios-bounce'), 600);
}

function closeProductModal() {
    document.getElementById('productModal').classList.remove('show');
}

// Sélecteur de quantité
function increaseQuantity() {
    const input = document.getElementById('quantityInput');
    const currentValue = parseInt(input.value) || 1;
    input.value = Math.min(currentValue + 1, 99);
    triggerHaptic('light');
}

function decreaseQuantity() {
    const input = document.getElementById('quantityInput');
    const currentValue = parseInt(input.value) || 1;
    input.value = Math.max(currentValue - 1, 1);
    triggerHaptic('light');
}

// Ajouter au panier
function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    if (!product || !product.stock) return;
    
    const existingItem = cart.find(item => item.id === productId);
    
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            id: product.id,
            name: product.name,
            price: product.price,
            image: product.image,
            quantity: 1
        });
    }
    
    updateCartUI();
    saveCart();
    triggerHaptic('success');
    
    // Animation de confirmation
    showAddToCartConfirmation();
}

function addToCartFromModal() {
    if (!currentProduct || !currentProduct.stock) return;
    
    const quantity = parseInt(document.getElementById('quantityInput').value) || 1;
    
    const existingItem = cart.find(item => item.id === currentProduct.id);
    
    if (existingItem) {
        existingItem.quantity += quantity;
    } else {
        cart.push({
            id: currentProduct.id,
            name: currentProduct.name,
            price: currentProduct.price,
            image: currentProduct.image,
            quantity: quantity
        });
    }
    
    updateCartUI();
    saveCart();
    triggerHaptic('success');
    closeProductModal();
    showAddToCartConfirmation();
}

// Confirmation d'ajout au panier
function showAddToCartConfirmation() {
    const cartBtn = document.getElementById('cartBtn');
    cartBtn.classList.add('cart-bounce');
    setTimeout(() => cartBtn.classList.remove('cart-bounce'), 600);
}

// Acheter maintenant
function buyNow() {
    if (!currentProduct || !currentProduct.stock) return;
    
    // Vider le panier et ajouter ce produit
    cart = [{
        id: currentProduct.id,
        name: currentProduct.name,
        price: currentProduct.price,
        image: currentProduct.image,
        quantity: parseInt(document.getElementById('quantityInput').value) || 1
    }];
    
    updateCartUI();
    saveCart();
    closeProductModal();
    proceedToCheckout();
    triggerHaptic('medium');
}

// Navigation vers le panier
function goToCart() {
    window.location.href = '/cart';
}

function closeCart() {
    console.log('🛒 Fermeture du panier demandée');
    
    const drawer = document.getElementById('cartDrawer');
    const overlay = document.getElementById('cartOverlay');
    
    console.log('État avant fermeture:', {
        drawerOpen: drawer.classList.contains('open'),
        overlayShow: overlay.classList.contains('show')
    });
    
    drawer.classList.remove('open');
    overlay.classList.remove('show');
    
    console.log('État après fermeture:', {
        drawerOpen: drawer.classList.contains('open'),
        overlayShow: overlay.classList.contains('show')
    });
    
    triggerHaptic('light');
    console.log('🛒 Panier fermé manuellement');
}

// S'assurer que le panier est fermé au chargement
function ensureCartClosed() {
    const drawer = document.getElementById('cartDrawer');
    const overlay = document.getElementById('cartOverlay');
    
    drawer.classList.remove('open');
    overlay.classList.remove('show');
    
    console.log('🛒 Panier forcé à fermé au chargement');
}

function renderCartItems() {
    const container = document.getElementById('cartItems');
    
    if (cart.length === 0) {
        container.innerHTML = `
            <div style="text-align: center; padding: 40px 20px; color: var(--tg-theme-hint-color);">
                <div style="font-size: 48px; margin-bottom: 16px;">🛒</div>
                <p>Votre panier est vide</p>
            </div>
        `;
        updateCartSummary();
        return;
    }
    
    container.innerHTML = cart.map(item => `
        <div class="cart-item">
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
        updateCartUI();
        saveCart();
        triggerHaptic('light');
    }
}

function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    updateCartUI();
    saveCart();
    triggerHaptic('medium');
}

function updateCartUI() {
    updateCartCount();
    renderCartItems();
}

function updateCartCount() {
    const count = cart.reduce((sum, item) => sum + item.quantity, 0);
    document.getElementById('cartCount').textContent = count;
}

function updateCartSummary() {
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const shipping = subtotal > 50 ? 0 : 5.99;
    const total = subtotal + shipping;
    
    document.getElementById('subtotal').textContent = subtotal.toFixed(2) + '€';
    document.getElementById('shipping').textContent = shipping === 0 ? 'GRATUIT' : shipping.toFixed(2) + '€';
    document.getElementById('cartTotal').textContent = total.toFixed(2) + '€';
}

function saveCart() {
    localStorage.setItem('luxuryCart', JSON.stringify(cart));
}

function loadCart() {
    const savedCart = localStorage.getItem('luxuryCart');
    if (savedCart) {
        cart = JSON.parse(savedCart);
        updateCartCount();
    }
}

// Checkout
function proceedToCheckout() {
    if (cart.length === 0) return;
    
    // Afficher le modal de checkout
    document.getElementById('checkoutModal').classList.add('show');
    
    // Afficher les articles de la commande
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
    
    closeCart();
    triggerHaptic('medium');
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
        // Envoyer la commande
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
            updateCartUI();
            saveCart();
            
            // Fermer le modal de checkout
            closeCheckoutModal();
            
            // Afficher le modal de succès
            showSuccessModal(newOrder.trackingNumber);
            
            triggerHaptic('success');
            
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
        triggerHaptic('error');
        alert('Une erreur est survenue. Veuillez réessayer.');
    }
}

function showSuccessModal(trackingNumber) {
    document.getElementById('trackingNumber').textContent = trackingNumber;
    document.getElementById('successModal').classList.add('show');
}

function closeSuccessModal() {
    document.getElementById('successModal').classList.remove('show');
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
            triggerHaptic('success');
        } else {
            document.getElementById('adminError').style.display = 'block';
            triggerHaptic('error');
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
        products = await response.json();
        renderAdminProducts();
    } catch (error) {
        console.error('❌ Erreur chargement produits admin:', error);
    }
}

function renderAdminProducts() {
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
        orders = await response.json();
        renderAdminOrders();
    } catch (error) {
        console.error('❌ Erreur chargement commandes admin:', error);
    }
}

function renderAdminOrders() {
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
    // Mettre à jour les boutons
    document.querySelectorAll('.admin-tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    document.querySelector(`[onclick="switchAdminTab('${tabName}')"]`).classList.add('active');
    
    // Mettre à jour le contenu
    document.querySelectorAll('.admin-tab-content').forEach(content => {
        content.classList.remove('active');
    });
    document.getElementById('admin' + tabName.charAt(0).toUpperCase() + tabName.slice(1) + 'Tab').classList.add('active');
    
    triggerHaptic('light');
}

function openAddProductModal() {
    document.getElementById('productModalTitle').textContent = 'Ajouter un Produit';
    document.getElementById('productFormAdmin').reset();
    document.getElementById('productIdAdmin').value = '';
    document.getElementById('productModalAdmin').classList.add('show');
    triggerHaptic('medium');
}

function editProduct(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;
    
    document.getElementById('productModalTitle').textContent = 'Modifier le Produit';
    document.getElementById('productIdAdmin').value = product.id;
    document.getElementById('productNameAdmin').value = product.name;
    document.getElementById('productCategoryAdmin').value = product.category;
    document.getElementById('productDescriptionAdmin').value = product.description;
    document.getElementById('productPriceAdmin').value = product.price;
    document.getElementById('productImageAdmin').value = product.image;
    document.getElementById('productStockAdmin').checked = product.stock;
    document.getElementById('productFeaturedAdmin').checked = product.featured || false;
    
    document.getElementById('productModalAdmin').classList.add('show');
    triggerHaptic('medium');
}

function closeProductModalAdmin() {
    document.getElementById('productModalAdmin').classList.remove('show');
}

async function handleProductSubmit(e) {
    e.preventDefault();
    
    const productId = document.getElementById('productIdAdmin').value;
    const productData = {
        name: document.getElementById('productNameAdmin').value,
        category: document.getElementById('productCategoryAdmin').value,
        description: document.getElementById('productDescriptionAdmin').value,
        price: parseFloat(document.getElementById('productPriceAdmin').value),
        image: document.getElementById('productImageAdmin').value,
        stock: document.getElementById('productStockAdmin').checked,
        featured: document.getElementById('productFeaturedAdmin').checked
    };
    
    try {
        let response;
        if (productId) {
            // Mettre à jour le produit
            response = await fetch(`/api/products/${productId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${adminToken}`
                },
                body: JSON.stringify(productData)
            });
        } else {
            // Créer le produit
            response = await fetch('/api/products', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${adminToken}`
                },
                body: JSON.stringify(productData)
            });
        }
        
        if (response.ok) {
            closeProductModalAdmin();
            await loadAdminProducts();
            await loadProducts(); // Rafraîchir les produits principaux
            triggerHaptic('success');
        } else {
            throw new Error('Erreur lors de la sauvegarde');
        }
    } catch (error) {
        console.error('❌ Erreur sauvegarde produit:', error);
        triggerHaptic('error');
    }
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
            await loadProducts(); // Rafraîchir les produits principaux
            triggerHaptic('success');
        } else {
            throw new Error('Erreur lors de la suppression');
        }
    } catch (error) {
        console.error('❌ Erreur suppression produit:', error);
        triggerHaptic('error');
    }
}

// Styles CSS additionnels pour les animations
const additionalStyles = `
    .cart-bounce {
        animation: cartBounce 0.6s var(--spring-easing);
    }
    
    .ios-spring {
        transition: all 0.4s var(--spring-easing);
    }
    
    .ios-bounce {
        animation: iosBounce 0.6s var(--spring-easing);
    }
    
    @keyframes cartBounce {
        0%, 20%, 53%, 80%, 100% { transform: translateY(0); }
        40%, 43% { transform: translateY(-8px); }
        70% { transform: translateY(-4px); }
        90% { transform: translateY(-2px); }
    }
    
    @keyframes iosBounce {
        0%, 20%, 53%, 80%, 100% { transform: scale(1) translateY(0); }
        40%, 43% { transform: scale(1.05) translateY(-8px); }
        70% { transform: scale(1.02) translateY(-4px); }
        90% { transform: scale(1.01) translateY(-2px); }
    }
`;

// Ajouter les styles supplémentaires
const styleSheet = document.createElement('style');
styleSheet.textContent = additionalStyles;
document.head.appendChild(styleSheet);

console.log('🎨 Luxury Shop - Application terminée et prête!');
