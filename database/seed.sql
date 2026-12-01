-- Dhanabakiya Pottery Rich Seed Data for All System Modules

USE `dhanabakiya_pottery`;

-- Disable FK checks during seed insertion
SET FOREIGN_KEY_CHECKS = 0;

-- 1. SETTINGS
TRUNCATE TABLE `settings`;
INSERT INTO `settings` (`setting_key`, `setting_value`, `setting_group`, `description`) VALUES
('company_name', 'DHANABAKIYA POTTERY', 'GENERAL', 'Business Name'),
('tagline', 'Luxury in Clay · Legacy in Every Piece', 'GENERAL', 'Brand Tagline'),
('address', 'Manamadurai, Sivagangai, Tamil Nadu - 630606', 'GENERAL', 'Address'),
('phone', '+91 98765 43210', 'GENERAL', 'Contact Phone'),
('whatsapp', '+91 98765 43210', 'GENERAL', 'WhatsApp Number'),
('email', 'info@dhanabakiyapottery.com', 'GENERAL', 'Business Email'),
('instagram', '@dhanabakiyapottery', 'GENERAL', 'Instagram Handle'),
('gstin', '33ABCDE1234F1Z5', 'GENERAL', 'GSTIN Number'),
('currency_symbol', '₹', 'FINANCIAL', 'Currency Symbol'),
('tax_rate', '0', 'FINANCIAL', 'Default Tax Rate %'),
('invoice_prefix', 'INV-2026-', 'SEQUENCES', 'Invoice Prefix'),
('quotation_prefix', 'QTN-2026-', 'SEQUENCES', 'Quotation Prefix'),
('purchase_prefix', 'PUR-2026-', 'SEQUENCES', 'Purchase Order Prefix'),
('return_prefix', 'RET-2026-', 'SEQUENCES', 'Return Prefix'),
('damage_prefix', 'DMG-2026-', 'SEQUENCES', 'Damage Record Prefix'),
('terms_conditions', '1. Goods once sold cannot be refunded without inspection.\n2. Goods broken during customer transit must be reported within 24 hours.\n3. All disputes subject to Sivagangai jurisdiction.', 'INVOICE', 'Invoice Terms'),
('bank_details', 'Bank: State Bank of India | A/C: 34567890123 | IFSC: SBIN0001234 | Branch: Manamadurai', 'INVOICE', 'Payment Info'),
('app_version', '1.0.0', 'SYSTEM', 'Current App Version'),
('build_number', '2026.09.01', 'SYSTEM', 'Build Release'),
('last_updated', '2026-09-03', 'SYSTEM', 'Last System Update');

-- 2. USERS
TRUNCATE TABLE `users`;
INSERT INTO `users` (`id`, `username`, `password_hash`, `full_name`, `email`, `phone`, `role`, `status`) VALUES
(1, 'admin', '$2y$10$E9q6PvhFjC5Kz5n4rM/0d.27e4lX5Hq1u6L8F0W0d1f2e3g4h5i6j', 'Super Admin', 'admin@dhanabakiyapottery.com', '+91 98765 43210', 'ADMIN', 'ACTIVE'),
(2, 'manager', '$2y$10$E9q6PvhFjC5Kz5n4rM/0d.27e4lX5Hq1u6L8F0W0d1f2e3g4h5i6j', 'Store Manager', 'manager@dhanabakiyapottery.com', '+91 98765 43211', 'MANAGER', 'ACTIVE'),
(3, 'cashier', '$2y$10$E9q6PvhFjC5Kz5n4rM/0d.27e4lX5Hq1u6L8F0W0d1f2e3g4h5i6j', 'POS Cashier', 'cashier@dhanabakiyapottery.com', '+91 98765 43212', 'CASHIER', 'ACTIVE');

-- 3. LOCATIONS
TRUNCATE TABLE `locations`;
INSERT INTO `locations` (`id`, `name`, `code`, `is_default`, `address`) VALUES
(1, 'Manamadurai Main Store', 'STORE-MAIN', 1, 'Main Showroom, Manamadurai, Sivagangai - 630606'),
(2, 'Manamadurai Central Warehouse', 'WH-MAIN', 0, 'Factory Kiln Premises, Manamadurai - 630606');

