# Project Plan: A+ Pets POS System

## 1. Project Overview
A lightweight, browser-based Point of Sale (POS) system designed specifically for "A+ Pets." This system allows for inventory management, retail billing, and supplier tracking. It operates entirely in the browser using local storage, making it fast and functional without a constant internet connection.

---

## 2. Business Requirements

### A. Inventory & Stock Management
* **Product Catalog:** Ability to add, edit, and delete pet products (e.g., dog food, collars, shampoos).
* **Stock Tracking:** Real-time updates of stock levels. The system should highlight items that are "Low in Stock."
* **Categorization:** Organize items by categories (Food, Accessories, Medicine, Toys).
* **Pricing:** Manage both "Cost Price" (from agents) and "Selling Price" (for customers) to calculate margins.

### B. Billing & Checkout (POS Interface)
* **Search Functionality:** Quickly find products by name, category, or barcode.
* **Cart Management:** Add multiple items to a single transaction, adjust quantities, and remove items.
* **Discounting:** Apply flat or percentage-based discounts to the total bill.
* **Receipt Generation:** Generate a clean, printable receipt layout suitable for thermal printers or standard A5/A4 printers.

### C. Supplier / Agent Management
* **Agent Directory:** Maintain a list of suppliers/agents providing the stock.
* **Purchase History:** Keep a simple record of which agent supplied which batch of items.

### D. Analytics & Reporting
* **Daily Sales Summary:** View total revenue and profit for the current day.
* **Sales History:** A searchable log of all past transactions.
* **Profit Tracking:** Automatic calculation of profit based on the difference between cost price and selling price.

---

## 3. Technical Requirements

### A. Technology Stack
* **Frontend:** HTML5 & Tailwind CSS (for a modern, responsive UI).
* **Logic:** Vanilla JavaScript (ES6+).
* **Database:** **Dexie.js** (A robust wrapper for IndexedDB). This stores all data inside the browser's storage, ensuring the system works offline.

### B. Database Schema (Dexie.js Tables)
1.  **`products`**: `++id, name, category, costPrice, sellingPrice, stockQty, barcode`
2.  **`sales`**: `++id, timestamp, totalAmount, discount, items`
3.  **`suppliers`**: `++id, name, contact, company`

### C. UI/UX Requirements
* **Single Page Application (SPA) Style:** Use JavaScript to switch between Dashboard, POS, and Inventory views without reloading the page.
* **Responsive Design:** Optimized for Desktop use, but accessible via Tablet.
* **Print-Friendly CSS:** Use `@media print` rules to hide UI buttons and sidebars when printing a receipt.

---

## 4. Implementation Roadmap

### Phase 1: Foundation & UI
* Set up the basic HTML structure with Tailwind CSS.
* Create a navigation sidebar (Dashboard, POS, Inventory, Suppliers, Reports).

### Phase 2: Database Setup
* Initialize Dexie.js and define the database schema.
* Create "Add Product" and "View Inventory" modules to test data storage.

### Phase 3: The POS Engine
* Build the search-and-add-to-cart logic.
* Implement the checkout function that updates `stockQty` in the `products` table and records the transaction in the `sales` table.

### Phase 4: Receipts & Reports
* Create a hidden printable receipt template.
* Build the Dashboard to pull data from the `sales` table and display daily totals.

### Phase 5: Data Security
* **Manual Backup:** Add an "Export Data" button to download all records as a JSON file.
* **Data Restore:** Add an "Import Data" button to restore from a backup file.

---

## 5. Developer Notes
* **Zero Backend:** No Node.js or SQL server required.
* **Performance:** Ensure the product search is fast even with 500+ items.
* **Reliability:** Since data is stored in the browser, advise the user NOT to clear "Site Data/Cookies" without a backup.