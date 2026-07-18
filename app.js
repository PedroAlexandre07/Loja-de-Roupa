// ============================================================
// Urban Style — App Logic (IndexedDB via Dexie.js)
// ============================================================

// App State
let cart = [];
let activeCategory = 'todos';
let searchQuery = '';
let currentUser = null;
let checkoutStep = 1;
let selectedShipping = null;
let selectedPayment = null;
let PRODUCTS = [];

// DOM Elements
const productsGrid = document.getElementById('products-grid');
const searchInput = document.getElementById('search-products');
const filterChipsContainer = document.getElementById('filter-chips');
const cartToggleBtn = document.getElementById('cart-toggle');
const cartToggleMobileBtn = document.getElementById('cart-toggle-mobile');
const cartDrawer = document.getElementById('cart-drawer');
const cartOverlay = document.getElementById('cart-overlay');
const closeCartBtn = document.getElementById('close-cart');
const cartItemsContainer = document.getElementById('cart-items');
const cartSubtotalEl = document.getElementById('cart-subtotal');
const cartCountBadges = document.querySelectorAll('.cart-count-badge');
const menuToggleBtn = document.getElementById('menu-toggle');
const mobileMenu = document.getElementById('mobile-menu');
const closeMenuBtn = document.getElementById('close-menu');
const newsletterForm = document.getElementById('newsletter-form');
const contactForm = document.getElementById('contact-form');
const notificationToast = document.getElementById('notification-toast');
const testimonialCards = document.querySelectorAll('.testimonial-card');
const prevTestimonialBtn = document.getElementById('prev-testimonial');
const nextTestimonialBtn = document.getElementById('next-testimonial');

// ============================================================
const FALLBACK_PRODUCTS = [
    {
        id: 1,
        name: 'Camiseta Premium Oversized',
        category: 'camisetas',
        categoryLabel: 'Camisetas',
        price: 129.90,
        originalPrice: null,
        rating: 5,
        image: 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?q=80&w=600&auto=format&fit=crop',
        description: 'Algodão premium de alta gramatura e corte oversized moderno, garantindo caimento estruturado e confortável.',
        badge: 'Mais Vendido',
        active: 1,
        sizes: ['P', 'M', 'G', 'GG'],
        colors: [
            { name: 'Bege', code: '#E6DFD3' },
            { name: 'Preto', code: '#111111' },
            { name: 'Branco', code: '#FFFFFF' }
        ],
        stock: {
            P:  { Bege: 15, Preto: 10, Branco: 12 },
            M:  { Bege: 20, Preto: 15, Branco: 18 },
            G:  { Bege: 12, Preto: 8,  Branco: 10 },
            GG: { Bege: 5,  Preto: 4,  Branco: 6  }
        }
    },
    {
        id: 2,
        name: 'Moletom Urban Basic',
        category: 'moletons',
        categoryLabel: 'Moletons',
        price: 199.90,
        originalPrice: 249.90,
        rating: 5,
        image: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?q=80&w=600&auto=format&fit=crop',
        description: 'Interior flanelado ultra macio, capuz forrado e acabamento premium para os dias frios.',
        badge: 'Essencial',
        active: 1,
        sizes: ['P', 'M', 'G', 'GG'],
        colors: [
            { name: 'Cinza', code: '#A9A9A9' },
            { name: 'Preto', code: '#111111' }
        ],
        stock: {
            P:  { Cinza: 8,  Preto: 6  },
            M:  { Cinza: 12, Preto: 10 },
            G:  { Cinza: 7,  Preto: 5  },
            GG: { Cinza: 3,  Preto: 2  }
        }
    },
    {
        id: 3,
        name: 'Calça Cargo Street',
        category: 'calcas',
        categoryLabel: 'Calças',
        price: 179.90,
        originalPrice: null,
        rating: 4,
        image: 'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?q=80&w=600&auto=format&fit=crop',
        description: 'Tecido ripstop resistente, modelagem cargo moderna com bolsos utilitários e ajuste no tornozelo.',
        badge: 'Tendência',
        active: 1,
        sizes: ['38', '40', '42', '44'],
        colors: [
            { name: 'Bege', code: '#D8C3A5' },
            { name: 'Preto', code: '#111111' }
        ],
        stock: {
            '38': { Bege: 10, Preto: 8  },
            '40': { Bege: 14, Preto: 12 },
            '42': { Bege: 9,  Preto: 7  },
            '44': { Bege: 5,  Preto: 3  }
        }
    },
    {
        id: 4,
        name: 'Jaqueta Windbreaker Minimal',
        category: 'jaquetas',
        categoryLabel: 'Jaquetas',
        price: 249.90,
        originalPrice: null,
        rating: 5,
        image: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?q=80&w=600&auto=format&fit=crop',
        description: 'Tecido impermeável ultraleve, zíper selado e capuz ajustável. Perfeita para sobreposição.',
        badge: 'Novo',
        active: 1,
        sizes: ['P', 'M', 'G'],
        colors: [
            { name: 'Preto', code: '#111111' },
            { name: 'Cinza Claro', code: '#E5E5E5' }
        ],
        stock: {
            P: { Preto: 6,  'Cinza Claro': 4  },
            M: { Preto: 10, 'Cinza Claro': 7  },
            G: { Preto: 5,  'Cinza Claro': 3  }
        }
    },
    {
        id: 5,
        name: 'Shorts Running Performance',
        category: 'shorts',
        categoryLabel: 'Shorts',
        price: 99.90,
        originalPrice: null,
        rating: 4,
        image: 'https://images.unsplash.com/photo-1591195853828-11db59a44f6b?q=80&w=600&auto=format&fit=crop',
        description: 'Tecido respirável de secagem rápida com bermuda interna de compressão integrada.',
        badge: '',
        active: 1,
        sizes: ['P', 'M', 'G', 'GG'],
        colors: [
            { name: 'Preto', code: '#111111' },
            { name: 'Cinza', code: '#808080' }
        ],
        stock: {
            P:  { Preto: 15, Cinza: 10 },
            M:  { Preto: 20, Cinza: 15 },
            G:  { Preto: 12, Cinza: 8  },
            GG: { Preto: 6,  Cinza: 4  }
        }
    },
    {
        id: 6,
        name: 'Tênis Urban Element',
        category: 'tenis',
        categoryLabel: 'Tênis',
        price: 399.90,
        originalPrice: null,
        rating: 5,
        image: 'https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?q=80&w=600&auto=format&fit=crop',
        description: 'Solado de amortecimento responsivo e cabedal em knit respirável. Design clean e anatômico.',
        badge: 'Exclusivo',
        active: 1,
        sizes: ['38', '39', '40', '41', '42', '43'],
        colors: [
            { name: 'Branco', code: '#FFFFFF' },
            { name: 'Preto', code: '#111111' }
        ],
        stock: {
            '38': { Branco: 4,  Preto: 3  },
            '39': { Branco: 6,  Preto: 5  },
            '40': { Branco: 8,  Preto: 7  },
            '41': { Branco: 7,  Preto: 6  },
            '42': { Branco: 5,  Preto: 4  },
            '43': { Branco: 3,  Preto: 2  }
        }
    },
    {
        id: 7,
        name: 'Boné Heritage Strapback',
        category: 'acessorios',
        categoryLabel: 'Acessórios',
        price: 79.90,
        originalPrice: null,
        rating: 5,
        image: 'https://images.unsplash.com/photo-1588850561407-ed78c282e89b?q=80&w=600&auto=format&fit=crop',
        description: 'Confeccionado em sarja de algodão escovado de alta durabilidade com fivela traseira regulável.',
        badge: '',
        active: 1,
        sizes: ['Único'],
        colors: [
            { name: 'Preto', code: '#111111' },
            { name: 'Bege', code: '#D2B48C' }
        ],
        stock: {
            'Único': { Preto: 25, Bege: 18 }
        }
    },
    {
        id: 8,
        name: 'Jaqueta Bomber Puffer',
        category: 'colecoes',
        categoryLabel: 'Coleções Especiais',
        price: 349.90,
        originalPrice: 429.90,
        rating: 5,
        image: 'https://images.unsplash.com/photo-1544441893-675973e31985?q=80&w=600&auto=format&fit=crop',
        description: 'Preenchimento térmico leve, punhos elásticos e tecido resistente a ventos fortes. Estilo urbano atemporal.',
        badge: 'Premium',
        active: 1,
        sizes: ['M', 'G', 'GG'],
        colors: [
            { name: 'Preto', code: '#111111' },
            { name: 'Cinza Escuro', code: '#333333' }
        ],
        stock: {
            M:  { Preto: 5,  'Cinza Escuro': 4  },
            G:  { Preto: 8,  'Cinza Escuro': 6  },
            GG: { Preto: 3,  'Cinza Escuro': 2  }
        }
    }
];

// Initialize App
// ============================================================
document.addEventListener('DOMContentLoaded', async () => {
    // Init database safely
    try {
        if (typeof initDB === 'function') {
            await initDB();
        }
    } catch (e) {
        console.error('Database initialization failed, continuing setup...', e);
    }

    // Load cart safely
    const savedCart = localStorage.getItem('urban_style_cart_v2');
    if (savedCart) {
        try { cart = JSON.parse(savedCart); } catch(e) { cart = []; }
    }

    // Load current user safely
    const savedUser = localStorage.getItem('urban_style_current_user');
    if (savedUser) {
        try { 
            currentUser = JSON.parse(savedUser); 
            if (currentUser && currentUser.email && window.db && window.db.users) {
                // Fetch fresh copy from IndexedDB to ensure latest role/isAdmin status
                try {
                    const freshUser = await window.db.users.where('email').equals(currentUser.email).first();
                    if (freshUser) {
                        currentUser = freshUser;
                        localStorage.setItem('urban_style_current_user', JSON.stringify(currentUser));
                    }
                } catch (dbErr) {
                    console.error('Error fetching fresh user details on startup:', dbErr);
                }
            }
        } catch(e) { currentUser = null; }
    }

    // Load products safely
    try {
        await loadProductsFromDB();
    } catch(e) {
        console.error('Error in loading products, using fallback list:', e);
        PRODUCTS = FALLBACK_PRODUCTS;
    }

    // Initialize all visual components
    try { setupFilters(); } catch (e) { console.error(e); }
    try { renderProducts(); } catch (e) { console.error(e); }
    try { updateCartUI(); } catch (e) { console.error(e); }
    try { setupEventListeners(); } catch (e) { console.error(e); }
    try { setupScrollAnimations(); } catch (e) { console.error(e); }
    try { setupTestimonials(); } catch (e) { console.error(e); }
    try { setupUserAccount(); } catch (e) { console.error(e); }

    try {
        if (typeof lucide !== 'undefined' && lucide.createIcons) {
            lucide.createIcons();
        }
    } catch (e) {
        console.error('Lucide icons load error:', e);
    }

    // Sync products in real-time when changed in the Admin tab
    try {
        const syncChannel = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('urban_style_sync') : null;
        if (syncChannel) {
            syncChannel.onmessage = async (e) => {
                if (e.data === 'update_products') {
                    await loadProductsFromDB();
                    renderProducts();
                } else if (e.data === 'update_users') {
                    if (currentUser && currentUser.email && window.db && window.db.users) {
                        try {
                            const freshUser = await window.db.users.where('email').equals(currentUser.email).first();
                            if (freshUser) {
                                currentUser = freshUser;
                                localStorage.setItem('urban_style_current_user', JSON.stringify(currentUser));
                                if (typeof updateUserSessionUI === 'function') {
                                    updateUserSessionUI();
                                }
                            }
                        } catch (dbErr) {
                            console.error('Error handling real-time user sync:', dbErr);
                        }
                    }
                }
            };
        }
    } catch (e) {}

    // Refresh products whenever user returns to the store tab
    try {
        document.addEventListener('visibilitychange', async () => {
            if (document.visibilityState === 'visible') {
                await loadProductsFromDB();
                renderProducts();
            }
        });
    } catch (e) {}
});