-- 4. UNITS
TRUNCATE TABLE `units`;
INSERT INTO `units` (`id`, `name`, `short_name`) VALUES
(1, 'Pieces', 'pcs'),
(2, 'Set', 'set'),
(3, 'Box', 'box'),
(4, 'Kilogram', 'kg');

-- 5. PRODUCT VARIANTS
TRUNCATE TABLE `product_variants`;
INSERT INTO `product_variants` (`id`, `name`, `description`) VALUES
(1, 'Standard', 'Regular standard size'),
(2, '1/2 KG', 'Capacity 0.5 KG'),
(3, '1 KG', 'Capacity 1.0 KG'),
(4, '1 1/4 KG', 'Capacity 1.25 KG'),
(5, '2 KG', 'Capacity 2.0 KG'),
(6, 'Small', 'Small size'),
(7, 'Medium', 'Medium size'),
(8, 'Large', 'Large size'),
(9, 'X Large', 'Extra Large size');

-- 6. CATEGORIES
TRUNCATE TABLE `categories`;
INSERT INTO `categories` (`id`, `name`, `description`) VALUES
(1, 'Cooking Pottery', 'Authentic terracotta pots, chatts, and kadais for traditional Indian cooking'),
(2, 'Ritual & Traditional', 'Pots for Pongal, Homakundam, Sambrani stands, and spiritual events'),
(3, 'Serving & Storage', 'Curd bowls, ice cream pots, water pots'),
(4, 'Stoves & Hearths', 'Earthen single and double hearth stoves'),
(5, 'Special Pottery', 'Kubera pots, decorative art pieces');

