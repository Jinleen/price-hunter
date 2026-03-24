// Price update job
// This file runs scheduled price checks

import { getAllProducts, updateProductPrice, addPriceHistory } from './db';
import { scraper } from './scraper';

export async function updateAllPrices() {
  console.log('Starting price update...');
  
  const products = getAllProducts();
  let updated = 0;
  let failed = 0;
  
  for (const product of products) {
    try {
      console.log(`Updating: ${product.name}`);
      
      const info = await scraper.scrape(product.url);
      
      if (info && info.price > 0) {
        updateProductPrice(product.id, info.price);
        addPriceHistory(product.id, info.price);
        updated++;
        
        // Delay between requests to avoid rate limiting
        await new Promise(resolve => setTimeout(resolve, 2000));
      } else {
        failed++;
      }
    } catch (error) {
      console.error(`Failed to update product ${product.id}:`, error);
      failed++;
    }
  }
  
  console.log(`Price update complete: ${updated} updated, ${failed} failed`);
  
  return { updated, failed };
}

// Run if called directly
if (require.main === module) {
  updateAllPrices()
    .then(() => process.exit(0))
    .catch(err => {
      console.error(err);
      process.exit(1);
    });
}
