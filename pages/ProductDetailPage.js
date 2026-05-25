import { useEffect, useCallback, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import Layout from '../components/Layout';
import ImageGallery from '../components/ImageGallery';
import SizeSelector from '../components/SizeSelector';
import LoadingOverlay from '../components/LoadingOverlay';
import { getProductById } from '../api/products';

const CuratedProductDetailPage = () => {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadProduct = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await getProductById(id);
      setProduct(data);
    } catch (err) {
      console.error('Error loading product:', err);
      setError('Не удалось загрузить информацию о товаре');
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadProduct();
  }, [loadProduct]);

  const formatPrice = (price) =>
    new Intl.NumberFormat('ru-RU', { style: 'currency', currency: 'RUB', minimumFractionDigits: 0 }).format(price);

  if (isLoading) {
    return <Layout><LoadingOverlay message="Загрузка информации о товаре..." /></Layout>;
  }

  if (error || !product) {
    return (
      <Layout>
        <div className="mx-auto max-w-4xl py-12">
          <div className="soft-panel panel-lg mb-6 px-6 py-4 text-red-700">{error || 'Товар не найден'}</div>
          <Link to="/catalog" className="secondary-btn">Вернуться в каталог</Link>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <section className="app-section">
        <nav className="mb-6 text-sm text-stone-500">
          <ol className="flex items-center space-x-2">
            <li><Link to="/" className="font-medium transition-colors hover:text-stone-900">Главная</Link></li>
            <li>/</li>
            <li><Link to="/catalog" className="font-medium transition-colors hover:text-stone-900">Каталог</Link></li>
            {product.category && (
              <>
                <li>/</li>
                <li><Link to={`/catalog?category=${product.category.id}`} className="font-medium transition-colors hover:text-stone-900">{product.category.name}</Link></li>
              </>
            )}
            <li>/</li>
            <li className="font-bold text-stone-950">{product.name}</li>
          </ol>
        </nav>

        <div className="detail-grid">
          <div>
            <ImageGallery images={product.images || []} productName={product.name} />
          </div>

          <div className="soft-panel panel-xl p-6 md:p-8">
            {product.brand && (
              <div className="mb-2">
                <Link to={`/catalog?brand=${product.brand.id}`} className="text-sm font-bold uppercase tracking-[0.16em] text-stone-500 transition-colors hover:text-stone-900">
                  {product.brand.name}
                </Link>
              </div>
            )}

            <h1 className="page-heading text-[clamp(3rem,5vw,5.5rem)]">{product.name}</h1>

            {product.category && (
              <div className="mb-4 mt-4">
                <Link to={`/catalog?category=${product.category.id}`} className="chip">{product.category.name}</Link>
              </div>
            )}

            <div className="mb-6 mt-5 text-5xl font-extrabold tracking-[-0.05em] text-[#d86b43]">{formatPrice(product.price)}</div>

            {product.description && (
              <div className="editorial-stage mb-6 rounded-[28px] border border-[rgba(23,21,19,0.06)] p-6">
                <h2 className="mb-3 text-xl font-bold text-stone-900">Описание</h2>
                <p className="body-copy whitespace-pre-line">{product.description}</p>
              </div>
            )}

            <SizeSelector product={product} />

            <div className="mt-6 border-t border-[rgba(23,21,19,0.08)] pt-6">
              <div className="space-y-3 text-sm text-stone-600">
                <div className="rounded-[20px] bg-white/70 p-4">Бесплатная доставка при заказе от 5000 ₽</div>
                <div className="rounded-[20px] bg-white/70 p-4">Гарантия качества</div>
                <div className="rounded-[20px] bg-white/70 p-4">Возврат в течение 14 дней</div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default CuratedProductDetailPage;
