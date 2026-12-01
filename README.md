# Dhanabakiya Pottery – Complete POS, Inventory, Billing & Monitoring System

**Tagline**: Luxury in Clay · Legacy in Every Piece  
**Location**: Manamadurai, Sivagangai, Tamil Nadu - 630606  
**Tech Stack**: React 19 + Vite, Tailwind CSS, Lucide Icons, React Router, PHP 8+ REST API (PDO Prepared Statements), MySQL / MariaDB

---

## 🔑 Default Credentials for Testing

* **Showroom Location**: Manamadurai Main Showroom
* **Admin Username**: `admin`
* **Admin Password**: `admin123`
* **Manager Username**: `manager` / `admin123`
* **Cashier Username**: `cashier` / `admin123`

---

## 🚀 XAMPP Local Setup Instructions

1. **Place Project in XAMPP `htdocs`**:
   Copy the `placement-ivilam` directory to `C:\xampp\htdocs\placement-ivilam`.

2. **Initialize Database**:
   * Open your browser and navigate to:
     `http://localhost/placement-ivilam/api/setup_db.php`
   * This script will automatically create the database `dhanabakiya_pottery` and seed all catalog products (Kubera Pot, Rice Cooking Pots 1/2 KG to 2 KG, Meen Chatti variants, Sambrani Stand, Biriyani Pot, Stoves, Homakundam), opening stock, units, suppliers, customers, and default admin users.

3. **Start Frontend Server**:
   ```bash
   npm install
   npm run dev
   ```
   Open `http://localhost:3000` to access the application.

4. **Production Build Deployment**:
   ```bash
   npm run build
   ```
   The static production files in `dist/` can be served directly by Apache in XAMPP alongside `/api/`.

---

## 🌐 Hostinger Deployment Instructions

1. Upload the contents of `dist/` to Hostinger `public_html/`.
2. Upload the `api/` directory to `public_html/api/`.
3. Import `database/database.sql` and `database/seed.sql` in phpMyAdmin on Hostinger.
4. Update database credentials in `api/config/db.php` (`DB_HOST`, `DB_NAME`, `DB_USER`, `DB_PASS`).

---

## 🛣️ Complete Route List (22 Sidebar Menu Routes)

| Route Path | Page Description |
| :--- | :--- |
| `/admin/dashboard` | Real-time database metrics dashboard & sales charts |
| `/admin/pos` | Fast POS billing interface with keyboard shortcuts (F2, F4, F8, Ctrl+Enter, Esc) |
| `/admin/quotations` | Quotation creation & 1-click Quotation → Invoice conversion |
| `/admin/invoices` | Sales Invoices list, Printable A4/Thermal invoice, Void/Cancellation |
| `/admin/customers` | Customer directory, credit limits, outstanding balances |
| `/admin/suppliers` | Raw clay & kiln artisan suppliers management |
| `/admin/products` | Complete Product CRUD with Tamil names, variants & prices |
| `/admin/categories` | Pottery category & subcategory management |
| `/admin/variants` | Size / Variant management (1/2 KG, 1 KG, Small, Medium, Large, X Large) |
| `/admin/purchases` | Purchase entries from suppliers with automatic stock ledger increment |
| `/admin/stock` | Current inventory levels & immutable Stock Transaction Ledger |
| `/admin/stock-transfer` | Inter-store transfers (Main Store → Warehouse / Branch) |
| `/admin/returns` | Sales Returns with Good vs Broken condition inspection |
| `/admin/damage` | Damaged stock tracking, loss estimation & reason logging |
| `/admin/adjustments` | Physical count manual stock adjustments with audit log |
| `/admin/expenses` | Log operational expenses (Electricity, Kiln Fuel, Freight, Straw, Salaries) |
| `/admin/payments` | Customer receipts & supplier payment settlement ledger |
| `/admin/reports` | Multi-tab Financial Profit & Loss (P&L), Sales, & Stock reports with CSV Export |
| `/admin/notifications` | Live low stock alerts, out of stock warnings & pending payment alerts |
| `/admin/users` | User management & Role-Based Access Control (RBAC) |
| `/admin/settings` | Company details, invoice prefixes, version management (`v1.0.0`), DB backup |
| `/admin/audit-logs` | Immutable system audit log trail |

