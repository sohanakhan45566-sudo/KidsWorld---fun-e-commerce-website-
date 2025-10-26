// API Configuration
const API_URL = 'https://fakestoreapi.com/products';
let products = [];
let cart = JSON.parse(localStorage.getItem('cart')) || [];
let filteredProducts = [];

// Initialize the app
async function init() {
    await loadProductsFromAPI();
    updateCartCount();
    setupEventListeners();
}

// Load products from API
async function loadProductsFromAPI() {
    const loadingElement = document.getElementById('loading');
    
    try {
        loadingElement.style.display = 'block';
        
        // Using Fake Store API for demo (we'll filter for kids products)
        const response = await fetch(API_URL);
        const apiProducts = await response.json();
        
        // Transform API data for kids products
        products = apiProducts.map(product => ({
            id: product.id,
            name: product.title.length > 30 ? product.title.substring(0, 30) + '...' : product.title,
            price: Math.round(product.price * 80), // Convert to INR
            category: getCategoryForKids(product.category),
            image: product.image,
            rating: product.rating.rate,
            emoji: getEmojiForCategory(product.category)
        })).filter(product => 
            product.category !== 'jewelery' && // Remove non-kids categories
            product.price < 5000 // Affordable for kids
        );
        
        filteredProducts = [...products];
        renderProducts();
        
    } catch (error) {
        console.error('Error loading products:', error);
        // Fallback to local products if API fails
        loadLocalProducts();
    } finally {
        loadingElement.style.display = 'none';
    }
}

// Fallback local products
function loadLocalProducts() {
    products = [
        {
            id: 1,
            name: "Teddy Bear",
            price: 499,
            category: "toys",
            emoji: "🧸",
            rating: 4.5
        },
        {
            id: 2,
            name: "Colorful Story Books",
            price: 299,
            category: "books",
            emoji: "📚",
            rating: 4.8
        },
        {
            id: 3,
            name: "Puzzle Game",
            price: 799,
            category: "games",
            emoji: "🧩",
            rating: 4.3
        },
        {
            id: 4,
            name: "Kids T-Shirt",
            price: 399,
            category: "clothes",
            emoji: "👕",
            rating: 4.6
        },
        {
            id: 5,
            name: "Remote Control Car",
            price: 1299,
            category: "toys",
            emoji: "🚗",
            rating: 4.7
        },
        {
            id: 6,
            name: "Educational Tablet",
            price: 1999,
            category: "games",
            emoji: "📱",
            rating: 4.9
        }
    ];
    filteredProducts = [...products];
    renderProducts();
}

// Map API categories to kids categories
function getCategoryForKids(apiCategory) {
    const categoryMap = {
        "electronics": "games",
        "jewelery": "toys",
        "men's clothing": "clothes",
        "women's clothing": "clothes"
    };
    return categoryMap[apiCategory] || "toys";
}

// Get emoji for category
function getEmojiForCategory(category) {
    const emojiMap = {
        "toys": "🧸",
        "books": "📚",
        "games": "🎮",
        "clothes": "👕",
        "electronics": "📱"
    };
    return emojiMap[category] || "🎁";
}

// Render products to the page
function renderProducts() {
    const productsGrid = document.getElementById('productsGrid');
    productsGrid.innerHTML = '';

    filteredProducts.forEach(product => {
        const productCard = document.createElement('div');
        productCard.className = 'product-card';
        productCard.innerHTML = `
            <div class="product-image">${product.emoji}</div>
            <h3>${product.name}</h3>
            <p>⭐ ${product.rating}/5 | ${product.category}</p>
            <div class="price">₹${product.price}</div>
            <button class="btn-primary" onclick="addToCart(${product.id})">
                Add to Cart 🛒
            </button>
        `;
        productsGrid.appendChild(productCard);
    });
}

// Search products
function searchProducts() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    
    filteredProducts = products.filter(product => 
        product.name.toLowerCase().includes(searchTerm) ||
        product.category.toLowerCase().includes(searchTerm)
    );
    
    renderProducts();
}

// Filter by category
function filterByCategory(category) {
    if (category === 'all') {
        filteredProducts = [...products];
    } else {
        filteredProducts = products.filter(product => 
            product.category === category
        );
    }
    renderProducts();
    
    // Scroll to products section
    document.getElementById('products').scrollIntoView({
        behavior: 'smooth'
    });
}

// Cart functionality
function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    const existingItem = cart.find(item => item.id === productId);
    
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            ...product,
            quantity: 1
        });
    }
    
    updateCart();
    showNotification(`${product.name} added to cart!`);
}

function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    updateCart();
}

function updateQuantity(productId, change) {
    const item = cart.find(item => item.id === productId);
    if (item) {
        item.quantity += change;
        if (item.quantity <= 0) {
            removeFromCart(productId);
            return;
        }
    }
    updateCart();
}

