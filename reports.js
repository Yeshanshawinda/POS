const Reports = {
    async render(container) {
        container.innerHTML = `
            <div class="space-y-8 h-[calc(100vh-140px)] overflow-y-auto pr-2">
                <!-- Summary Cards -->
                <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <div class="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 relative overflow-hidden group">
                        <div class="absolute right-0 top-0 h-24 w-24 bg-green-50 rounded-bl-full -mr-4 -mt-4 transition-transform group-hover:scale-110"></div>
                        <div class="relative z-10">
                            <p class="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Total Sales</p>
                            <h3 class="text-3xl font-extrabold text-gray-800" id="total-sales-value">Rs. 0.00</h3>
                        </div>
                    </div>
                    <div class="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 relative overflow-hidden group">
                        <div class="absolute right-0 top-0 h-24 w-24 bg-blue-50 rounded-bl-full -mr-4 -mt-4 transition-transform group-hover:scale-110"></div>
                        <div class="relative z-10">
                            <p class="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Total Orders</p>
                            <h3 class="text-3xl font-extrabold text-gray-800" id="total-orders-count">0</h3>
                        </div>
                    </div>
                    <div class="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 relative overflow-hidden group">
                         <div class="absolute right-0 top-0 h-24 w-24 bg-purple-50 rounded-bl-full -mr-4 -mt-4 transition-transform group-hover:scale-110"></div>
                        <div class="relative z-10">
                            <p class="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Items Sold</p>
                            <h3 class="text-3xl font-extrabold text-gray-800" id="total-items-sold">0</h3>
                        </div>
                    </div>
                    <div class="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 relative overflow-hidden group">
                         <div class="absolute right-0 top-0 h-24 w-24 bg-brand-50 rounded-bl-full -mr-4 -mt-4 transition-transform group-hover:scale-110"></div>
                        <div class="relative z-10">
                            <p class="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Estimated Profit</p>
                            <h3 class="text-3xl font-extrabold text-brand-600" id="total-profit-value">Rs. 0.00</h3>
                        </div>
                    </div>
                </div>

                <!-- Charts Section -->
                <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div class="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                        <h3 class="font-bold text-gray-800 mb-6 flex items-center gap-2">
                            <i class="fa-solid fa-chart-line text-brand-500"></i> Sales Volume (Last 7 Days)
                        </h3>
                        <div class="h-64">
                            <canvas id="salesChart"></canvas>
                        </div>
                    </div>
                    <div class="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                        <h3 class="font-bold text-gray-800 mb-6 flex items-center gap-2">
                            <i class="fa-solid fa-chart-pie text-brand-500"></i> Category Distribution
                        </h3>
                        <div class="h-64">
                            <canvas id="categoryChart"></canvas>
                        </div>
                    </div>
                </div>

                <!-- Sales Log -->
                <div class="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                    <div class="px-8 py-5 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                        <h3 class="font-bold text-gray-800">Transaction History</h3>
                        <div class="flex gap-2">
                            <button onclick="Reports.exportCSV()" class="text-xs bg-white border border-gray-200 px-3 py-1.5 rounded-lg font-medium text-gray-600 hover:bg-gray-50 transition-colors">Export CSV</button>
                        </div>
                    </div>
                    <div class="overflow-x-auto">
                        <table class="w-full text-left text-sm border-collapse">
                            <thead class="bg-gray-50 text-xs uppercase font-semibold text-gray-500">
                                <tr>
                                    <th class="px-8 py-4">Transaction ID</th>
                                    <th class="px-8 py-4">Date & Time</th>
                                    <th class="px-8 py-4">Items Sold</th>
                                    <th class="px-8 py-4">Discount</th>
                                    <th class="px-8 py-4 text-right">Final Amount</th>
                                </tr>
                            </thead>
                            <tbody id="reports-sales-log" class="divide-y divide-gray-100 bg-white">
                                <!-- Data injected here -->
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        `;

        await this.loadReportsData();
    },

    async loadReportsData() {
        const sales = await window.db.sales.reverse().toArray();
        const products = await window.db.products.toArray();

        // 1. Calculate General Stats
        let totalRevenue = 0;
        let totalProfit = 0;
        let totalItems = 0;

        sales.forEach(sale => {
            totalRevenue += sale.totalAmount;
            let saleCost = 0;
            sale.items.forEach(item => {
                totalItems += item.qty;
                // Use stored cost if available, otherwise estimate (70% of price)
                const itemCost = item.cost || (item.price * 0.7);
                saleCost += itemCost * item.qty;
            });
            totalProfit += (sale.totalAmount - saleCost);
        });

        document.getElementById('total-sales-value').textContent = Utils.formatCurrency(totalRevenue);
        document.getElementById('total-orders-count').textContent = sales.length;
        document.getElementById('total-items-sold').textContent = totalItems;
        document.getElementById('total-profit-value').textContent = Utils.formatCurrency(totalProfit);

        // 2. Render Sales Log
        const logBody = document.getElementById('reports-sales-log');
        if (sales.length === 0) {
            logBody.innerHTML = `<tr><td colspan="5" class="px-8 py-12 text-center text-gray-400 italic">No sales recorded yet.</td></tr>`;
        } else {
            logBody.innerHTML = sales.map(sale => `
                <tr class="hover:bg-brand-50/30 transition-colors">
                    <td class="px-8 py-4 font-bold text-gray-900">#${sale.id}</td>
                    <td class="px-8 py-4 text-gray-500">${Utils.formatDate(sale.timestamp)}</td>
                    <td class="px-8 py-4">
                        <div class="flex flex-col gap-1">
                            ${sale.items.map(i => `<span class="px-2 py-0.5 bg-gray-100 rounded text-[10px] w-fit text-gray-600">${i.name} (x${i.qty})</span>`).join('')}
                        </div>
                    </td>
                    <td class="px-8 py-4 text-red-500 font-medium italic">${sale.discount > 0 ? '-' + Utils.formatCurrency(sale.discount) : 'None'}</td>
                    <td class="px-8 py-4 text-right font-extrabold text-gray-900">${Utils.formatCurrency(sale.totalAmount)}</td>
                </tr>
            `).join('');
        }

        // 3. Render Charts (Destroy old ones if they exist)
        this.renderSalesChart(sales);
        this.renderCategoryChart(sales, products);
    },

    renderSalesChart(sales) {
        const ctx = document.getElementById('salesChart').getContext('2d');

        // Group sales by day for last 7 days
        const last7Days = [...Array(7)].map((_, i) => {
            const d = new Date();
            d.setDate(d.getDate() - (6 - i));
            return d.toISOString().split('T')[0];
        });

        const dailyTotals = last7Days.map(date => {
            return sales
                .filter(sale => new Date(sale.timestamp).toISOString().split('T')[0] === date)
                .reduce((sum, sale) => sum + sale.totalAmount, 0);
        });

        if (window.salesChartInstance) window.salesChartInstance.destroy();

        window.salesChartInstance = new Chart(ctx, {
            type: 'line',
            data: {
                labels: last7Days.map(d => new Date(d).toLocaleDateString([], { month: 'short', day: 'numeric' })),
                datasets: [{
                    label: 'Daily Revenue',
                    data: dailyTotals,
                    borderColor: '#f43f5e',
                    backgroundColor: 'rgba(244, 63, 94, 0.1)',
                    fill: true,
                    tension: 0.4,
                    borderWidth: 3,
                    pointBackgroundColor: '#f43f5e',
                    pointRadius: 4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: {
                    y: { beginAtZero: true, grid: { borderDash: [5, 5] } },
                    x: { grid: { display: false } }
                }
            }
        });
    },

    renderCategoryChart(sales, products) {
        const ctx = document.getElementById('categoryChart').getContext('2d');

        // Aggregate sales by product category
        const catMap = {};
        sales.forEach(sale => {
            sale.items.forEach(item => {
                // We need to find the category of this item - either stored in sale or from products table
                // For simplicity, we'll assume products haven't changed category much.
                const product = products.find(p => p.id === item.id);
                const cat = product ? product.category : 'Unknown';
                catMap[cat] = (catMap[cat] || 0) + (item.price * item.qty);
            });
        });

        const labels = Object.keys(catMap);
        const data = Object.values(catMap);

        if (window.categoryChartInstance) window.categoryChartInstance.destroy();

        window.categoryChartInstance = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: labels,
                datasets: [{
                    data: data,
                    backgroundColor: [
                        '#f43f5e', '#3b82f6', '#f59e0b', '#8b5cf6', '#10b981', '#6b7280'
                    ],
                    borderWidth: 0
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { position: 'bottom', labels: { usePointStyle: true, padding: 20 } }
                },
                cutout: '70%'
            }
        });
    },

    async exportCSV() {
        try {
            const sales = await window.db.sales.reverse().toArray();
            if (sales.length === 0) {
                Utils.showToast("No sales to export", "error");
                return;
            }

            Utils.showToast("Exporting CSV...", "info");

            let csvContent = "Transaction ID,Date,Time,Items,Total Amount (Rs),Discount (Rs)\n";

            sales.forEach(sale => {
                const dateObj = new Date(sale.timestamp);
                const date = dateObj.toLocaleDateString();
                const time = dateObj.toLocaleTimeString();
                const itemsStr = sale.items.map(i => `${i.name} (x${i.qty})`).join(' | ');

                csvContent += `"${sale.id}","${date}","${time}","${itemsStr}","${sale.totalAmount}","${sale.discount}"\n`;
            });

            const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
            const url = URL.createObjectURL(blob);
            const link = document.createElement("a");
            link.setAttribute("href", url);
            link.setAttribute("download", `APlusPets_Sales_${new Date().toISOString().split('T')[0]}.csv`);
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(url);

            Utils.showToast("CSV exported successfully", "success");
        } catch (err) {
            console.error(err);
            Utils.showToast("Export failed", "error");
        }
    }
};
