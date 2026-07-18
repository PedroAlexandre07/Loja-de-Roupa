// ============================================================
// Urban Style — Database Layer (Dexie.js / IndexedDB)
// ============================================================

let db;
if (typeof Dexie !== 'undefined') {
    db = new Dexie('UrbanStyleDB');
    db.version(2).stores({
        users:      '++id, email, createdAt',
        addresses:  '++id, userId',
        products:   '++id, category, name, active',
        orders:     '++id, orderId, userId, userEmail, status, createdAt',
        orderItems: '++id, orderId, productId',
        newsletter: '++id, email',
        settings:   '++id, key',
        reviews:    '++id, userId, userEmail, productId, productName, rating, comment, createdAt'
    });
} else {
    console.warn('⚠️ Dexie.js is not loaded. Falling back to mock database layer.');
    const createMockCollection = () => {
        const store = [];
        return {
            toArray: async () => [...store],
            where: (key) => ({
                equals: (val) => ({
                    toArray: async () => store.filter(item => item[key] == val),
                    first: async () => store.find(item => item[key] == val)
                }),
                anyOf: (arr) => ({
                    toArray: async () => store.filter(item => arr.includes(item[key]))
                })
            }),
            add: async (item) => {
                const id = store.length + 1;
                const newItem = { id, ...item };
                store.push(newItem);
                return id;
            },
            bulkAdd: async (items) => {
                items.forEach(item => {
                    const id = store.length + 1;
                    store.push({ id, ...item });
                });
                return items.length;
            },
            update: async (id, changes) => {
                const idx = store.findIndex(item => item.id == id);
                if (idx !== -1) {
                    store[idx] = { ...store[idx], ...changes };
                    return 1;
                }
                return 0;
            },
            delete: async (id) => {
                const idx = store.findIndex(item => item.id == id);
                if (idx !== -1) {
                    store.splice(idx, 1);
                    return 1;
                }
                return 0;
            },
            count: async () => store.length,
            first: async () => store[0] || null,
            reverse: () => ({
                sortBy: async (key) => [...store].sort((a,b) => b[key] > a[key] ? 1 : -1)
            })
        };
    };

    db = {
        users: createMockCollection(),
        addresses: createMockCollection(),
        products: createMockCollection(),
        orders: createMockCollection(),
        orderItems: createMockCollection(),
        newsletter: createMockCollection(),
        settings: createMockCollection(),
        reviews: createMockCollection()
    };
}

// Expose globally
window.db = db;