-- 7. PRODUCTS (20 Catalogue Items)
TRUNCATE TABLE `products`;
INSERT INTO `products` (`id`, `product_code`, `sku`, `name`, `name_tamil`, `category_id`, `variant_id`, `unit_id`, `purchase_price`, `selling_price`, `wholesale_price`, `min_stock`, `opening_stock`, `current_stock`, `damaged_stock`, `description`) VALUES
(1, 'POT-001', 'KUBERA-01', 'Kubera Pot', 'குபேர பானை', 5, 1, 1, 120.00, 250.00, 200.00, 10, 100, 95, 5, 'Prosperity earthen Kubera pot for homes & temples'),
(2, 'POT-002', 'SAMBRANI-01', 'Computer Sambrani Stand', 'சாம்பிராணி தட்டு', 2, 1, 1, 25.00, 60.00, 45.00, 20, 150, 140, 0, 'Terracotta sambrani dhoop holder'),
(3, 'POT-003', 'CURD-01', 'Curd Bowl', 'தயிர் கிண்ணம்', 3, 7, 1, 30.00, 75.00, 55.00, 15, 200, 185, 0, 'Clay curd setting bowl'),
(4, 'POT-004', 'RICE-05', 'Rice Cooking Pot (1/2 KG)', 'அரிசி சமையல் பானை (1/2 KG)', 1, 2, 1, 70.00, 160.00, 130.00, 15, 120, 110, 0, 'Half KG capacity traditional rice cooking pot'),
(5, 'POT-005', 'RICE-10', 'Rice Cooking Pot (1 KG)', 'அரிசி சமையல் பானை (1 KG)', 1, 3, 1, 100.00, 220.00, 180.00, 15, 100, 85, 5, '1 KG capacity heavy clay rice cooking pot'),
(6, 'POT-006', 'RICE-125', 'Rice Cooking Pot (1 1/4 KG)', 'அரிசி சமையல் பானை (1 1/4 KG)', 1, 4, 1, 130.00, 280.00, 230.00, 10, 80, 72, 0, '1.25 KG capacity traditional clay pot'),
(7, 'POT-007', 'RICE-20', 'Rice Cooking Pot (2 KG)', 'அரிசி சமையல் பானை (2 KG)', 1, 5, 1, 180.00, 380.00, 320.00, 10, 60, 52, 0, '2 KG capacity heavy traditional cooking pot'),
(8, 'POT-008', 'HOTEL-RICE', 'Hotel Rice Cooking Big Size Pot', 'ஹோட்டல் அரிசி பெரிய பானை', 1, 9, 1, 350.00, 750.00, 600.00, 5, 40, 34, 0, 'Commercial big size clay pot for hotels & events'),
(9, 'POT-009', 'ICE-CREAM', 'Ice Cream Pot', 'ஐஸ்கிரீம் பானை', 3, 6, 1, 15.00, 40.00, 30.00, 30, 300, 270, 0, 'Mini clay dessert/ice cream pot'),
(10, 'POT-010', 'PONGAL-POT', 'Pongal Pot', 'பொங்கல் பானை', 2, 8, 1, 90.00, 200.00, 160.00, 20, 150, 135, 0, 'Traditional festive Pongal earthen pot'),
(11, 'POT-011', 'MEEN-S', 'Meen Chatti (Small)', 'மீன் சட்டி (சிறிய)', 1, 6, 1, 60.00, 140.00, 110.00, 15, 120, 105, 0, 'Small clay fish curry pot'),
(12, 'POT-012', 'MEEN-M', 'Meen Chatti (Medium)', 'மீன் சட்டி (நடுத்தர)', 1, 7, 1, 90.00, 200.00, 160.00, 15, 100, 80, 5, 'Medium clay fish curry pot'),
(13, 'POT-013', 'MEEN-L', 'Meen Chatti (Large)', 'மீன் சட்டி (பெரிய)', 1, 8, 1, 130.00, 280.00, 230.00, 10, 80, 68, 0, 'Large clay fish curry pot'),
(14, 'POT-014', 'MEEN-XL', 'Meen Chatti (X Large)', 'மீன் சட்டி (எக்ஸ்ட்ரா பெரிய)', 1, 9, 1, 180.00, 380.00, 310.00, 10, 50, 42, 0, 'Extra large deep seasoned fish curry pot'),
(15, 'POT-015', 'KADAI-M', 'Kadai (Medium)', 'கடாய் (நடுத்தர)', 1, 7, 1, 100.00, 220.00, 180.00, 12, 90, 80, 0, 'Clay kadai for shallow & deep frying'),
(16, 'POT-016', 'KADAI-L', 'Kadai (Large)', 'கடாய் (பெரிய)', 1, 8, 1, 150.00, 320.00, 260.00, 10, 70, 60, 0, 'Heavy large clay kadai pan'),
(17, 'POT-017', 'BIRIYANI-5K', 'Biriyani Pot (5 KG)', 'பிரியாணி பானை (5 KG)', 1, 9, 1, 400.00, 850.00, 700.00, 5, 30, 25, 0, 'Heavy dum biriyani clay pot 5kg capacity'),
(18, 'POT-018', 'STOVE-SINGLE', 'Single Stove', 'ஒற்றை அடுப்பு', 4, 1, 1, 200.00, 450.00, 360.00, 8, 40, 32, 0, 'Traditional single burner clay firewood stove'),
(19, 'POT-019', 'STOVE-DOUBLE', 'Double Stove', 'இரட்டை அடுப்பு', 4, 1, 1, 350.00, 750.00, 600.00, 5, 25, 20, 0, 'Double burner traditional earthen stove'),
(20, 'POT-020', 'HOMAKUNDAM', 'Homakundam', 'ஹோமகுண்டம்', 2, 8, 1, 250.00, 550.00, 450.00, 5, 35, 28, 0, 'Ceremonial clay homam fire altar');

