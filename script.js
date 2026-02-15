// ========================================
// Licentra365 - Dynamic Functionality
// ========================================

// Product Data
const products = [
    {
        id: 1,
        name: "Microsoft 365 Personal",
        description: "Perfect for individuals. Includes Word, Excel, PowerPoint, Outlook, and 1TB OneDrive storage.",
        icon: "fa-microsoft",
        features: [
            "Word, Excel, PowerPoint, Outlook",
            "1TB OneDrive Cloud Storage",
            "1 User, 1 Device",
            "Always up to date"
        ],
        originalPrice: 2999,
        currentPrice: 999,
        isFeatured: true,
        isBulk: false
    },
    {
        id: 2,
        name: "Microsoft 365 Family",
        description: "Best for families. Share with up to 6 people. Includes all premium Office apps.",
        icon: "fa-users",
        features: [
            "Word, Excel, PowerPoint, Outlook",
            "6TB OneDrive Cloud Storage (1TB each)",
            "6 Users, Multiple Devices",
            "Family Safety Features"
        ],
        originalPrice: 4499,
        currentPrice: 1499,
        isFeatured: false,
        isBulk: true
    },
    {
        id: 3,
        name: "Office 2021 Professional",
        description: "One-time purchase for PC & Mac. Classic apps for those who don't want subscription.",
        icon: "fa-briefcase",
        features: [
            "Word, Excel, PowerPoint, Outlook",
            "Access, Publisher, Teams",
            "One-time purchase",
            "Perpetual License"
        ],
        originalPrice: 6999,
        currentPrice: 2499,
        isFeatured: false,
        isBulk: true
    },
    {
        id: 4,
        name: "Microsoft 365 Business",
        description: "For small businesses. Professional email, business apps, and secure cloud storage.",
        icon: "fa-building",
        features: [
            "Business-class email (50GB)",
            "Microsoft Teams",
            "1TB OneDrive per user",
            "Advanced Security"
        ],
        originalPrice: 8999,
        currentPrice: 2999,
        isFeatured: false,
        isBulk: true
    }
];

// Premium Database (simulated)
const premiumUsersDB = [
    {
        id: "PRE001",
        name: "John Doe",
        email: "john@example.com",
        password: "password123",
        joinDate: "2024-01-15",
        expiryDate: "2025-01-15",
        isActive: true,
        paymentHistory: [
            {
                amount: 999,
                date: "2024-01-15",
                method: "UPI",
                transactionId: "TXN001"
            }
        ]
    },
    {
        id: "PRE002",
        name: "Jane Smith",
        email: "jane@example.com",
        password: "password456",
        joinDate: "2024-02-20",
        expiryDate: "2025-02-20",
        isActive: true,
        paymentHistory: [
            {
                amount: 999,
                date: "2024-02-20",
                method: "Bank Transfer",
                transactionId: "TXN002"
            }
        ]
    }
];

// Premium Pricing
const premiumPricing = {
    yearly: 999,
    currency: "INR"
};

// State
let cart = [];
let isPremiumLoggedIn = false;
let quantities = {};
let currentUser = null;
let selectedPaymentMethod = null;
let newUserData = {};

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    renderProducts();
    initializeQuantities();
    updateCartCount();
    loadCartFromStorage();
    loadUserFromStorage();
});

// Initialize product quantities
function initializeQuantities() {
    products.forEach(product => {
        quantities[product.id] = 1;
    });
}

// Render Products
function renderProducts() {
    const grid = document.getElementById('productsGrid');
    grid.innerHTML = products.map(product => {
        const discount = Math.round(((product.originalPrice - product.currentPrice) / product.originalPrice) * 100);
        const featuresHTML = product.features.map(f => `<li><i class="fas fa-check"></i> ${f}</li>`).join('');
        
        return `
            <div class="product-card ${product.isFeatured ? 'featured' : ''}">
                <div class="product-icon">
                    <i class="fab ${product.icon}"></i>
                </div>
                <h3>${product.name}</h3>
                <p class="product-description">${product.description}</p>
                <ul class="product-features">
                    ${featuresHTML}
                </ul>
                <div class="product-pricing">
                    <div class="price-info">
                        <span class="current-price">₹${product.currentPrice}</span>
                        <span class="original-price">₹${product.originalPrice}</span>
                    </div>
                    <span class="discount-percent">${discount}% OFF</span>
                    ${product.isBulk ? '<span class="bulk-badge">BULK</span>' : ''}
                </div>
                <div class="quantity-selector">
                    <button class="quantity-btn" onclick="updateQuantity(${product.id}, -1)">-</button>
                    <span class="quantity-value" id="qty-${product.id}">1</span>
                    <button class="quantity-btn" onclick="updateQuantity(${product.id}, 1)">+</button>
                </div>
                <button class="add-to-cart" onclick="addToCart(${product.id})" ${!isPremiumLoggedIn ? 'disabled' : ''}>
                    <i class="fas fa-shopping-cart"></i>
                    ${isPremiumLoggedIn ? 'Add to Cart' : 'Login to Purchase'}
                </button>
            </div>
        `;
    }).join('');
}