// ============================================================
// Load Products from DB
// ============================================================
async function loadProductsFromDB() {
    try {
        if (!db || !db.products) {
            PRODUCTS = FALLBACK_PRODUCTS;
        } else {
            const dbProducts = await db.products.where('active').equals(1).toArray();
            if (dbProducts && dbProducts.length > 0) {
                PRODUCTS = dbProducts.map(p => ({
                    ...p,
                    active: true,
                    colors: typeof p.colors === 'string' ? JSON.parse(p.colors) : p.colors,
                    sizes: typeof p.sizes === 'string' ? JSON.parse(p.sizes) : p.sizes,
                    stock: typeof p.stock === 'string' ? JSON.parse(p.stock) : p.stock
                }));
            } else {
                PRODUCTS = FALLBACK_PRODUCTS;
            }
        }
    } catch(e) {
        console.error('Error loading products from DB, using fallback:', e);
        PRODUCTS = FALLBACK_PRODUCTS;
    }

    // Fetch and calculate dynamic ratings based on actual reviews
    try {
        if (db && db.reviews) {
            const allReviews = await db.reviews.toArray();
            PRODUCTS.forEach(p => {
                const pReviews = allReviews.filter(r => r.productId === p.id);
                if (pReviews.length > 0) {
                    const totalRating = pReviews.reduce((sum, r) => sum + r.rating, 0);
                    p.rating = Math.round(totalRating / pReviews.length);
                    p.avgRatingDecimal = (totalRating / pReviews.length).toFixed(1);
                    p.reviewsCount = pReviews.length;
                } else {
                    p.avgRatingDecimal = (p.rating || 5).toFixed(1);
                    p.reviewsCount = 0;
                }
            });
        } else {
            PRODUCTS.forEach(p => {
                p.avgRatingDecimal = (p.rating || 5).toFixed(1);
                p.reviewsCount = 0;
            });
        }
    } catch (revErr) {
        console.error('Error computing product review stats:', revErr);
        PRODUCTS.forEach(p => {
            p.avgRatingDecimal = (p.rating || 5).toFixed(1);
            p.reviewsCount = 0;
        });
    }
}

// ============================================================
// Category Filters
// ============================================================
function setupFilters() {
    const categories = [
        { id: 'todos', label: 'Todos' },
        { id: 'camisetas', label: 'Camisetas' },
        { id: 'moletons', label: 'Moletons' },
        { id: 'calcas', label: 'Calças' },
        { id: 'jaquetas', label: 'Jaquetas' },
        { id: 'shorts', label: 'Shorts' },
        { id: 'tenis', label: 'Tênis' },
        { id: 'acessorios', label: 'Acessórios' },
        { id: 'colecoes', label: 'Coleções' }
    ];

    if (filterChipsContainer) {
        filterChipsContainer.innerHTML = categories.map(cat => `
            <button class="filter-chip ${activeCategory === cat.id ? 'active' : ''}" data-category="${cat.id}">
                ${cat.label}
            </button>
        `).join('');

        filterChipsContainer.querySelectorAll('.filter-chip').forEach(chip => {
            chip.addEventListener('click', (e) => {
                filterChipsContainer.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
                e.target.classList.add('active');
                activeCategory = e.target.getAttribute('data-category');
                renderProducts();
            });
        });
    }
}