---

## ⚡ Complete PHP REST API Endpoints List

* `POST /api/setup_db.php` - Database setup installer
* `POST /api/auth/login.php` - User login
* `GET /api/auth/me.php` - Current session auth check
* `GET /api/dashboard/summary.php` - Dashboard metrics & charts data
* `GET /api/products/list.php` - Search & filter products
* `POST /api/products/create.php` - Add new product
* `POST /api/products/update.php` - Update existing product
* `GET /api/categories/list.php` - List categories
* `POST /api/categories/create.php` - Add category
* `GET /api/variants/list.php` - List variants / sizes
* `POST /api/variants/create.php` - Add variant / size
* `GET /api/customers/list.php` - List customers
* `POST /api/customers/create.php` - Create customer
* `GET /api/suppliers/list.php` - List suppliers
* `POST /api/suppliers/create.php` - Create supplier
* `POST /api/pos/create-invoice.php` - Process POS billing sale & stock transaction out
* `GET /api/invoices/list.php` - List sales invoices
* `GET /api/invoices/view.php` - Fetch invoice items & details
* `POST /api/invoices/cancel.php` - Cancel invoice & reverse stock transaction
* `GET /api/quotations/list.php` - List quotations
* `POST /api/quotations/create.php` - Create quotation
* `POST /api/quotations/convert.php` - Convert quotation to invoice & deduct stock
* `GET /api/purchases/list.php` - List purchases
* `POST /api/purchases/create.php` - Create purchase & auto-increment stock
* `GET /api/returns/list.php` - List sales returns
* `POST /api/returns/create.php` - Process return with Good vs Broken condition inspection
* `GET /api/damage/list.php` - List damaged records
* `POST /api/damage/create.php` - Record damage & move stock to Damaged Stock
* `GET /api/stock/list.php` - Stock inventory levels
* `GET /api/stock/ledger.php` - Immutable stock transaction ledger history
* `POST /api/stock/adjust.php` - Manual stock adjustment
* `GET /api/stock/transfers.php` - List inter-store transfers
* `POST /api/stock/transfers.php` - Execute stock transfer between stores
* `GET /api/expenses/list.php` - List expenses
* `POST /api/expenses/create.php` - Log expense
* `GET /api/payments/list.php` - List payments ledger
* `POST /api/payments/create.php` - Record payment receipt / settlement
* `GET /api/reports/sales.php` - Sales report summary
* `GET /api/reports/financial.php` - Profit & Loss statement calculation
* `GET /api/notifications/list.php` - System notification alerts
* `GET /api/users/list.php` - List users
* `POST /api/users/create.php` - Create user account
* `GET /api/settings/get.php` - Fetch system settings & app version
* `POST /api/settings/update.php` - Update system settings
* `GET /api/audit/list.php` - System audit logs
* `GET /api/backup/export.php` - Download full database SQL dump

---

## 🏺 Critical Inventory & Return Logic Verification

1. **Sale Execution**:
   - Cart of 20 Earthen Pots -> Stock ledger logs `SALE` (Qty Out = 20) -> `current_stock` decreases by 20.
2. **Customer Return (Broken Items)**:
   - Customer returns 5 pots broken during transit -> Condition = `BROKEN` -> Stock ledger logs `SALES_RETURN` (+5 In) then `DAMAGE` (-5 Out) -> Net Saleable Stock change = 0 -> `damaged_stock` increases by 5.
3. **Customer Return (Good Items)**:
   - Customer returns 5 pots in good condition -> Condition = `GOOD` -> Stock ledger logs `SALES_RETURN` (+5 In) -> Saleable stock increases by 5.
4. **Invoice Cancellation**:
   - Invoice cancelled -> Stock ledger logs `ADJUSTMENT` (+qty restored) -> Customer balance reversed.