// ============================================================
// Initialize DB — Seed data if empty
// ============================================================
window.initDB = async function() {
    try {
        // Seed default settings
        const settingsCount = await db.settings.count();
        if (settingsCount === 0) {
            await db.settings.bulkAdd([
                { key: 'storeName',           value: 'Urban Style' },
                { key: 'pixKey',              value: '' },
                { key: 'pixKeyType',          value: 'CPF' },
                { key: 'freeShippingAbove',   value: '299.90' },
                { key: 'shippingPAC',         value: '19.90' },
                { key: 'shippingSEDEX',       value: '34.90' },
                { key: 'adminPassword',       value: 'admin123' },
                { key: 'whatsapp',            value: '' },
                { key: 'instagram',           value: '@urbanstyle' },
                { key: 'address',             value: 'Av. Paulista, 1000 - São Paulo, SP' }
            ]);
        }

        // Seed sample products if none exist
        const productsCount = await db.products.count();
        if (productsCount === 0) {
            const sampleProducts = [
                {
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
                    sizes: JSON.stringify(['P', 'M', 'G', 'GG']),
                    colors: JSON.stringify([
                        { name: 'Bege', code: '#E6DFD3' },
                        { name: 'Preto', code: '#111111' },
                        { name: 'Branco', code: '#FFFFFF' }
                    ]),
                    stock: JSON.stringify({
                        P:  { Bege: 15, Preto: 10, Branco: 12 },
                        M:  { Bege: 20, Preto: 15, Branco: 18 },
                        G:  { Bege: 12, Preto: 8,  Branco: 10 },
                        GG: { Bege: 5,  Preto: 4,  Branco: 6  }
                    }),
                    createdAt: new Date().toISOString()
                },
                {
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
                    sizes: JSON.stringify(['P', 'M', 'G', 'GG']),
                    colors: JSON.stringify([
                        { name: 'Cinza', code: '#A9A9A9' },
                        { name: 'Preto', code: '#111111' }
                    ]),
                    stock: JSON.stringify({
                        P:  { Cinza: 8,  Preto: 6  },
                        M:  { Cinza: 12, Preto: 10 },
                        G:  { Cinza: 7,  Preto: 5  },
                        GG: { Cinza: 3,  Preto: 2  }
                    }),
                    createdAt: new Date().toISOString()
                },
                {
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
                    sizes: JSON.stringify(['38', '40', '42', '44']),
                    colors: JSON.stringify([
                        { name: 'Bege', code: '#D8C3A5' },
                        { name: 'Preto', code: '#111111' }
                    ]),
                    stock: JSON.stringify({
                        '38': { Bege: 10, Preto: 8  },
                        '40': { Bege: 14, Preto: 12 },
                        '42': { Bege: 9,  Preto: 7  },
                        '44': { Bege: 5,  Preto: 3  }
                    }),
                    createdAt: new Date().toISOString()
                },
                {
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
                    sizes: JSON.stringify(['P', 'M', 'G']),
                    colors: JSON.stringify([
                        { name: 'Preto', code: '#111111' },
                        { name: 'Cinza Claro', code: '#E5E5E5' }
                    ]),
                    stock: JSON.stringify({
                        P: { Preto: 6,  'Cinza Claro': 4  },
                        M: { Preto: 10, 'Cinza Claro': 7  },
                        G: { Preto: 5,  'Cinza Claro': 3  }
                    }),
                    createdAt: new Date().toISOString()
                },
                {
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
                    sizes: JSON.stringify(['P', 'M', 'G', 'GG']),
                    colors: JSON.stringify([
                        { name: 'Preto', code: '#111111' },
                        { name: 'Cinza', code: '#808080' }
                    ]),
                    stock: JSON.stringify({
                        P:  { Preto: 15, Cinza: 10 },
                        M:  { Preto: 20, Cinza: 15 },
                        G:  { Preto: 12, Cinza: 8  },
                        GG: { Preto: 6,  Cinza: 4  }
                    }),
                    createdAt: new Date().toISOString()
                },
                {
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
                    sizes: JSON.stringify(['38', '39', '40', '41', '42', '43']),
                    colors: JSON.stringify([
                        { name: 'Branco', code: '#FFFFFF' },
                        { name: 'Preto', code: '#111111' }
                    ]),
                    stock: JSON.stringify({
                        '38': { Branco: 4,  Preto: 3  },
                        '39': { Branco: 6,  Preto: 5  },
                        '40': { Branco: 8,  Preto: 7  },
                        '41': { Branco: 7,  Preto: 6  },
                        '42': { Branco: 5,  Preto: 4  },
                        '43': { Branco: 3,  Preto: 2  }
                    }),
                    createdAt: new Date().toISOString()
                },
                {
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
                    sizes: JSON.stringify(['Único']),
                    colors: JSON.stringify([
                        { name: 'Preto', code: '#111111' },
                        { name: 'Bege', code: '#D2B48C' }
                    ]),
                    stock: JSON.stringify({
                        'Único': { Preto: 25, Bege: 18 }
                    }),
                    createdAt: new Date().toISOString()
                },
                {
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
                    sizes: JSON.stringify(['M', 'G', 'GG']),
                    colors: JSON.stringify([
                        { name: 'Preto', code: '#111111' },
                        { name: 'Cinza Escuro', code: '#333333' }
                    ]),
                    stock: JSON.stringify({
                        M:  { Preto: 5,  'Cinza Escuro': 4  },
                        G:  { Preto: 8,  'Cinza Escuro': 6  },
                        GG: { Preto: 3,  'Cinza Escuro': 2  }
                    }),
                    createdAt: new Date().toISOString()
                }
            ];

            await db.products.bulkAdd(sampleProducts);
        }

        // Seed and ensure admin user exists with password 'admin123' and admin permissions
        try {
            const adminEmail1 = 'borutofunk@gmail.com';
            const adminEmail2 = 'admin@urbanstyle.com';
            const fallbackAdmins = ['admin@email.com', 'demo@email.com'];
            
            const user1 = await db.users.where('email').equals(adminEmail1).first();
            if (!user1) {
                await db.users.add({
                    name: 'Admin Principal',
                    email: adminEmail1,
                    phone: '11999999999',
                    password: 'admin123',
                    isAdmin: 1,
                    createdAt: new Date().toISOString()
                });
            } else {
                await db.users.update(user1.id, { password: 'admin123', isAdmin: 1 });
            }

            const user2 = await db.users.where('email').equals(adminEmail2).first();
            if (!user2) {
                await db.users.add({
                    name: 'Admin',
                    email: adminEmail2,
                    phone: '11988888888',
                    password: 'admin123',
                    isAdmin: 1,
                    createdAt: new Date().toISOString()
                });
            } else {
                await db.users.update(user2.id, { password: 'admin123', isAdmin: 1 });
            }

            // Ensure other hardcoded fallback admin accounts also have isAdmin flag set if they exist in DB
            for (const email of fallbackAdmins) {
                const existing = await db.users.where('email').equals(email).first();
                if (existing) {
                    await db.users.update(existing.id, { isAdmin: 1 });
                }
            }
        } catch(e) {
            console.error('Error seeding admin users:', e);
        }

        // Seed some sample reviews for demonstration
        try {
            const reviewsCount = await db.reviews.count();
            if (reviewsCount === 0) {
                await db.reviews.bulkAdd([
                    {
                        userEmail: 'borutofunk@gmail.com',
                        productId: 1,
                        productName: 'Camiseta Premium Oversized',
                        rating: 5,
                        comment: 'A qualidade do tecido é surreal, caimento perfeito oversized. Comprarei mais vezes!',
                        createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString()
                    },
                    {
                        userEmail: 'borutofunk@gmail.com',
                        productId: 3,
                        productName: 'Tênis Urban Element',
                        rating: 4,
                        comment: 'Muito confortável para o dia a dia. Chegou bem embalado e super rápido.',
                        createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
                    }
                ]);
            }
        } catch(e) {
            console.error('Error seeding reviews:', e);
        }

        console.log('✅ Urban Style DB initialized.');
    } catch(e) {
        console.error('DB init error:', e);
    }
};
