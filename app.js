// --- Products Database ---
const products = [
    {
        id: 1,
        title: "Cheese Pizza",
        category: "mains",
        price: 299,
        rating: 4.0,
        image: "assets/cheese_pizza.png",
        description: "Classic hot oven pizza with melting bubbling mozzarella and rich herb red sauce.",
        tag: "Best Seller"
    },
    {
        id: 2,
        title: "Village Gourmet Burger",
        category: "mains",
        price: 249,
        rating: 4.9,
        image: "assets/menu_burger.png",
        description: "Juicy double beef patties topped with melting cheddar cheese and special house sauce.",
        tag: "Chef Special"
    },
    {
        id: 3,
        title: "Fresh Garden Salad",
        category: "sides",
        price: 189,
        rating: 4.6,
        image: "assets/menu_salad.png",
        description: "Organic crispy cucumbers, cherry tomatoes, kalamata olives, and fresh blocks of Greek feta.",
        tag: "Healthy"
    },
    {
        id: 4,
        title: "Chocolate Melting Lava",
        category: "desserts",
        price: 199,
        rating: 4.8,
        image: "assets/menu_lava_cake.png",
        description: "Decadent warm chocolate cake with a molten lava center, served with vanilla bean ice cream.",
        tag: "Trending"
    },
    {
        id: 5,
        title: "Mint Mojito Splash",
        category: "drinks",
        price: 149,
        rating: 4.7,
        image: "assets/menu_mojito.png",
        description: "Refreshing classic mint mojito with lime wheels, crushed ice, and sparkling fizz.",
        tag: "Refreshing"
    },
    {
        id: 6,
        title: "Afghan Mandi",
        category: "mains",
        price: 499,
        rating: 4.9,
        image: "assets/Mandi.png",
        description: "Traditional smoked Basmati rice served with slow-cooked marinated tender meat and toasted nuts.",
        tag: "Premium"
    }
];

// --- Application State ---
let cart = JSON.parse(localStorage.getItem('village_chef_cart')) || [];
let currentTab = 'home';
let isSignUp = false;

// --- DOM Elements ---
document.addEventListener("DOMContentLoaded", () => {
    initNavigation();
    initMobileMenu();
    initMenu();
    initCart();
    initAuth();
    initHeaderScroll();
    // initInteractiveSkillet(); // Disabled mouse-hover parallax movement
});

// --- Scroll Header Visual Shift ---
function initHeaderScroll() {
    const header = document.querySelector('.header');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    });
}

// --- SPA Tab-switching Router ---
function initNavigation() {
    // Nav links click mapping is done inline via onclick="navigateTo('tab')"
    // Update links to show active state on startup
    updateActiveNavLink();
}

function navigateTo(sectionId) {
    const sections = document.querySelectorAll('.page-section');
    sections.forEach(sec => {
        sec.classList.remove('active');
        if (sec.id === sectionId) {
            sec.classList.add('active');
        }
    });

    currentTab = sectionId;
    updateActiveNavLink();

    // Close mobile hamburger menu if open
    const navLinks = document.getElementById('nav-links');
    navLinks.classList.remove('open');

    // Smooth scroll to top on section transition
    window.scrollTo({
        top: 0,
        behavior: 'smooth'
    });
}

function updateActiveNavLink() {
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
        link.classList.remove('active');
        // Extract navigation target from link text
        const target = link.textContent.toLowerCase().replace(' ', '');
        const currentTarget = currentTab === 'home' ? 'home' :
            currentTab === 'about' ? 'about' :
                currentTab === 'menu' ? 'menu' : 'contact';

        if (target === currentTarget) {
            link.classList.add('active');
        }
    });
}

// --- Mobile Hamburger Menu Handler ---
function initMobileMenu() {
    const hamburger = document.getElementById('hamburger-menu');
    const navLinks = document.getElementById('nav-links');

    hamburger.addEventListener('click', () => {
        navLinks.classList.toggle('open');
    });
}

// --- Menu Render, Filters & Search ---
function initMenu() {
    const searchInput = document.getElementById('menu-search-input');
    const tabContainer = document.getElementById('menu-tabs');

    // Render all items initially
    renderMenuGrid('all', '');

    // Tabs click handler
    if (tabContainer) {
        tabContainer.addEventListener('click', (e) => {
            if (e.target.classList.contains('menu-tab')) {
                // Remove active class from all tabs
                document.querySelectorAll('.menu-tab').forEach(tab => tab.classList.remove('active'));
                e.target.classList.add('active');

                const category = e.target.getAttribute('data-category');
                const query = searchInput.value;
                renderMenuGrid(category, query);
            }
        });
    }

    // Search input handler
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            const activeTab = document.querySelector('.menu-tab.active');
            const category = activeTab ? activeTab.getAttribute('data-category') : 'all';
            renderMenuGrid(category, e.target.value);
        });
    }
}

