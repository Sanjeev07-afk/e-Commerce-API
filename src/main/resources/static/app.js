// API Base URL (Relative paths since frontend is served by the same port)
const BASE_URL = '/api/v1';

// Application State
let state = {
    token: sessionStorage.getItem('token') || null,
    email: sessionStorage.getItem('email') || null,
    role: sessionStorage.getItem('role') || null,
    selectedCategory: null,
    currentView: 'catalog',
    cart: null,
    currentSelectedProductId: null
};

// --- Initial Setup & Routing ---
document.addEventListener('DOMContentLoaded', () => {
    initAuth();
    loadCategories();
    loadProducts();
    if (state.token) {
        syncCartBadge();
    }
});

// Update navigation & visibility based on Auth state
function initAuth() {
    const loginBtn = document.getElementById('btn-login-nav');
    const logoutBtn = document.getElementById('btn-logout-nav');
    const wishlistLink = document.getElementById('nav-wishlist');
    const addressesLink = document.getElementById('nav-addresses');
    const ordersLink = document.getElementById('nav-orders');
    const adminLink = document.getElementById('nav-admin');

    if (state.token) {
        loginBtn.style.display = 'none';
        logoutBtn.style.display = 'inline-flex';
        wishlistLink.style.display = 'inline-flex';
        addressesLink.style.display = 'inline-flex';
        ordersLink.style.display = 'inline-flex';

        // Check if admin role matches
        if (state.role === 'ROLE_ADMIN' || (state.role && state.role.name === 'ROLE_ADMIN')) {
            adminLink.style.display = 'inline-flex';
        } else {
            adminLink.style.display = 'none';
        }
    } else {
        loginBtn.style.display = 'inline-flex';
        logoutBtn.style.display = 'none';
        wishlistLink.style.display = 'none';
        addressesLink.style.display = 'none';
        ordersLink.style.display = 'none';
        adminLink.style.display = 'none';
    }
}

// Router to control view switching
function showView(viewId) {
    state.currentView = viewId;
    
    // Deactivate all views and nav links
    document.querySelectorAll('.view-section').forEach(section => section.classList.remove('active'));
    document.querySelectorAll('.nav-item').forEach(item => item.classList.remove('active'));

    // Activate target view
    const targetSection = document.getElementById(`view-${viewId}`);
    if (targetSection) targetSection.classList.add('active');

    const targetNavItem = document.getElementById(`nav-${viewId}`);
    if (targetNavItem) targetNavItem.classList.add('active');

    // Trigger view-specific loads
    if (viewId === 'cart') loadCart();
    if (viewId === 'wishlist') loadWishlist();
    if (viewId === 'addresses') loadAddresses();
    if (viewId === 'orders') loadOrders();
    if (viewId === 'admin') loadAdminDashboard();
}

// Toggle between Login & Register cards
function toggleAuthCard(cardType) {
    const loginCard = document.getElementById('card-login');
    const registerCard = document.getElementById('card-register');
    if (cardType === 'register') {
        loginCard.style.display = 'none';
        registerCard.style.display = 'block';
    } else {
        loginCard.style.display = 'block';
        registerCard.style.display = 'none';
    }
}

