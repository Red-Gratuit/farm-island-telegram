// Telegram Web App initialization - iOS Optimized
let telegram = null;
let cart = [];
let products = [];
let orders = [];
let currentProduct = null;
let selectedCategory = 'all';
let adminToken = null;
let isAdminLoggedIn = false;

// iOS Performance optimizations
let isScrolling = false;
let scrollTimeout;

// Initialize Telegram Web App
document.addEventListener('DOMContentLoaded', async () => {
    // iOS specific optimizations
    if (window.navigator.userAgent.includes('iPhone') || window.navigator.userAgent.includes('iPad')) {
        document.body.classList.add('ios-device');
        
        // Prevent zoom on double tap
        let lastTouchEnd = 0;
        document.addEventListener('touchend', (e) => {
            const now = Date.now();
            if (now - lastTouchEnd <= 300) {
                e.preventDefault();
            }
            lastTouchEnd = now;
        }, false);
        
        // Smooth scroll optimization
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
    
    if (window.Telegram && window.Telegram.WebApp) {
        telegram = window.Telegram.WebApp;
        telegram.expand();
        telegram.ready();
        
        // Set theme colors
        document.documentElement.style.setProperty('--tg-theme-bg-color', telegram.themeParams.bg_color || '#1a1a1a');
        document.documentElement.style.setProperty('--tg-theme-text-color', telegram.themeParams.text_color || '#ffffff');
        document.documentElement.style.setProperty('--tg-theme-button-color', telegram.themeParams.button_color || '#007AFF');
        document.documentElement.style.setProperty('--tg-theme-hint-color', telegram.themeParams.hint_color || '#999999');
        
        // Pre-fill user data if available
        if (telegram.initDataUnsafe && telegram.initDataUnsafe.user) {
            const user = telegram.initDataUnsafe.user;
            document.getElementById('firstName').value = user.first_name || '';
            document.getElementById('lastName').value = user.last_name || '';
        }
        
        // iOS haptic feedback
        if (telegram.HapticFeedback) {
            telegram.HapticFeedback.impactOccurred('medium');
        }
    }
    
    // Load products with performance optimization
    await loadProducts();
    
    // Setup event listeners
    setupEventListeners();
    
    // Load cart from localStorage
    loadCart();
    
    // Add iOS-specific classes
    addiOSClasses();
    
    // Check admin login status
    checkAdminLoginStatus();
    
    // Setup admin form
    setupAdminForm();
});

// Add iOS-specific classes and optimizations
function addiOSClasses() {
    // Add GPU acceleration to key elements
    const elementsToAccelerate = ['.product-card', '.modal-content', '.cart-drawer', '.category-chip'];
    elementsToAccelerate.forEach(selector => {
        document.querySelectorAll(selector).forEach(el => {
            el.classList.add('gpu-accelerated');
        });
    });
    
    // Add iOS spring animations to buttons
    document.querySelectorAll('button').forEach(btn => {
        btn.classList.add('ios-spring');
    });
    
    // Optimize images for iOS
    document.querySelectorAll('img').forEach(img => {
        img.loading = 'lazy';
        img.decoding = 'async';
    });
}

// iOS Haptic feedback helper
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

// Enhanced product modal with iOS animations
function openProductModal(productId) {
    currentProduct = products.find(p => p.id === productId);
    if (!currentProduct) return;
    
    // Trigger haptic feedback
    triggerHaptic('medium');
    
    document.getElementById('modalImage').src = currentProduct.image;
    document.getElementById('modalTitle').textContent = currentProduct.name;
    document.getElementById('modalDescription').textContent = currentProduct.description;
    document.getElementById('modalPrice').textContent = currentProduct.price + '€';
    
    const stockBadge = document.getElementById('modalStock');
    if (currentProduct.stock) {
        stockBadge.textContent = 'En stock';
        stockBadge.className = 'stock-badge in-stock';
    } else {
        stockBadge.textContent = 'Rupture';
        stockBadge.className = 'stock-badge out-of-stock';
    }
    
    document.getElementById('quantityInput').value = 1;
    document.getElementById('productModal').style.display = 'block';
    
    // Add iOS bounce animation
    const modalContent = document.querySelector('#productModal .modal-content');
    modalContent.classList.add('ios-bounce');
    setTimeout(() => modalContent.classList.remove('ios-bounce'), 600);
}

// Setup event listeners - iOS Optimized
function setupEventListeners() {
    // Search with debouncing for performance
    let searchTimeout;
    document.getElementById('searchInput').addEventListener('input', (e) => {
        clearTimeout(searchTimeout);
        searchTimeout = setTimeout(() => filterProducts(), 300);
    });
    
    // Category filters with haptic feedback
    document.querySelectorAll('.category-chip').forEach(chip => {
        chip.addEventListener('click', (e) => {
            triggerHaptic('light');
            document.querySelectorAll('.category-chip').forEach(c => c.classList.remove('active'));
            e.target.classList.add('active');
            selectedCategory = e.target.dataset.category;
            filterProducts();
        });
    });
    
    // Cart button with haptic feedback
    document.getElementById('cartBtn').addEventListener('click', () => {
        triggerHaptic('light');
        toggleCart();
    });
    
    // Checkout form
    document.getElementById('checkoutForm').addEventListener('submit', handleCheckout);
    
    // Close modals on outside click with iOS optimization
    document.querySelectorAll('.modal').forEach(modal => {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                triggerHaptic('light');
                modal.style.display = 'none';
            }
        });
    });
    
    // iOS touch optimization for product cards
    document.addEventListener('touchstart', () => {}, { passive: true });
}

