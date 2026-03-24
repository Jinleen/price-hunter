'use client';

import { useState } from 'react';
import Link from 'next/link';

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

interface Props {
  initialProducts: Product[];
}

export default function ProductList({ initialProducts }: Props) {
  const [products] = useState<Product[]>(initialProducts);

  const getPlatformInfo = (platform: string | null) => {
    const map: Record<string, { name: string; color: string; bg: string }> = {
      taobao: { name: '淘宝/天猫', color: 'text-orange-700', bg: 'bg-orange-50' },
      jd: { name: '京东', color: 'text-red-700', bg: 'bg-red-50' },
      pdd: { name: '拼多多', color: 'text-pink-700', bg: 'bg-pink-50' },
      amazon: { name: '亚马逊', color: 'text-yellow-700', bg: 'bg-yellow-50' },
    };
    return map[platform || ''] || { name: '未知', color: 'text-gray-700', bg: 'bg-gray-50' };
  };

  if (products.length === 0) {
    return (
      <div className="bg-white rounded-xl shadow-sm border p-12 text-center">
        <div className="text-6xl mb-4">📦</div>
        <p className="text-gray-500 text-lg">还没有添加任何商品</p>
        <p className="text-gray-400 text-sm mt-2">
          在上方输入框粘贴商品链接，开始监控价格
        </p>
      </div>
    );
  }

  return (
    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
      {products.map((product) => {
        const platformInfo = getPlatformInfo(product.platform);
        const hasDiscount = product.original_price && 
                           product.current_price && 
                           product.original_price > product.current_price;
        const discountPercent = hasDiscount && product.current_price && product.original_price
          ? Math.round((1 - product.current_price / product.original_price) * 100) 
          : 0;
        
        return (
          <Link 
            key={product.id} 
            href={`/product/${product.id}`}
            className="bg-white rounded-xl shadow-sm border hover:shadow-lg transition-all hover:border-blue-200 block"
          >
            <div className="p-4">
              {/* Platform Badge */}
              <div className="flex justify-between items-center mb-3">
                <span className={`px-2 py-1 text-xs rounded ${platformInfo.bg} ${platformInfo.color}`}>
                  {platformInfo.name}
                </span>
                <span className="text-xs text-gray-400">
                  {new Date(product.updated_at).toLocaleDateString()}
                </span>
              </div>

              {/* Product Image */}
              {product.image && (
                <div className="h-40 flex items-center justify-center mb-3 bg-gray-50 rounded-lg">
                  <img 
                    src={product.image} 
                    alt={product.name || 'Product'}
                    className="max-h-full max-w-full object-contain"
                  />
                </div>
              )}

              {/* Product Name */}
              <h4 className="font-medium text-gray-900 line-clamp-2 mb-3 min-h-[48px]">
                {product.name || '未知商品'}
              </h4>

              {/* Price */}
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-bold text-red-600">
                  ¥{product.current_price?.toFixed(2) || '---'}
                </span>
                {hasDiscount && (
                  <span className="text-sm text-gray-400 line-through">
                    ¥{product.original_price!.toFixed(2)}
                  </span>
                )}
              </div>

              {/* Discount Badge */}
              {hasDiscount && discountPercent > 0 && (
                <div className="mt-2">
                  <span className="inline-block px-2 py-1 text-xs bg-red-100 text-red-700 rounded">
                    降价 {discountPercent}%
                  </span>
                </div>
              )}
            </div>
          </Link>
        );
      })}
    </div>
  );
}
