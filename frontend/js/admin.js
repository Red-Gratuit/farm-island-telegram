// Admin Panel JavaScript
let authToken = localStorage.getItem('adminToken');
let products = [];
let orders = [];
let currentEditingProduct = null;
let currentStatusOrder = null;
let deleteTarget = null;

// Check authentication on load
document.addEventListener('DOMContentLoaded', () => {
    if (authToken) {
        showDashboard();
    } else {
        showLogin();
    }
    
    setupEventListeners();
});

// Setup event listeners
function setupEventListeners() {
    // Login form
    document.getElementById('loginForm').addEventListener('submit', handleLogin);
    
    // Logout
    document.getElementById('logoutBtn').addEventListener('click', handleLogout);
    
    // Tab navigation
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            switchTab(e.target.dataset.tab);
        });
    });
    
    // Product form
    document.getElementById('productForm').addEventListener('submit', handleProductSubmit);
    
    // Add product button
    document.getElementById('addProductBtn').addEventListener('click', () => {
        openProductModal();
    });
    
    // Close modals on outside click
    document.querySelectorAll('.modal').forEach(modal => {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.style.display = 'none';
            }
        });
    });
}

// Authentication functions
async function handleLogin(e) {
    e.preventDefault();
    const password = document.getElementById('password').value;
    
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
            authToken = data.token;
            localStorage.setItem('adminToken', authToken);
            showDashboard();
        } else {
            document.getElementById('loginError').style.display = 'block';
            setTimeout(() => {
                document.getElementById('loginError').style.display = 'none';
            }, 3000);
        }
    } catch (error) {
        console.error('Login error:', error);
        document.getElementById('loginError').style.display = 'block';
    }
}

function handleLogout() {
    authToken = null;
    localStorage.removeItem('adminToken');
    showLogin();
}

function showLogin() {
    document.getElementById('loginScreen').style.display = 'flex';
    document.getElementById('adminDashboard').style.display = 'none';
}

function showDashboard() {
    document.getElementById('loginScreen').style.display = 'none';
    document.getElementById('adminDashboard').style.display = 'block';
    
    // Load data
    loadDashboardData();
}

// Load dashboard data
async function loadDashboardData() {
    await Promise.all([
        loadProducts(),
        loadOrders()
    ]);
    updateDashboardStats();
}

async function loadProducts() {
    try {
        const response = await fetch('/api/products');
        products = await response.json();
        renderProductsTable();
    } catch (error) {
        console.error('Error loading products:', error);
    }
}

async function loadOrders() {
    try {
        const response = await fetch('/api/orders', {
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        });
        orders = await response.json();
        renderOrdersTable();
    } catch (error) {
        console.error('Error loading orders:', error);
    }
}

// Update dashboard statistics
function updateDashboardStats() {
    document.getElementById('totalProducts').textContent = products.length;
    document.getElementById('totalOrders').textContent = orders.length;
    
    const totalRevenue = orders
        .filter(order => order.status !== 'Annulée')
        .reduce((sum, order) => sum + order.total, 0);
    document.getElementById('totalRevenue').textContent = totalRevenue.toFixed(2) + '€';
}

// Tab switching
function switchTab(tabName) {
    // Update tab buttons
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');
    
    // Update tab content
    document.querySelectorAll('.tab-content').forEach(content => {
        content.classList.remove('active');
    });
    document.getElementById(tabName + 'Tab').classList.add('active');
}

// Products table
function renderProductsTable() {
    const tbody = document.getElementById('productsTableBody');
    
    if (products.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="no-data">Aucun produit trouvé</td></tr>';
        return;
    }
    
    tbody.innerHTML = products.map(product => `
        <tr>
            <td>
                <img src="${product.image}" alt="${product.name}" class="table-image">
            </td>
            <td>${product.name}</td>
            <td><span class="category-badge">${product.category}</span></td>
            <td>${product.price}€</td>
            <td>
                <span class="stock-badge ${product.stock ? 'in-stock' : 'out-of-stock'}">
                    ${product.stock ? 'En stock' : 'Rupture'}
                </span>
            </td>
            <td>
                <button onclick="editProduct(${product.id})" class="action-btn edit-btn">✏️</button>
                <button onclick="confirmDeleteProduct(${product.id})" class="action-btn delete-btn">🗑️</button>
            </td>
        </tr>
    `).join('');
}

