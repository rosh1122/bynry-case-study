const express = require("express");
const db = require("./db");

const app = express();
app.use(express.json());

// Low stock thresholds assuming
const LOW_STOCK_STANDARD = 20;
const LOW_STOCK_BUNDLE = 5;


app.get("/api/companies/:companyId/alerts/low-stock", async (req, res) => {
  const { companyId } = req.params;

  try {
    const { rows } = await db.query(`
      SELECT
        p.id AS product_id,
        p.name AS product_name,
        p.sku,
        p.is_bundle,
        w.id AS warehouse_id,
        w.name AS warehouse_name,
        i.quantity AS current_stock,
        s.id AS supplier_id,
        s.name AS supplier_name,
        s.contact_info,
        COALESCE(SUM(ABS(ih.change_amount)), 0) AS total_sold_30d
      FROM warehouses w
      JOIN inventory i ON i.warehouse_id = w.id
      JOIN products p ON p.id = i.product_id
      JOIN inventory_history ih
        ON ih.product_id = p.id
        AND ih.warehouse_id = w.id
        AND ih.change_amount < 0
        AND ih.created_at >= NOW() - INTERVAL '30 days'
      LEFT JOIN supplier_products sp ON sp.product_id = p.id
      LEFT JOIN suppliers s ON s.id = sp.supplier_id
      WHERE w.company_id = $1
      GROUP BY
        p.id, w.id, i.quantity, s.id
    `, [companyId]);

    const alerts = [];

    for (const row of rows) {
      const threshold = row.is_bundle
        ? LOW_STOCK_BUNDLE
        : LOW_STOCK_STANDARD;

      if (row.current_stock >= threshold) continue;

      const avgDailyUsage = row.total_sold_30d / 30;

      const daysUntilStockout =
        avgDailyUsage > 0
          ? Math.floor(row.current_stock / avgDailyUsage)
          : null;

      alerts.push({
        product_id: row.product_id,
        product_name: row.product_name,
        sku: row.sku,
        warehouse_id: row.warehouse_id,
        warehouse_name: row.warehouse_name,
        current_stock: row.current_stock,
        threshold,
        days_until_stockout: daysUntilStockout,
        supplier: row.supplier_id
          ? {
              id: row.supplier_id,
              name: row.supplier_name,
              contact_info: row.contact_info
            }
          : null
      });
    }

    res.json({
      alerts,
      total_alerts: alerts.length
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch low stock alerts" });
  }
});

// Start server
const PORT = 3000;
app.listen(PORT, () => {
  console.log(`StockFlow API running on port ${PORT}`);
});
