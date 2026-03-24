import Database from 'better-sqlite3';
import path from 'path';

const dbPath = path.join(process.cwd(), 'data', 'prices.db');

// Ensure data directory exists
import fs from 'fs';
const dataDir = path.dirname(dbPath);
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const db = new Database(dbPath);

// Initialize tables
db.exec(`
  CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    url TEXT UNIQUE NOT NULL,
    name TEXT,
    image TEXT,
    platform TEXT,
    current_price REAL,
    original_price REAL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS price_history (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    product_id INTEGER NOT NULL,
    price REAL NOT NULL,
    checked_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (product_id) REFERENCES products(id)
  );

  CREATE TABLE IF NOT EXISTS alerts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    product_id INTEGER NOT NULL,
    target_price REAL NOT NULL,
    email TEXT,
    notified INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (product_id) REFERENCES products(id)
  );
`);

export interface Product {
  id: number;
  url: string;
  name: string | null;
  image: string | null;
  platform: string | null;
  current_price: number | null;
  original_price: number | null;
  created_at: string;
  updated_at: string;
}

export interface PriceHistory {
  id: number;
  product_id: number;
  price: number;
  checked_at: string;
}

export interface Alert {
  id: number;
  product_id: number;
  target_price: number;
  email: string;
  notified: number;
  created_at: string;
}

// Product operations
export function addProduct(product: Omit<Product, 'id' | 'created_at' | 'updated_at'>): Product {
  const stmt = db.prepare(`
    INSERT INTO products (url, name, image, platform, current_price, original_price)
    VALUES (?, ?, ?, ?, ?, ?)
    ON CONFLICT(url) DO UPDATE SET
      name = excluded.name,
      image = excluded.image,
      platform = excluded.platform,
      current_price = excluded.current_price,
      updated_at = CURRENT_TIMESTAMP
  `);
  
  stmt.run(product.url, product.name, product.image, product.platform, product.current_price, product.original_price);
  
  return getProductByUrl(product.url)!;
}

export function getProductByUrl(url: string): Product | undefined {
  return db.prepare('SELECT * FROM products WHERE url = ?').get(url) as Product | undefined;
}

export function getProductById(id: number): Product | undefined {
  return db.prepare('SELECT * FROM products WHERE id = ?').get(id) as Product | undefined;
}

export function getAllProducts(): Product[] {
  return db.prepare('SELECT * FROM products ORDER BY updated_at DESC').all() as Product[];
}

export function updateProductPrice(id: number, price: number): void {
  db.prepare(`
    UPDATE products SET current_price = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?
  `).run(price, id);
}

// Price history operations
export function addPriceHistory(productId: number, price: number): void {
  db.prepare('INSERT INTO price_history (product_id, price) VALUES (?, ?)').run(productId, price);
}

export function getPriceHistory(productId: number): PriceHistory[] {
  return db.prepare(`
    SELECT * FROM price_history 
    WHERE product_id = ? 
    ORDER BY checked_at DESC 
    LIMIT 100
  `).all(productId) as PriceHistory[];
}

// Alert operations
export function addAlert(productId: number, targetPrice: number, email: string): void {
  db.prepare('INSERT INTO alerts (product_id, target_price, email) VALUES (?, ?, ?)').run(productId, targetPrice, email);
}

export function getAlertsForProduct(productId: number): Alert[] {
  return db.prepare('SELECT * FROM alerts WHERE product_id = ?').all(productId) as Alert[];
}

export function markAlertNotified(alertId: number): void {
  db.prepare('UPDATE alerts SET notified = 1 WHERE id = ?').run(alertId);
}

export { db };