-- 8. CUSTOMERS
TRUNCATE TABLE `customers`;
INSERT INTO `customers` (`id`, `customer_code`, `name`, `company`, `mobile`, `whatsapp`, `email`, `billing_address`, `shipping_address`, `gstin`, `credit_limit`, `current_balance`) VALUES
(1, 'CUST-0001', 'Walk-in Customer', 'Retail Walk-in', '9999999999', '9999999999', 'walkin@dhanabakiyapottery.com', 'Manamadurai, Sivagangai', 'Manamadurai, Sivagangai', NULL, 0.00, 0.00),
(2, 'CUST-0002', 'Madasamy Traders', 'Madasamy Catering & Hotel Services', '9842101234', '9842101234', 'madasamy@gmail.com', '124 South Car Street, Madurai - 625001', '124 South Car Street, Madurai - 625001', '33AAACM1234E1Z1', 50000.00, 1450.00),
(3, 'CUST-0003', 'Karthik Raja', 'Raja Organic Foods', '9786012345', '9786012345', 'karthik@rajaorganic.com', '45 Bypass Road, Sivagangai - 630561', '45 Bypass Road, Sivagangai - 630561', NULL, 25000.00, 800.00),
(4, 'CUST-0004', 'Chettinad Heritage Restaurant', 'Karaikudi Heritage Foods', '9443312345', '9443312345', 'info@chettinadheritage.in', '78 Temple Street, Karaikudi - 630001', '78 Temple Street, Karaikudi - 630001', '33AAACC5678F1Z8', 75000.00, 3200.00),
(5, 'CUST-0005', 'Tamil Nadu Handicrafts Emporium', 'TN Poompuhar Crafts', '9840011223', '9840011223', 'sales@poompuharcrafts.org', 'Mount Road, Chennai - 600002', 'Mount Road, Chennai - 600002', '33AAAAA1111A1Z9', 100000.00, 0.00);

-- 9. SUPPLIERS
TRUNCATE TABLE `suppliers`;
INSERT INTO `suppliers` (`id`, `supplier_code`, `name`, `company`, `mobile`, `whatsapp`, `email`, `address`, `gstin`, `current_balance`) VALUES
(1, 'SUPP-0001', 'Manamadurai Artisans Craft Guild', 'Manamadurai Clay Cooperative', '9443109876', '9443109876', 'guild@manamaduraipottery.org', 'Pottery Colony, Manamadurai - 630606', '33AAAAA9999A1Z2', 4500.00),
(2, 'SUPP-0002', 'Vetrivel Clay Pit Suppliers', 'Vetrivel Minerals', '9442208765', '9442208765', 'vetrivel@clayminerals.com', 'Vaigai River Bed Zone, Sivagangai - 630606', NULL, 1200.00),
(3, 'SUPP-0003', 'Subramani Firing Kiln Works', 'Subramani Pottery Works', '9789901234', '9789901234', 'subramani@kilnworks.com', 'Vaigai South Bank, Manamadurai - 630606', NULL, 0.00);

-- 10. QUOTATIONS & ITEMS
TRUNCATE TABLE `quotations`;
INSERT INTO `quotations` (`id`, `quotation_number`, `customer_id`, `customer_name`, `company_name`, `mobile`, `billing_address`, `shipping_address`, `place_of_supply`, `date`, `valid_until`, `subtotal`, `discount_amount`, `tax_amount`, `grand_total`, `status`, `notes`, `terms`) VALUES
(1, 'QTN-2026-000001', 2, 'Madasamy Traders', 'Madasamy Catering & Hotel Services', '9842101234', '124 South Car Street, Madurai', '124 South Car Street, Madurai', 'Tamil Nadu (33)', '2026-09-01', '2026-10-01', 3450.00, 0.00, 0.00, 3450.00, 'SENT', 'Bulk catering cookware quotation', 'Quotation valid for 30 days.'),
(2, 'QTN-2026-000002', 4, 'Chettinad Heritage Restaurant', 'Karaikudi Heritage Foods', '9443312345', '78 Temple Street, Karaikudi', '78 Temple Street, Karaikudi', 'Tamil Nadu (33)', '2026-09-02', '2026-10-02', 5800.00, 300.00, 0.00, 5500.00, 'CONVERTED', 'Traditional dum biriyani and meen chatti order', 'Quotation valid for 30 days.'),
(3, 'QTN-2026-000003', 3, 'Karthik Raja', 'Raja Organic Foods', '9786012345', '45 Bypass Road, Sivagangai', '45 Bypass Road, Sivagangai', 'Tamil Nadu (33)', '2026-09-03', '2026-10-03', 2100.00, 0.00, 0.00, 2100.00, 'DRAFT', 'Organic curd bowls & rice pots', 'Quotation valid for 30 days.');

