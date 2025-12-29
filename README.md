# StockFlow -- Inventory Management System (B2B SaaS)

## Overview

StockFlow is a B2B inventory management platform that helps small
businesses track products across multiple warehouses, monitor inventory
changes, and manage supplier relationships.

This repository contains: - API Debugging & Fixes - Database Design -
Low-Stock Alerts API Implementation

------------------------------------------------------------------------

## Tech Stack

-   Backend: Node.js, Express.js
-   ORM: Sequelize
-   Database: PostgreSQL
-   In-memory Mode: JavaScript objects

------------------------------------------------------------------------

## 1. Debugging: Product Creation API

### Issues Identified

-   No input validation
-   No error handling
-   No transaction safety
-   No foreign-key validation
-   No SKU uniqueness enforcement
-   No numeric validation

### Solution Highlights

-   Input validation added
-   Transactions used to ensure consistency
-   SKU uniqueness enforced
-   Warehouse existence validated
-   Proper error handling implemented

------------------------------------------------------------------------

## 2. Database Design

### Relationships

-   Company → Warehouses (1:N)
-   Warehouse ↔ Product (M:N via Inventory)
-   Product → Inventory History (1:N)
-   Product ↔ Supplier (M:N)
-   Product ↔ Product (Bundles, self-referencing)

### Indexes

-   inventory(warehouse_id)
-   inventory(product_id)
-   inventory_history(product_id, created_at)

------------------------------------------------------------------------

## 3. Low-Stock Alerts API

### Endpoint

GET /api/companies/{company_id}/alerts/low-stock

### Assumptions

-   Bundle product threshold: 5
-   Normal product threshold: 20
-   Only products with recent sales (last 30 days)
-   Supplier details included

### Response Example

``` json
{
  "alerts": [
    {
      "product_id": 123,
      "product_name": "Widget A",
      "sku": "WID-001",
      "warehouse_id": 456,
      "warehouse_name": "Main Warehouse",
      "current_stock": 5,
      "threshold": 20,
      "days_until_stockout": 12,
      "supplier": {
        "id": 789,
        "name": "Supplier Corp",
        "contact_email": "orders@supplier.com"
      }
    }
  ],
  "total_alerts": 1
}
```

------------------------------------------------------------------------

## Repository

https://github.com/rosh1122/bynry-case-study

------------------------------------------------------------------------

## Author

Rosh -- Backend Engineer (Node.js, System Design)
