import { getAllProducts } from '@/lib/db';
import ProductList from '@/components/ProductList';
import AddProductForm from '@/components/AddProductForm';

export default function Home() {
  const products = getAllProducts();

  return (
    <main className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-6xl mx-auto px-4 py-6">
          <h1 className="text-3xl font-bold text-gray-900">
            🔍 Price Hunter
          </h1>
          <p className="text-gray-600 mt-1">
            电商价格监控工具 - 自动追踪商品价格变化，降价提醒
          </p>
        </div>
      </header>

      {/* Add Product Form */}
      <section className="max-w-6xl mx-auto px-4 py-8">
        <AddProductForm />
      </section>

      {/* Stats */}
      <section className="max-w-6xl mx-auto px-4 pb-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white rounded-lg p-4 shadow-sm border">
            <div className="text-3xl font-bold text-blue-600">{products.length}</div>
            <div className="text-sm text-gray-500">监控商品</div>
          </div>
          <div className="bg-white rounded-lg p-4 shadow-sm border">
            <div className="text-3xl font-bold text-green-600">
              {products.filter(p => p.current_price && p.current_price > 0).length}
            </div>
            <div className="text-sm text-gray-500">已获取价格</div>
          </div>
          <div className="bg-white rounded-lg p-4 shadow-sm border">
            <div className="text-3xl font-bold text-purple-600">4</div>
            <div className="text-sm text-gray-500">支持平台</div>
          </div>
          <div className="bg-white rounded-lg p-4 shadow-sm border">
            <div className="text-3xl font-bold text-orange-600">24h</div>
            <div className="text-sm text-gray-500">更新频率</div>
          </div>
        </div>
      </section>

      {/* Products Grid */}
      <section className="max-w-6xl mx-auto px-4 pb-12">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">
          监控中的商品
        </h2>
        <ProductList initialProducts={products} />
      </section>

      {/* Footer */}
      <footer className="bg-white border-t py-8">
        <div className="max-w-6xl mx-auto px-4 text-center text-gray-500 text-sm">
          <p>© {new Date().getFullYear()} Price Hunter. 电商价格监控工具</p>
          <p className="mt-2">
            支持：淘宝 / 天猫 / 京东 / 拼多多 / 亚马逊
          </p>
        </div>
      </footer>
    </main>
  );
}