// Update Quantity
function updateQuantity(productId, change) {
    const newQty = quantities[productId] + change;
    if (newQty >= 1 && newQty <= 10) {
        quantities[productId] = newQty;
        document.getElementById(`qty-${productId}`).textContent = newQty;
    }
}

// Add to Cart
function addToCart(productId) {
    if (!isPremiumLoggedIn) {
        showToast('Please login as premium customer to purchase');
        openPremiumModal();
        return;
    }

    const product = products.find(p => p.id === productId);
    const quantity = quantities[productId];
    
    const existingItem = cart.find(item => item.id === productId);
    
    if (existingItem) {
        existingItem.quantity += quantity;
    } else {
        cart.push({
            ...product,
            quantity: quantity
        });
    }
    
    saveCartToStorage();
    updateCartCount();
    showToast(`${product.name} added to cart!`);
}

// Update Cart Count
function updateCartCount() {
    const count = cart.reduce((sum, item) => sum + item.quantity, 0);
    document.getElementById('cartCount').textContent = count;
}

// Toggle Cart Modal
function toggleCart() {
    const modal = document.getElementById('cartModal');
    modal.classList.toggle('active');
    renderCartItems();
}

// Render Cart Items
function renderCartItems() {
    const container = document.getElementById('cartItems');
    
    if (cart.length === 0) {
        container.innerHTML = '<p class="empty-cart">Your cart is empty</p>';
        document.getElementById('cartTotal').textContent = '₹0';
        return;
    }
    
    container.innerHTML = cart.map(item => `
        <div class="cart-item">
            <div class="cart-item-info">
                <div>
                    <h4>${item.name}</h4>
                    <span>₹${item.currentPrice} × ${item.quantity}</span>
                </div>
            </div>
            <div>
                <span style="font-weight: 600; margin-right: 15px;">₹${item.currentPrice * item.quantity}</span>
                <button class="cart-item-remove" onclick="removeFromCart(${item.id})">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        </div>
    `).join('');
    
    const total = cart.reduce((sum, item) => sum + (item.currentPrice * item.quantity), 0);
    document.getElementById('cartTotal').textContent = `₹${total}`;
}

// Remove from Cart
function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    saveCartToStorage();
    updateCartCount();
    renderCartItems();
    showToast('Item removed from cart');
}

// Checkout
function checkout() {
    if (cart.length === 0) {
        showToast('Your cart is empty!');
        return;
    }
    
    const total = cart.reduce((sum, item) => sum + (item.currentPrice * item.quantity), 0);
    alert(`Thank you for your order!\n\nTotal: ₹${total}\n\nYou will receive an email with your product key shortly.\n\nThank you for shopping with Licentra365!`);
    
    cart = [];
    saveCartToStorage();
    updateCartCount();
    toggleCart();
}

// ========================================
// Premium Login & Payment System
// ========================================

// Premium Login Modal
function openPremiumModal() {
    const modal = document.getElementById('premiumModal');
    modal.classList.add('active');
    
    if (isPremiumLoggedIn && currentUser) {
        // Check if membership is expired
        const expiryDate = new Date(currentUser.expiryDate);
        const today = new Date();
        
        if (expiryDate < today) {
            // Membership expired
            document.getElementById('loginForm').style.display = 'none';
            document.getElementById('loggedInContent').style.display = 'none';
            document.getElementById('expiredContent').style.display = 'block';
        } else {
            // Active membership
            document.getElementById('loginForm').style.display = 'none';
            document.getElementById('loggedInContent').style.display = 'block';
            document.getElementById('expiredContent').style.display = 'none';
            
            // Update user info
            document.getElementById('userName').textContent = currentUser.name;
            document.getElementById('userMemberId').textContent = currentUser.id;
            document.getElementById('userExpiryDate').textContent = formatDate(currentUser.expiryDate);
        }
    } else {
        document.getElementById('loginForm').style.display = 'block';
        document.getElementById('loggedInContent').style.display = 'none';
        document.getElementById('expiredContent').style.display = 'none';
    }
}