// ============================================================
// Render Products Grid
// ============================================================
function renderProducts() {
    if (!productsGrid) return;

    let filtered = PRODUCTS;

    if (activeCategory !== 'todos') {
        filtered = filtered.filter(p => p.category === activeCategory);
    }

    if (searchQuery.trim() !== '') {
        const query = searchQuery.toLowerCase();
        filtered = filtered.filter(p =>
            p.name.toLowerCase().includes(query) ||
            p.description.toLowerCase().includes(query) ||
            (p.categoryLabel || '').toLowerCase().includes(query)
        );
    }

    if (filtered.length === 0) {
        productsGrid.innerHTML = `
            <div class="empty-products">
                <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                    <circle cx="11" cy="11" r="8"></circle>
                    <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                </svg>
                <p>Nenhum produto encontrado.</p>
                <button class="btn btn-secondary btn-sm mt-3" onclick="resetFilters()">Limpar Filtros</button>
            </div>
        `;
        return;
    }

    productsGrid.innerHTML = filtered.map(product => {
        const stars = Array(5).fill(0).map((_, idx) => `
            <svg class="star ${idx < product.rating ? 'filled' : ''}" width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
            </svg>
        `).join('');

        const colors = Array.isArray(product.colors) ? product.colors : [];
        const sizes = Array.isArray(product.sizes) ? product.sizes : [];

        const colorsHtml = colors.map((color, idx) => `
            <span class="color-option ${idx === 0 ? 'active' : ''}"
                  style="background-color: ${color.code}; border: ${color.code === '#FFFFFF' ? '1px solid #ddd' : 'none'}"
                  title="${color.name}"
                  data-color="${color.name}"
                  onclick="selectProductColor(event, ${product.id}, '${color.name}')">
            </span>
        `).join('');

        const sizesHtml = sizes.map((size, idx) => {
            const totalStock = getTotalStockForSize(product, size);
            return `
                <span class="size-option ${idx === 0 ? 'active' : ''} ${totalStock === 0 ? 'out-of-stock' : ''}"
                      data-size="${size}"
                      title="${totalStock === 0 ? 'Sem estoque' : `${totalStock} disponíveis`}"
                      onclick="selectProductSize(event, ${product.id}, '${size}')">
                    ${size}
                </span>
            `;
        }).join('');

        const totalStock = getTotalStockForProduct(product);
        const stockBadge = totalStock === 0
            ? `<span class="stock-badge out-of-stock-badge">Esgotado</span>`
            : totalStock <= 5
            ? `<span class="stock-badge low-stock-badge">Poucas unidades</span>`
            : '';

        const originalPrice = product.originalPrice && product.originalPrice > product.price
            ? `<span class="product-price-original">R$ ${product.originalPrice.toFixed(2).replace('.', ',')}</span>`
            : '';

        return `
            <div class="product-card" data-product-id="${product.id}" data-selected-size="${sizes[0] || ''}" data-selected-color="${colors[0] ? colors[0].name : ''}">
                <div class="product-image-container">
                    ${product.badge ? `<span class="product-badge">${product.badge}</span>` : ''}
                    ${stockBadge}
                    <img class="product-image" src="${product.image}" alt="${product.name}" loading="lazy">
                    <div class="product-quick-add">
                        <button class="btn btn-accent btn-sm w-full" onclick="quickAdd(${product.id})" ${totalStock === 0 ? 'disabled' : ''}>
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <circle cx="9" cy="21" r="1"></circle>
                                <circle cx="20" cy="21" r="1"></circle>
                                <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
                            </svg>
                            ${totalStock === 0 ? 'Esgotado' : 'Adicionar ao Carrinho'}
                        </button>
                    </div>
                </div>
                <div class="product-info">
                    <div class="product-category-row">
                        <span class="product-category">${product.categoryLabel || product.category}</span>
                        <div style="display: flex; align-items: center; gap: 0.25rem;">
                            <div class="product-rating" style="cursor: pointer;" onclick="openProductReviews(${product.id})" title="Ver avaliações">${stars}</div>
                            <span onclick="openProductReviews(${product.id})" style="font-size: 0.72rem; color: #94A3B8; cursor: pointer; text-decoration: underline; transition: color 0.2s;" onmouseover="this.style.color='#818CF8'" onmouseout="this.style.color='#94A3B8'" title="Ver avaliações">
                                (${product.reviewsCount || 0})
                            </span>
                        </div>
                    </div>
                    <h3 class="product-title">${product.name}</h3>
                    <p class="product-description">${product.description}</p>

                    <div class="product-selectors">
                        <div class="colors-row">
                            <span class="selector-label">Cor:</span>
                            <div class="colors-list">${colorsHtml}</div>
                        </div>
                        <div class="sizes-row">
                            <span class="selector-label">Tamanho:</span>
                            <div class="sizes-list">${sizesHtml}</div>
                        </div>
                    </div>

                    <div class="product-price-row">
                        <div class="price-stack">
                            ${originalPrice}
                            <span class="product-price">R$ ${product.price.toFixed(2).replace('.', ',')}</span>
                        </div>
                        <button class="btn btn-dark btn-circle" onclick="quickAdd(${product.id})" title="Adicionar ao carrinho" ${totalStock === 0 ? 'disabled' : ''}>
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <line x1="12" y1="5" x2="12" y2="19"></line>
                                <line x1="5" y1="12" x2="19" y2="12"></line>
                            </svg>
                        </button>
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

// ============================================================
// Stock Helpers
// ============================================================
function getTotalStockForProduct(product) {
    if (!product.stock || typeof product.stock !== 'object') return 999;
    let total = 0;
    Object.values(product.stock).forEach(colorMap => {
        if (typeof colorMap === 'object') {
            Object.values(colorMap).forEach(qty => { total += (qty || 0); });
        } else {
            total += (colorMap || 0);
        }
    });
    return total;
}

function getTotalStockForSize(product, size) {
    if (!product.stock || !product.stock[size]) return 999;
    const colorMap = product.stock[size];
    if (typeof colorMap === 'number') return colorMap;
    return Object.values(colorMap).reduce((a, b) => a + (b || 0), 0);
}

function getStockForVariant(product, size, color) {
    if (!product.stock) return 999;
    if (!product.stock[size]) return 0;
    const colorMap = product.stock[size];
    if (typeof colorMap === 'number') return colorMap;
    return colorMap[color] || 0;
}

// ============================================================
// Product Interactions
// ============================================================
window.selectProductColor = function(event, productId, colorName) {
    const card = event.target.closest('.product-card');
    card.setAttribute('data-selected-color', colorName);
    const options = card.querySelectorAll('.color-option');
    options.forEach(opt => opt.classList.remove('active'));
    event.target.classList.add('active');
};

window.selectProductSize = function(event, productId, sizeValue) {
    const card = event.target.closest('.product-card');
    if (event.target.classList.contains('out-of-stock')) {
        showToast('Tamanho esgotado para este produto.');
        return;
    }
    card.setAttribute('data-selected-size', sizeValue);
    const options = card.querySelectorAll('.size-option');
    options.forEach(opt => opt.classList.remove('active'));
    event.target.classList.add('active');
};

window.resetFilters = function() {
    activeCategory = 'todos';
    searchQuery = '';
    if (searchInput) searchInput.value = '';
    setupFilters();
    renderProducts();
};

window.quickAdd = function(productId) {
    const card = document.querySelector(`.product-card[data-product-id="${productId}"]`);
    const size = card.getAttribute('data-selected-size');
    const color = card.getAttribute('data-selected-color');
    addToCart(productId, size, color);
};

// ============================================================
// Cart Logic
// ============================================================
function addToCart(productId, size, color) {
    const product = PRODUCTS.find(p => p.id === productId);
    if (!product) return;

    const stockQty = getStockForVariant(product, size, color);
    const existingIndex = cart.findIndex(item =>
        item.id === productId && item.size === size && item.color === color
    );
    const currentQty = existingIndex > -1 ? cart[existingIndex].quantity : 0;

    if (currentQty >= stockQty) {
        showToast(`Quantidade máxima em estoque: ${stockQty}`);
        return;
    }

    if (existingIndex > -1) {
        cart[existingIndex].quantity += 1;
    } else {
        cart.push({
            id: product.id,
            name: product.name,
            price: product.price,
            image: product.image,
            size: size,
            color: color,
            quantity: 1,
            maxStock: stockQty
        });
    }

    saveCart();
    updateCartUI();
    showToast(`Adicionado: ${product.name} (${size} / ${color})`);
    toggleCartDrawer(true);
}

function removeFromCart(index) {
    cart.splice(index, 1);
    saveCart();
    updateCartUI();
}

function updateCartQuantity(index, delta) {
    const item = cart[index];
    const product = PRODUCTS.find(p => p.id === item.id);
    const stockQty = product ? getStockForVariant(product, item.size, item.color) : 999;

    if (delta > 0 && item.quantity >= stockQty) {
        showToast(`Máximo em estoque: ${stockQty} unidades`);
        return;
    }

    cart[index].quantity += delta;
    if (cart[index].quantity <= 0) {
        removeFromCart(index);
    } else {
        saveCart();
        updateCartUI();
    }
}

function saveCart() {
    localStorage.setItem('urban_style_cart_v2', JSON.stringify(cart));
}

// Ensure global compatibility
window.updateCartQuantity = updateCartQuantity;
window.removeFromCart = removeFromCart;

function getCartSubtotal() {
    return cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);
}

function updateCartUI() {
    const totalCount = cart.reduce((acc, item) => acc + item.quantity, 0);
    cartCountBadges.forEach(badge => {
        badge.textContent = totalCount;
        badge.style.display = totalCount > 0 ? 'flex' : 'none';
    });

    if (!cartItemsContainer) return;

    if (cart.length === 0) {
        cartItemsContainer.innerHTML = `
            <div class="empty-cart">
                <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                    <circle cx="9" cy="21" r="1"></circle>
                    <circle cx="20" cy="21" r="1"></circle>
                    <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
                </svg>
                <p>Seu carrinho está vazio.</p>
                <a href="#loja" class="btn btn-dark btn-sm mt-3" onclick="toggleCartDrawer(false)">Explorar Coleção</a>
            </div>
        `;
        if (cartSubtotalEl) cartSubtotalEl.textContent = 'R$ 0,00';
        return;
    }

    cartItemsContainer.innerHTML = cart.map((item, idx) => `
        <div class="cart-item">
            <img class="cart-item-image" src="${item.image}" alt="${item.name}">
            <div class="cart-item-info">
                <h4 class="cart-item-title">${item.name}</h4>
                <p class="cart-item-meta">Tam: ${item.size} | Cor: ${item.color}</p>
                <div class="cart-item-controls">
                    <div class="quantity-controller">
                        <button onclick="updateCartQuantity(${idx}, -1)">
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3">
                                <line x1="5" y1="12" x2="19" y2="12"></line>
                            </svg>
                        </button>
                        <span>${item.quantity}</span>
                        <button onclick="updateCartQuantity(${idx}, 1)">
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3">
                                <line x1="12" y1="5" x2="12" y2="19"></line>
                                <line x1="5" y1="12" x2="19" y2="12"></line>
                            </svg>
                        </button>
                    </div>
                    <span class="cart-item-price">R$ ${(item.price * item.quantity).toFixed(2).replace('.', ',')}</span>
                </div>
            </div>
            <button class="cart-item-remove" onclick="removeFromCart(${idx})" title="Remover item">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <line x1="18" y1="6" x2="6" y2="18"></line>
                    <line x1="6" y1="6" x2="18" y2="18"></line>
                </svg>
            </button>
        </div>
    `).join('');

    const subtotal = getCartSubtotal();
    if (cartSubtotalEl) {
        cartSubtotalEl.textContent = `R$ ${subtotal.toFixed(2).replace('.', ',')}`;
    }
}

function toggleCartDrawer(open) {
    if (!cartDrawer || !cartOverlay) return;
    if (open) {
        cartDrawer.classList.add('open');
        cartOverlay.classList.add('visible');
        document.body.style.overflow = 'hidden';
    } else {
        cartDrawer.classList.remove('open');
        cartOverlay.classList.remove('visible');
        document.body.style.overflow = '';
    }
}

// ============================================================
// Checkout Flow (Multi-Step Modal)
// ============================================================
window.checkout = async function() {
    if (cart.length === 0) return;

    if (!currentUser) {
        toggleCartDrawer(false);
        toggleUserDrawer(true);
        switchAuthTab('login');
        showToast('Faça login para finalizar a compra.');
        return;
    }

    checkoutStep = 1;
    selectedShipping = null;
    selectedPayment = null;
    toggleCartDrawer(false);
    openCheckoutModal();
};

function openCheckoutModal() {
    const modal = document.getElementById('checkout-modal');
    if (!modal) return;
    modal.classList.add('open');
    document.body.style.overflow = 'hidden';
    renderCheckoutStep();
}

window.closeCheckoutModal = function() {
    const modal = document.getElementById('checkout-modal');
    if (!modal) return;
    modal.classList.remove('open');
    document.body.style.overflow = '';
};

async function renderCheckoutStep() {
    const body = document.getElementById('checkout-body');
    const stepTitle = document.getElementById('checkout-step-title');
    const stepsEl = document.querySelectorAll('.checkout-step-indicator');

    stepsEl.forEach((el, idx) => {
        el.classList.remove('active', 'done');
        if (idx + 1 < checkoutStep) el.classList.add('done');
        if (idx + 1 === checkoutStep) el.classList.add('active');
    });

    switch (checkoutStep) {
        case 1:
            stepTitle.textContent = 'Resumo do Pedido';
            renderCheckoutSummary(body);
            break;
        case 2:
            stepTitle.textContent = 'Endereço de Entrega';
            await renderCheckoutAddress(body);
            break;
        case 3:
            stepTitle.textContent = 'Método de Frete';
            renderCheckoutShipping(body);
            break;
        case 4:
            stepTitle.textContent = 'Forma de Pagamento';
            await renderCheckoutPayment(body);
            break;
        case 5:
            stepTitle.textContent = 'Confirmação';
            await renderCheckoutConfirmation(body);
            break;
    }
}

function renderCheckoutSummary(body) {
    const subtotal = getCartSubtotal();
    const itemsHtml = cart.map(item => `
        <div class="checkout-item">
            <img src="${item.image}" alt="${item.name}" class="checkout-item-img">
            <div class="checkout-item-info">
                <span class="checkout-item-name">${item.name}</span>
                <span class="checkout-item-meta">${item.size} / ${item.color} × ${item.quantity}</span>
            </div>
            <span class="checkout-item-price">R$ ${(item.price * item.quantity).toFixed(2).replace('.', ',')}</span>
        </div>
    `).join('');

    body.innerHTML = `
        <div class="checkout-summary">
            <div class="checkout-items-list">${itemsHtml}</div>
            <div class="checkout-totals">
                <div class="checkout-total-row">
                    <span>Subtotal</span>
                    <span>R$ ${subtotal.toFixed(2).replace('.', ',')}</span>
                </div>
                <div class="checkout-total-row faint">
                    <span>Frete</span>
                    <span>Calculado na próxima etapa</span>
                </div>
            </div>
        </div>
        <div class="checkout-actions">
            <button class="btn btn-dark w-full" onclick="goCheckoutStep(2)">Continuar para Endereço →</button>
        </div>
    `;
}

async function renderCheckoutAddress(body) {
    let address = null;
    try {
        if (currentUser) {
            address = await db.addresses.where('userId').equals(currentUser.id).first();
        }
    } catch(e) {}

    const addr = address || {};

    body.innerHTML = `
        <form id="checkout-address-form" class="checkout-form" onsubmit="saveCheckoutAddress(event)">
            <div class="form-group-row">
                <div class="form-group" style="flex:2">
                    <label>CEP *</label>
                    <input type="text" id="co-cep" class="form-input" placeholder="00000-000" maxlength="9"
                           value="${addr.cep || ''}" onblur="autofillCheckoutCEP(this.value)" required>
                </div>
                <div class="form-group" style="flex:1;align-self:flex-end">
                    <button type="button" class="btn btn-accent btn-sm w-full" style="height:48px"
                            onclick="autofillCheckoutCEP(document.getElementById('co-cep').value)">Buscar</button>
                </div>
            </div>
            <div class="form-group">
                <label>Rua / Logradouro *</label>
                <input type="text" id="co-street" class="form-input" placeholder="Nome da rua" value="${addr.street || ''}" required>
            </div>
            <div class="form-group-row">
                <div class="form-group" style="flex:1">
                    <label>Número *</label>
                    <input type="text" id="co-number" class="form-input" placeholder="123" value="${addr.number || ''}" required>
                </div>
                <div class="form-group" style="flex:2">
                    <label>Complemento</label>
                    <input type="text" id="co-complement" class="form-input" placeholder="Apto, Bloco..." value="${addr.complement || ''}">
                </div>
            </div>
            <div class="form-group">
                <label>Bairro *</label>
                <input type="text" id="co-neighborhood" class="form-input" placeholder="Bairro" value="${addr.neighborhood || ''}" required>
            </div>
            <div class="form-group-row">
                <div class="form-group" style="flex:2">
                    <label>Cidade *</label>
                    <input type="text" id="co-city" class="form-input" placeholder="Cidade" value="${addr.city || ''}" required>
                </div>
                <div class="form-group" style="flex:1">
                    <label>UF *</label>
                    <input type="text" id="co-state" class="form-input" placeholder="SP" maxlength="2" value="${addr.uf || addr.state || ''}" required>
                </div>
            </div>
            <div class="checkout-actions">
                <button type="button" class="btn btn-light" onclick="goCheckoutStep(1)">← Voltar</button>
                <button type="submit" class="btn btn-dark">Continuar para Frete →</button>
            </div>
        </form>
    `;
}

window.autofillCheckoutCEP = function(cep) {
    cep = (cep || '').replace(/\D/g, '');
    if (cep.length !== 8) return;
    showToast('Buscando CEP...');
    fetch(`https://viacep.com.br/ws/${cep}/json/`)
        .then(r => r.json())
        .then(data => {
            if (data.erro) { showToast('CEP não encontrado.'); return; }
            document.getElementById('co-street').value = data.logradouro || '';
            document.getElementById('co-neighborhood').value = data.bairro || '';
            document.getElementById('co-city').value = data.localidade || '';
            document.getElementById('co-state').value = data.uf || '';
            document.getElementById('co-number').focus();
            showToast('Endereço preenchido!');
        })
        .catch(() => showToast('Erro ao buscar CEP.'));
};

window.saveCheckoutAddress = async function(event) {
    event.preventDefault();
    const address = {
        userId: currentUser.id,
        cep: document.getElementById('co-cep').value.trim(),
        street: document.getElementById('co-street').value.trim(),
        number: document.getElementById('co-number').value.trim(),
        complement: document.getElementById('co-complement').value.trim(),
        neighborhood: document.getElementById('co-neighborhood').value.trim(),
        city: document.getElementById('co-city').value.trim(),
        uf: document.getElementById('co-state').value.trim(),
        isPrincipal: 1
    };

    // Save / update address
    try {
        const existing = await db.addresses.where('userId').equals(currentUser.id).first();
        if (existing) {
            await db.addresses.update(existing.id, address);
        } else {
            await db.addresses.add(address);
        }
    } catch(e) { console.error(e); }

    window._checkoutAddress = address;
    goCheckoutStep(3);
};

async function renderCheckoutShipping(body) {
    let settings = {};
    try {
        const rows = await db.settings.toArray();
        rows.forEach(r => { settings[r.key] = r.value; });
    } catch(e) {}

    const subtotal = getCartSubtotal();
    const freeAbove = parseFloat(settings.freeShippingAbove) || 299.90;
    const pacPrice = parseFloat(settings.shippingPAC) || 19.90;
    const sedexPrice = parseFloat(settings.shippingSEDEX) || 34.90;
    const isFreeShipping = subtotal >= freeAbove;

    const options = [
        {
            id: 'free',
            label: 'Frete Grátis',
            desc: isFreeShipping ? 'Prazo: 7 a 12 dias úteis' : `Disponível em compras acima de R$ ${freeAbove.toFixed(2).replace('.', ',')}`,
            price: 0,
            disabled: !isFreeShipping,
            icon: '🎁'
        },
        {
            id: 'pac',
            label: 'PAC',
            desc: 'Prazo: 5 a 10 dias úteis',
            price: pacPrice,
            disabled: false,
            icon: '📦'
        },
        {
            id: 'sedex',
            label: 'SEDEX',
            desc: 'Prazo: 1 a 3 dias úteis',
            price: sedexPrice,
            disabled: false,
            icon: '⚡'
        }
    ];

    const optionsHtml = options.map(opt => `
        <label class="shipping-option ${opt.disabled ? 'disabled' : ''} ${selectedShipping === opt.id ? 'selected' : ''}">
            <input type="radio" name="shipping" value="${opt.id}" ${opt.disabled ? 'disabled' : ''}
                   ${selectedShipping === opt.id ? 'checked' : ''}
                   onchange="selectShipping('${opt.id}', ${opt.price})">
            <div class="shipping-option-content">
                <span class="shipping-icon">${opt.icon}</span>
                <div class="shipping-info">
                    <span class="shipping-label">${opt.label}</span>
                    <span class="shipping-desc">${opt.desc}</span>
                </div>
                <span class="shipping-price">${opt.price === 0 && !opt.disabled ? 'Grátis' : opt.disabled ? 'Indisponível' : `R$ ${opt.price.toFixed(2).replace('.', ',')}`}</span>
            </div>
        </label>
    `).join('');

    body.innerHTML = `
        <div class="shipping-options">${optionsHtml}</div>
        <div class="checkout-actions">
            <button class="btn btn-light" onclick="goCheckoutStep(2)">← Voltar</button>
            <button class="btn btn-dark" onclick="confirmShipping()">Continuar para Pagamento →</button>
        </div>
    `;
}

window.selectShipping = function(id, price) {
    selectedShipping = id;
    window._shippingPrice = price;
    document.querySelectorAll('.shipping-option').forEach(el => el.classList.remove('selected'));
    const label = document.querySelector(`.shipping-option input[value="${id}"]`);
    if (label) label.closest('.shipping-option').classList.add('selected');
};

window.confirmShipping = function() {
    if (!selectedShipping) {
        showToast('Selecione um método de frete.');
        return;
    }
    goCheckoutStep(4);
};

async function renderCheckoutPayment(body) {
    let settings = {};
    try {
        const rows = await db.settings.toArray();
        rows.forEach(r => { settings[r.key] = r.value; });
    } catch(e) {}

    const subtotal = getCartSubtotal();
    const shipping = window._shippingPrice || 0;
    const total = subtotal + shipping;
    const pixKey = settings.pixKey || 'Não configurado';
    const pixKeyType = settings.pixKeyType || 'CPF';

    body.innerHTML = `
        <div class="payment-total-banner">
            <span>Total a Pagar</span>
            <strong>R$ ${total.toFixed(2).replace('.', ',')}</strong>
        </div>

        <div class="payment-methods">
            <label class="payment-option ${selectedPayment === 'pix' ? 'selected' : ''}">
                <input type="radio" name="payment" value="pix" ${selectedPayment === 'pix' ? 'checked' : ''}
                       onchange="selectPayment('pix')">
                <div class="payment-option-content">
                    <span class="payment-icon">🔑</span>
                    <div>
                        <span class="payment-label">PIX</span>
                        <span class="payment-desc">Aprovação imediata</span>
                    </div>
                </div>
            </label>
            <label class="payment-option ${selectedPayment === 'card' ? 'selected' : ''}">
                <input type="radio" name="payment" value="card" ${selectedPayment === 'card' ? 'checked' : ''}
                       onchange="selectPayment('card')">
                <div class="payment-option-content">
                    <span class="payment-icon">💳</span>
                    <div>
                        <span class="payment-label">Cartão de Crédito</span>
                        <span class="payment-desc">Em até 12x</span>
                    </div>
                </div>
            </label>
            <label class="payment-option ${selectedPayment === 'boleto' ? 'selected' : ''}">
                <input type="radio" name="payment" value="boleto" ${selectedPayment === 'boleto' ? 'checked' : ''}
                       onchange="selectPayment('boleto')">
                <div class="payment-option-content">
                    <span class="payment-icon">🏦</span>
                    <div>
                        <span class="payment-label">Boleto Bancário</span>
                        <span class="payment-desc">Vencimento em 3 dias úteis</span>
                    </div>
                </div>
            </label>
        </div>

        <div id="payment-details"></div>

        <div class="checkout-actions">
            <button class="btn btn-light" onclick="goCheckoutStep(3)">← Voltar</button>
            <button class="btn btn-dark" onclick="submitOrder()">Finalizar Pedido ✓</button>
        </div>
    `;

    if (selectedPayment) renderPaymentDetails(selectedPayment, pixKey, pixKeyType, total);
}

window.selectPayment = function(method) {
    selectedPayment = method;
    document.querySelectorAll('.payment-option').forEach(el => el.classList.remove('selected'));
    const label = document.querySelector(`.payment-option input[value="${method}"]`);
    if (label) label.closest('.payment-option').classList.add('selected');

    // Get PIX info from last settings loaded
    const subtotal = getCartSubtotal();
    const shipping = window._shippingPrice || 0;
    const total = subtotal + shipping;
    renderPaymentDetails(method, null, null, total);
};

async function renderPaymentDetails(method, pixKey, pixKeyType, total) {
    if (!pixKey) {
        try {
            const rows = await db.settings.toArray();
            const s = {};
            rows.forEach(r => { s[r.key] = r.value; });
            pixKey = s.pixKey || 'Não configurado';
            pixKeyType = s.pixKeyType || 'CPF';
        } catch(e) { pixKey = 'Não configurado'; pixKeyType = 'CPF'; }
    }

    const container = document.getElementById('payment-details');
    if (!container) return;

    if (method === 'pix') {
        container.innerHTML = `
            <div class="pix-info">
                <div class="pix-qr-placeholder">
                    <svg width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                        <rect x="3" y="3" width="7" height="7" rx="1"></rect>
                        <rect x="14" y="3" width="7" height="7" rx="1"></rect>
                        <rect x="3" y="14" width="7" height="7" rx="1"></rect>
                        <rect x="14" y="14" width="3" height="3"></rect>
                        <rect x="18" y="18" width="3" height="3"></rect>
                        <rect x="14" y="18" width="3" height="3"></rect>
                    </svg>
                    <span>QR Code gerado após confirmação</span>
                </div>
                <div class="pix-key-box">
                    <span class="pix-key-label">Chave PIX (${pixKeyType})</span>
                    <span class="pix-key-value" id="pix-key-display">${pixKey}</span>
                    <button class="btn btn-accent btn-sm" onclick="copyPixKey('${pixKey}')">📋 Copiar Chave</button>
                </div>
                <div class="pix-amount-box">
                    <span>Valor a transferir:</span>
                    <strong>R$ ${total.toFixed(2).replace('.', ',')}</strong>
                </div>
                <p class="pix-note">⚠️ Após realizar o pagamento, seu pedido será confirmado em até 30 minutos pelo nosso time.</p>
            </div>
        `;
    } else if (method === 'card') {
        container.innerHTML = `
            <div class="card-form">
                <div class="form-group">
                    <label>Número do Cartão</label>
                    <input type="text" class="form-input" placeholder="0000 0000 0000 0000" maxlength="19"
                           oninput="formatCardNumber(this)">
                </div>
                <div class="form-group">
                    <label>Nome no Cartão</label>
                    <input type="text" class="form-input" placeholder="NOME COMPLETO" style="text-transform:uppercase">
                </div>
                <div class="form-group-row">
                    <div class="form-group" style="flex:1">
                        <label>Validade</label>
                        <input type="text" class="form-input" placeholder="MM/AA" maxlength="5"
                               oninput="formatCardExpiry(this)">
                    </div>
                    <div class="form-group" style="flex:1">
                        <label>CVV</label>
                        <input type="text" class="form-input" placeholder="000" maxlength="4">
                    </div>
                </div>
                <div class="form-group">
                    <label>Parcelas</label>
                    <select class="form-input">
                        ${Array.from({length: 12}, (_, i) => {
                            const n = i + 1;
                            const val = (total / n).toFixed(2).replace('.', ',');
                            return `<option value="${n}">${n}x de R$ ${val} ${n === 1 ? '(sem juros)' : n <= 6 ? '(sem juros)' : ''}</option>`;
                        }).join('')}
                    </select>
                </div>
                <p style="font-size:0.75rem;color:#888;margin-top:0.5rem">🔒 Pagamento processado com segurança. Integre com Mercado Pago ou PagSeguro para produção.</p>
            </div>
        `;
    } else if (method === 'boleto') {
        const dueDate = new Date();
        dueDate.setDate(dueDate.getDate() + 3);
        const dueDateStr = dueDate.toLocaleDateString('pt-BR');
        container.innerHTML = `
            <div class="boleto-info">
                <div class="boleto-icon">🏦</div>
                <p>Um boleto será gerado com vencimento em <strong>${dueDateStr}</strong>.</p>
                <p>O prazo de entrega só começa após a compensação do boleto (1-3 dias úteis).</p>
                <p style="font-size:0.75rem;color:#888;margin-top:0.5rem">💡 Para integração real de boleto, configure Mercado Pago ou Asaas.</p>
            </div>
        `;
    }
}

window.copyPixKey = function(key) {
    navigator.clipboard.writeText(key).then(() => showToast('Chave PIX copiada!'));
};

window.formatCardNumber = function(input) {
    let v = input.value.replace(/\D/g, '').slice(0, 16);
    input.value = v.replace(/(.{4})/g, '$1 ').trim();
};

window.formatCardExpiry = function(input) {
    let v = input.value.replace(/\D/g, '').slice(0, 4);
    if (v.length >= 3) v = v.slice(0, 2) + '/' + v.slice(2);
    input.value = v;
};

window.submitOrder = async function() {
    if (!selectedPayment) { showToast('Selecione uma forma de pagamento.'); return; }

    const subtotal = getCartSubtotal();
    const shipping = window._shippingPrice || 0;
    const total = subtotal + shipping;
    const shippingMethodLabels = { free: 'Frete Grátis', pac: 'PAC', sedex: 'SEDEX' };

    const orderId = 'URB-' + Math.floor(100000 + Math.random() * 900000);
    const trackingCode = 'URB' + Math.floor(1e9 + Math.random() * 9e9) + 'BR';

    const order = {
        orderId: orderId,
        userId: currentUser.id,
        userEmail: currentUser.email,
        userName: currentUser.name,
        items: JSON.stringify(cart),
        subtotal: subtotal,
        shipping: shipping,
        shippingMethod: shippingMethodLabels[selectedShipping] || selectedShipping,
        total: total,
        paymentMethod: selectedPayment,
        status: 'recebido',
        trackingCode: trackingCode,
        carrier: selectedShipping === 'sedex' ? 'Correios SEDEX' : selectedShipping === 'pac' ? 'Correios PAC' : 'Loggi Express',
        address: JSON.stringify(window._checkoutAddress || {}),
        createdAt: new Date().toISOString(),
        notes: ''
    };

    try {
        await db.orders.add(order);

        // Decrement stock
        for (const item of cart) {
            const product = await db.products.get(item.id);
            if (product && product.stock) {
                let stock = typeof product.stock === 'string' ? JSON.parse(product.stock) : { ...product.stock };
                if (stock[item.size] && typeof stock[item.size] === 'object') {
                    stock[item.size][item.color] = Math.max(0, (stock[item.size][item.color] || 0) - item.quantity);
                } else if (typeof stock[item.size] === 'number') {
                    stock[item.size] = Math.max(0, stock[item.size] - item.quantity);
                }
                await db.products.update(item.id, { stock: JSON.stringify(stock) });
            }
        }
    } catch(e) { console.error('Error saving order:', e); }

    window._lastOrder = order;
    cart = [];
    saveCart();
    updateCartUI();

    // Reload products stock
    await loadProductsFromDB();
    renderProducts();

    goCheckoutStep(5);
};

async function renderCheckoutConfirmation(body) {
    const order = window._lastOrder;
    if (!order) { body.innerHTML = '<p>Erro ao carregar pedido.</p>'; return; }

    const items = JSON.parse(order.items || '[]');
    const paymentLabels = { pix: 'PIX', card: 'Cartão de Crédito', boleto: 'Boleto Bancário' };

    let pixInstructions = '';
    if (order.paymentMethod === 'pix') {
        let settings = {};
        try {
            const rows = await db.settings.toArray();
            rows.forEach(r => { settings[r.key] = r.value; });
        } catch(e) {}
        pixInstructions = `
            <div class="confirmation-pix">
                <h4>💰 Realize o Pagamento via PIX</h4>
                <p>Transfira <strong>R$ ${order.total.toFixed(2).replace('.', ',')}</strong> para a chave:</p>
                <div class="pix-key-box" style="margin:1rem 0">
                    <span class="pix-key-label">Chave PIX (${settings.pixKeyType || 'CPF'})</span>
                    <span class="pix-key-value">${settings.pixKey || 'Não configurado'}</span>
                    <button class="btn btn-accent btn-sm" onclick="copyPixKey('${settings.pixKey || ''}')">📋 Copiar</button>
                </div>
                <p class="pix-note">Seu pedido será confirmado em até 30 minutos após o pagamento.</p>
            </div>
        `;
    }

    body.innerHTML = `
        <div class="checkout-confirmation">
            <div class="confirmation-icon">✅</div>
            <h3>Pedido Realizado!</h3>
            <p class="confirmation-subtitle">Obrigado, <strong>${currentUser.name}</strong>! Seu pedido foi registrado com sucesso.</p>

            <div class="confirmation-details">
                <div class="conf-row"><span>Número do Pedido</span><strong>${order.orderId}</strong></div>
                <div class="conf-row"><span>Código de Rastreio</span><strong>${order.trackingCode}</strong></div>
                <div class="conf-row"><span>Pagamento</span><strong>${paymentLabels[order.paymentMethod] || order.paymentMethod}</strong></div>
                <div class="conf-row"><span>Frete</span><strong>${order.shippingMethod}</strong></div>
                <div class="conf-row"><span>Total</span><strong>R$ ${order.total.toFixed(2).replace('.', ',')}</strong></div>
            </div>

            ${pixInstructions}

            <div class="confirmation-items">
                <h4>Itens do Pedido</h4>
                ${items.map(item => `
                    <div class="conf-item">
                        <img src="${item.image}" alt="${item.name}" class="checkout-item-img">
                        <span>${item.quantity}x ${item.name} — ${item.size} / ${item.color}</span>
                        <span>R$ ${(item.price * item.quantity).toFixed(2).replace('.', ',')}</span>
                    </div>
                `).join('')}
            </div>

            <button class="btn btn-dark w-full" onclick="closeCheckoutModal(); toggleUserDrawer(true); openAccountSubpage('orders')">
                Ver Meus Pedidos
            </button>
        </div>
    `;
}

window.goCheckoutStep = function(step) {
    checkoutStep = step;
    renderCheckoutStep();
};

// ============================================================
// Event Listeners
// ============================================================
function setupEventListeners() {
    let searchTimeout;
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            clearTimeout(searchTimeout);
            searchTimeout = setTimeout(() => {
                searchQuery = e.target.value;
                renderProducts();
            }, 300);
        });
    }

    if (cartToggleBtn) cartToggleBtn.addEventListener('click', (e) => { e.preventDefault(); toggleCartDrawer(true); });
    if (cartToggleMobileBtn) cartToggleMobileBtn.addEventListener('click', (e) => { e.preventDefault(); toggleCartDrawer(true); });
    if (closeCartBtn) closeCartBtn.addEventListener('click', () => toggleCartDrawer(false));
    if (cartOverlay) cartOverlay.addEventListener('click', () => toggleCartDrawer(false));

    if (menuToggleBtn && mobileMenu) {
        menuToggleBtn.addEventListener('click', () => { mobileMenu.classList.add('open'); document.body.style.overflow = 'hidden'; });
    }
    if (closeMenuBtn && mobileMenu) {
        closeMenuBtn.addEventListener('click', () => { mobileMenu.classList.remove('open'); document.body.style.overflow = ''; });
    }

    document.querySelectorAll('.mobile-menu-links a').forEach(link => {
        link.addEventListener('click', () => { mobileMenu.classList.remove('open'); document.body.style.overflow = ''; });
    });

    const navbar = document.querySelector('.navbar');
    if (navbar) {
        window.addEventListener('scroll', () => {
            navbar.classList.toggle('scrolled', window.scrollY > 50);
        });
    }

    if (newsletterForm) {
        newsletterForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const name = document.getElementById('news-name').value.trim();
            const email = document.getElementById('news-email').value.trim();
            if (name && email) {
                try {
                    const existing = await db.newsletter.where('email').equals(email).first();
                    if (!existing) {
                        await db.newsletter.add({ name, email, subscribedAt: new Date().toISOString() });
                    }
                    showToast(`Obrigado, ${name}! Inscrição realizada.`);
                    newsletterForm.reset();
                } catch(err) { showToast('Erro ao processar inscrição.'); }
            } else {
                showToast('Preencha todos os campos.');
            }
        });
    }

    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const name = document.getElementById('contact-name').value;
            const message = document.getElementById('contact-message').value;
            if (name && message) {
                showToast('Mensagem enviada! Retornaremos em breve.');
                contactForm.reset();
            } else {
                showToast('Preencha as informações obrigatórias.');
            }
        });
    }

    // Close checkout modal on overlay click
    const checkoutModal = document.getElementById('checkout-modal');
    if (checkoutModal) {
        checkoutModal.addEventListener('click', (e) => {
            if (e.target === checkoutModal) closeCheckoutModal();
        });
    }
}