TRUNCATE TABLE `quotation_items`;
INSERT INTO `quotation_items` (`quotation_id`, `product_id`, `product_name`, `size`, `quantity`, `unit_price`, `discount_amount`, `total_amount`) VALUES
(1, 5, 'Rice Cooking Pot (1 KG)', '1 KG', 10, 220.00, 0.00, 2200.00),
(1, 12, 'Meen Chatti (Medium)', 'Medium', 5, 200.00, 0.00, 1000.00),
(1, 2, 'Computer Sambrani Stand', 'Standard', 5, 50.00, 0.00, 250.00),
(2, 17, 'Biriyani Pot (5 KG)', 'X Large', 4, 850.00, 0.00, 3400.00),
(2, 14, 'Meen Chatti (X Large)', 'X Large', 6, 380.00, 0.00, 2280.00),
(3, 3, 'Curd Bowl', 'Medium', 20, 75.00, 0.00, 1500.00),
(3, 4, 'Rice Cooking Pot (1/2 KG)', '1/2 KG', 4, 150.00, 0.00, 600.00);

-- 11. INVOICES & ITEMS (Seeded across past 7 days for sales chart)
TRUNCATE TABLE `invoices`;
INSERT INTO `invoices` (`id`, `invoice_number`, `quotation_id`, `customer_id`, `customer_name`, `company_name`, `mobile`, `billing_address`, `shipping_address`, `date`, `subtotal`, `discount_amount`, `tax_amount`, `round_off`, `grand_total`, `paid_amount`, `balance_amount`, `payment_status`, `payment_method`, `status`, `notes`, `terms`) VALUES
(1, 'INV-2026-000001', NULL, 1, 'Walk-in Customer', NULL, '9999999999', 'Manamadurai', 'Manamadurai', '2026-08-28', 2400.00, 0.00, 0.00, 0.00, 2400.00, 2400.00, 0.00, 'PAID', 'CASH', 'COMPLETED', 'Retail POS Sale', 'Thank you!'),
(2, 'INV-2026-000002', NULL, 2, 'Madasamy Traders', 'Madasamy Catering', '9842101234', 'Madurai', 'Madurai', '2026-08-29', 3800.00, 0.00, 0.00, 0.00, 3800.00, 3800.00, 0.00, 'PAID', 'UPI', 'COMPLETED', 'Catering cookware', 'Thank you!'),
(3, 'INV-2026-000003', NULL, 3, 'Karthik Raja', 'Raja Organics', '9786012345', 'Sivagangai', 'Sivagangai', '2026-08-30', 4200.00, 0.00, 0.00, 0.00, 4200.00, 4200.00, 0.00, 'PAID', 'BANK', 'COMPLETED', 'Organic pots', 'Thank you!'),
(4, 'INV-2026-000004', NULL, 1, 'Walk-in Customer', NULL, '9999999999', 'Manamadurai', 'Manamadurai', '2026-08-31', 1900.00, 0.00, 0.00, 0.00, 1900.00, 1900.00, 0.00, 'PAID', 'CASH', 'COMPLETED', 'Retail sale', 'Thank you!'),
(5, 'INV-2026-000005', NULL, 5, 'Tamil Nadu Handicrafts Emporium', 'TN Poompuhar Crafts', '9840011223', 'Chennai', 'Chennai', '2026-09-01', 6100.00, 100.00, 0.00, 0.00, 6000.00, 6000.00, 0.00, 'PAID', 'BANK', 'COMPLETED', 'Handicraft exhibition order', 'Thank you!'),
(6, 'INV-2026-000006', 2, 4, 'Chettinad Heritage Restaurant', 'Karaikudi Heritage Foods', '9443312345', 'Karaikudi', 'Karaikudi', '2026-09-02', 5680.00, 180.00, 0.00, 0.00, 5500.00, 2300.00, 3200.00, 'PARTIAL', 'UPI', 'COMPLETED', 'Converted from QTN-2026-000002', 'Thank you!'),
(7, 'INV-2026-000007', NULL, 2, 'Madasamy Traders', 'Madasamy Catering & Hotel Services', '9842101234', 'Madurai', 'Madurai', '2026-09-03', 5000.00, 0.00, 0.00, 0.00, 5000.00, 3550.00, 1450.00, 'PARTIAL', 'BANK', 'COMPLETED', 'POS Credit Sale', 'Thank you!');