function closePremiumModal() {
    const modal = document.getElementById('premiumModal');
    modal.classList.remove('active');
}

// Login as Premium
function loginPremium() {
    const email = document.getElementById('customerEmail').value;
    const password = document.getElementById('password').value;
    
    if (!email || !password) {
        showToast('Please enter email and password');
        return;
    }
    
    // Check in database
    const user = premiumUsersDB.find(u => u.email === email && u.password === password);
    
    if (user) {
        // Check if membership is active
        const expiryDate = new Date(user.expiryDate);
        const today = new Date();
        user.isActive = expiryDate > today;
        
        if (user.isActive) {
            currentUser = user;
            isPremiumLoggedIn = true;
            
            // Save to localStorage
            localStorage.setItem('currentUser', JSON.stringify(user));
            localStorage.setItem('isPremiumLoggedIn', 'true');
            
            // Update button
            const btn = document.getElementById('premiumBtn');
            btn.classList.add('logged-in');
            document.getElementById('premiumStatus').textContent = 'Premium Member';
            
            // Update modal content
            document.getElementById('loginForm').style.display = 'none';
            document.getElementById('loggedInContent').style.display = 'block';
            document.getElementById('expiredContent').style.display = 'none';
            
            document.getElementById('userName').textContent = user.name;
            document.getElementById('userMemberId').textContent = user.id;
            document.getElementById('userExpiryDate').textContent = formatDate(user.expiryDate);
            
            // Re-render products to enable add to cart
            renderProducts();
            
            showToast(`Welcome back, ${user.name}!`);
        } else {
            // Membership expired
            currentUser = user;
            localStorage.setItem('currentUser', JSON.stringify(user));
            
            document.getElementById('loginForm').style.display = 'none';
            document.getElementById('loggedInContent').style.display = 'none';
            document.getElementById('expiredContent').style.display = 'block';
            
            showToast('Your membership has expired. Please renew.');
        }
    } else {
        showToast('Invalid credentials. Please check or get premium membership.');
    }
}

// Logout Premium
function logoutPremium() {
    isPremiumLoggedIn = false;
    currentUser = null;
    localStorage.setItem('isPremiumLoggedIn', 'false');
    localStorage.removeItem('currentUser');
    
    // Update button
    const btn = document.getElementById('premiumBtn');
    btn.classList.remove('logged-in');
    document.getElementById('premiumStatus').textContent = 'Premium Login';
    
    // Update modal
    document.getElementById('loginForm').style.display = 'block';
    document.getElementById('loggedInContent').style.display = 'none';
    document.getElementById('expiredContent').style.display = 'none';
    
    // Clear form
    document.getElementById('customerEmail').value = '';
    document.getElementById('password').value = '';
    
    // Re-render products to disable add to cart
    renderProducts();
    
    showToast('You have been logged out');
}

// Renew Membership
function renewMembership() {
    closePremiumModal();
    setTimeout(() => {
        openPaymentModal();
    }, 300);
}

// ========================================
// Payment Modal Functions
// ========================================

function openPaymentModal() {
    closePremiumModal();
    const modal = document.getElementById('paymentModal');
    modal.classList.add('active');
    
    // Reset form
    document.getElementById('registrationForm').style.display = 'block';
    document.getElementById('paymentOptions').style.display = 'none';
    document.getElementById('paymentSuccess').style.display = 'none';
    document.getElementById('regName').value = '';
    document.getElementById('regEmail').value = '';
    document.getElementById('regPhone').value = '';
    document.getElementById('regPassword').value = '';
    
    // Remove maintenance message if exists
    const maintenanceDiv = document.getElementById('maintenanceContent');
    if (maintenanceDiv) {
        maintenanceDiv.remove();
    }
    
    // Reset payment details
    hideAllPaymentDetails();
    selectedPaymentMethod = null;
}

