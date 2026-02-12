// App Router and Main Controller
const router = {
    currentView: 'dashboard',

    routes: {
        'dashboard': Dashboard,
        'pos': POS,
        'inventory': Inventory,
        'suppliers': Suppliers,
        'reports': Reports
    },

    async navigate(view) {
        const container = document.getElementById('app-container');
        const title = document.getElementById('page-title');

        // Hide container with animation
        container.style.opacity = '0';
        container.style.transform = 'translateY(10px)';

        setTimeout(async () => {
            this.currentView = view;

            // Update Title
            title.textContent = view.charAt(0).toUpperCase() + view.slice(1);

            // Update Active Nav Item
            document.querySelectorAll('.nav-item').forEach(item => {
                const itemText = item.querySelector('span').textContent.toLowerCase();
                if (itemText.includes(view) || (view === 'pos' && itemText.includes('terminal'))) {
                    item.classList.add('bg-brand-50', 'text-brand-600');
                    item.querySelector('i').classList.add('text-brand-500');
                } else {
                    item.classList.remove('bg-brand-50', 'text-brand-600');
                    item.querySelector('i').classList.remove('text-brand-500');
                }
            });

            // Render Component
            if (this.routes[view]) {
                await this.routes[view].render(container);
            } else {
                container.innerHTML = `<div class="p-8 text-center text-gray-500">View not found</div>`;
            }

            // Show container with animation
            container.style.transition = 'all 0.3s ease-out';
            container.style.opacity = '1';
            container.style.transform = 'translateY(0)';
        }, 150);
    }
};

// Main App Logic
const app = {
    async init() {
        const user = localStorage.getItem('aplus_user');
        const sidebar = document.getElementById('sidebar');
        const header = document.querySelector('header');
        const main = document.querySelector('main');

        // Request Persistent Storage
        if (navigator.storage && navigator.storage.persist) {
            const isPersisted = await navigator.storage.persist();
            console.log(`Storage persisted: ${isPersisted}`);
        }

        if (!user) {
            if (sidebar) sidebar.style.display = 'none';
            if (header) header.style.display = 'none';
            if (main) main.style.display = 'none';
            Login.render();
            return;
        }

        // Show UI
        if (sidebar) sidebar.style.display = 'flex';
        if (header) header.style.display = 'flex';
        if (main) main.style.display = 'flex';

        console.log("A+ Pets POS Initialized");
        this.updateClock();
        this.checkBackupStatus();
        setInterval(() => this.updateClock(), 1000);

        // Initial navigation
        router.navigate('dashboard');
    },

    checkBackupStatus() {
        const lastBackup = localStorage.getItem('aplus_last_backup');
        const sidebarText = document.querySelector('[onclick="app.backupData()"] span');
        if (lastBackup && sidebarText) {
            const date = new Date(parseInt(lastBackup));
            sidebarText.innerText = `Backup (Last: ${date.toLocaleDateString()})`;
        }
    },

    logout() {
        if (confirm("Are you sure you want to logout?")) {
            localStorage.removeItem('aplus_user');
            window.location.reload();
        }
    },

    updateClock() {
        const now = new Date();
        const timeEl = document.getElementById('clock-time');
        const dateEl = document.getElementById('clock-date');

        if (timeEl) timeEl.textContent = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
        if (dateEl) dateEl.textContent = now.toLocaleDateString([], { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
    },

    async backupData() {
        try {
            const products = await window.db.products.toArray();
            const sales = await window.db.sales.toArray();
            const suppliers = await window.db.suppliers.toArray();

            const backup = {
                version: 1,
                date: new Date().toISOString(),
                data: { products, sales, suppliers }
            };

            Utils.downloadJSON(backup, `APlusPets_Backup_${new Date().toISOString().split('T')[0]}.json`);
            localStorage.setItem('aplus_last_backup', Date.now().toString());
            this.checkBackupStatus();
            Utils.showToast("Backup created successfully");
        } catch (err) {
            Utils.showToast("Backup failed: " + err.message, "error");
        }
    },

    async restoreData(input) {
        const file = input.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = async (e) => {
            try {
                const backup = JSON.parse(e.target.result);
                if (!backup.data) throw new Error("Invalid backup format");

                if (confirm("This will overwrite current data. Are you sure?")) {
                    await window.db.transaction('rw', window.db.products, window.db.sales, window.db.suppliers, async () => {
                        await window.db.products.clear();
                        await window.db.sales.clear();
                        await window.db.suppliers.clear();

                        await window.db.products.bulkAdd(backup.data.products || []);
                        await window.db.sales.bulkAdd(backup.data.sales || []);
                        await window.db.suppliers.bulkAdd(backup.data.suppliers || []);
                    });

                    Utils.showToast("Data restored successfully! Reloading...");
                    setTimeout(() => window.location.reload(), 1500);
                }
            } catch (err) {
                Utils.showToast("Restore failed: " + err.message, "error");
            }
        };
        reader.readAsText(file);
    }
};

// Global Modal helper
const modal = {
    close() {
        const backdrop = document.getElementById('modal-backdrop');
        backdrop.classList.add('modal-leave');
        setTimeout(() => {
            backdrop.classList.add('hidden');
            backdrop.classList.remove('modal-enter', 'modal-leave');
        }, 300);
    }
};

// Expose to window for global access
window.router = router;
window.app = app;
window.modal = modal;

// Initialize on load
document.addEventListener('DOMContentLoaded', () => app.init());