// ============================================================
// Testimonials
// ============================================================
let currentTestimonialIndex = 0;
function setupTestimonials() {
    if (testimonialCards.length === 0) return;
    showTestimonial(0);
    if (prevTestimonialBtn) {
        prevTestimonialBtn.addEventListener('click', () => {
            currentTestimonialIndex = (currentTestimonialIndex - 1 + testimonialCards.length) % testimonialCards.length;
            showTestimonial(currentTestimonialIndex);
        });
    }
    if (nextTestimonialBtn) {
        nextTestimonialBtn.addEventListener('click', () => {
            currentTestimonialIndex = (currentTestimonialIndex + 1) % testimonialCards.length;
            showTestimonial(currentTestimonialIndex);
        });
    }
    setInterval(() => {
        currentTestimonialIndex = (currentTestimonialIndex + 1) % testimonialCards.length;
        showTestimonial(currentTestimonialIndex);
    }, 7000);
}

function showTestimonial(index) {
    testimonialCards.forEach((card, idx) => {
        card.classList.toggle('active', idx === index);
    });
}

// ============================================================
// Scroll Animations
// ============================================================
function setupScrollAnimations() {
    const animElements = document.querySelectorAll('.scroll-anim');
    if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) { entry.target.classList.add('animate'); observer.unobserve(entry.target); }
            });
        }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });
        animElements.forEach(el => observer.observe(el));
    } else {
        animElements.forEach(el => el.classList.add('animate'));
    }
}