function closePaymentModal() {
    const modal = document.getElementById('paymentModal');
    modal.classList.remove('active');
}

function showPaymentOptions(event) {
    event.preventDefault();
    
    // Show maintenance message instead of payment options
    showMaintenanceMessage();
}

function showMaintenanceMessage() {
    const paymentModal = document.getElementById('paymentModal');
    
    // Hide all other sections
    document.getElementById('registrationForm').style.display = 'none';
    document.getElementById('paymentOptions').style.display = 'none';
    document.getElementById('paymentSuccess').style.display = 'none';
    
    // Create maintenance message HTML
    const maintenanceHTML = `
        <div id="maintenanceContent" style="text-align: center; padding: 20px;">
            <div style="font-size: 60px; color: #d83b01; margin-bottom: 20px;">
                <i class="fas fa-exclamation-triangle"></i>
            </div>
            <h2 style="color: #1a1a2e; margin-bottom: 15px;">Server Under Maintenance</h2>
            <p style="color: #6c757d; margin-bottom: 20px; line-height: 1.6;">
                We apologize for the inconvenience!<br>
                Our server is currently under maintenance.<br>
                Please try again later.
            </p>
            <p style="color: #0078d4; font-size: 14px;">
                Thank you for your patience!
            </p>
            <button class="btn btn-primary" onclick="closePaymentModal()" style="margin-top: 25px; width: 100%;">
                OK, I'll Try Later
            </button>
        </div>
    `;
    
    // Insert maintenance content
    const modalContent = paymentModal.querySelector('.modal-content');
    
    // Check if maintenance content already exists, if not create it
    let maintenanceDiv = document.getElementById('maintenanceContent');
    if (!maintenanceDiv) {
        maintenanceDiv = document.createElement('div');
        maintenanceDiv.id = 'maintenanceContent';
        modalContent.appendChild(maintenanceDiv);
    }
    
    maintenanceDiv.innerHTML = maintenanceHTML;
    maintenanceDiv.style.display = 'block';
}

function selectPaymentMethod(method) {
    selectedPaymentMethod = method;
    hideAllPaymentDetails();
    
    if (method === 'upi') {
        document.getElementById('upiDetails').style.display = 'block';
    } else if (method === 'bankTransfer') {
        document.getElementById('bankDetails').style.display = 'block';
    } else if (method === 'card') {
        document.getElementById('cardDetails').style.display = 'block';
    }
}

function hideAllPaymentDetails() {
    document.getElementById('upiDetails').style.display = 'none';
    document.getElementById('bankDetails').style.display = 'none';
    document.getElementById('cardDetails').style.display = 'none';
}

function backToRegistration() {
    document.getElementById('paymentOptions').style.display = 'none';
    document.getElementById('registrationForm').style.display = 'block';
    hideAllPaymentDetails();
}

// Verify UPI Payment
function verifyPayment(method) {
    let transactionId = '';
    
    if (method === 'upi') {
        transactionId = document.getElementById('upiTransactionId').value;
    } else if (method === 'bankTransfer') {
        transactionId = document.getElementById('bankTransactionId').value;
    }
    
    if (!transactionId) {
        showToast('Please enter transaction ID');
        return;
    }
    
    // Simulate payment verification
    processPayment(method, transactionId);
}

// Simulate Card Payment
function simulateCardPayment() {
    const transactionId = 'CARD' + Date.now();
    processPayment('card', transactionId);
}

function processPayment(method, transactionId) {
    const newUser = {
        id: 'PRE' + String(premiumUsersDB.length + 1).padStart(3, '0'),
        name: newUserData.name,
        email: newUserData.email,
        password: newUserData.password,
        joinDate: new Date().toISOString().split('T')[0],
        expiryDate: getOneYearAhead(),
        isActive: true,
        paymentHistory: [
            {
                amount: premiumPricing.yearly,
                date: new Date().toISOString().split('T')[0],
                method: method === 'upi' ? 'UPI' : method === 'bankTransfer' ? 'Bank Transfer' : 'Card',
                transactionId: transactionId
            }
        ]
    };
    
    premiumUsersDB.push(newUser);
    
    document.getElementById('paymentOptions').style.display = 'none';
    document.getElementById('paymentSuccess').style.display = 'block';
    
    document.getElementById('newMemberId').textContent = newUser.id;
    document.getElementById('newExpiryDate').textContent = formatDate(newUser.expiryDate);
    document.getElementById('newTransactionId').textContent = transactionId;
    
    showToast('Payment successful! Welcome to Premium!');
}

