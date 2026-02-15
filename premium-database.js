// ========================================
// Premium User Database (Simulated)
// ========================================

// Premium users data storage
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
    },
    {
        id: "PRE003",
        name: "Mike Johnson",
        email: "mike@example.com",
        password: "password789",
        joinDate: "2023-06-10",
        expiryDate: "2024-06-10",
        isActive: false,
        paymentHistory: [
            {
                amount: 999,
                date: "2023-06-10",
                method: "Card",
                transactionId: "TXN003"
            }
        ]
    }
];

// Payment configuration
const premiumPricing = {
    yearly: 999,
    currency: "INR",
    features: [
        "Access to exclusive Microsoft 365 licenses",
        "Up to 67% discount on all products",
        "Priority 24/7 support",
        "Bulk purchase discounts",
        "Early access to new products",
        "Instant delivery"
    ]
};

// Payment methods available
const paymentMethods = {
    upi: {
        id: "upi",
        name: "UPI Payment",
        icon: "fa-mobile-alt",
        instructions: "Scan QR code or enter UPI ID",
        details: {
            upiId: "licentra365@upi",
            qrCode: "https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=licentra365@upi"
        }
    },
    bankTransfer: {
        id: "bankTransfer",
        name: "Bank Transfer",
        icon: "fa-university",
        instructions: "Transfer to bank account",
        details: {
            bankName: "State Bank of India",
            accountNumber: "1234567890",
            ifscCode: "SBIN0001234",
            accountHolder: "Licentra365 Pvt Ltd"
        }
    },
    card: {
        name: "Debit/Credit Card",
        icon: "fa-credit-card",
        instructions: "Pay using Visa, Mastercard, RuPay",
        details: {
            cardNote: "Secure payment via Razorpay/Stripe"
        }
    }
};

// Generate unique user ID
function generateUserId() {
    const num = premiumUsersDB.length + 1;
    return "PRE" + String(num).padStart(3, '0');
}

// Generate transaction ID
function generateTransactionId() {
    return "TXN" + Date.now();
}

// Check if user exists
function checkUserExists(email) {
    return premiumUsersDB.find(user => user.email === email);
}

// Verify user credentials
function verifyUserCredentials(email, password) {
    const user = premiumUsersDB.find(u => u.email === email && u.password === password);
    if (user) {
        // Check if membership is active
        const expiryDate = new Date(user.expiryDate);
        const today = new Date();
        user.isActive = expiryDate > today;
        return { success: true, user: user };
    }
    return { success: false, message: "Invalid credentials" };
}

// Add new premium user after payment
function addPremiumUser(userData) {
    const newUser = {
        id: generateUserId(),
        name: userData.name,
        email: userData.email,
        password: userData.password,
        joinDate: new Date().toISOString().split('T')[0],
        expiryDate: getOneYearAhead(),
        isActive: true,
        paymentHistory: [
            {
                amount: premiumPricing.yearly,
                date: new Date().toISOString().split('T')[0],
                method: userData.paymentMethod,
                transactionId: generateTransactionId()
            }
        ]
    };
    premiumUsersDB.push(newUser);
    return newUser;
}

// Get date one year ahead
function getOneYearAhead() {
    const date = new Date();
    date.setFullYear(date.getFullYear() + 1);
    return date.toISOString().split('T')[0];
}

// Extend premium membership
function extendMembership(userId, paymentMethod) {
    const user = premiumUsersDB.find(u => u.id === userId);
    if (user) {
        // Extend expiry date by 1 year
        const currentExpiry = new Date(user.expiryDate);
        const today = new Date();
        
        if (currentExpiry > today) {
            // If active, extend from current expiry
            currentExpiry.setFullYear(currentExpiry.getFullYear() + 1);
            user.expiryDate = currentExpiry.toISOString().split('T')[0];
        } else {
            // If expired, set new expiry from today
            user.expiryDate = getOneYearAhead();
        }
        
        user.isActive = true;
        user.paymentHistory.push({
            amount: premiumPricing.yearly,
            date: new Date().toISOString().split('T')[0],
            method: paymentMethod,
            transactionId: generateTransactionId()
        });
        
        return { success: true, user: user };
    }
    return { success: false, message: "User not found" };
}

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        premiumUsersDB,
        premiumPricing,
        paymentMethods,
        checkUserExists,
        verifyUserCredentials,
        addPremiumUser,
        extendMembership
    };
}
