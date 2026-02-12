const POS = {
    cart: [],

    async render(container) {
        container.innerHTML = `
            <div class="flex flex-col lg:flex-row h-[calc(100vh-140px)] gap-6 overflow-hidden">
                <!-- Left: Product Catalog -->
                <div class="flex-1 flex flex-col bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                    <!-- Search Bar -->
                    <div class="p-4 border-b border-gray-100 bg-gray-50/50 flex space-x-3">
                        <div class="relative flex-1 group">
                             <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <i class="fa-solid fa-search text-gray-400 group-focus-within:text-brand-500 transition-colors"></i>
                            </div>
                            <input type="text" id="pos-search" class="pl-10 pr-4 py-3 w-full bg-white border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all shadow-sm" placeholder="Search product by name or barcode (Alt+S)..." autofocus>
                        </div>
                        <select id="pos-category-filter" class="px-4 py-3 bg-white border border-gray-200 rounded-xl text-sm text-gray-600 focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all shadow-sm cursor-pointer hover:bg-gray-50">
                            <option value="">All Categories</option>
                            <!-- Optimized categorization -->
                        </select>
                    </div>
                    
                    <!-- Product Grid -->
                    <div id="pos-product-grid" class="flex-1 overflow-y-auto p-4 grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 content-start bg-slate-50/50">
                        <!-- Products injected here -->
                    </div>
                </div>

                <!-- Right: Cart & Checkout -->
                <div class="w-full lg:w-[400px] xl:w-[450px] flex flex-col bg-white rounded-2xl shadow-xl border border-gray-100 relative z-20">
                    <!-- Cart Header -->
                    <div class="p-5 border-b border-gray-100 bg-brand-600 text-white rounded-t-2xl flex justify-between items-center shadow-md">
                        <div class="flex items-center space-x-2">
                            <i class="fa-solid fa-cart-shopping text-brand-200"></i>
                            <h3 class="font-bold text-lg tracking-tight">Current Order</h3>
                        </div>
                        <button onclick="POS.clearCart()" class="text-xs bg-white/20 hover:bg-white/30 px-3 py-1.5 rounded-lg transition-colors font-medium border border-white/10">Clear Cart</button>
                    </div>

                    <!-- Cart Items -->
                    <div id="pos-cart-items" class="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50/30">
                        <div class="flex flex-col items-center justify-center h-full text-gray-400 space-y-3">
                            <div class="h-16 w-16 bg-gray-100 rounded-full flex items-center justify-center text-gray-300">
                                <i class="fa-solid fa-basket-shopping text-2xl"></i>
                            </div>
                            <p class="text-sm font-medium">Cart is empty</p>
                            <p class="text-xs">Scan barcode or select products</p>
                        </div>
                    </div>

                    <!-- Cart Summary -->
                    <div class="p-6 bg-white border-t border-gray-100 shadow-[0_-5px_20px_-5px_rgba(0,0,0,0.05)] z-20">
                        <div class="space-y-3 mb-6">
                            <div class="flex justify-between text-sm text-gray-500">
                                <span>Subtotal</span>
                                <span id="cart-subtotal" class="font-medium text-gray-700">Rs 0.00</span>
                            </div>
                            <div class="flex justify-between items-center text-sm text-gray-500">
                                <span>Discount</span>
                                <div class="flex items-center w-24">
                                     <input type="number" id="cart-discount" value="0" min="0" class="w-full text-right bg-gray-50 border border-gray-200 rounded-md px-2 py-1 text-xs focus:ring-1 focus:ring-brand-500 transition-all">
                                </div>
                            </div>
                            <div class="border-t border-dashed border-gray-200 pt-3 flex justify-between items-center">
                                <span class="font-bold text-gray-800 text-lg">Total</span>
                                <span id="cart-total" class="font-extrabold text-2xl text-brand-600">Rs 0.00</span>
                            </div>
                        </div>
                        
                        <button onclick="POS.checkout()" class="w-full py-4 bg-brand-600 hover:bg-brand-700 text-white rounded-xl shadow-lg hover:shadow-brand-500/30 transition-all transform active:scale-[0.98] font-bold text-lg flex items-center justify-center space-x-2 group">
                            <span>Complete Sale</span>
                            <i class="fa-solid fa-arrow-right group-hover:translate-x-1 transition-transform"></i>
                        </button>
                    </div>
                </div>
            </div>
            
            <!-- Hidden Receipt Template -->
            <div id="receipt-template" class="hidden"></div>
        `;

        this.attachEvents();
        this.loadProducts();
    },

    attachEvents() {
        // Search
        const searchInput = document.getElementById('pos-search');
        searchInput.addEventListener('input', Utils.debounce((e) => this.loadProducts(e.target.value), 300));

        // Category Filter
        const catSelect = document.getElementById('pos-category-filter');
        catSelect.addEventListener('change', (e) => this.loadProducts(searchInput.value, e.target.value));

        // Discount
        document.getElementById('cart-discount').addEventListener('input', () => this.updateCartSummary());
    },

    async loadProducts(query = '', category = '') {
        let products = await window.db.products.toArray();

        // Categorize for dropdown (only on first load ideally, but for now simple)
        if (document.getElementById('pos-category-filter').options.length <= 1) {
            const categories = [...new Set(products.map(p => p.category))];
            const select = document.getElementById('pos-category-filter');
            categories.forEach(c => {
                const opt = document.createElement('option');
                opt.value = c;
                opt.innerText = c;
                select.appendChild(opt);
            });
        }

        if (query) {
            const lowerQuery = query.toLowerCase();
            products = products.filter(p =>
                p.name.toLowerCase().includes(lowerQuery) ||
                p.barcode.includes(lowerQuery)
            );
        }

        if (category) {
            products = products.filter(p => p.category === category);
        }

        this.renderProductGrid(products);
    },

    renderProductGrid(products) {
        const grid = document.getElementById('pos-product-grid');
        grid.innerHTML = products.map(p => `
            <div onclick="POS.addToCart(${p.id})" class="bg-white p-4 rounded-xl shadow-sm border border-gray-100 hover:shadow-md hover:border-brand-200 cursor-pointer transition-all group flex flex-col h-full relative overflow-hidden">
                <div class="flex-1">
                    <div class="flex justify-between items-start mb-2">
                        <span class="px-2 py-0.5 bg-gray-100 text-gray-500 text-[10px] uppercase font-bold tracking-wider rounded-md text-xs">${p.category}</span>
                         ${p.stockQty < 5 ? '<span class="px-2 py-0.5 bg-red-100 text-red-600 text-[10px] font-bold rounded-md animate-pulse">LOW</span>' : ''}
                    </div>
                    <h4 class="font-bold text-slate-800 text-sm mb-1 leading-snug group-hover:text-brand-600 transition-colors line-clamp-2">${p.name}</h4>
                    <p class="text-xs text-gray-400 mb-3">${p.barcode}</p>
                </div>
                <div class="mt-auto flex justify-between items-end border-t border-gray-50 pt-3">
                    <span class="font-bold text-brand-600 text-lg">${Utils.formatCurrency(p.sellingPrice)}</span>
                    <button class="bg-brand-50 text-brand-600 hover:bg-brand-600 hover:text-white p-2 rounded-lg transition-colors shadow-sm">
                        <i class="fa-solid fa-plus text-xs"></i>
                    </button>
                </div>
                <!-- Stock Overlay -->
                <div class="absolute bottom-0 left-0 right-0 h-1 bg-gray-100">
                    <div class="h-full ${p.stockQty > 10 ? 'bg-green-500' : (p.stockQty > 0 ? 'bg-orange-500' : 'bg-red-500')}" style="width: ${Math.min(100, (p.stockQty / 20) * 100)}%"></div>
                </div>
            </div>
        `).join('');
    },

    async addToCart(productId) {
        const product = await window.db.products.get(productId);
        if (!product) return;

        if (product.stockQty <= 0) {
            Utils.showToast("Item is out of stock!", "error");
            return;
        }

        const existingItem = this.cart.find(item => item.id === productId);
        if (existingItem) {
            if (existingItem.qty >= product.stockQty) {
                Utils.showToast("Not enough stock!", "error");
                return;
            }
            existingItem.qty++;
        } else {
            this.cart.push({ ...product, qty: 1 });
        }

        this.renderCart();
    },

    removeFromCart(productId) {
        this.cart = this.cart.filter(item => item.id !== productId);
        this.renderCart();
    },

    updateQty(productId, delta) {
        const item = this.cart.find(i => i.id === productId);
        if (!item) return;

        const newQty = item.qty + delta;
        if (newQty > 0) {
            // Check stock
            window.db.products.get(productId).then(p => {
                if (newQty <= p.stockQty) {
                    item.qty = newQty;
                    this.renderCart();
                } else {
                    Utils.showToast("Max stock reached!", "error");
                }
            });
        }
    },

    renderCart() {
        const cartContainer = document.getElementById('pos-cart-items');
        if (this.cart.length === 0) {
            cartContainer.innerHTML = `
                <div class="flex flex-col items-center justify-center h-full text-gray-400 space-y-3">
                    <div class="h-16 w-16 bg-gray-100 rounded-full flex items-center justify-center text-gray-300">
                        <i class="fa-solid fa-basket-shopping text-2xl"></i>
                    </div>
                    <p class="text-sm font-medium">Cart is empty</p>
                    <p class="text-xs">Scan barcode or select products</p>
                </div>
             `;
        } else {
            cartContainer.innerHTML = this.cart.map(item => `
                <div class="bg-white p-3 rounded-xl border border-gray-200 shadow-sm flex items-center justify-between group hover:border-brand-200 transition-colors">
                    <div class="flex-1 min-w-0 pr-3">
                        <h5 class="text-sm font-bold text-gray-800 truncate">${item.name}</h5>
                        <p class="text-xs text-brand-600 font-medium">${Utils.formatCurrency(item.sellingPrice)}</p>
                    </div>
                    <div class="flex items-center space-x-3">
                        <div class="flex items-center bg-gray-50 rounded-lg border border-gray-200">
                             <button onclick="POS.updateQty(${item.id}, -1)" class="w-7 h-7 flex items-center justify-center text-gray-500 hover:text-brand-600 hover:bg-white rounded-l-lg transition-all">
                                <i class="fa-solid fa-minus text-[10px]"></i>
                            </button>
                            <span class="w-8 text-center text-sm font-bold text-gray-700">${item.qty}</span>
                            <button onclick="POS.updateQty(${item.id}, 1)" class="w-7 h-7 flex items-center justify-center text-gray-500 hover:text-brand-600 hover:bg-white rounded-r-lg transition-all">
                                <i class="fa-solid fa-plus text-[10px]"></i>
                            </button>
                        </div>
                        <button onclick="POS.removeFromCart(${item.id})" class="text-gray-300 hover:text-red-500 transition-colors p-1 opacity-0 group-hover:opacity-100">
                            <i class="fa-solid fa-trash text-sm"></i>
                        </button>
                    </div>
                </div>
            `).join('');
        }

        this.updateCartSummary();
    },

    updateCartSummary() {
        const subtotal = this.cart.reduce((sum, item) => sum + (item.sellingPrice * item.qty), 0);
        const discountInput = document.getElementById('cart-discount');
        const discount = parseFloat(discountInput ? discountInput.value : 0) || 0;
        const total = Math.max(0, subtotal - discount);

        document.getElementById('cart-subtotal').textContent = Utils.formatCurrency(subtotal);
        document.getElementById('cart-total').textContent = Utils.formatCurrency(total);
    },

    clearCart() {
        this.cart = [];
        this.renderCart();
    },

    async checkout() {
        if (this.cart.length === 0) {
            Utils.showToast("Cart is empty!", "error");
            return;
        }

        const subtotal = this.cart.reduce((sum, item) => sum + (item.sellingPrice * item.qty), 0);
        const discount = parseFloat(document.getElementById('cart-discount').value) || 0;
        const total = subtotal - discount;

        // Create transaction record
        const transaction = {
            timestamp: Date.now(),
            totalAmount: total,
            discount: discount,
            items: this.cart.map(i => ({
                id: i.id,
                name: i.name,
                qty: i.qty,
                price: i.sellingPrice,
                cost: i.costPrice // Store cost at time of sale for profit reporting
            }))
        };

        try {
            // Update stock and save transaction
            await window.db.transaction('rw', window.db.products, window.db.sales, async () => {
                for (const item of this.cart) {
                    const product = await window.db.products.get(item.id);
                    if (product.stockQty < item.qty) throw new Error(`Not enough stock for ${item.name}`);
                    await window.db.products.update(item.id, { stockQty: product.stockQty - item.qty });
                }

                await window.db.sales.add(transaction);
            });

            this.printReceipt(transaction);
            Utils.showToast("Sale completed successfully!", "success");
            this.clearCart();
            this.loadProducts(); // Update stock display

        } catch (err) {
            Utils.showToast(err.message, "error");
            console.error(err);
        }
    },

    printReceipt(transaction) {
        let itemsHtml = transaction.items.map(item => `
            <div class="item">
                <span>${item.name} x${item.qty}</span>
                <span>${Utils.formatCurrency(item.price * item.qty)}</span>
            </div>
        `).join('');

        const receiptHtml = `
            <div class="header">
                A+ PETS STORE<br>
                Colombo, Sri Lanka<br>
                Tel: 011-2345678
            </div>
            <div class="divider"></div>
            <div>Date: ${new Date(transaction.timestamp).toLocaleString()}</div>
            <div>Receipt #: ${transaction.id || 'PENDING'}</div>
            <div class="divider"></div>
            ${itemsHtml}
            <div class="divider"></div>
            <div class="item total">
                <span>TOTAL</span>
                <span>${Utils.formatCurrency(transaction.totalAmount)}</span>
            </div>
            <div class="item">
                <span>Discount</span>
                <span>-${Utils.formatCurrency(transaction.discount)}</span>
            </div>
            <div class="footer">
                Thank you for shopping with us!<br>
                No Returns provided.
            </div>
        `;

        Utils.printReceipt(receiptHtml);
    }
};