// ============================================================
// Toast Notification
// ============================================================
function showToast(message) {
    if (!notificationToast) return;
    notificationToast.textContent = message;
    notificationToast.classList.add('show');
    setTimeout(() => notificationToast.classList.remove('show'), 3500);
}

// Global exports
window.toggleCartDrawer = toggleCartDrawer;

// ============================================================
// User Account & Auth
// ============================================================
window.setupUserAccount = function() {
    const userToggle = document.getElementById('user-toggle');
    const userToggleMobile = document.getElementById('user-toggle-mobile');
    const closeUser = document.getElementById('close-user');
    const userOverlay = document.getElementById('user-overlay');

    if (userToggle) userToggle.addEventListener('click', (e) => { e.preventDefault(); toggleUserDrawer(true); });
    if (userToggleMobile) userToggleMobile.addEventListener('click', (e) => {
        e.preventDefault();
        const mm = document.getElementById('mobile-menu');
        if (mm) { mm.classList.remove('open'); document.body.style.overflow = ''; }
        toggleUserDrawer(true);
    });
    if (closeUser) closeUser.addEventListener('click', () => toggleUserDrawer(false));
    if (userOverlay) userOverlay.addEventListener('click', () => toggleUserDrawer(false));

    updateUserSessionUI();
};

window.toggleUserDrawer = function(open) {
    const userDrawer = document.getElementById('user-drawer');
    const userOverlay = document.getElementById('user-overlay');
    if (!userDrawer || !userOverlay) return;
    if (open) {
        const cd = document.getElementById('cart-drawer');
        const co = document.getElementById('cart-overlay');
        if (cd && co) { cd.classList.remove('open'); co.classList.remove('visible'); }
        userDrawer.classList.add('open');
        userOverlay.classList.add('visible');
        document.body.style.overflow = 'hidden';
        
        if (currentUser && typeof goBackToAccountMenu === 'function') {
            goBackToAccountMenu();
        }
    } else {
        userDrawer.classList.remove('open');
        userOverlay.classList.remove('visible');
        document.body.style.overflow = '';
    }
};

