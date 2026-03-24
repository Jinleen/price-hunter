import { NextRequest, NextResponse } from 'next/server';
import { getPriceHistory, getProductById } from '@/lib/db';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const productId = parseInt(id);
    
    if (isNaN(productId)) {
      return NextResponse.json({ error: 'Invalid product ID' }, { status: 400 });
    }
    
    const product = getProductById(productId);
    if (!product) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }
    
    const history = getPriceHistory(productId);
    
    return NextResponse.json({ product, history });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to get product' }, { status: 500 });
  }
}