// Load products from API - iOS Optimized
async function loadProducts() {
    try {
        showLoading(true);
        const response = await fetch('/api/products');
        products = await response.json();
        renderProducts();
        showLoading(false);
        
        // Add iOS classes after products are loaded
        setTimeout(addiOSClasses, 100);
    } catch (error) {
        console.error('Error loading products:', error);
        showLoading(false);
        document.getElementById('emptyState').style.display = 'block';
    }
}

// Filter products
function getFilteredProducts() {
    let filtered = products;
    
    // Category filter
    if (selectedCategory !== 'all') {
        filtered = filtered.filter(p => p.category === selectedCategory);
    }
    
    // Search filter
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    if (searchTerm) {
        filtered = filtered.filter(p => 
            p.name.toLowerCase().includes(searchTerm) || 
            p.description.toLowerCase().includes(searchTerm)
        );
    }
    
    return filtered;
}

function filterProducts() {
    renderProducts();
}

// Product modal functions
function openProductModal(productId) {
    currentProduct = products.find(p => p.id === productId);
    if (!currentProduct) return;
    
    document.getElementById('modalImage').src = currentProduct.image;
    document.getElementById('modalTitle').textContent = currentProduct.name;
    document.getElementById('modalDescription').textContent = currentProduct.description;
    document.getElementById('modalPrice').textContent = currentProduct.price + '€';
    
    const stockBadge = document.getElementById('modalStock');
    if (currentProduct.stock) {
        stockBadge.textContent = 'En stock';
        stockBadge.className = 'stock-badge in-stock';
    } else {
        stockBadge.textContent = 'Rupture';
        stockBadge.className = 'stock-badge out-of-stock';
    }
    
    document.getElementById('quantityInput').value = 1;
    document.getElementById('productModal').style.display = 'block';
}

function closeProductModal() {
    document.getElementById('productModal').style.display = 'none';
    currentProduct = null;
}

// Quantity controls
function increaseQuantity() {
    const input = document.getElementById('quantityInput');
    input.value = Math.max(1, parseInt(input.value) + 1);
}

function decreaseQuantity() {
    const input = document.getElementById('quantityInput');
    input.value = Math.max(1, parseInt(input.value) - 1);
}

// Cart functions
function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    if (!product || !product.stock) return;
    
    const existingItem = cart.find(item => item.id === productId);
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            ...product,
            quantity: 1
        });
    }
    
    updateCartUI();
    saveCart();
}

function addToCartFromModal() {
    if (!currentProduct || !currentProduct.stock) return;
    
    const quantity = parseInt(document.getElementById('quantityInput').value);
    const existingItem = cart.find(item => item.id === currentProduct.id);
    
    if (existingItem) {
        existingItem.quantity += quantity;
    } else {
        cart.push({
            ...currentProduct,
            quantity: quantity
        });
    }
    
    updateCartUI();
    saveCart();
    closeProductModal();
}

function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    updateCartUI();
    saveCart();
}

function updateQuantity(productId, quantity) {
    const item = cart.find(item => item.id === productId);
    if (item) {
        item.quantity = Math.max(1, parseInt(quantity));
        updateCartUI();
        saveCart();
    }
}

