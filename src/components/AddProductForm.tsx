'use client';

import { useState } from 'react';

interface Props {
  onProductAdded?: () => void;
}

export default function AddProductForm({ onProductAdded }: Props) {
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const res = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url }),
      });

      const data = await res.json();

      if (res.ok) {
        setSuccess(`已添加：${data.product?.name || '商品'}`);
        setUrl('');
        onProductAdded?.();
        setTimeout(() => setSuccess(''), 3000);
      } else {
        setError(data.error || '添加失败');
      }
    } catch (err) {
      setError('添加失败，请检查网络');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">
        添加商品监控
      </h3>
      
      <form onSubmit={handleSubmit}>
        <div className="flex gap-3">
          <input
            type="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="粘贴商品链接（淘宝/京东/拼多多/亚马逊）"
            className="flex-1 px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            required
          />
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition"
          >
            {loading ? '添加中...' : '添加'}
          </button>
        </div>
      </form>

      {error && (
        <p className="mt-3 text-sm text-red-600">{error}</p>
      )}
      
      {success && (
        <p className="mt-3 text-sm text-green-600">✓ {success}</p>
      )}

      <div className="mt-4 text-xs text-gray-500">
        <p>支持平台：</p>
        <div className="flex gap-2 mt-2">
          <span className="px-2 py-1 bg-orange-50 text-orange-700 rounded">淘宝/天猫</span>
          <span className="px-2 py-1 bg-red-50 text-red-700 rounded">京东</span>
          <span className="px-2 py-1 bg-pink-50 text-pink-700 rounded">拼多多</span>
          <span className="px-2 py-1 bg-yellow-50 text-yellow-700 rounded">亚马逊</span>
        </div>
      </div>
    </div>
  );
}
