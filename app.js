const express = require("express");
const app = express();

app.use(express.json());
//this is using in-memory storage instead of db connection to make it easy and API implementation specific

const warehouses = [
  { id: 1, company_id: 1, name: "Main Warehouse" },
  { id: 2, company_id: 1, name: "Secondary Warehouse" }
];

const products = [
  { id: 1, name: "Widget A", sku: "WID-001", is_bundle: false },
  { id: 2, name: "Bundle Pack", sku: "BUN-100", is_bundle: true }
];

const inventory = [
  { product_id: 1, warehouse_id: 1, quantity: 50 },
  { product_id: 2, warehouse_id: 1, quantity: 3 }
];

const inventory_history = [
  // product 1 sold 30 units in last 30 days
  { product_id: 1, warehouse_id: 1, change_amount: -10, created_at: daysAgo(5) },
  { product_id: 1, warehouse_id: 1, change_amount: -20, created_at: daysAgo(20) },

  // product 2 sold 6 units
  { product_id: 2, warehouse_id: 1, change_amount: -6, created_at: daysAgo(10) }
];

const suppliers = [
  { id: 1, name: "Supplier Corp", contact_info: "orders@supplier.com" }
];

const supplier_products = [
  { product_id: 1, supplier_id: 1 },
  { product_id: 2, supplier_id: 1 }
];

//helper
function daysAgo(days) {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return date;
}

app.get("/api/companies/:companyId/alerts/low-stock", (req, res) => {
  const companyId = Number(req.params.companyId);

  const alerts = [];

  // Warehouses for company
  const companyWarehouses = warehouses.filter(
    w => w.company_id === companyId
  );

  for (const warehouse of companyWarehouses) {
    const warehouseInventory = inventory.filter(
      i => i.warehouse_id === warehouse.id
    );

    for (const item of warehouseInventory) {
      const product = products.find(p => p.id === item.product_id);
      if (!product) continue;

      // Recent sales (last 30 days)
      const recentSales = inventory_history.filter(h =>
        h.product_id === product.id &&
        h.warehouse_id === warehouse.id &&
        h.change_amount < 0 &&
        h.created_at >= daysAgo(30)
      );

      if (recentSales.length === 0) continue;

      const totalSold = recentSales.reduce(
        (sum, r) => sum + Math.abs(r.change_amount),
        0
      );

      const threshold = product.is_bundle ? 5 : 20;
      if (item.quantity >= threshold) continue;

      const avgDailyUsage = totalSold / 30;
      const daysUntilStockout =
        avgDailyUsage > 0
          ? Math.floor(item.quantity / avgDailyUsage)
          : null;

      const supplierLink = supplier_products.find(
        sp => sp.product_id === product.id
      );

      const supplier = supplierLink
        ? suppliers.find(s => s.id === supplierLink.supplier_id)
        : null;

      alerts.push({
        product_id: product.id,
        product_name: product.name,
        sku: product.sku,
        warehouse_id: warehouse.id,
        warehouse_name: warehouse.name,
        current_stock: item.quantity,
        threshold,
        days_until_stockout: daysUntilStockout,
        supplier: supplier
          ? {
              id: supplier.id,
              name: supplier.name,
              contact_info: supplier.contact_info
            }
          : null
      });
    }
  }

  res.json({
    alerts,
    total_alerts: alerts.length
  });
});


app.listen(3000, () => {
  console.log("StockFlow API running on http://localhost:3000");
});
