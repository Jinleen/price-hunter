'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';

interface Product {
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

interface PriceHistory {
  id: number;
  product_id: number;
  price: number;
  checked_at: string;
}

export default function ProductDetail() {
  const params = useParams();
  const [product, setProduct] = useState<Product | null>(null);
  const [history, setHistory] = useState<PriceHistory[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (params.id) {
      fetchProduct();
    }
  }, [params.id]);

  const fetchProduct = async () => {
    try {
      const res = await fetch(`/api/products/${params.id}`);
      const data = await res.json();
      setProduct(data.product);
      setHistory(data.history || []);
    } catch (err) {
      console.error('Failed to fetch product:', err);
    } finally {
      setLoading(false);
    }
  };

  const getPlatformName = (platform: string | null) => {
    switch (platform) {
      case 'taobao': return '淘宝/天猫';
      case 'jd': return '京东';
      case 'pdd': return '拼多多';
      case 'amazon': return '亚马逊';
      default: return '未知平台';
    }
  };

  // Calculate price stats
  const prices = history.map(h => h.price).filter(p => p > 0);
  const lowestPrice = prices.length > 0 ? Math.min(...prices) : null;
  const highestPrice = prices.length > 0 ? Math.max(...prices) : null;
  const avgPrice = prices.length > 0 ? prices.reduce((a, b) => a + b, 0) / prices.length : null;

  // Simple chart data (for demo, could use ECharts for real charts)
  const chartData = history.slice(0, 20).reverse();

  if (loading) {
    return (
      <main className="min-h-screen bg-gray-50 flex items-center justify-center">
        <p className="text-gray-500">加载中...</p>
      </main>
    );
  }

  if (!product) {
    return (
      <main className="min-h-screen bg-gray-50 flex items-center justify-center">
        <p className="text-gray-500">商品不存在</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-6xl mx-auto px-4 py-6">
          <a href="/" className="text-blue-600 hover:underline">← 返回首页</a>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Product Info */}
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <div className="flex gap-6">
            {product.image && (
              <img 
                src={product.image} 
                alt={product.name || 'Product'}
                className="w-48 h-48 object-contain"
              />
            )}
            <div className="flex-1">
              <div className="text-sm text-gray-500 mb-2">
                {getPlatformName(product.platform)}
              </div>
              <h1 className="text-2xl font-bold mb-4">{product.name}</h1>
              <div className="text-4xl font-bold text-red-600 mb-4">
                ¥{product.current_price?.toFixed(2) || '---'}
              </div>
              <a
                href={product.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block px-6 py-3 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition"
              >
                前往购买
              </a>
            </div>
          </div>
        </div>

        {/* Price Stats */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="bg-white rounded-lg shadow p-4 text-center">
            <div className="text-sm text-gray-500 mb-1">最低价</div>
            <div className="text-xl font-bold text-green-600">
              ¥{lowestPrice?.toFixed(2) || '---'}
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-4 text-center">
            <div className="text-sm text-gray-500 mb-1">最高价</div>
            <div className="text-xl font-bold text-red-600">
              ¥{highestPrice?.toFixed(2) || '---'}
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-4 text-center">
            <div className="text-sm text-gray-500 mb-1">平均价</div>
            <div className="text-xl font-bold text-blue-600">
              ¥{avgPrice?.toFixed(2) || '---'}
            </div>
          </div>
        </div>

        {/* Price History */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold mb-4">价格走势</h2>
          
          {chartData.length === 0 ? (
            <p className="text-gray-500 text-center py-8">暂无价格记录</p>
          ) : (
            <>
              {/* Simple Bar Chart */}
              <div className="flex items-end gap-1 h-48 mb-4">
                {chartData.map((item, index) => {
                  const maxPrice = Math.max(...chartData.map(h => h.price));
                  const height = maxPrice > 0 ? (item.price / maxPrice) * 100 : 0;
                  return (
                    <div 
                      key={index}
                      className="flex-1 bg-blue-500 hover:bg-blue-600 transition rounded-t cursor-pointer relative group"
                      style={{ height: `${height}%` }}
                      title={`¥${item.price} - ${new Date(item.checked_at).toLocaleDateString()}`}
                    >
                      <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-gray-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 whitespace-nowrap">
                        ¥{item.price.toFixed(2)}
                      </div>
                    </div>
                  );
                })}
              </div>
              
              {/* History Table */}
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-2">日期</th>
                      <th className="text-right py-2">价格</th>
                    </tr>
                  </thead>
                  <tbody>
                    {history.map((item) => (
                      <tr key={item.id} className="border-b">
                        <td className="py-2">{new Date(item.checked_at).toLocaleString()}</td>
                        <td className="text-right py-2 font-medium">¥{item.price.toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      </div>
    </main>
  );
}