// --- Notification Toasts ---
function showToast(message, type = 'success') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    
    const icon = type === 'success' ? 'fa-circle-check' : 'fa-circle-exclamation';
    toast.innerHTML = `<i class="fa-solid ${icon}"></i> <span>${message}</span>`;
    
    container.appendChild(toast);
    
    setTimeout(() => {
        toast.style.animation = 'slideInRight 0.3s ease reverse';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// --- API Request Helper (Attaches JWT Header) ---
async function apiRequest(endpoint, options = {}) {
    const url = `${BASE_URL}${endpoint}`;
    
    // Set headers
    const headers = options.headers || {};
    if (state.token) {
        headers['Authorization'] = `Bearer ${state.token}`;
    }
    
    // If not sending files, default to JSON content type
    if (!(options.body instanceof FormData)) {
        headers['Content-Type'] = 'application/json';
    }
    
    options.headers = headers;
    
    try {
        const response = await fetch(url, options);
        if (response.status === 204) return null;
        
        const data = await response.json();
        if (!response.ok) {
            throw new Error(data.message || 'Something went wrong');
        }
        return data;
    } catch (error) {
        console.error('API Error:', error);
        throw error;
    }
}

// --- Authentication Controllers ---
async function handleLoginSubmit(event) {
    event.preventDefault();
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;

    try {
        const response = await apiRequest('/auth/login', {
            method: 'POST',
            body: JSON.stringify({ email, password })
        });

        // Store auth states
        state.token = response.token;
        state.email = response.email;
        state.role = response.role; // This is a Role object or String depending on serialization
        
        sessionStorage.setItem('token', response.token);
        sessionStorage.setItem('email', response.email);
        sessionStorage.setItem('role', typeof response.role === 'object' ? response.role.name : response.role);

        // Re-read role from session storage to normalize string value
        state.role = sessionStorage.getItem('role');

        showToast('Login Successful!');
        initAuth();
        syncCartBadge();
        showView('catalog');
    } catch (error) {
        showToast(error.message, 'error');
    }
}

async function handleRegisterSubmit(event) {
    event.preventDefault();
    const name = document.getElementById('register-name').value;
    const email = document.getElementById('register-email').value;
    const password = document.getElementById('register-password').value;

    try {
        await apiRequest('/auth/register', {
            method: 'POST',
            body: JSON.stringify({ name, email, password })
        });

        showToast('Registration Successful! Please log in.');
        toggleAuthCard('login');
    } catch (error) {
        showToast(error.message, 'error');
    }
}

function handleLogout() {
    state.token = null;
    state.email = null;
    state.role = null;
    sessionStorage.clear();
    initAuth();
    document.getElementById('cart-badge').style.display = 'none';
    showToast('Logged out successfully.');
    showView('catalog');
}

// --- Product Catalog Controllers ---
async function loadCategories() {
    try {
        const categories = await apiRequest('/categories', { method: 'GET' });
        const listContainer = document.getElementById('categories-list');
        const prodCatDropdown = document.getElementById('adm-prod-cat');
        
        // Clear except "All"
        listContainer.innerHTML = `
            <div class="category-item active" onclick="filterByCategory(null)" id="cat-all">
                All Products <i class="fa-solid fa-chevron-right"></i>
            </div>
        `;
        prodCatDropdown.innerHTML = '<option value="">-- Select Category --</option>';

        categories.forEach(cat => {
            // Populate Sidebar
            const item = document.createElement('div');
            item.className = 'category-item';
            item.id = `cat-${cat.id}`;
            item.innerHTML = `${cat.name} <i class="fa-solid fa-chevron-right"></i>`;
            item.onclick = () => filterByCategory(cat.id);
            listContainer.appendChild(item);

            // Populate Admin Form Dropdown
            const option = document.createElement('option');
            option.value = cat.id;
            option.textContent = cat.name;
            prodCatDropdown.appendChild(option);
        });
    } catch (error) {
        console.error('Error loading categories:', error);
    }
}

async function loadProducts(keyword = '', categoryId = null, minPrice = '', maxPrice = '') {
    const spinner = document.getElementById('catalog-spinner');
    const container = document.getElementById('product-grid-container');
    
    spinner.style.display = 'block';
    container.innerHTML = '';

    try {
        // Construct query parameters
        let params = [];
        if (keyword) params.push(`keyword=${encodeURIComponent(keyword)}`);
        if (categoryId) params.push(`categoryId=${categoryId}`);
        if (minPrice) params.push(`minPrice=${minPrice}`);
        if (maxPrice) params.push(`maxPrice=${maxPrice}`);
        
        const queryString = params.length ? `?${params.join('&')}` : '';
        const pageData = await apiRequest(`/products/search${queryString}`, { method: 'GET' });

        const products = pageData.content || [];
        spinner.style.display = 'none';

        if (products.length === 0) {
            container.innerHTML = '<p style="color: var(--text-secondary); text-align: center; grid-column: 1/-1; padding: 2rem;">No products match search criteria.</p>';
            return;
        }

        products.forEach(prod => {
            const card = document.createElement('div');
            card.className = 'product-card';
            
            // Image handling (displays uploaded image or fallback)
            let imageHtml = `<div class="product-img-fallback"><i class="fa-regular fa-image"></i></div>`;
            if (prod.imageUrls && prod.imageUrls.length > 0) {
                imageHtml = `<img src="${prod.imageUrls[0]}" class="product-img" alt="${prod.name}">`;
            }

            // Stock badge status
            const stockBadge = prod.quantity > 0 
                ? `<span class="badge badge-stock">In Stock (${prod.quantity})</span>`
                : `<span class="badge badge-out">Out of Stock</span>`;

            card.innerHTML = `
                <div class="product-img-wrapper" onclick="openProductModal(${prod.id})">
                    ${imageHtml}
                </div>
                <div class="product-info">
                    <span class="product-category">${prod.categoryName}</span>
                    <h3 class="product-title" onclick="openProductModal(${prod.id})" style="cursor: pointer;">${prod.name}</h3>
                    <p class="product-desc">${prod.description}</p>
                    <div style="margin-bottom: 1rem;">${stockBadge}</div>
                    <div class="product-footer">
                        <span class="product-price">$${prod.price.toFixed(2)}</span>
                        <button class="btn btn-primary" onclick="addProductToCart(${prod.id})" ${prod.quantity === 0 ? 'disabled' : ''}>
                            <i class="fa-solid fa-cart-plus"></i> Add
                        </button>
                    </div>
                </div>
            `;
            container.appendChild(card);
        });
    } catch (error) {
        spinner.style.display = 'none';
        showToast('Error loading products', 'error');
    }
}

function filterByCategory(catId) {
    state.selectedCategory = catId;
    
    // Toggle active category classes
    document.querySelectorAll('.category-item').forEach(item => item.classList.remove('active'));
    const activeItem = document.getElementById(catId ? `cat-${catId}` : 'cat-all');
    if (activeItem) activeItem.classList.add('active');

    applyCatalogFilters();
}

function applyCatalogFilters() {
    const keyword = document.getElementById('catalog-search').value;
    const minPrice = document.getElementById('filter-min-price').value;
    const maxPrice = document.getElementById('filter-max-price').value;
    loadProducts(keyword, state.selectedCategory, minPrice, maxPrice);
}

function handleSearchKeyPress(event) {
    if (event.key === 'Enter') {
        applyCatalogFilters();
    }
}

// --- Cart Controllers ---
async function syncCartBadge() {
    try {
        const cart = await apiRequest('/cart', { method: 'GET' });
        const badge = document.getElementById('cart-badge');
        const count = cart.cartItems.reduce((acc, item) => acc + item.quantity, 0);
        if (count > 0) {
            badge.textContent = count;
            badge.style.display = 'inline-block';
        } else {
            badge.style.display = 'none';
        }
    } catch (e) {
        // Silent catch
    }
}

async function addProductToCart(productId) {
    if (!state.token) {
        showToast('Please log in to add items to your cart', 'error');
        showView('auth');
        return;
    }

    try {
        await apiRequest('/cart', {
            method: 'POST',
            body: JSON.stringify({ productId, quantity: 1 })
        });
        showToast('Added to Cart!');
        syncCartBadge();
    } catch (error) {
        showToast(error.message, 'error');
    }
}

async function loadCart() {
    const container = document.getElementById('cart-container');
    container.innerHTML = '<div class="spinner"></div>';

    if (!state.token) {
        container.innerHTML = '<p style="color: var(--text-secondary); text-align: center; padding: 2rem;">Please log in to view your cart.</p>';
        return;
    }

    try {
        const cart = await apiRequest('/cart', { method: 'GET' });
        state.cart = cart;

        if (cart.cartItems.length === 0) {
            container.innerHTML = '<p style="color: var(--text-secondary); text-align: center; padding: 2rem;">Your cart is empty. Start shopping!</p>';
            document.getElementById('cart-badge').style.display = 'none';
            return;
        }

        // Generate Cart Table HTML
        let tableHtml = `
            <table class="cart-table">
                <thead>
                    <tr>
                        <th>Product</th>
                        <th>Price</th>
                        <th>Quantity</th>
                        <th>Subtotal</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
        `;

        cart.cartItems.forEach(item => {
            tableHtml += `
                <tr>
                    <td><strong>${item.productName}</strong></td>
                    <td>$${(item.price / item.quantity).toFixed(2)}</td>
                    <td>
                        <div class="qty-control">
                            <button class="qty-btn" onclick="updateQty(${item.productId}, ${item.quantity - 1})">-</button>
                            <span>${item.quantity}</span>
                            <button class="qty-btn" onclick="updateQty(${item.productId}, ${item.quantity + 1})">+</button>
                        </div>
                    </td>
                    <td>$${item.price.toFixed(2)}</td>
                    <td>
                        <button class="btn btn-danger" style="padding: 0.4rem 0.8rem; font-size: 0.8rem;" onclick="removeCartItem(${item.productId})">
                            <i class="fa-solid fa-trash-can"></i> Remove
                        </button>
                    </td>
                </tr>
            `;
        });

        tableHtml += `
                </tbody>
            </table>
        `;

        // Fetch user addresses to build a shipping selector
        const addresses = await apiRequest('/addresses', { method: 'GET' });
        let addressSelectorHtml = '';

        if (addresses.length === 0) {
            addressSelectorHtml = `
                <div style="color: var(--warning); margin-bottom: 1.5rem;">
                    <i class="fa-solid fa-circle-exclamation"></i> No delivery addresses saved. 
                    <span style="color: var(--accent); cursor: pointer; text-decoration: underline;" onclick="showView('addresses')">Add an address now</span> to checkout.
                </div>
            `;
        } else {
            addressSelectorHtml = `
                <div class="form-group" style="max-width: 400px; margin-bottom: 1.5rem;">
                    <label for="checkout-address-select">Select Shipping Address</label>
                    <select id="checkout-address-select" class="input-field">
            `;
            addresses.forEach(addr => {
                addressSelectorHtml += `<option value="${addr.id}">${addr.street}, ${addr.city}, ${addr.state}</option>`;
            });
            addressSelectorHtml += `
                    </select>
                </div>
            `;
        }

        // Add Summary & Actions
        tableHtml += `
            <div class="cart-summary">
                <div>
                    ${addressSelectorHtml}
                </div>
                <div style="text-align: right;">
                    <h3 style="margin-bottom: 1rem;">Total: <span style="color: var(--success);">$${cart.totalPrice.toFixed(2)}</span></h3>
                    <div style="display: flex; gap: 1rem;">
                        <button class="btn btn-secondary" onclick="clearCart()">Clear Cart</button>
                        <button class="btn btn-primary" onclick="processCheckout()" ${addresses.length === 0 ? 'disabled' : ''}>
                            <i class="fa-solid fa-credit-card"></i> Proceed to Checkout
                        </button>
                    </div>
                </div>
            </div>
        `;

        container.innerHTML = tableHtml;
        syncCartBadge();
    } catch (error) {
        container.innerHTML = `<p style="color: var(--danger); text-align: center; padding: 2rem;">Error: ${error.message}</p>`;
    }
}

async function updateQty(productId, newQty) {
    if (newQty <= 0) {
        removeCartItem(productId);
        return;
    }

    try {
        await apiRequest(`/cart/items/${productId}?quantity=${newQty}`, {
            method: 'PUT'
        });
        loadCart();
    } catch (error) {
        showToast(error.message, 'error');
    }
}

async function removeCartItem(productId) {
    try {
        await apiRequest(`/cart/items/${productId}`, { method: 'DELETE' });
        showToast('Item removed from cart');
        loadCart();
    } catch (error) {
        showToast(error.message, 'error');
    }
}

async function clearCart() {
    try {
        await apiRequest('/cart', { method: 'DELETE' });
        showToast('Cart cleared');
        loadCart();
    } catch (error) {
        showToast(error.message, 'error');
    }
}

// --- Order Checkout Controllers ---
async function processCheckout() {
    const addressSelect = document.getElementById('checkout-address-select');
    if (!addressSelect) return;
    
    const addressId = addressSelect.value;
    try {
        const order = await apiRequest('/orders/checkout', {
            method: 'POST',
            body: JSON.stringify({ addressId: parseInt(addressId) })
        });
        showToast('Order placed successfully! Transaction confirmed.');
        showView('orders');
        syncCartBadge();
    } catch (error) {
        showToast(error.message, 'error');
    }
}

async function loadOrders() {
    const container = document.getElementById('orders-list-container');
    container.innerHTML = '<div class="spinner"></div>';

    try {
        const orders = await apiRequest('/orders', { method: 'GET' });
        container.innerHTML = '';

        if (orders.length === 0) {
            container.innerHTML = '<p style="color: var(--text-secondary); text-align: center; padding: 2rem;">No orders placed yet.</p>';
            return;
        }

        // Sort descending by ID
        orders.sort((a,b) => b.id - a.id);

        orders.forEach(order => {
            const card = document.createElement('div');
            card.className = 'glass-card order-card';
            
            // Format Date
            const orderDate = new Date(order.createdAt).toLocaleString();
            
            // Order status badge styling
            let statusStyle = 'background: rgba(245, 158, 11, 0.1); color: var(--warning);';
            if (order.orderStatus === 'CONFIRMED') statusStyle = 'background: rgba(16, 185, 129, 0.1); color: var(--success);';
            if (order.orderStatus === 'DELIVERED') statusStyle = 'background: rgba(99, 102, 241, 0.1); color: var(--accent);';
            if (order.orderStatus === 'CANCELLED') statusStyle = 'background: rgba(239, 68, 68, 0.1); color: var(--danger);';

            let itemsHtml = '';
            order.orderItems.forEach(item => {
                itemsHtml += `
                    <div class="order-item-row">
                        <span>${item.productName} <strong>x${item.quantity}</strong></span>
                        <span>$${item.price.toFixed(2)}</span>
                    </div>
                `;
            });

            card.innerHTML = `
                <div class="order-header">
                    <div>
                        <h3 style="margin-bottom: 0.25rem;">Order #${order.id}</h3>
                        <small style="color: var(--text-secondary);">${orderDate}</small>
                    </div>
                    <span class="badge" style="${statusStyle}">${order.orderStatus}</span>
                </div>
                <div style="margin-bottom: 1rem;">
                    <strong>Shipping Address:</strong><br>
                    <span style="color: var(--text-secondary); font-size: 0.9rem;">${order.shippingAddress}</span>
                </div>
                <div class="order-items-list">
                    <strong>Order Items:</strong>
                    ${itemsHtml}
                </div>
                <div style="border-top: 1px solid var(--border-color); padding-top: 1rem; text-align: right; font-weight: 700; font-size: 1.1rem;">
                    Total: <span style="color: var(--success);">$${order.totalPrice.toFixed(2)}</span>
                </div>
            `;
            container.appendChild(card);
        });
    } catch (error) {
        container.innerHTML = `<p style="color: var(--danger); text-align: center; padding: 2rem;">Error: ${error.message}</p>`;
    }
}

// --- Wishlist Controllers ---
async function loadWishlist() {
    const container = document.getElementById('wishlist-grid-container');
    container.innerHTML = '<div class="spinner"></div>';

    try {
        const wishlist = await apiRequest('/wishlist', { method: 'GET' });
        container.innerHTML = '';

        if (wishlist.length === 0) {
            container.innerHTML = '<p style="color: var(--text-secondary); text-align: center; grid-column: 1/-1; padding: 2rem;">Your wishlist is empty.</p>';
            return;
        }

        wishlist.forEach(item => {
            const card = document.createElement('div');
            card.className = 'product-card';
            card.innerHTML = `
                <div class="product-img-wrapper" onclick="openProductModal(${item.productId})">
                    <div class="product-img-fallback"><i class="fa-regular fa-image"></i></div>
                </div>
                <div class="product-info">
                    <h3 class="product-title" onclick="openProductModal(${item.productId})" style="cursor: pointer;">${item.productName}</h3>
                    <div class="product-footer" style="margin-top: 1rem;">
                        <span class="product-price">$${item.productPrice.toFixed(2)}</span>
                        <div style="display: flex; gap: 0.5rem;">
                            <button class="btn btn-secondary" style="padding: 0.5rem;" onclick="removeWishlistItem(${item.id})">
                                <i class="fa-solid fa-heart-crack"></i>
                            </button>
                            <button class="btn btn-primary" style="padding: 0.5rem 1rem;" onclick="addProductToCart(${item.productId})">
                                <i class="fa-solid fa-cart-plus"></i> Add
                            </button>
                        </div>
                    </div>
                </div>
            `;
            container.appendChild(card);
        });
    } catch (error) {
        container.innerHTML = `<p style="color: var(--danger); text-align: center; padding: 2rem;">Error: ${error.message}</p>`;
    }
}

async function addProductToWishlist(productId) {
    if (!state.token) {
        showToast('Please log in to add items to wishlist', 'error');
        showView('auth');
        return;
    }

    try {
        await apiRequest(`/wishlist/${productId}`, { method: 'POST' });
        showToast('Added to Wishlist!');
    } catch (error) {
        showToast(error.message, 'error');
    }
}

async function removeWishlistItem(id) {
    try {
        await apiRequest(`/wishlist/${id}`, { method: 'DELETE' });
        showToast('Removed from wishlist');
        loadWishlist();
    } catch (error) {
        showToast(error.message, 'error');
    }
}

// --- Address Book Controllers ---
async function loadAddresses() {
    const container = document.getElementById('addresses-list-container');
    container.innerHTML = '<div class="spinner"></div>';

    try {
        const addresses = await apiRequest('/addresses', { method: 'GET' });
        container.innerHTML = '';

        if (addresses.length === 0) {
            container.innerHTML = '<p style="color: var(--text-secondary); padding: 1rem;">No saved addresses found.</p>';
            return;
        }

        addresses.forEach(addr => {
            const div = document.createElement('div');
            div.className = 'glass-card';
            div.style.padding = '1.25rem';
            div.style.display = 'flex';
            div.style.justifyContent = 'space-between';
            div.style.alignItems = 'center';

            div.innerHTML = `
                <div>
                    <strong>${addr.street}</strong><br>
                    <span style="color: var(--text-secondary); font-size: 0.9rem;">${addr.city}, ${addr.state} - ${addr.zipCode}, ${addr.country}</span>
                </div>
                <button class="btn btn-danger" style="padding: 0.5rem;" onclick="deleteAddress(${addr.id})">
                    <i class="fa-solid fa-trash-can"></i>
                </button>
            `;
            container.appendChild(div);
        });
    } catch (error) {
        container.innerHTML = `<p style="color: var(--danger); text-align: center; padding: 2rem;">Error: ${error.message}</p>`;
    }
}

async function handleAddAddress(event) {
    event.preventDefault();
    const street = document.getElementById('addr-street').value;
    const city = document.getElementById('addr-city').value;
    const stateVal = document.getElementById('addr-state').value;
    const zipCode = document.getElementById('addr-zip').value;
    const country = document.getElementById('addr-country').value;

    try {
        await apiRequest('/addresses', {
            method: 'POST',
            body: JSON.stringify({ street, city, state: stateVal, zipCode, country })
        });
        showToast('Address added successfully!');
        
        // Reset form
        event.target.reset();
        loadAddresses();
    } catch (error) {
        showToast(error.message, 'error');
    }
}

async function deleteAddress(id) {
    try {
        await apiRequest(`/addresses/${id}`, { method: 'DELETE' });
        showToast('Address deleted');
        loadAddresses();
    } catch (error) {
        showToast(error.message, 'error');
    }
}

// --- Product Review Controllers ---
async function openProductModal(productId) {
    state.currentSelectedProductId = productId;
    const modal = document.getElementById('product-modal');
    const detailsContainer = document.getElementById('modal-product-details-container');
    const reviewFormContainer = document.getElementById('add-review-container');
    
    detailsContainer.innerHTML = '<div class="spinner" style="grid-column: 1/-1;"></div>';
    modal.classList.add('active');

    // Show review form only if user is logged in
    reviewFormContainer.style.display = state.token ? 'block' : 'none';

    try {
        const prod = await apiRequest(`/products/${productId}`, { method: 'GET' });
        
        let imageHtml = `<div class="product-img-fallback"><i class="fa-regular fa-image" style="font-size: 5rem;"></i></div>`;
        if (prod.imageUrls && prod.imageUrls.length > 0) {
            imageHtml = `<img src="${prod.imageUrls[0]}" style="max-width: 100%; border-radius: 12px; max-height: 350px; object-fit: contain;">`;
        }

        detailsContainer.innerHTML = `
            <div style="display: flex; align-items: center; justify-content: center; background: #141520; border-radius: 12px; padding: 1rem; border: 1px solid var(--border-color);">
                ${imageHtml}
            </div>
            <div style="display: flex; flex-direction: column; justify-content: space-between;">
                <div>
                    <span class="product-category">${prod.categoryName}</span>
                    <h2 style="margin: 0.5rem 0 1rem 0;">${prod.name}</h2>
                    <p style="color: var(--text-secondary); line-height: 1.6; margin-bottom: 1.5rem;">${prod.description}</p>
                    <h3 style="color: var(--success); font-size: 1.75rem; margin-bottom: 1.5rem;">$${prod.price.toFixed(2)}</h3>
                    <div style="margin-bottom: 1.5rem;">
                        <span class="badge ${prod.quantity > 0 ? 'badge-stock' : 'badge-out'}">
                            ${prod.quantity > 0 ? `In Stock (${prod.quantity})` : 'Out of Stock'}
                        </span>
                    </div>
                </div>
                <div style="display: flex; gap: 1rem;">
                    <button class="btn btn-secondary" onclick="addProductToWishlist(${prod.id})">
                        <i class="fa-solid fa-heart"></i> Add to Wishlist
                    </button>
                    <button class="btn btn-primary" style="flex-grow: 1;" onclick="addProductToCart(${prod.id})" ${prod.quantity === 0 ? 'disabled' : ''}>
                        <i class="fa-solid fa-cart-shopping"></i> Add to Cart
                    </button>
                </div>
            </div>
        `;

        loadReviews(productId);
    } catch (error) {
        detailsContainer.innerHTML = `<p style="color: var(--danger);">Error loading details: ${error.message}</p>`;
    }
}

function closeProductModal() {
    document.getElementById('product-modal').classList.remove('active');
    state.currentSelectedProductId = null;
}

async function loadReviews(productId) {
    const container = document.getElementById('reviews-list-container');
    container.innerHTML = '<div class="spinner"></div>';

    try {
        const reviews = await apiRequest(`/products/${productId}/reviews`, { method: 'GET' });
        container.innerHTML = '';

        if (reviews.length === 0) {
            container.innerHTML = '<p style="color: var(--text-secondary); font-size: 0.9rem; padding: 1rem 0;">No reviews yet. Be the first to review!</p>';
            return;
        }

        reviews.forEach(rev => {
            const item = document.createElement('div');
            item.className = 'review-item';
            
            // Build stars
            let stars = '';
            for (let i = 1; i <= 5; i++) {
                stars += i <= rev.rating ? '<i class="fa-solid fa-star"></i>' : '<i class="fa-regular fa-star"></i>';
            }

            // Optional delete button if it's the current user's review (matching name is approximation, but server handles secure IDOR rejection anyway)
            let deleteBtn = '';
            
            item.innerHTML = `
                <div class="review-header">
                    <span class="review-user">${rev.userName}</span>
                    <span class="review-stars">${stars}</span>
                </div>
                <p style="color: var(--text-secondary); font-size: 0.9rem; line-height: 1.4;">${rev.comment}</p>
            `;
            container.appendChild(item);
        });
    } catch (error) {
        container.innerHTML = `<p style="color: var(--danger); font-size: 0.9rem;">Error: ${error.message}</p>`;
    }
}

async function handleReviewSubmit(event) {
    event.preventDefault();
    const rating = document.getElementById('rev-rating').value;
    const comment = document.getElementById('rev-comment').value;

    try {
        await apiRequest(`/products/${state.currentSelectedProductId}/reviews`, {
            method: 'POST',
            body: JSON.stringify({ rating: parseInt(rating), comment })
        });
        showToast('Review submitted successfully!');
        event.target.reset();
        loadReviews(state.currentSelectedProductId);
    } catch (error) {
        showToast(error.message, 'error');
    }
}

// --- Admin Panel Controllers ---
function loadAdminDashboard() {
    switchAdminTab('products');
}

function switchAdminTab(tab) {
    // Toggle active tab header styles
    document.querySelectorAll('.admin-tab').forEach(el => el.classList.remove('active'));
    document.getElementById(`tab-adm-${tab}`).classList.add('active');

    // Toggle active section containers
    document.getElementById('admin-sec-products').style.display = tab === 'products' ? 'block' : 'none';
    document.getElementById('admin-sec-categories').style.display = tab === 'categories' ? 'block' : 'none';
    document.getElementById('admin-sec-orders').style.display = tab === 'orders' ? 'block' : 'none';

    if (tab === 'orders') {
        loadAdminOrders();
    }
}

async function handleCreateCategory(event) {
    event.preventDefault();
    const name = document.getElementById('adm-cat-name').value;

    try {
        await apiRequest('/categories', {
            method: 'POST',
            body: JSON.stringify({ name })
        });
        showToast('Category created successfully!');
        event.target.reset();
        loadCategories(); // Reload sidebar and dropdowns
    } catch (error) {
        showToast(error.message, 'error');
    }
}

async function handleCreateProduct(event) {
    event.preventDefault();
    const name = document.getElementById('adm-prod-name').value;
    const description = document.getElementById('adm-prod-desc').value;
    const price = document.getElementById('adm-prod-price').value;
    const quantity = document.getElementById('adm-prod-qty').value;
    const categoryId = document.getElementById('adm-prod-cat').value;

    if (!categoryId) {
        showToast('Please select a category', 'error');
        return;
    }

    try {
        const prod = await apiRequest('/products', {
            method: 'POST',
            body: JSON.stringify({
                name,
                description,
                price: parseFloat(price),
                quantity: parseInt(quantity),
                categoryId: parseInt(categoryId)
            })
        });

        showToast('Product created successfully!');
        event.target.reset();
        loadProducts(); // Refresh catalog grid
    } catch (error) {
        showToast(error.message, 'error');
    }
}

async function loadAdminOrders() {
    const container = document.getElementById('admin-orders-list-container');
    container.innerHTML = '<div class="spinner"></div>';

    try {
        // Because there is no listAllOrders, we will let admins check status of specific order IDs
        // or we can allow the Admin to manage order status by order ID input since order endpoint updates status directly!
        container.innerHTML = `
            <div style="max-width: 500px;">
                <h4>Update Order Status Control</h4>
                <p style="color: var(--text-secondary); margin-bottom: 1.5rem; font-size: 0.9rem;">
                    Enter an Order ID and select a new status to update the order flow.
                </p>
                <form onsubmit="handleAdminUpdateOrderStatus(event)">
                    <div class="form-group">
                        <label for="adm-order-id">Order ID</label>
                        <input type="number" id="adm-order-id" class="input-field" placeholder="1" required>
                    </div>
                    <div class="form-group">
                        <label for="adm-order-status-select">New Status</label>
                        <select id="adm-order-status-select" class="input-field" required>
                            <option value="CONFIRMED">CONFIRMED (Payment Processed)</option>
                            <option value="SHIPPED">SHIPPED (In Transit)</option>
                            <option value="DELIVERED">DELIVERED (Fulfilled)</option>
                            <option value="CANCELLED">CANCELLED (Voided)</option>
                        </select>
                    </div>
                    <button type="submit" class="btn btn-primary" style="width: 100%;">Update Status</button>
                </form>
            </div>
        `;
    } catch (error) {
        container.innerHTML = `<p style="color: var(--danger);">Error: ${error.message}</p>`;
    }
}

async function handleAdminUpdateOrderStatus(event) {
    event.preventDefault();
    const orderId = document.getElementById('adm-order-id').value;
    const status = document.getElementById('adm-order-status-select').value;

    try {
        await apiRequest(`/orders/${orderId}/status?status=${status}`, {
            method: 'PUT'
        });
        showToast(`Order #${orderId} status updated to ${status}!`);
        event.target.reset();
    } catch (error) {
        showToast(error.message, 'error');
    }
}