TRUNCATE TABLE `invoice_items`;
INSERT INTO `invoice_items` (`invoice_id`, `product_id`, `product_code`, `product_name`, `size`, `quantity`, `rate`, `discount_amount`, `total_amount`) VALUES
(1, 1, 'POT-001', 'Kubera Pot', 'Standard', 8, 250.00, 0.00, 2000.00),
(1, 9, 'POT-009', 'Ice Cream Pot', 'Small', 10, 40.00, 0.00, 400.00),
(2, 5, 'POT-005', 'Rice Cooking Pot (1 KG)', '1 KG', 15, 220.00, 0.00, 3300.00),
(2, 3, 'POT-003', 'Curd Bowl', 'Medium', 6, 75.00, 0.00, 450.00),
(3, 17, 'POT-017', 'Biriyani Pot (5 KG)', 'X Large', 4, 850.00, 0.00, 3400.00),
(3, 15, 'POT-015', 'Kadai (Medium)', 'Medium', 3, 220.00, 0.00, 660.00),
(4, 12, 'POT-012', 'Meen Chatti (Medium)', 'Medium', 8, 200.00, 0.00, 1600.00),
(4, 2, 'POT-002', 'Computer Sambrani Stand', 'Standard', 5, 60.00, 0.00, 300.00),
(5, 18, 'POT-018', 'Single Stove', 'Standard', 10, 450.00, 0.00, 4500.00),
(5, 10, 'POT-010', 'Pongal Pot', 'Large', 8, 200.00, 0.00, 1600.00),
(6, 17, 'POT-017', 'Biriyani Pot (5 KG)', 'X Large', 4, 850.00, 0.00, 3400.00),
(6, 14, 'POT-014', 'Meen Chatti (X Large)', 'X Large', 6, 380.00, 0.00, 2280.00),
(7, 8, 'POT-008', 'Hotel Rice Cooking Big Size Pot', 'X Large', 4, 750.00, 0.00, 3000.00),
(7, 15, 'POT-015', 'Kadai (Medium)', 'Medium', 8, 220.00, 0.00, 1760.00);

-- 12. PURCHASES & PURCHASE ITEMS
TRUNCATE TABLE `purchase_orders`;
INSERT INTO `purchase_orders` (`id`, `purchase_number`, `supplier_id`, `supplier_name`, `date`, `subtotal`, `tax_amount`, `discount_amount`, `total_amount`, `paid_amount`, `balance_amount`, `payment_status`, `status`, `remarks`) VALUES
(1, 'PUR-2026-000001', 1, 'Manamadurai Artisans Craft Guild', '2026-09-01', 12500.00, 0.00, 0.00, 12500.00, 8000.00, 4500.00, 'PARTIAL', 'COMPLETED', 'Kiln batch receipt #45'),
(2, 'PUR-2026-000002', 2, 'Vetrivel Clay Pit Suppliers', '2026-09-02', 4800.00, 0.00, 0.00, 4800.00, 3600.00, 1200.00, 'PARTIAL', 'COMPLETED', 'Raw terracotta clay shipment');

