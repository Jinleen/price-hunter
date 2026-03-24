import { NextRequest, NextResponse } from 'next/server';
import { addProduct, getAllProducts, getProductById, updateProductPrice, addPriceHistory } from '@/lib/db';
import { scraper } from '@/lib/scraper';

export async function GET() {
  try {
    const products = getAllProducts();
    return NextResponse.json({ products });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to get products' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const { url } = await request.json();
    
    if (!url) {
      return NextResponse.json({ error: 'URL is required' }, { status: 400 });
    }
    
    // Scrape product info
    const productInfo = await scraper.scrape(url);
    
    if (!productInfo) {
      return NextResponse.json({ error: 'Failed to scrape product' }, { status: 400 });
    }
    
    // Save to database
    const product = addProduct({
      url,
      name: productInfo.name,
      image: productInfo.image || null,
      platform: productInfo.platform,
      current_price: productInfo.price,
      original_price: productInfo.originalPrice || null
    });
    
    // Add price history
    if (productInfo.price > 0) {
      addPriceHistory(product.id, productInfo.price);
    }
    
    return NextResponse.json({ product });
  } catch (error) {
    console.error('Error adding product:', error);
    return NextResponse.json({ error: 'Failed to add product' }, { status: 500 });
  }
}