window.switchAuthTab = function(tab) {
    const tabLogin = document.getElementById('tab-login');
    const tabRegister = document.getElementById('tab-register');
    const loginForm = document.getElementById('login-form');
    const registerForm = document.getElementById('register-form');
    if (tab === 'login') {
        tabLogin.classList.add('active'); tabRegister.classList.remove('active');
        loginForm.classList.remove('hidden'); registerForm.classList.add('hidden');
    } else {
        tabLogin.classList.remove('active'); tabRegister.classList.add('active');
        loginForm.classList.add('hidden'); registerForm.classList.remove('hidden');
    }
};

window.openAccountSubpage = function(subpage) {
    const backBar = document.getElementById('account-back-bar');
    const menuGrid = document.getElementById('account-menu-grid');
    const sections = document.querySelectorAll('.account-section');
    
    // Hide grid and show back bar
    if (backBar) backBar.style.display = 'block';
    if (menuGrid) menuGrid.style.display = 'none';
    
    // Hide all sections
    sections.forEach(sec => {
        sec.classList.add('hidden');
    });
    
    // Show selected section
    if (subpage === 'orders') {
        const sec = document.getElementById('account-orders-section');
        if (sec) sec.classList.remove('hidden');
        renderOrders();
    } else if (subpage === 'address') {
        const sec = document.getElementById('account-address-section');
        if (sec) sec.classList.remove('hidden');
        loadSavedAddress();
    } else if (subpage === 'profile') {
        const sec = document.getElementById('account-profile-section');
        if (sec) sec.classList.remove('hidden');
        loadUserProfile();
    } else if (subpage === 'password') {
        const sec = document.getElementById('account-password-section');
        if (sec) sec.classList.remove('hidden');
        // Clear inputs
        const currPass = document.getElementById('prof-curr-pass');
        const newPass = document.getElementById('prof-new-pass');
        const confPass = document.getElementById('prof-conf-pass');
        if (currPass) currPass.value = '';
        if (newPass) newPass.value = '';
        if (confPass) confPass.value = '';
    } else if (subpage === 'reviews') {
        const sec = document.getElementById('account-reviews-section');
        if (sec) sec.classList.remove('hidden');
        renderMyReviews();
    } else if (subpage === 'support') {
        const sec = document.getElementById('account-support-section');
        if (sec) sec.classList.remove('hidden');
    }
};

window.goBackToAccountMenu = function() {
    const backBar = document.getElementById('account-back-bar');
    const menuGrid = document.getElementById('account-menu-grid');
    const sections = document.querySelectorAll('.account-section');
    
    if (backBar) backBar.style.display = 'none';
    if (menuGrid) menuGrid.style.display = 'grid';
    
    sections.forEach(sec => {
        sec.classList.add('hidden');
    });
};

window.renderMyReviews = async function() {
    const container = document.getElementById('reviews-list-container');
    if (!container) return;
    
    if (!currentUser || !currentUser.email) {
        container.innerHTML = `<div style="text-align: center; padding: 2rem; color: #94A3B8; font-size: 0.85rem;">Precisa estar logado para ver as avaliações.</div>`;
        return;
    }
    
    try {
        const userReviews = await db.reviews.where('userEmail').equals(currentUser.email).toArray();
        if (userReviews.length === 0) {
            container.innerHTML = `
                <div style="text-align: center; padding: 2rem; color: #94A3B8; font-size: 0.85rem; display: flex; flex-direction: column; align-items: center; gap: 0.5rem;">
                    <i data-lucide="star-off" style="width: 24px; height: 24px; color: #475569;"></i>
                    Você ainda não fez nenhuma avaliação de produto.
                </div>
            `;
            if (typeof lucide !== 'undefined') lucide.createIcons();
            return;
        }
        
        // Sort reviews descending by date
        userReviews.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        
        let html = '';
        userReviews.forEach(rev => {
            const dateStr = rev.createdAt ? new Date(rev.createdAt).toLocaleDateString('pt-BR') : '';
            let starsHtml = '';
            for (let i = 1; i <= 5; i++) {
                if (i <= rev.rating) {
                    starsHtml += `<i data-lucide="star" style="width: 12px; height: 12px; fill: #F59E0B; color: #F59E0B;"></i>`;
                } else {
                    starsHtml += `<i data-lucide="star" style="width: 12px; height: 12px; color: #475569;"></i>`;
                }
            }
            
            html += `
                <div style="background: #1F2937; border: 1px solid #374151; border-radius: 8px; padding: 1rem; position: relative; transition: border-color 0.2s;">
                    <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 0.4rem; gap: 1rem;">
                        <div>
                            <h5 style="font-size: 0.82rem; font-weight: 700; color: #F8FAFC; margin: 0 0 0.2rem 0; word-break: break-word;">${rev.productName}</h5>
                            <div style="display: flex; align-items: center; gap: 0.3rem;">
                                ${starsHtml}
                                <span style="font-size: 0.7rem; color: #94A3B8; margin-left: 0.2rem;">${dateStr}</span>
                            </div>
                        </div>
                        <button onclick="handleDeleteMyReview(${rev.id})" title="Excluir avaliação" style="background: none; border: none; color: #94A3B8; cursor: pointer; padding: 0.2rem; transition: color 0.2s;" onmouseover="this.style.color='#EF4444'" onmouseout="this.style.color='#94A3B8'">
                            <i data-lucide="trash-2" style="width: 14px; height: 14px;"></i>
                        </button>
                    </div>
                    <p style="font-size: 0.78rem; color: #E2E8F0; margin: 0; line-height: 1.4; font-style: italic;">"${rev.comment}"</p>
                </div>
            `;
        });
        
        container.innerHTML = html;
        if (typeof lucide !== 'undefined') lucide.createIcons();
    } catch (e) {
        console.error('Error rendering user reviews:', e);
        container.innerHTML = `<div style="text-align: center; padding: 2rem; color: #EF4444; font-size: 0.85rem;">Erro ao carregar avaliações.</div>`;
    }
};

window.handleDeleteMyReview = async function(reviewId) {
    if (!confirm('Deseja realmente excluir esta avaliação?')) return;
    try {
        await db.reviews.delete(reviewId);
        showToast('Avaliação excluída com sucesso.');
        renderMyReviews();
    } catch (e) {
        console.error('Error deleting review:', e);
        showToast('Erro ao excluir avaliação.');
    }
};

window.loadUserProfile = function() {
    if (!currentUser) return;
    const nameInput = document.getElementById('prof-name');
    const emailInput = document.getElementById('prof-email');
    const phoneInput = document.getElementById('prof-phone');
    
    if (nameInput) nameInput.value = currentUser.name || '';
    if (emailInput) emailInput.value = currentUser.email || '';
    if (phoneInput) phoneInput.value = currentUser.phone || '';

    // Clear password fields
    const currPass = document.getElementById('prof-curr-pass');
    const newPass = document.getElementById('prof-new-pass');
    const confPass = document.getElementById('prof-conf-pass');
    if (currPass) currPass.value = '';
    if (newPass) newPass.value = '';
    if (confPass) confPass.value = '';
};

window.handleSaveProfile = async function(event) {
    event.preventDefault();
    if (!currentUser) {
        showToast('Você precisa estar logado para alterar os dados.');
        return;
    }
    const name = document.getElementById('prof-name').value.trim();
    const phone = document.getElementById('prof-phone').value.trim();

    if (!name || !phone) {
        showToast('Preencha todos os campos obrigatórios.');
        return;
    }

    try {
        if (window.db && window.db.users) {
            let userDb = null;
            if (currentUser.id) {
                userDb = await window.db.users.where('id').equals(currentUser.id).first();
            }
            if (!userDb && currentUser.email) {
                userDb = await window.db.users.where('email').equals(currentUser.email).first();
            }

            if (userDb) {
                await window.db.users.update(userDb.id, { name, phone });
                const updatedUser = await window.db.users.where('id').equals(userDb.id).first();
                currentUser = updatedUser;
            } else {
                currentUser.name = name;
                currentUser.phone = phone;
            }
        } else {
            currentUser.name = name;
            currentUser.phone = phone;
        }

        localStorage.setItem('urban_style_current_user', JSON.stringify(currentUser));
        updateUserSessionUI();
        showToast('Cadastro atualizado com sucesso!');
    } catch(e) {
        console.error('Error updating profile:', e);
        showToast('Erro ao atualizar dados.');
    }
};

window.handleResetPassword = async function(event) {
    event.preventDefault();
    if (!currentUser) {
        showToast('Você precisa estar logado para alterar a senha.');
        return;
    }
    const currPassInput = document.getElementById('prof-curr-pass').value;
    const newPassInput = document.getElementById('prof-new-pass').value;
    const confPassInput = document.getElementById('prof-conf-pass').value;

    if (!currPassInput || !newPassInput || !confPassInput) {
        showToast('Preencha todos os campos.');
        return;
    }

    if (newPassInput !== confPassInput) {
        showToast('A nova senha e a confirmação não conferem.');
        return;
    }

    if (newPassInput.length < 6) {
        showToast('A nova senha deve ter pelo menos 6 caracteres.');
        return;
    }

    try {
        if (window.db && window.db.users) {
            let userDb = null;
            if (currentUser.id) {
                userDb = await window.db.users.where('id').equals(currentUser.id).first();
            }
            if (!userDb && currentUser.email) {
                userDb = await window.db.users.where('email').equals(currentUser.email).first();
            }

            if (userDb) {
                if (userDb.password !== currPassInput) {
                    showToast('A senha atual está incorreta.');
                    return;
                }
                await window.db.users.update(userDb.id, { password: newPassInput });
                currentUser = await window.db.users.where('id').equals(userDb.id).first();
            } else {
                if (currentUser.password && currentUser.password !== currPassInput) {
                    showToast('A senha atual está incorreta.');
                    return;
                }
                currentUser.password = newPassInput;
            }
        } else {
            currentUser.password = newPassInput;
        }

        localStorage.setItem('urban_style_current_user', JSON.stringify(currentUser));
        
        document.getElementById('prof-curr-pass').value = '';
        document.getElementById('prof-new-pass').value = '';
        document.getElementById('prof-conf-pass').value = '';

        showToast('Senha atualizada com sucesso!');
    } catch(e) {
        console.error('Error updating password:', e);
        showToast('Erro ao atualizar senha.');
    }
};

