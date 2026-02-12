const Suppliers = {
    async render(container) {
        container.innerHTML = `
            <div class="bg-white rounded-2xl shadow-sm border border-gray-100 flex flex-col h-[calc(100vh-140px)]">
                <div class="px-8 py-6 border-b border-gray-100 flex justify-between items-center bg-gray-50/30">
                    <h2 class="text-xl font-bold text-gray-800">Supplier Directory</h2>
                    <button onclick="Suppliers.openModal()" class="bg-brand-600 hover:bg-brand-700 text-white px-5 py-2 rounded-xl shadow-lg transition-all text-sm font-semibold flex items-center gap-2">
                        <i class="fa-solid fa-plus"></i> Add Supplier
                    </button>
                </div>
                
                <div class="flex-1 overflow-auto">
                    <table class="w-full text-left">
                        <thead class="bg-gray-50 sticky top-0 z-10 shadow-sm border-b border-gray-100">
                           <tr class="text-xs font-semibold tracking-wide text-left text-gray-500 uppercase border-b border-gray-200 bg-gray-50">
                                <th class="px-8 py-4">Company Name</th>
                                <th class="px-8 py-4">Contact Person</th>
                                <th class="px-8 py-4">Phone / Contact</th>
                                <th class="px-8 py-4 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody id="supplier-list" class="divide-y divide-gray-100 bg-white">
                             <tr><td colspan="4" class="px-6 py-4 text-center">Loading...</td></tr>
                        </tbody>
                    </table>
                </div>
            </div>
        `;

        this.loadSuppliers();
    },

    async loadSuppliers() {
        const suppliers = await window.db.suppliers.toArray();
        const tbody = document.getElementById('supplier-list');

        if (suppliers.length === 0) {
            tbody.innerHTML = `<tr><td colspan="4" class="px-8 py-12 text-center text-gray-400 italic">No suppliers found.</td></tr>`;
            return;
        }

        tbody.innerHTML = suppliers.map(s => `
            <tr class="hover:bg-brand-50/30 transition-colors">
                <td class="px-8 py-4 font-bold text-gray-800">${s.company}</td>
                <td class="px-8 py-4 text-sm text-gray-600">${s.name}</td>
                <td class="px-8 py-4 text-sm text-gray-500 font-mono">${s.contact}</td>
                <td class="px-8 py-4 text-right space-x-2">
                    <button onclick="Suppliers.openModal(${s.id})" class="text-gray-400 hover:text-brand-600 text-sm p-1.5 hover:bg-brand-50 rounded-lg transition-colors"><i class="fa-solid fa-pen"></i></button>
                    <button onclick="Suppliers.deleteSupplier(${s.id})" class="text-gray-400 hover:text-red-500 text-sm p-1.5 hover:bg-red-50 rounded-lg transition-colors"><i class="fa-solid fa-trash"></i></button>
                </td>
            </tr>
        `).join('');
    },

    async openModal(id = null) {
        let supplier = { name: '', contact: '', company: '' };
        if (id) {
            supplier = await window.db.suppliers.get(id);
        }

        const modalContent = `
            <div class="px-8 py-6 border-b border-gray-100 flex justify-between items-center bg-gray-50">
                <h3 class="text-xl font-bold text-gray-800">${id ? 'Edit Supplier' : 'Add New Supplier'}</h3>
                 <button onclick="document.getElementById('modal-backdrop').classList.add('hidden')" class="text-gray-400 hover:text-gray-600 transition-colors">
                    <i class="fa-solid fa-times text-lg"></i>
                </button>
            </div>
            <form onsubmit="Suppliers.saveSupplier(event, ${id})" class="p-8 space-y-6">
                <div>
                    <label class="block text-sm font-medium text-gray-700 mb-2">Company Name</label>
                    <input type="text" name="company" value="${supplier.company}" required class="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-500 focus:bg-white transition-all text-sm shadow-sm" placeholder="e.g. PetWorld Ltd">
                </div>
                
                <div class="grid grid-cols-2 gap-6">
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">Contact Person</label>
                        <input type="text" name="name" value="${supplier.name}" required class="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-500 focus:bg-white transition-all text-sm shadow-sm">
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">Phone Number</label>
                        <input type="text" name="contact" value="${supplier.contact}" required class="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-500 focus:bg-white transition-all text-sm shadow-sm">
                    </div>
                </div>

                <div class="flex justify-end gap-3 pt-6 border-t border-gray-100">
                    <button type="button" onclick="document.getElementById('modal-backdrop').classList.add('hidden')" class="px-6 py-2.5 rounded-xl border border-gray-200 text-gray-600 font-medium hover:bg-gray-50 transition-colors">Cancel</button>
                    <button type="submit" class="px-6 py-2.5 rounded-xl bg-brand-600 text-white font-bold shadow-lg shadow-brand-500/30 hover:bg-brand-700 transition-all transform active:scale-[0.98]">Save Supplier</button>
                </div>
            </form>
        `;

        const modal = document.getElementById('modal-content');
        modal.innerHTML = modalContent;
        document.getElementById('modal-backdrop').classList.remove('hidden');
    },

    async saveSupplier(event, id) {
        event.preventDefault();
        const formData = new FormData(event.target);
        const data = {
            company: formData.get('company'),
            name: formData.get('name'),
            contact: formData.get('contact')
        };

        if (id) {
            await window.db.suppliers.update(id, data);
            Utils.showToast('Supplier updated successfully');
        } else {
            await window.db.suppliers.add(data);
            Utils.showToast('Supplier added successfully');
        }

        document.getElementById('modal-backdrop').classList.add('hidden');
        this.loadSuppliers();
    },

    async deleteSupplier(id) {
        if (confirm('Are you sure?')) {
            await window.db.suppliers.delete(id);
            Utils.showToast('Supplier deleted');
            this.loadSuppliers();
        }
    }
};
