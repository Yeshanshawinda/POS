const Dashboard = {
    async render(container) {
        const lastBackup = localStorage.getItem('aplus_last_backup');
        const showBackupWarning = !lastBackup || (Date.now() - parseInt(lastBackup)) > (24 * 60 * 60 * 1000);

        container.innerHTML = `
            ${showBackupWarning ? `
            <div class="mb-6 p-4 bg-orange-50 border-l-4 border-orange-500 text-orange-700 rounded-r-xl flex justify-between items-center shadow-sm animate-bounce-subtle">
                <div class="flex items-center space-x-3">
                    <i class="fa-solid fa-triangle-exclamation text-xl"></i>
                    <div>
                        <p class="font-bold">Security Alert: Backup Required!</p>
                        <p class="text-sm">You haven't backed up your data recently. Please download a backup to stay safe.</p>
                    </div>
                </div>
                <button onclick="app.backupData()" class="bg-orange-600 text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-orange-700 transition-colors">Backup Now</button>
            </div>
            ` : ''}

            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <!-- Total Revenue Today -->
                <div class="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 relative overflow-hidden group hover:shadow-md transition-all">
                    <div class="absolute right-0 top-0 h-24 w-24 bg-brand-50 rounded-bl-full -mr-4 -mt-4 transition-transform group-hover:scale-110"></div>
                    <div class="relative z-10">
                        <p class="text-sm font-medium text-gray-500 mb-1">Total Revenue Today</p>
                        <h3 class="text-3xl font-bold text-gray-800" id="dash-revenue">loading...</h3>
                    </div>
                    <div class="mt-4 flex items-center text-sm text-green-500 font-medium">
                        <i class="fa-solid fa-arrow-trend-up mr-1"></i>
                        <span>+12% from yesterday</span>
                    </div>
                </div>

                <!-- Total Transactions -->
                <div class="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 relative overflow-hidden group hover:shadow-md transition-all">
                    <div class="absolute right-0 top-0 h-24 w-24 bg-blue-50 rounded-bl-full -mr-4 -mt-4 transition-transform group-hover:scale-110"></div>
                    <div class="relative z-10">
                        <p class="text-sm font-medium text-gray-500 mb-1">Total Transactions</p>
                        <h3 class="text-3xl font-bold text-gray-800" id="dash-transactions">loading...</h3>
                    </div>
                     <div class="mt-4 flex items-center text-sm text-gray-400">
                        <i class="fa-regular fa-clock mr-1"></i>
                        <span>Updated just now</span>
                    </div>
                </div>

                 <!-- Low Stock Items -->
                <div class="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 relative overflow-hidden group hover:shadow-md transition-all cursor-pointer" onclick="router.navigate('inventory')">
                    <div class="absolute right-0 top-0 h-24 w-24 bg-orange-50 rounded-bl-full -mr-4 -mt-4 transition-transform group-hover:scale-110"></div>
                    <div class="relative z-10">
                        <p class="text-sm font-medium text-gray-500 mb-1">Low Stock Alerts</p>
                        <h3 class="text-3xl font-bold text-orange-600" id="dash-lowstock">loading...</h3>
                    </div>
                    <div class="mt-4 flex items-center text-sm text-orange-500 font-medium">
                        <i class="fa-solid fa-triangle-exclamation mr-1"></i>
                        <span>Needs attention</span>
                    </div>
                </div>

                 <!-- Total Products -->
                <div class="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 relative overflow-hidden group hover:shadow-md transition-all">
                    <div class="absolute right-0 top-0 h-24 w-24 bg-purple-50 rounded-bl-full -mr-4 -mt-4 transition-transform group-hover:scale-110"></div>
                    <div class="relative z-10">
                        <p class="text-sm font-medium text-gray-500 mb-1">Active Products</p>
                        <h3 class="text-3xl font-bold text-gray-800" id="dash-products">loading...</h3>
                    </div>
                    <div class="mt-4 flex items-center text-sm text-purple-500 font-medium">
                        <i class="fa-solid fa-boxes-stacked mr-1"></i>
                        <span>In catalogue</span>
                    </div>
                </div>
            </div>

            <!-- Recent Transactions Table -->
            <div class="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                <div class="px-6 py-5 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                    <h3 class="font-bold text-gray-800">Recent Transactions</h3>
                    <button onclick="router.navigate('reports')" class="text-sm text-brand-600 font-medium hover:text-brand-700">View All</button>
                </div>
                <div class="overflow-x-auto">
                    <table class="w-full text-left text-sm text-gray-600">
                        <thead class="bg-gray-50 text-xs uppercase text-gray-500 font-medium">
                            <tr>
                                <th class="px-6 py-3">ID</th>
                                <th class="px-6 py-3">Time</th>
                                <th class="px-6 py-3">Items</th>
                                <th class="px-6 py-3 text-right">Total</th>
                            </tr>
                        </thead>
                        <tbody id="dash-recent-sales" class="divide-y divide-gray-100">
                            <tr><td colspan="4" class="px-6 py-4 text-center text-gray-400">Loading...</td></tr>
                        </tbody>
                    </table>
                </div>
            </div>
        `;

        await this.loadStats();
    },

    async loadStats() {
        const today = new Date().setHours(0, 0, 0, 0);

        // Parallel queries for speed
        const [productsCount, lowStockCount, todaysSales, allSales] = await Promise.all([
            window.db.products.count(),
            window.db.products.where('stockQty').below(5).count(),
            window.db.sales.where('timestamp').aboveOrEqual(today).toArray(),
            window.db.sales.reverse().limit(5).toArray()
        ]);

        const todaysRevenue = todaysSales.reduce((sum, sale) => sum + sale.totalAmount, 0);

        document.getElementById('dash-revenue').textContent = Utils.formatCurrency(todaysRevenue).replace('LKR', 'Rs.');
        document.getElementById('dash-transactions').textContent = todaysSales.length;
        document.getElementById('dash-lowstock').textContent = lowStockCount;
        document.getElementById('dash-products').textContent = productsCount;

        const salesTable = document.getElementById('dash-recent-sales');
        if (allSales.length === 0) {
            salesTable.innerHTML = `<tr><td colspan="4" class="px-6 py-4 text-center text-gray-400">No transactions recorded yet.</td></tr>`;
        } else {
            salesTable.innerHTML = allSales.map(sale => `
                <tr class="hover:bg-gray-50 transition-colors">
                    <td class="px-6 py-4 font-medium text-gray-900">#${sale.id}</td>
                    <td class="px-6 py-4 text-gray-500">${new Date(sale.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</td>
                    <td class="px-6 py-4 text-gray-500">${sale.items ? sale.items.length : 0} items</td>
                    <td class="px-6 py-4 text-right font-bold text-gray-800">${Utils.formatCurrency(sale.totalAmount)}</td>
                </tr>
            `).join('');
        }
    }
};