function renderMenuGrid(category, query) {
    const menuGrid = document.getElementById('menu-grid');
    if (!menuGrid) return;

    // Filter logic
    const filtered = products.filter(prod => {
        const matchesCategory = category === 'all' || prod.category === category;
        const matchesSearch = prod.title.toLowerCase().includes(query.toLowerCase()) ||
            prod.description.toLowerCase().includes(query.toLowerCase());
        return matchesCategory && matchesSearch;
    });

    if (filtered.length === 0) {
        menuGrid.innerHTML = `
            <div style="grid-column: 1/-1; text-align: center; padding: 4rem 1rem; color: var(--text-muted);">
                <p style="font-size: 1.2rem; margin-bottom: 0.5rem;">No delicious dishes match your search.</p>
                <p style="font-size: 0.9rem;">Try searching for "pizza", "burger", "salad", or another keyword!</p>
            </div>
        `;
        return;
    }

    menuGrid.innerHTML = filtered.map(prod => {
        // Rating stars generation
        const fullStars = Math.floor(prod.rating);
        let starsHTML = '';
        for (let i = 0; i < 5; i++) {
            starsHTML += `<svg width="12" height="12" viewBox="0 0 24 24" fill="${i < fullStars ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>`;
        }

        return `
            <div class="food-card">
                <div class="food-card-image-box">
                    <img src="${prod.image}" alt="${prod.title}" loading="lazy">
                    <span class="food-badge">${prod.tag}</span>
                </div>
                <div class="food-card-content">
                    <div class="food-card-header">
                        <h3 class="food-card-title">${prod.title}</h3>
                        <div class="food-card-rating">
                            ${starsHTML}
                            <span>${prod.rating.toFixed(1)}</span>
                        </div>
                    </div>
                    <p class="food-card-desc">${prod.description}</p>
                    <div class="food-card-footer">
                        <span class="food-card-price">₹${prod.price}/-</span>
                        <button class="btn-add-cart" onclick="addToCart(${prod.id})" aria-label="Add to cart">
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                        </button>
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

// --- Cart Logic & Sidebar ---
function initCart() {
    const cartToggle = document.getElementById('cart-toggle-btn');
    const cartClose = document.getElementById('cart-close-btn');
    const cartOverlay = document.getElementById('cart-overlay');
    const cartDrawer = document.getElementById('cart-drawer');

    // Toggle opening sidebar drawer
    const openCart = () => {
        cartDrawer.classList.add('open');
        cartOverlay.classList.add('open');
    };

    const closeCart = () => {
        cartDrawer.classList.remove('open');
        cartOverlay.classList.remove('open');
    };

    if (cartToggle) cartToggle.addEventListener('click', openCart);
    if (cartClose) cartClose.addEventListener('click', closeCart);
    if (cartOverlay) cartOverlay.addEventListener('click', closeCart);

    updateCartUI();
}

function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;

    const existing = cart.find(item => item.id === productId);
    if (existing) {
        existing.quantity += 1;
    } else {
        cart.push({
            id: product.id,
            title: product.title,
            price: product.price,
            image: product.image,
            quantity: 1
        });
    }

    saveCart();
    updateCartUI();

    // Animate badge
    const badge = document.getElementById('cart-badge');
    if (badge) {
        badge.style.transform = 'scale(1.3)';
        setTimeout(() => badge.style.transform = 'scale(1)', 200);
    }
}

// Fast checkout path for the floating cheese pizza in hero
function addCheesePizzaDirectly() {
    addToCart(1);
    // Auto-open cart sidebar to give instant feedback
    const cartDrawer = document.getElementById('cart-drawer');
    const cartOverlay = document.getElementById('cart-overlay');
    if (cartDrawer && cartOverlay) {
        cartDrawer.classList.add('open');
        cartOverlay.classList.add('open');
    }
}

function updateCartQty(productId, amount) {
    const item = cart.find(item => item.id === productId);
    if (!item) return;

    item.quantity += amount;
    if (item.quantity <= 0) {
        cart = cart.filter(item => item.id !== productId);
    }

    saveCart();
    updateCartUI();
}

function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    saveCart();
    updateCartUI();
}

function saveCart() {
    localStorage.setItem('village_chef_cart', JSON.stringify(cart));
}

function updateCartUI() {
    const badge = document.getElementById('cart-badge');
    const cartContainer = document.getElementById('cart-items-container');
    const subtotalText = document.getElementById('cart-subtotal');

    if (!cartContainer || !subtotalText || !badge) return;

    // 1. Update Badge
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    if (totalItems > 0) {
        badge.style.display = 'flex';
        badge.textContent = totalItems;
    } else {
        badge.style.display = 'none';
    }

    // 2. Render Cart Items
    if (cart.length === 0) {
        cartContainer.innerHTML = `<p class="cart-empty-msg">Your culinary cart is empty.</p>`;
        subtotalText.textContent = "₹0/-";
        return;
    }

    cartContainer.innerHTML = cart.map(item => `
        <div class="cart-item">
            <img src="${item.image}" alt="${item.title}">
            <div class="cart-item-info">
                <h4 class="cart-item-title">${item.title}</h4>
                <div class="cart-item-price">₹${item.price}/-</div>
            </div>
            <div class="cart-item-controls">
                <button class="cart-qty-btn" onclick="updateCartQty(${item.id}, -1)">-</button>
                <span class="cart-item-qty">${item.quantity}</span>
                <button class="cart-qty-btn" onclick="updateCartQty(${item.id}, 1)">+</button>
                
                <button class="cart-remove-btn" onclick="removeFromCart(${item.id})" aria-label="Remove item">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>
                </button>
            </div>
        </div>
    `).join('');

    // 3. Compute Subtotal
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    subtotalText.textContent = `₹${subtotal}/-`;
}

function handleCheckout() {
    if (cart.length === 0) {
        alert("Your cart is empty. Choose some delicious meals before checking out!");
        return;
    }

    // Format WhatsApp message
    const phoneNumber = "916238852039";
    let message = "🍽️ *New Order from Village Chef* 🍽️\n";
    message += "----------------------------------\n";
    message += "*Order Details:*\n";
    
    cart.forEach(item => {
        message += `• ${item.quantity}x ${item.title} - ₹${item.price}/- each\n`;
    });
    
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    
    message += "----------------------------------\n";
    message += `*Total Amount:* ₹${subtotal}/-\n\n`;
    message += "Please prepare and confirm my order. Thank you!";
    
    // URL encode the message
    const encodedMessage = encodeURIComponent(message);
    const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodedMessage}`;
    
    // Open in a new tab
    window.open(whatsappUrl, '_blank');
    
    // Clear cart and update UI
    cart = [];
    saveCart();
    updateCartUI();

    // Close cart panel
    const cartDrawer = document.getElementById('cart-drawer');
    const cartOverlay = document.getElementById('cart-overlay');
    if (cartDrawer && cartOverlay) {
        cartDrawer.classList.remove('open');
        cartOverlay.classList.remove('open');
    }
}

// --- Contact Form Submission ---
function handleContactSubmit(e) {
    e.preventDefault();
    const name = document.getElementById('form-name').value;
    const email = document.getElementById('form-email').value;
    const msg = document.getElementById('form-msg').value;

    alert(`Thank you, ${name}! Your booking request or message has been submitted. We will contact you at ${email} shortly.`);

    // Reset form
    document.getElementById('contact-form').reset();
}

// --- Newsletter Form Submission ---
function handleNewsletterSubmit(e) {
    e.preventDefault();
    const email = document.getElementById('newsletter-email').value;
    alert(`Thank you for subscribing! A welcome email with your special promo code has been sent to ${email}.`);
    e.target.reset();
}

// --- Authentication Login Modal ---
function initAuth() {
    const loginBtn = document.getElementById('login-toggle-btn');
    const closeBtn = document.getElementById('login-close-btn');
    const modal = document.getElementById('login-modal');

    if (loginBtn && modal) {
        loginBtn.addEventListener('click', () => {
            modal.classList.add('open');
        });
    }

    if (closeBtn && modal) {
        closeBtn.addEventListener('click', () => {
            modal.classList.remove('open');
        });
    }

    // Close on overlay click
    if (modal) {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.classList.remove('open');
            }
        });
    }
}