// Orders table
function renderOrdersTable() {
    const tbody = document.getElementById('ordersTableBody');
    
    if (orders.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="no-data">Aucune commande trouvée</td></tr>';
        return;
    }
    
    tbody.innerHTML = orders.map(order => `
        <tr>
            <td>${new Date(order.createdAt).toLocaleDateString('fr-FR')}</td>
            <td>
                <div>
                    <strong>${order.firstName} ${order.lastName}</strong>
                    ${order.username ? `<br><small>@${order.username}</small>` : ''}
                </div>
            </td>
            <td>
                <div class="order-items">
                    ${order.items.map(item => `${item.name} x${item.quantity}`).join('<br>')}
                </div>
            </td>
            <td><strong>${order.total}€</strong></td>
            <td>
                <span class="status-badge ${getStatusClass(order.status)}">
                    ${order.status}
                </span>
            </td>
            <td>
                <button onclick="openStatusModal(${order.id})" class="action-btn status-btn">📊</button>
            </td>
        </tr>
    `).join('');
}

function getStatusClass(status) {
    switch (status) {
        case 'En attente': return 'pending';
        case 'En cours': return 'processing';
        case 'Livrée': return 'delivered';
        case 'Annulée': return 'cancelled';
        default: return '';
    }
}

// Product modal functions
function openProductModal(productId = null) {
    currentEditingProduct = productId;
    const modal = document.getElementById('productModal');
    const title = document.getElementById('productModalTitle');
    
    if (productId) {
        const product = products.find(p => p.id === productId);
        title.textContent = 'Modifier le produit';
        document.getElementById('productId').value = product.id;
        document.getElementById('productName').value = product.name;
        document.getElementById('productCategory').value = product.category;
        document.getElementById('productDescription').value = product.description;
        document.getElementById('productPrice').value = product.price;
        document.getElementById('productImage').value = product.image;
        document.getElementById('productStock').checked = product.stock;
    } else {
        title.textContent = 'Ajouter un produit';
        document.getElementById('productForm').reset();
        document.getElementById('productId').value = '';
    }
    
    modal.style.display = 'block';
}

function closeProductModal() {
    document.getElementById('productModal').style.display = 'none';
    currentEditingProduct = null;
}

async function handleProductSubmit(e) {
    e.preventDefault();
    
    const productData = {
        name: document.getElementById('productName').value,
        category: document.getElementById('productCategory').value,
        description: document.getElementById('productDescription').value,
        price: parseFloat(document.getElementById('productPrice').value),
        image: document.getElementById('productImage').value,
        stock: document.getElementById('productStock').checked
    };
    
    try {
        let response;
        if (currentEditingProduct) {
            // Update product
            response = await fetch(`/api/products/${currentEditingProduct}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${authToken}`
                },
                body: JSON.stringify(productData)
            });
        } else {
            // Create product
            response = await fetch('/api/products', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${authToken}`
                },
                body: JSON.stringify(productData)
            });
        }
        
        if (response.ok) {
            closeProductModal();
            await loadProducts();
            updateDashboardStats();
        } else {
            throw new Error('Erreur lors de la sauvegarde');
        }
    } catch (error) {
        console.error('Product save error:', error);
        alert('Une erreur est survenue. Veuillez réessayer.');
    }
}

function editProduct(productId) {
    openProductModal(productId);
}

// Delete functions
function confirmDeleteProduct(productId) {
    deleteTarget = { type: 'product', id: productId };
    document.getElementById('confirmModal').style.display = 'block';
}

function closeConfirmModal() {
    document.getElementById('confirmModal').style.display = 'none';
    deleteTarget = null;
}

async function confirmDelete() {
    if (!deleteTarget) return;
    
    try {
        const response = await fetch(`/api/products/${deleteTarget.id}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        });
        
        if (response.ok) {
            closeConfirmModal();
            await loadProducts();
            updateDashboardStats();
        } else {
            throw new Error('Erreur lors de la suppression');
        }
    } catch (error) {
        console.error('Delete error:', error);
        alert('Une erreur est survenue. Veuillez réessayer.');
    }
}

// Status modal functions
function openStatusModal(orderId) {
    currentStatusOrder = orders.find(o => o.id === orderId);
    document.getElementById('statusSelect').value = currentStatusOrder.status;
    document.getElementById('statusModal').style.display = 'block';
}

function closeStatusModal() {
    document.getElementById('statusModal').style.display = 'none';
    currentStatusOrder = null;
}

async function updateOrderStatus() {
    if (!currentStatusOrder) return;
    
    const newStatus = document.getElementById('statusSelect').value;
    
    try {
        const response = await fetch(`/api/orders/${currentStatusOrder.id}/status`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${authToken}`
            },
            body: JSON.stringify({ status: newStatus })
        });
        
        if (response.ok) {
            closeStatusModal();
            await loadOrders();
            updateDashboardStats();
        } else {
            throw new Error('Erreur lors de la mise à jour');
        }
    } catch (error) {
        console.error('Status update error:', error);
        alert('Une erreur est survenue. Veuillez réessayer.');
    }
}

// Setup confirm delete button
document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('confirmDeleteBtn').addEventListener('click', confirmDelete);
});