TRUNCATE TABLE `purchase_items`;
INSERT INTO `purchase_items` (`purchase_id`, `product_id`, `product_name`, `size`, `quantity`, `purchase_rate`, `total_amount`) VALUES
(1, 1, 'Kubera Pot', 'Standard', 50, 120.00, 6000.00),
(1, 5, 'Rice Cooking Pot (1 KG)', '1 KG', 50, 100.00, 5000.00),
(1, 10, 'Pongal Pot', 'Large', 15, 100.00, 1500.00),
(2, 3, 'Curd Bowl', 'Medium', 100, 30.00, 3000.00),
(2, 9, 'Ice Cream Pot', 'Small', 120, 15.00, 1800.00);

-- 13. SALES RETURNS & ITEMS
TRUNCATE TABLE `sales_returns`;
INSERT INTO `sales_returns` (`id`, `return_number`, `invoice_id`, `customer_id`, `return_date`, `total_returned_qty`, `total_refund_amount`, `return_reason`, `action_taken`, `remarks`) VALUES
(1, 'RET-2026-000001', 6, 4, '2026-09-03', 5, 1900.00, 'Broken during transit handling', 'CREDIT_NOTE', '5 Meen Chatti broken in lorry transit');

TRUNCATE TABLE `sales_return_items`;
INSERT INTO `sales_return_items` (`return_id`, `product_id`, `product_name`, `size`, `original_qty`, `return_qty`, `condition_state`, `item_price`, `total_amount`) VALUES
(1, 14, 'Meen Chatti (X Large)', 'X Large', 6, 5, 'BROKEN', 380.00, 1900.00);

-- 14. DAMAGE RECORDS
TRUNCATE TABLE `damage_records`;
INSERT INTO `damage_records` (`id`, `damage_number`, `date`, `product_id`, `return_id`, `invoice_id`, `quantity`, `estimated_loss`, `reason`, `condition_note`) VALUES
(1, 'DMG-2026-000001', '2026-09-03', 14, 1, 6, 5, 900.00, 'Broken in customer transit', 'Item condition: BROKEN'),
(2, 'DMG-2026-000002', '2026-09-02', 1, NULL, NULL, 5, 600.00, 'Broken in warehouse stack shift', 'Kiln hairline crack'),
(3, 'DMG-2026-000003', '2026-09-02', 12, NULL, NULL, 5, 450.00, 'Damaged during unloading', 'Rim chipping');

-- 15. EXPENSES & CATEGORIES
TRUNCATE TABLE `expense_categories`;
INSERT INTO `expense_categories` (`id`, `name`, `description`) VALUES
(1, 'Transport & Freight', 'Lorry, auto, and logistics charges for raw clay and finished pots'),
(2, 'Electricity & Kiln Fuel', 'Power bills, firewood, and husk for pottery firing kilns'),
(3, 'Packaging & Straw', 'Straw bales, boxes, and bubble wrap for breakage prevention'),
(4, 'Worker Salary & Wages', 'Artisan wages and shop staff salaries'),
(5, 'Shop Rent', 'Showroom and store rent'),
(6, 'Miscellaneous', 'General shop operational expenses');

TRUNCATE TABLE `expenses`;
INSERT INTO `expenses` (`id`, `expense_number`, `category_id`, `date`, `amount`, `payment_mode`, `description`) VALUES
(1, 'EXP-2026-00001', 1, '2026-09-01', 1800.00, 'CASH', 'Lorry freight for kiln batch from Manamadurai factory'),
(2, 'EXP-2026-00002', 2, '2026-09-01', 3500.00, 'BANK', 'Kiln firewood and rice husk fuel purchase'),
(3, 'EXP-2026-00003', 3, '2026-09-02', 1200.00, 'CASH', 'Paddy straw bales for cushion packaging'),
(4, 'EXP-2026-00004', 4, '2026-09-02', 6500.00, 'CASH', 'Weekly artisan wages for potter craftsmen'),
(5, 'EXP-2026-00005', 5, '2026-09-03', 8000.00, 'BANK', 'Monthly showroom rent for Manamadurai main road store');

