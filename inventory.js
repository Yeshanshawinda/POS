const Inventory = {
    async render(container) {
        container.innerHTML = `
            <div class="bg-white rounded-2xl shadow-sm border border-gray-100 flex flex-col h-[calc(100vh-140px)]">
                <!-- Header -->
                <div class="px-8 py-6 border-b border-gray-100 flex justify-between items-center bg-gray-50/30">
                    <h2 class="text-xl font-bold text-gray-800">Product Inventory</h2>
                    <button onclick="Inventory.openModal()" class="bg-brand-600 hover:bg-brand-700 text-white px-5 py-2.5 rounded-xl shadow-lg hover:shadow-brand-500/30 transition-all text-sm font-semibold flex items-center gap-2">
                        <i class="fa-solid fa-plus"></i> Add Product
                    </button>
                </div>
                
                <!-- Table -->
                <div class="flex-1 overflow-auto">
                    <table class="w-full text-left border-collapse">
                        <thead class="bg-gray-50 sticky top-0 z-10 shadow-sm">
                            <tr>
                                <th class="px-8 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Product Name</th>
                                <th class="px-8 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Category</th>
                                <th class="px-8 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider text-right">Cost</th>
                                <th class="px-8 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider text-right">Price</th>
                                <th class="px-8 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider text-center">Stock</th>
                                <th class="px-8 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody id="inventory-list" class="divide-y divide-gray-100 bg-white text-sm text-gray-600">
                             <tr><td colspan="6" class="px-6 py-4 text-center">Loading...</td></tr>
                        </tbody>
                    </table>
                </div>
            </div>
        `;

        this.loadProducts();
    },

    async loadProducts() {
        const products = await window.db.products.toArray();
        const tbody = document.getElementById('inventory-list');

        if (products.length === 0) {
            tbody.innerHTML = `<tr><td colspan="6" class="px-8 py-12 text-center text-gray-400 italic">No products found. Add one to get started!</td></tr>`;
            return;
        }

        tbody.innerHTML = products.map(p => `
            <tr class="hover:bg-brand-50/30 transition-colors group">
                <td class="px-8 py-4 font-medium text-gray-900 group-hover:text-brand-700 transition-colors">
                    ${p.name}<br><span class="text-xs text-gray-400 font-normal">${p.barcode}</span>
                </td>
                <td class="px-8 py-4">
                    <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                        ${p.category}
                    </span>
                </td>
                <td class="px-8 py-4 text-right text-gray-500">${Utils.formatCurrency(p.costPrice)}</td>
                <td class="px-8 py-4 text-right font-medium text-gray-900">${Utils.formatCurrency(p.sellingPrice)}</td>
                <td class="px-8 py-4 text-center">
                    <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold ${p.stockQty < 5 ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'}">
                        ${p.stockQty}
                    </span>
                </td>
                <td class="px-8 py-4 text-right space-x-2">
                    <button onclick="Inventory.openModal(${p.id})" class="text-gray-400 hover:text-brand-600 transition-colors p-1.5 hover:bg-brand-50 rounded-lg">
                        <i class="fa-solid fa-pen"></i>
                    </button>
                    <button onclick="Inventory.deleteProduct(${p.id})" class="text-gray-400 hover:text-red-600 transition-colors p-1.5 hover:bg-red-50 rounded-lg">
                        <i class="fa-solid fa-trash"></i>
                    </button>
                </td>
            </tr>
        `).join('');
    },

    async openModal(id = null) {
        let product = { name: '', category: '', costPrice: '', sellingPrice: '', stockQty: '', barcode: '' };
        if (id) {
            product = await window.db.products.get(id);
        }

        const modalContent = `
            <div class="px-8 py-6 border-b border-gray-100 flex justify-between items-center bg-gray-50">
                <h3 class="text-xl font-bold text-gray-800">${id ? 'Edit Product' : 'Add New Product'}</h3>
                <button onclick="document.getElementById('modal-backdrop').classList.add('hidden')" class="text-gray-400 hover:text-gray-600 transition-colors">
                    <i class="fa-solid fa-times text-lg"></i>
                </button>
            </div>
            <form onsubmit="Inventory.saveProduct(event, ${id})" class="p-8 grid grid-cols-1 md:grid-cols-2 gap-6">
                <div class="col-span-2">
                    <label class="block text-sm font-medium text-gray-700 mb-2">Product Name</label>
                    <input type="text" name="name" value="${product.name}" required class="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-500 focus:bg-white transition-all text-sm shadow-sm" placeholder="e.g. Royal Canin Puppy Food">
                </div>
                
                <div>
                    <label class="block text-sm font-medium text-gray-700 mb-2">Category</label>
                    <input type="text" name="category" value="${product.category}" list="category-list" required class="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-500 focus:bg-white transition-all text-sm shadow-sm" placeholder="Select or type...">
                    <datalist id="category-list">
                        <option value="Food">
                        <option value="Toys">
                        <option value="Accessories">
                        <option value="Medicine">
                    </datalist>
                </div>

                <div>
                    <label class="block text-sm font-medium text-gray-700 mb-2">Barcode</label>
                    <div class="relative">
                        <input type="text" name="barcode" value="${product.barcode}" required class="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-500 focus:bg-white transition-all text-sm shadow-sm" placeholder="Scan or type...">
                        <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                            <i class="fa-solid fa-barcode"></i>
                        </div>
                    </div>
                </div>

                <div>
                    <label class="block text-sm font-medium text-gray-700 mb-2">Cost Price (Rs)</label>
                    <input type="number" name="costPrice" value="${product.costPrice}" step="0.01" required class="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-500 focus:bg-white transition-all text-sm shadow-sm">
                </div>

                <div>
                    <label class="block text-sm font-medium text-gray-700 mb-2">Selling Price (Rs)</label>
                    <input type="number" name="sellingPrice" value="${product.sellingPrice}" step="0.01" required class="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-500 focus:bg-white transition-all text-sm shadow-sm">
                </div>

                <div>
                    <label class="block text-sm font-medium text-gray-700 mb-2">Initial Stock</label>
                    <input type="number" name="stockQty" value="${product.stockQty}" required class="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-500 focus:bg-white transition-all text-sm shadow-sm">
                </div>

                <div class="col-span-2 flex justify-end gap-3 mt-4 pt-4 border-t border-gray-100">
                    <button type="button" onclick="document.getElementById('modal-backdrop').classList.add('hidden')" class="px-6 py-2.5 rounded-xl border border-gray-200 text-gray-600 font-medium hover:bg-gray-50 transition-colors">Cancel</button>
                    <button type="submit" class="px-6 py-2.5 rounded-xl bg-brand-600 text-white font-bold shadow-lg shadow-brand-500/30 hover:bg-brand-700 transition-all transform active:scale-[0.98]">Save Product</button>
                </div>
            </form>
        `;

        const modal = document.getElementById('modal-content');
        modal.innerHTML = modalContent;

        const backdrop = document.getElementById('modal-backdrop');
        backdrop.classList.remove('hidden');
        requestAnimationFrame(() => {
            backdrop.classList.add('modal-enter');
            backdrop.classList.remove('modal-leave');
        });
    },

    async saveProduct(event, id) {
        event.preventDefault();
        const formData = new FormData(event.target);
        const data = {
            name: formData.get('name'),
            category: formData.get('category'),
            barcode: formData.get('barcode'),
            costPrice: parseFloat(formData.get('costPrice')),
            sellingPrice: parseFloat(formData.get('sellingPrice')),
            stockQty: parseInt(formData.get('stockQty'))
        };

        if (id) {
            await window.db.products.update(id, data);
            Utils.showToast('Product updated successfully');
        } else {
            await window.db.products.add(data);
            Utils.showToast('Product added successfully');
        }

        document.getElementById('modal-backdrop').classList.add('hidden');
        this.loadProducts();
    },

    async deleteProduct(id) {
        if (confirm('Are you sure you want to delete this product?')) {
            await window.db.products.delete(id);
            Utils.showToast('Product deleted');
            this.loadProducts();
        }
    }
};