function loginWithNewAccount() {
    const newUser = premiumUsersDB[premiumUsersDB.length - 1];
    currentUser = newUser;
    isPremiumLoggedIn = true;
    
    localStorage.setItem('currentUser', JSON.stringify(newUser));
    localStorage.setItem('isPremiumLoggedIn', 'true');
    
    const btn = document.getElementById('premiumBtn');
    btn.classList.add('logged-in');
    document.getElementById('premiumStatus').textContent = 'Premium Member';
    
    closePaymentModal();
    
    renderProducts();
    
    showToast(`Welcome, ${newUser.name}! You are now a premium member.`);
}

// Copy to clipboard
function copyToClipboard(text) {
    navigator.clipboard.writeText(text).then(() => {
        showToast('Copied to clipboard!');
    });
}

// Helper functions
function getOneYearAhead() {
    const date = new Date();
    date.setFullYear(date.getFullYear() + 1);
    return date.toISOString().split('T')[0];
}

function formatDate(dateStr) {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-IN', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
}

// Load user from storage
function loadUserFromStorage() {
    const stored = localStorage.getItem('currentUser');
    if (stored) {
        currentUser = JSON.parse(stored);
        const storedLogin = localStorage.getItem('isPremiumLoggedIn');
        
        if (storedLogin === 'true') {
            isPremiumLoggedIn = true;
            
            const btn = document.getElementById('premiumBtn');
            btn.classList.add('logged-in');
            document.getElementById('premiumStatus').textContent = 'Premium Member';
            
            renderProducts();
        }
    }
}

// Save Cart to LocalStorage
function saveCartToStorage() {
    localStorage.setItem('licentra365_cart', JSON.stringify(cart));
}

// Load Cart from LocalStorage
function loadCartFromStorage() {
    const stored = localStorage.getItem('licentra365_cart');
    if (stored) {
        cart = JSON.parse(stored);
        updateCartCount();
    }
}

// Contact Form Submit
function submitContact(event) {
    event.preventDefault();
    showToast('Thank you for your message! We will get back to you soon.');
    event.target.reset();
}

// Toast Notification - FIXED
function showToast(message) {
    const toast = document.getElementById('toast');
    const toastMessage = document.getElementById('toastMessage');
    
    toastMessage.textContent = message;
    toast.style.display = 'flex';
    
    // Force a reflow to enable transition
    void toast.offsetWidth;
    
    toast.classList.add('show');
    
    // Hide after 3 seconds
    setTimeout(() => {
        toast.classList.remove('show');
        // Completely hide after transition
        setTimeout(() => {
            toast.style.display = 'none';
        }, 300);
    }, 3000);
}

// Mobile Menu Functions
function toggleMobileMenu() {
    const nav = document.getElementById('mainNav');
    const overlay = document.getElementById('mobileMenuOverlay');
    const menuIcon = document.getElementById('menuIcon');
    
    nav.classList.toggle('active');
    overlay.classList.toggle('active');
    
    if (nav.classList.contains('active')) {
        menuIcon.classList.remove('fa-bars');
        menuIcon.classList.add('fa-times');
    } else {
        menuIcon.classList.remove('fa-times');
        menuIcon.classList.add('fa-bars');
    }
}

function closeMobileMenu() {
    const nav = document.getElementById('mainNav');
    const overlay = document.getElementById('mobileMenuOverlay');
    const menuIcon = document.getElementById('menuIcon');
    
    nav.classList.remove('active');
    overlay.classList.remove('active');
    menuIcon.classList.remove('fa-times');
    menuIcon.classList.add('fa-bars');
}

// Close modal when clicking outside
window.onclick = function(event) {
    const premiumModal = document.getElementById('premiumModal');
    const cartModal = document.getElementById('cartModal');
    const paymentModal = document.getElementById('paymentModal');
    const mobileMenuOverlay = document.getElementById('mobileMenuOverlay');
    
    if (event.target === premiumModal) {
        closePremiumModal();
    }
    if (event.target === cartModal) {
        toggleCart();
    }
    if (event.target === paymentModal) {
        closePaymentModal();
    }
    if (event.target === mobileMenuOverlay) {
        closeMobileMenu();
    }
}