function toggleAuthMode() {
    isSignUp = !isSignUp;
    const title = document.getElementById('modal-title');
    const subtitle = document.getElementById('modal-subtitle');
    const submitBtn = document.getElementById('auth-submit-btn');
    const toggleLink = document.getElementById('auth-toggle-mode');

    if (isSignUp) {
        title.textContent = "Join Village Chef";
        subtitle.textContent = "Create an account to get premium deals and rewards";
        submitBtn.textContent = "Create Account";
        toggleLink.textContent = "Login";
    } else {
        title.textContent = "Welcome Back";
        subtitle.textContent = "Login to access big deals and track orders";
        submitBtn.textContent = "Login Account";
        toggleLink.textContent = "Sign Up";
    }
}

function handleAuthSubmit(e) {
    e.preventDefault();
    const email = document.getElementById('auth-email').value;

    alert(isSignUp ? `Account created successfully for ${email}!` : `Successfully logged in as ${email}!`);

    // Close Modal
    const modal = document.getElementById('login-modal');
    if (modal) modal.classList.remove('open');

    // Reset Form
    e.target.reset();
}

// --- Interactive Skillet Cursor Follow (Parallax) ---
function initInteractiveSkillet() {
    const skillet = document.getElementById('interactive-skillet');
    const hero = document.getElementById('home');
    if (!skillet || !hero) return;

    hero.addEventListener('mousemove', (e) => {
        if (window.innerWidth <= 768) {
            skillet.style.transform = '';
            return;
        }

        const rect = hero.getBoundingClientRect();
        const mouseX = e.clientX - rect.left;
        const mouseY = e.clientY - rect.top;

        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        const dx = (mouseX - centerX) / 30;
        const dy = (mouseY - centerY) / 30;

        skillet.style.transform = `translate(${dx}px, ${dy}px)`;
    });

    hero.addEventListener('mouseleave', () => {
        skillet.style.transform = 'translate(0px, 0px)';
    });
}