window.handleLogin = async function(event) {
    event.preventDefault();
    const email = document.getElementById('login-email').value.trim();
    const password = document.getElementById('login-password').value;

    try {
        const user = await db.users.where('email').equals(email).first();
        if (user && user.password === password) {
            currentUser = user;
            localStorage.setItem('urban_style_current_user', JSON.stringify(currentUser));
            showToast(`Bem-vindo de volta, ${currentUser.name}!`);
            updateUserSessionUI();
        } else if (email === 'demo@email.com' && password === '123456') {
            currentUser = { id: 0, name: 'Usuário Demo', email: email, phone: '', password: '123' };
            localStorage.setItem('urban_style_current_user', JSON.stringify(currentUser));
            showToast(`Bem-vindo, ${currentUser.name}!`);
            updateUserSessionUI();
        } else {
            showToast('E-mail ou senha incorretos.');
        }
    } catch(e) { showToast('Erro ao fazer login.'); }
};

window.handleRegister = async function(event) {
    event.preventDefault();
    const name = document.getElementById('reg-name').value.trim();
    const email = document.getElementById('reg-email').value.trim();
    const phone = document.getElementById('reg-phone').value.trim();
    const password = document.getElementById('reg-password').value;

    try {
        const existing = await db.users.where('email').equals(email).first();
        if (existing) { showToast('Este e-mail já está cadastrado.'); return; }

        const id = await db.users.add({ name, email, phone, password, createdAt: new Date().toISOString() });
        currentUser = { id, name, email, phone, password };
        localStorage.setItem('urban_style_current_user', JSON.stringify(currentUser));
        showToast(`Conta criada! Olá, ${name}.`);
        updateUserSessionUI();
    } catch(e) { showToast('Erro ao criar conta.'); }
};

window.handleLogout = function() {
    currentUser = null;
    localStorage.removeItem('urban_style_current_user');
    showToast('Você saiu da conta.');
    updateUserSessionUI();
};

function updateUserSessionUI() {
    const loggedOutView = document.getElementById('user-logged-out-view');
    const loggedInView = document.getElementById('user-logged-in-view');
    if (!loggedOutView || !loggedInView) return;

    const adminBtn = document.getElementById('admin-drawer-btn');

    if (currentUser) {
        loggedOutView.classList.add('hidden');
        loggedInView.classList.remove('hidden');
        const nameEl = document.getElementById('logged-user-name');
        const emailEl = document.getElementById('logged-user-email');
        if (nameEl) nameEl.textContent = `Olá, ${currentUser.name}`;
        if (emailEl) emailEl.textContent = currentUser.email;

        // Toggle admin button visibility inside user drawer and set Role Badge
        const roleBadge = document.getElementById('user-role-badge');
        const adminEmails = ['borutofunk@gmail.com', 'admin@email.com', 'admin@urbanstyle.com', 'demo@email.com'];
        const isAdmin = currentUser.isAdmin === 1 || (currentUser.email && adminEmails.includes(currentUser.email.toLowerCase().trim()));
        
        if (adminBtn) {
            if (isAdmin) {
                adminBtn.style.display = 'block';
            } else {
                adminBtn.style.display = 'none';
            }
        }

        if (roleBadge) {
            if (isAdmin) {
                roleBadge.textContent = 'Administrador';
                roleBadge.style.background = 'rgba(239, 68, 68, 0.15)';
                roleBadge.style.color = '#F87171';
                roleBadge.style.borderColor = 'rgba(239, 68, 68, 0.3)';
            } else {
                roleBadge.textContent = 'Cliente';
                roleBadge.style.background = 'rgba(99, 102, 241, 0.15)';
                roleBadge.style.color = '#818CF8';
                roleBadge.style.borderColor = 'rgba(99, 102, 241, 0.3)';
            }
        }

        goBackToAccountMenu();
    } else {
        loggedOutView.classList.remove('hidden');
        loggedInView.classList.add('hidden');
        if (adminBtn) adminBtn.style.display = 'none';
        const lf = document.getElementById('login-form');
        const rf = document.getElementById('register-form');
        if (lf) lf.reset();
        if (rf) rf.reset();
        switchAuthTab('login');
    }
}

// Address Management
window.handleSaveAddress = async function(event) {
    event.preventDefault();
    if (!currentUser) return;

    const address = {
        userId: currentUser.id,
        cep: document.getElementById('addr-cep').value.trim(),
        street: document.getElementById('addr-street').value.trim(),
        number: document.getElementById('addr-number').value.trim(),
        complement: document.getElementById('addr-complement').value.trim(),
        neighborhood: document.getElementById('addr-neighborhood').value.trim(),
        city: document.getElementById('addr-city').value.trim(),
        uf: document.getElementById('addr-state').value.trim(),
        isPrincipal: 1
    };

    try {
        const existing = await db.addresses.where('userId').equals(currentUser.id).first();
        if (existing) {
            await db.addresses.update(existing.id, address);
        } else {
            await db.addresses.add(address);
        }
        showToast('Endereço salvo!');
        setTimeout(() => goBackToAccountMenu(), 800);
    } catch(e) { showToast('Erro ao salvar endereço.'); }
};

async function loadSavedAddress() {
    if (!currentUser) return;
    try {
        const address = await db.addresses.where('userId').equals(currentUser.id).first();
        if (address) {
            document.getElementById('addr-cep').value = address.cep || '';
            document.getElementById('addr-street').value = address.street || '';
            document.getElementById('addr-number').value = address.number || '';
            document.getElementById('addr-complement').value = address.complement || '';
            document.getElementById('addr-neighborhood').value = address.neighborhood || '';
            document.getElementById('addr-city').value = address.city || '';
            document.getElementById('addr-state').value = address.uf || address.state || '';
        } else {
            const form = document.getElementById('address-form');
            if (form) form.reset();
        }
    } catch(e) {}
}

window.autofillAddress = function(cep) {
    cep = (cep || '').replace(/\D/g, '');
    if (cep.length !== 8) return;
    showToast('Buscando CEP...');
    fetch(`https://viacep.com.br/ws/${cep}/json/`)
        .then(r => r.json())
        .then(data => {
            if (data.erro) { showToast('CEP não encontrado.'); return; }
            document.getElementById('addr-street').value = data.logradouro || '';
            document.getElementById('addr-neighborhood').value = data.bairro || '';
            document.getElementById('addr-city').value = data.localidade || '';
            document.getElementById('addr-state').value = data.uf || '';
            document.getElementById('addr-number').focus();
            showToast('Endereço preenchido!');
        })
        .catch(() => showToast('Erro de rede.'));
};

// Orders Display
async function renderOrders() {
    if (!currentUser) return;
    const container = document.getElementById('orders-list-container');
    if (!container) return;

    try {
        let orders = await db.orders.where('userId').equals(currentUser.id).reverse().sortBy('createdAt');

        if (orders.length === 0) {
            container.innerHTML = `
                <div class="empty-orders">
                    <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                        <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path>
                    </svg>
                    <p>Você ainda não fez nenhum pedido.</p>
                    <a href="#loja" class="btn btn-dark btn-sm" onclick="toggleUserDrawer(false)">Ir para a Loja</a>
                </div>
            `;
            return;
        }

        const statusMap = {
            'recebido': { step: 0, width: '0%', text: 'Pedido Recebido', desc: 'Aguardando confirmação de pagamento.' },
            'processando': { step: 1, width: '33%', text: 'Em Processamento', desc: 'Pagamento confirmado, preparando o envio.' },
            'enviado': { step: 2, width: '66%', text: 'Enviado', desc: 'Pacote em trânsito com a transportadora.' },
            'entregue': { step: 3, width: '100%', text: 'Entregue', desc: 'Pedido entregue com sucesso!' }
        };

        container.innerHTML = orders.map(order => {
            const currentStatus = statusMap[order.status] || statusMap['recebido'];
            const steps = ['recebido', 'processando', 'enviado', 'entregue'];
            const stepperHtml = steps.map((s, idx) => {
                let cls = 'step-node';
                let icon = idx < currentStatus.step ? 'check' : idx === currentStatus.step ? (order.status === 'entregue' ? 'check' : 'package') : 'circle';
                if (idx < currentStatus.step || (idx === currentStatus.step && order.status === 'entregue')) cls += ' completed';
                else if (idx === currentStatus.step) cls += ' active';
                let svgContent = '';
                if (icon === 'check') svgContent = `<polyline points="20 6 9 17 4 12"></polyline>`;
                else if (icon === 'package') svgContent = `<path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path>`;
                else svgContent = `<circle cx="12" cy="12" r="10"></circle>`;
                return `<div class="${cls}"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">${svgContent}</svg></div>`;
            }).join('');

            const orderDate = new Date(order.createdAt).toLocaleDateString('pt-BR');
            const items = JSON.parse(order.items || '[]');
            const itemsHtml = items.map(i => {
                return `
                    <div style="display: flex; align-items: center; justify-content: space-between; gap: 0.75rem; background: rgba(30, 41, 59, 0.4); border: 1px solid rgba(51, 65, 85, 0.4); border-radius: 8px; padding: 0.6rem; margin-bottom: 0.5rem;">
                        <div style="display: flex; align-items: center; gap: 0.6rem; flex: 1; min-width: 0;">
                            <img src="${i.image || 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?q=80&w=100'}" alt="${i.name}" style="width: 36px; height: 36px; object-fit: cover; border-radius: 4px; border: 1px solid rgba(255,255,255,0.1); background: #111;">
                            <div style="min-width: 0; flex: 1;">
                                <div style="font-size: 0.78rem; font-weight: 600; color: #F8FAFC; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;" title="${i.name}">${i.name}</div>
                                <div style="font-size: 0.68rem; color: #94A3B8;">Qtd: ${i.quantity} | Tam: ${i.size || 'U'} | Cor: ${i.color || 'Padrão'}</div>
                            </div>
                        </div>
                        <button onclick="openWriteReviewModal(${i.id}, '${i.name.replace(/'/g, "\\'")}')" style="background: rgba(99, 102, 241, 0.15); border: 1px solid rgba(99, 102, 241, 0.3); color: #818CF8; border-radius: 6px; padding: 0.3rem 0.6rem; font-size: 0.68rem; font-weight: 700; cursor: pointer; transition: all 0.2s; text-transform: uppercase; letter-spacing: 0.02em; display: flex; align-items: center; gap: 0.25rem; white-space: nowrap;" onmouseover="this.style.background='rgba(99,102,241,0.3)'; this.style.color='#F8FAFC';" onmouseout="this.style.background='rgba(99,102,241,0.15)'; this.style.color='#818CF8';">
                            <i data-lucide="star" style="width: 10px; height: 10px; fill: currentColor;"></i> Avaliar
                        </button>
                    </div>
                `;
            }).join('');

            return `
                <div class="order-card">
                    <div class="order-card-header">
                        <span class="order-id">Pedido ${order.orderId}</span>
                        <span class="order-date">${orderDate}</span>
                    </div>
                    <div class="order-items" style="display: flex; flex-direction: column; gap: 0.25rem; margin: 0.75rem 0;">${itemsHtml}</div>
                    <div class="order-total-row">
                        <span>Total:</span>
                        <span>R$ ${order.total.toFixed(2).replace('.', ',')}</span>
                    </div>
                    <div class="order-tracking-title">Status do Envio</div>
                    <div class="stepper-container">
                        <div class="stepper">
                            <div class="stepper-progress" style="width: ${currentStatus.width}"></div>
                            ${stepperHtml}
                        </div>
                        <div class="stepper-labels">
                            <span class="${currentStatus.step >= 0 ? 'active' : ''}">Recebido</span>
                            <span class="${currentStatus.step >= 1 ? 'active' : ''}">Preparo</span>
                            <span class="${currentStatus.step >= 2 ? 'active' : ''}">Trânsito</span>
                            <span class="${currentStatus.step >= 3 ? 'active' : ''}">Entregue</span>
                        </div>
                    </div>
                    <div class="tracking-info-box">
                        <div class="tracking-status-desc">${currentStatus.text}</div>
                        <div>${currentStatus.desc}</div>
                        <div style="margin-top:0.5rem;font-size:0.75rem;border-top:1px solid rgba(0,0,0,0.05);padding-top:0.5rem">
                            <strong>Transportadora:</strong> ${order.carrier || 'Loggi'}<br>
                            <strong>Rastreio:</strong> ${order.trackingCode}
                        </div>
                    </div>
                </div>
            `;
        }).join('');
    } catch(e) { container.innerHTML = '<p>Erro ao carregar pedidos.</p>'; }
}