function updateCart() {
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartCount();
    renderCartItems();
}

function updateCartCount() {
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    document.getElementById('cartCount').textContent = totalItems;
}

function renderCartItems() {
    const cartItems = document.getElementById('cartItems');
    const cartTotal = document.getElementById('cartTotal');
    
    cartItems.innerHTML = '';
    
    if (cart.length === 0) {
        cartItems.innerHTML = '<p>Your cart is empty! 🎈</p>';
        cartTotal.textContent = '0';
        return;
    }
    
    let total = 0;
    
    cart.forEach(item => {
        const itemTotal = item.price * item.quantity;
        total += itemTotal;
        
        const cartItem = document.createElement('div');
        cartItem.className = 'cart-item';
        cartItem.innerHTML = `
            <div class="cart-item-info">
                <h4>${item.name}</h4>
                <p>₹${item.price} x ${item.quantity}</p>
                <p>Total: ₹${itemTotal}</p>
            </div>
            <div class="cart-item-actions">
                <button class="quantity-btn" onclick="updateQuantity(${item.id}, -1)">-</button>
                <span>${item.quantity}</span>
                <button class="quantity-btn" onclick="updateQuantity(${item.id}, 1)">+</button>
                <button class="remove-btn" onclick="removeFromCart(${item.id})">Remove</button>
            </div>
        `;
        cartItems.appendChild(cartItem);
    });
    
    cartTotal.textContent = total;
}

// Cart sidebar controls
function openCart() {
    document.getElementById('cartSidebar').classList.add('active');
}

function closeCart() {
    document.getElementById('cartSidebar').classList.remove('active');
}

// Setup event listeners
function setupEventListeners() {
    // Cart button click
    document.querySelector('.cart-btn').addEventListener('click', openCart);
    
    // Close cart when clicking outside
    document.addEventListener('click', (e) => {
        const cartSidebar = document.getElementById('cartSidebar');
        if (!cartSidebar.contains(e.target) && !e.target.closest('.cart-btn')) {
            closeCart();
        }
    });
}

// Show products section
function showProducts() {
    document.getElementById('products').scrollIntoView({
        behavior: 'smooth'
    });
}

// Checkout function
function checkout() {
    if (cart.length === 0) {
        alert('Your cart is empty! Add some products first. 🎁');
        return;
    }
    
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    alert(`🎉 Thank you for your order!\nTotal: ₹${total}\nYour items will be delivered soon!`);
    
    // Clear cart
    cart = [];
    updateCart();
    closeCart();
}

// Show notification
function showNotification(message) {
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        background: #4ecdc4;
        color: white;
        padding: 1rem 2rem;
        border-radius: 10px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.2);
        z-index: 1002;
        font-weight: bold;
    `;
    notification.textContent = message;
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.remove();
    }, 3000);
}

// Initialize the app when page loads
document.addEventListener('DOMContentLoaded', init);

// ... previous JavaScript code same hai ...

// Newsletter Subscription Function
function subscribeNewsletter() {
    const emailInput = document.getElementById('newsletterEmail');
    const email = emailInput.value.trim();
    
    if (!email) {
        showNotification('Please enter your email address! 📧');
        return;
    }
    
    if (!isValidEmail(email)) {
        showNotification('Please enter a valid email address! ✉️');
        return;
    }
    
    // Simulate API call
    setTimeout(() => {
        showNotification('🎉 Thank you for subscribing to our newsletter!');
        emailInput.value = '';
        
        // Save to localStorage (for demo)
        const subscribers = JSON.parse(localStorage.getItem('newsletterSubscribers')) || [];
        subscribers.push({
            email: email,
            subscribedAt: new Date().toISOString()
        });
        localStorage.setItem('newsletterSubscribers', JSON.stringify(subscribers));
    }, 1000);
}

// Email validation
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

// Smooth scroll for footer links
document.querySelectorAll('.footer-links a').forEach(link => {
    link.addEventListener('click', function(e) {
        if (this.getAttribute('href').startsWith('#')) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            const targetElement = document.querySelector(targetId);
            
            if (targetElement) {
                targetElement.scrollIntoView({
                    behavior: 'smooth'
                });
            }
        }
    });
});

// Initialize footer animations when in viewport
function initFooterAnimations() {
    const footer = document.querySelector('.footer');
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.animationPlayState = 'running';
            }
        });
    }, { threshold: 0.1 });
    
    observer.observe(footer);
}

// Update init function to include footer animations
async function init() {
    await loadProductsFromAPI();
    updateCartCount();
    setupEventListeners();
    initFooterAnimations();
}

// ... rest of the JavaScript code same hai ...