function updateCartUI() {
    // Update cart count
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    document.getElementById('cartCount').textContent = totalItems;
    
    // Update cart items
    const cartItemsContainer = document.getElementById('cartItems');
    if (cart.length === 0) {
        cartItemsContainer.innerHTML = '<p class="empty-cart">Votre panier est vide</p>';
    } else {
        cartItemsContainer.innerHTML = cart.map(item => `
            <div class="cart-item">
                <img src="${item.image}" alt="${item.name}" class="cart-item-image">
                <div class="cart-item-info">
                    <h4>${item.name}</h4>
                    <p>${item.price}€</p>
                </div>
                <div class="cart-item-quantity">
                    <button onclick="updateQuantity(${item.id}, ${item.quantity - 1})" class="quantity-btn">-</button>
                    <span>${item.quantity}</span>
                    <button onclick="updateQuantity(${item.id}, ${item.quantity + 1})" class="quantity-btn">+</button>
                </div>
                <button onclick="removeFromCart(${item.id})" class="remove-item-btn">&times;</button>
            </div>
        `).join('');
    }
    
    // Update total
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    document.getElementById('cartTotal').textContent = total.toFixed(2) + '€';
}

function toggleCart() {
    const drawer = document.getElementById('cartDrawer');
    drawer.classList.toggle('open');
}

function saveCart() {
    localStorage.setItem('telegramMiniAppCart', JSON.stringify(cart));
}

function loadCart() {
    const saved = localStorage.getItem('telegramMiniAppCart');
    if (saved) {
        cart = JSON.parse(saved);
        updateCartUI();
    }
}

// Checkout functions
function proceedToCheckout() {
    if (cart.length === 0) return;
    
    document.getElementById('checkoutModal').style.display = 'block';
    toggleCart();
}

function closeCheckoutModal() {
    document.getElementById('checkoutModal').style.display = 'none';
}

async function handleCheckout(e) {
    e.preventDefault();
    
    const orderData = {
        firstName: document.getElementById('firstName').value,
        lastName: document.getElementById('lastName').value,
        phone: document.getElementById('phone').value,
        address: document.getElementById('address').value,
        notes: document.getElementById('notes').value,
        username: telegram?.initDataUnsafe?.user?.username || '',
        items: cart.map(item => ({
            id: item.id,
            name: item.name,
            price: item.price,
            quantity: item.quantity
        })),
        total: cart.reduce((sum, item) => sum + (item.price * item.quantity), 0)
    };
    
    try {
        // Show Telegram main button
        if (telegram) {
            telegram.MainButton.text = 'Traitement...';
            telegram.MainButton.show();
            telegram.MainButton.showProgress();
        }
        
        const response = await fetch('/api/orders', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(orderData)
        });
        
        if (response.ok) {
            // Clear cart
            cart = [];
            updateCartUI();
            saveCart();
            
            // Close checkout modal
            closeCheckoutModal();
            
            // Show success modal
            document.getElementById('successModal').style.display = 'block';
            
            // Reset form
            document.getElementById('checkoutForm').reset();
            
            // Hide Telegram main button
            if (telegram) {
                telegram.MainButton.hide();
            }
        } else {
            throw new Error('Erreur lors de la commande');
        }
    } catch (error) {
        console.error('Checkout error:', error);
        alert('Une erreur est survenue. Veuillez réessayer.');
        
        if (telegram) {
            telegram.MainButton.hide();
        }
    }
}

function closeSuccessModal() {
    document.getElementById('successModal').style.display = 'none';
}

// Loading state
function showLoading(show) {
    document.getElementById('loadingState').style.display = show ? 'flex' : 'none';
    document.getElementById('productsGrid').style.display = show ? 'none' : 'grid';
}

// ============ ADMIN PANEL FUNCTIONS ============

// Toggle Admin Panel
function toggleAdminPanel() {
    const panel = document.getElementById('adminPanel');
    panel.classList.toggle('show');
    
    if (panel.classList.contains('show') && isAdminLoggedIn) {
        loadAdminData();
    }
}

// Check Admin Login Status
function checkAdminLoginStatus() {
    adminToken = localStorage.getItem('adminToken');
    if (adminToken) {
        isAdminLoggedIn = true;
        document.getElementById('adminLoginSection').style.display = 'none';
        document.getElementById('adminContent').style.display = 'block';
    }
}

// Setup Admin Form
function setupAdminForm() {
    document.getElementById('productFormAdmin').addEventListener('submit', handleProductSubmit);
}