// Admin Authentication & Navigation Functions
window.openAdminPanelDirectly = function() {
    if (currentUser) {
        const adminEmails = ['borutofunk@gmail.com', 'admin@email.com', 'admin@urbanstyle.com', 'demo@email.com'];
        if (currentUser.isAdmin === 1 || (currentUser.email && adminEmails.includes(currentUser.email.toLowerCase().trim()))) {
            window.open('admin.html', '_blank');
        } else {
            showToast('Acesso negado: apenas administradores.');
        }
    } else {
        showToast('Faça login com uma conta de administrador.');
    }
};

// ============================================================
// Review Modal and Interactions Management
// ============================================================
window.openWriteReviewModal = function(productId, productName) {
    const modal = document.getElementById('review-modal');
    const nameEl = document.getElementById('review-modal-product-name');
    const idInput = document.getElementById('review-product-id');
    const commentInput = document.getElementById('review-comment');
    
    if (!modal || !nameEl || !idInput) return;
    
    idInput.value = productId;
    nameEl.textContent = productName;
    if (commentInput) commentInput.value = '';
    
    // Set default star rating to 5
    setReviewRating(5);
    
    // Display modal
    modal.style.display = 'flex';
};

window.closeReviewModal = function() {
    const modal = document.getElementById('review-modal');
    if (modal) modal.style.display = 'none';
};

window.setReviewRating = function(rating) {
    const valInput = document.getElementById('review-rating-value');
    if (valInput) valInput.value = rating;
    
    const starBtns = document.querySelectorAll('.review-star-btn');
    starBtns.forEach((btn, idx) => {
        const starIcon = btn.querySelector('i');
        if (idx < rating) {
            btn.style.color = '#F59E0B';
            if (starIcon) starIcon.style.fill = '#F59E0B';
        } else {
            btn.style.color = '#475569';
            if (starIcon) starIcon.style.fill = 'none';
        }
    });
};

window.submitProductReview = async function(event) {
    event.preventDefault();
    if (!currentUser || !currentUser.email) {
        showToast('Você precisa estar logado para avaliar.');
        return;
    }
    
    const productId = parseInt(document.getElementById('review-product-id').value);
    const productName = document.getElementById('review-modal-product-name').textContent;
    const rating = parseInt(document.getElementById('review-rating-value').value);
    const comment = document.getElementById('review-comment').value.trim();
    
    if (!comment) {
        showToast('Por favor, escreva um comentário.');
        return;
    }
    
    try {
        await db.reviews.add({
            userId: currentUser.id || 0,
            userEmail: currentUser.email,
            productId: productId,
            productName: productName,
            rating: rating,
            comment: comment,
            createdAt: new Date().toISOString()
        });
        
        showToast('Sua avaliação foi enviada com sucesso!');
        closeReviewModal();
        
        // Refresh products list to recalculate dynamic ratings
        await loadProductsFromDB();
        renderProducts();
        
        // Refresh user profile reviews tab
        renderMyReviews();

        // If product reviews list modal is open, refresh it as well
        const listModal = document.getElementById('product-reviews-list-modal');
        if (listModal && listModal.style.display === 'flex') {
            await window.openProductReviews(productId);
        }
    } catch (e) {
        console.error('Error saving review:', e);
        showToast('Erro ao enviar avaliação.');
    }
};

// ============================================================
// Product Reviews List Modal & Interactions
// ============================================================
window.activeProductForReviewId = null;
window.activeProductForReviewName = "";

window.openProductReviews = async function(productId) {
    const listModal = document.getElementById('product-reviews-list-modal');
    if (!listModal) return;

    const product = PRODUCTS.find(p => p.id === productId);
    if (!product) {
        showToast('Produto não encontrado.');
        return;
    }

    window.activeProductForReviewId = productId;
    window.activeProductForReviewName = product.name;

    // Set modal headers
    const imgEl = document.getElementById('reviews-modal-product-img');
    const catEl = document.getElementById('reviews-modal-product-category');
    const nameEl = document.getElementById('reviews-modal-product-name');
    const avgBadge = document.getElementById('reviews-modal-avg-badge');
    const avgStarsContainer = document.getElementById('reviews-modal-avg-stars');
    const countEl = document.getElementById('reviews-modal-count');

    if (imgEl) imgEl.src = product.image;
    if (catEl) catEl.textContent = product.categoryLabel || product.category;
    if (nameEl) {
        nameEl.textContent = product.name;
        nameEl.title = product.name;
    }

    // Fetch reviews from DB
    let pReviews = [];
    if (db && db.reviews) {
        try {
            pReviews = await db.reviews.where('productId').equals(productId).toArray();
        } catch (err) {
            console.error('Error fetching reviews:', err);
        }
    }

    const count = pReviews.length;
    let avg = product.rating || 5;
    if (count > 0) {
        const totalRating = pReviews.reduce((sum, r) => sum + r.rating, 0);
        avg = totalRating / count;
    }

    if (avgBadge) avgBadge.textContent = avg.toFixed(1);
    if (countEl) countEl.textContent = `(${count} ${count === 1 ? 'avaliação' : 'avaliações'})`;

    // Render stars
    if (avgStarsContainer) {
        avgStarsContainer.innerHTML = Array(5).fill(0).map((_, idx) => `
            <svg class="star ${idx < Math.round(avg) ? 'filled' : ''}" width="16" height="16" viewBox="0 0 24 24" fill="currentColor" style="color: ${idx < Math.round(avg) ? '#F59E0B' : '#475569'}; margin-right: 2px;">
                <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
            </svg>
        `).join('');
    }

    // Stars breakdown distribution
    const breakdownContainer = document.getElementById('reviews-stars-breakdown');
    if (breakdownContainer) {
        let linesHtml = '';
        for (let star = 5; star >= 1; star--) {
            const starCount = pReviews.filter(r => r.rating === star).length;
            const percentage = count > 0 ? (starCount / count) * 100 : 0;
            linesHtml += `
                <div style="display: flex; align-items: center; gap: 0.5rem; font-size: 0.75rem; color: #94A3B8;">
                    <span style="width: 55px; text-align: right; white-space: nowrap;">${star} estrelas</span>
                    <div style="flex: 1; background: #1F2937; height: 6px; border-radius: 3px; overflow: hidden;">
                        <div style="width: ${percentage}%; background: #F59E0B; height: 100%; border-radius: 3px; transition: width 0.3s ease;"></div>
                    </div>
                    <span style="width: 25px; text-align: left;">${starCount}</span>
                </div>
            `;
        }
        breakdownContainer.innerHTML = linesHtml;
    }

    // List of reviews
    const listWrapper = document.getElementById('reviews-modal-list-wrapper');
    if (listWrapper) {
        if (pReviews.length === 0) {
            listWrapper.innerHTML = `
                <div style="display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; padding: 2rem 1rem; color: #64748B; gap: 0.5rem;">
                    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" style="color: #475569;">
                        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
                    </svg>
                    <p style="font-size: 0.82rem; margin: 0; font-weight: 500; color: #94A3B8;">Ainda não há avaliações para este produto.</p>
                    <p style="font-size: 0.72rem; margin: 0; color: #64748B;">Seja o primeiro a contar o que achou!</p>
                </div>
            `;
        } else {
            // Sort reviews descending by date
            pReviews.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
            listWrapper.innerHTML = pReviews.map(rev => {
                const revStars = Array(5).fill(0).map((_, idx) => `
                    <svg class="star ${idx < rev.rating ? 'filled' : ''}" width="12" height="12" viewBox="0 0 24 24" fill="currentColor" style="color: ${idx < rev.rating ? '#F59E0B' : '#475569'}; margin-right: 1px;">
                        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
                    </svg>
                `).join('');

                const dateStr = rev.createdAt ? new Date(rev.createdAt).toLocaleDateString('pt-BR') : '—';
                const displayEmail = rev.userEmail ? rev.userEmail.split('@')[0] + '@***' : 'Anônimo';

                return `
                    <div style="background: #111827; border: 1px solid #1E293B; border-radius: 8px; padding: 0.75rem; display: flex; flex-direction: column; gap: 0.35rem;">
                        <div style="display: flex; justify-content: space-between; align-items: center;">
                            <span style="font-size: 0.75rem; font-weight: 600; color: #F8FAFC;">${displayEmail}</span>
                            <span style="font-size: 0.68rem; color: #64748B;">${dateStr}</span>
                        </div>
                        <div style="display: flex; gap: 0.1rem;">${revStars}</div>
                        <p style="font-size: 0.78rem; color: #D1D5DB; margin: 0.2rem 0 0 0; line-height: 1.4; word-break: break-word;">${rev.comment}</p>
                    </div>
                `;
            }).join('');
        }
    }

    listModal.style.display = 'flex';
};

window.closeProductReviewsModal = function() {
    const listModal = document.getElementById('product-reviews-list-modal');
    if (listModal) listModal.style.display = 'none';
};

window.openWriteReviewFromProductModal = function() {
    if (!currentUser || !currentUser.email) {
        showToast('Você precisa estar logado para avaliar este produto.');
        return;
    }
    if (!window.activeProductForReviewId) {
        showToast('Nenhum produto selecionado.');
        return;
    }
    
    // Close the list modal first for a clean flow
    closeProductReviewsModal();
    openWriteReviewModal(window.activeProductForReviewId, window.activeProductForReviewName);
};
