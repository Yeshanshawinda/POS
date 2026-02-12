
// Initialize Dexie
const db = new Dexie("APlusPetsDB");

// Define schema
db.version(2).stores({
    products: "++id, name, category, costPrice, sellingPrice, stockQty, barcode",
    sales: "++id, timestamp, totalAmount, discount, items",
    suppliers: "++id, name, contact, company",
    users: "++id, username, password, role"
});

// Seed initial data if empty
db.on("populate", () => {
    db.users.add({ username: "admin", password: "123", role: "admin" });

    db.products.bulkAdd([
        { name: "Premium Dog Food (1kg)", category: "Food", costPrice: 500, sellingPrice: 750, stockQty: 20, barcode: "1001" },
        { name: "Cat Collar (Red)", category: "Accessories", costPrice: 150, sellingPrice: 300, stockQty: 50, barcode: "2001" },
        { name: "Flea Shampoo", category: "Medicine", costPrice: 800, sellingPrice: 1200, stockQty: 10, barcode: "3001" },
        { name: "Rubber Bone Toy", category: "Toys", costPrice: 200, sellingPrice: 450, stockQty: 100, barcode: "4001" }
    ]);

    db.suppliers.bulkAdd([
        { name: "PetWorld Distributors", contact: "077-1234567", company: "PetWorld Ltd" },
        { name: "Global Pet Supplies", contact: "071-9876543", company: "Global Pets" }
    ]);
});

// Export db instance for use in other modules
// Instead of ES modules export, I attach it to window for simplicity in this no-build setup 
// or I can just rely on the script loading order. 
// Given the "modern" requirement, let's use ES modules for our own code but rely on the global Dexie.
// Final check to ensure at least one admin exists
async function ensureAdminUser() {
    try {
        const count = await db.users.count();
        if (count === 0) {
            await db.users.add({ username: "admin", password: "123", role: "admin" });
            console.log("Default admin user created.");
        }
    } catch (e) {
        console.error("Error ensuring admin user:", e);
    }
}

// Call it
ensureAdminUser();

// Make db globally accessible
window.db = db;