// Admin Login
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
            localStorage.setItem('adminToken', adminToken);
            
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
        console.error('Admin login error:', error);
        document.getElementById('adminError').style.display = 'block';
    }
}

// Load Admin Data
async function loadAdminData() {
    await Promise.all([
        loadAdminProducts(),
        loadAdminOrders(),
        loadAdminStats()
    ]);
}

// Load Admin Products
async function loadAdminProducts() {
    try {
        const response = await fetch('/api/products');
        products = await response.json();
        renderAdminProducts();
    } catch (error) {
        console.error('Error loading admin products:', error);
    }
}

// Render Admin Products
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
            </div>
            <div class="admin-product-actions">
                <button class="admin-action-btn" onclick="editProduct(${product.id})">✏️</button>
                <button class="admin-action-btn delete" onclick="deleteProduct(${product.id})">🗑️</button>
            </div>
        </div>
    `).join('');
}

// Load Admin Orders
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
        console.error('Error loading admin orders:', error);
    }
}

// Render Admin Orders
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
            <div class="admin-order-status status-${order.status.toLowerCase()}">${order.status}</div>
        </div>
    `).join('');
}

// Load Admin Stats
async function loadAdminStats() {
    try {
        const productsResponse = await fetch('/api/products');
        const productsData = await productsResponse.json();
        
        const ordersResponse = await fetch('/api/orders', {
            headers: {
                'Authorization': `Bearer ${adminToken}`
            }
        });
        const ordersData = await ordersResponse.json();
        
        const totalRevenue = ordersData
            .filter(order => order.status !== 'Annulée')
            .reduce((sum, order) => sum + order.total, 0);
        
        document.getElementById('statProducts').textContent = productsData.length;
        document.getElementById('statOrders').textContent = ordersData.length;
        document.getElementById('statRevenue').textContent = totalRevenue.toFixed(2) + '€';
    } catch (error) {
        console.error('Error loading admin stats:', error);
    }
}

// Switch Admin Tab
function switchAdminTab(tabName) {
    // Update tab buttons
    document.querySelectorAll('.admin-tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    document.querySelector(`[onclick="switchAdminTab('${tabName}')"]`).classList.add('active');
    
    // Update tab content
    document.querySelectorAll('.admin-tab-content').forEach(content => {
        content.classList.remove('active');
    });
    document.getElementById('admin' + tabName.charAt(0).toUpperCase() + tabName.slice(1) + 'Tab').classList.add('active');
    
    triggerHaptic('light');
}

// Open Add Product Modal
function openAddProductModal() {
    document.getElementById('productModalTitle').textContent = 'Ajouter un Produit';
    document.getElementById('productFormAdmin').reset();
    document.getElementById('productIdAdmin').value = '';
    document.getElementById('productModalAdmin').style.display = 'block';
    triggerHaptic('medium');
}

// Edit Product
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
    
    document.getElementById('productModalAdmin').style.display = 'block';
    triggerHaptic('medium');
}

// Close Product Modal Admin
function closeProductModalAdmin() {
    document.getElementById('productModalAdmin').style.display = 'none';
}

// Handle Product Submit
async function handleProductSubmit(e) {
    e.preventDefault();
    
    const productId = document.getElementById('productIdAdmin').value;
    const productData = {
        name: document.getElementById('productNameAdmin').value,
        category: document.getElementById('productCategoryAdmin').value,
        description: document.getElementById('productDescriptionAdmin').value,
        price: parseFloat(document.getElementById('productPriceAdmin').value),
        image: document.getElementById('productImageAdmin').value,
        stock: document.getElementById('productStockAdmin').checked
    };
    
    try {
        let response;
        if (productId) {
            // Update product
            response = await fetch(`/api/products/${productId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${adminToken}`
                },
                body: JSON.stringify(productData)
            });
        } else {
            // Create product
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
            await loadProducts(); // Refresh main products
            triggerHaptic('success');
        } else {
            throw new Error('Erreur lors de la sauvegarde');
        }
    } catch (error) {
        console.error('Product save error:', error);
        triggerHaptic('error');
    }
}

// Delete Product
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
            await loadProducts(); // Refresh main products
            triggerHaptic('success');
        } else {
            throw new Error('Erreur lors de la suppression');
        }
    } catch (error) {
        console.error('Product delete error:', error);
        triggerHaptic('error');
    }
}