-- 16. PAYMENTS & CREDIT NOTES
TRUNCATE TABLE `payments`;
INSERT INTO `payments` (`id`, `payment_number`, `reference_type`, `reference_id`, `party_type`, `party_id`, `payment_date`, `amount`, `payment_mode`, `notes`) VALUES
(1, 'PAY-2026-00001', 'INVOICE', 6, 'CUSTOMER', 4, '2026-09-02', 2300.00, 'UPI', 'Advance payment for Chettinad Restaurant order'),
(2, 'PAY-2026-00002', 'INVOICE', 7, 'CUSTOMER', 2, '2026-09-03', 3550.00, 'BANK', 'Part payment for Madasamy Traders invoice'),
(3, 'PAY-2026-00003', 'PURCHASE', 1, 'SUPPLIER', 1, '2026-09-01', 8000.00, 'BANK', 'Part settlement to Manamadurai Guild'),
(4, 'PAY-2026-00004', 'PURCHASE', 2, 'SUPPLIER', 2, '2026-09-02', 3600.00, 'CASH', 'Part settlement for Vetrivel Clay Pits');

TRUNCATE TABLE `credit_notes`;
INSERT INTO `credit_notes` (`id`, `credit_note_number`, `customer_id`, `return_id`, `date`, `amount`, `status`) VALUES
(1, 'CN-000001', 4, 1, '2026-09-03', 1900.00, 'OPEN');

-- 17. STOCK TRANSFERS
TRUNCATE TABLE `stock_transfers`;
INSERT INTO `stock_transfers` (`id`, `transfer_number`, `from_location_id`, `to_location_id`, `transfer_date`, `status`, `remarks`) VALUES
(1, 'TRF-2026-00001', 2, 1, '2026-09-01', 'COMPLETED', 'Despatched 50 Rice Cooking Pots from Central Kiln to Main Store'),
(2, 'TRF-2026-00002', 1, 2, '2026-09-02', 'COMPLETED', 'Transferred 20 Homakundam for kiln re-glazing');

TRUNCATE TABLE `stock_transfer_items`;
INSERT INTO `stock_transfer_items` (`transfer_id`, `product_id`, `quantity`) VALUES
(1, 5, 50),
(2, 20, 20);

-- 18. AUDIT LOGS
TRUNCATE TABLE `audit_logs`;
INSERT INTO `audit_logs` (`user_id`, `username`, `action`, `module`, `record_id`, `ip_address`, `created_at`) VALUES
(1, 'admin', 'SYSTEM_INIT', 'SYSTEM', '1', '127.0.0.1', '2026-08-28 09:00:00'),
(1, 'admin', 'CREATE_PRODUCT', 'PRODUCTS', '1', '127.0.0.1', '2026-08-29 09:15:00'),
(1, 'admin', 'CREATE_PURCHASE', 'PURCHASES', '1', '127.0.0.1', '2026-09-01 10:30:00'),
(3, 'cashier', 'CREATE_INVOICE', 'INVOICES', '1', '127.0.0.1', '2026-09-02 11:20:00'),
(3, 'cashier', 'CREATE_INVOICE', 'INVOICES', '2', '127.0.0.1', '2026-09-03 14:10:00'),
(2, 'manager', 'CREATE_RETURN', 'RETURNS', '1', '127.0.0.1', '2026-09-03 15:30:00'),
(1, 'admin', 'CREATE_DAMAGE', 'DAMAGE', '1', '127.0.0.1', '2026-09-03 16:00:00');

-- 19. NUMBER SEQUENCES INITIALIZATION
TRUNCATE TABLE `invoice_sequences`;
INSERT INTO `invoice_sequences` (`seq_type`, `current_year`, `last_number`) VALUES
('INVOICE', 2026, 7),
('QUOTATION', 2026, 3),
('PURCHASE', 2026, 2),
('RETURN', 2026, 1),
('DAMAGE', 2026, 3),
('PAYMENT', 2026, 4);

-- Re-enable FK checks
SET FOREIGN_KEY_CHECKS = 1;
