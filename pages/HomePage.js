import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../components/Layout';
import ProductCard from '../components/ProductCard';
import LoadingOverlay from '../components/LoadingOverlay';
import { getProducts } from '../api/products';
import { getCategories } from '../api/categories';

const CuratedHomePage = () => {
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [isLoadingProducts, setIsLoadingProducts] = useState(true);
  const [isLoadingCategories, setIsLoadingCategories] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        setIsLoadingProducts(true);
        setError(null);
        const data = await getProducts({ limit: 8 });
        setFeaturedProducts(data.products || []);
      } catch (err) {
        console.error('Error loading featured products:', err);
        setError('Не удалось загрузить товары');
      } finally {
        setIsLoadingProducts(false);
      }
    };

    const loadCategoryData = async () => {
      try {
        setIsLoadingCategories(true);
        const data = await getCategories();
        setCategories(data);
      } catch (err) {
        console.error('Error loading categories:', err);
      } finally {
        setIsLoadingCategories(false);
      }
    };

    load();
    loadCategoryData();
  }, []);

  return (
    <Layout>
      <section className="app-section">
        <div className="hero-grid">
          <div className="glass-panel panel-xl relative overflow-hidden p-8 md:p-10">
            <span className="pill-label">Магазин спортивной обуви</span>
            <h1 className="page-heading mt-6 max-w-4xl">Движение начинается с правильной обуви</h1>
            <p className="body-copy mt-6 max-w-2xl text-lg">
              Perseus — это тщательно подобранная коллекция спортивной обуви для тех, кто ценит качество, 
              комфорт и стиль. Мы предлагаем кроссовки для бега, тренировок, повседневной носки и активного отдыха 
              от проверенных производителей.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/catalog" className="primary-btn">Перейти в каталог</Link>
              <Link to="/catalog" className="secondary-btn">Смотреть новинки</Link>
            </div>

            <div className="mt-10 grid gap-3 md:grid-cols-3">
              <div className="soft-panel panel-lg p-4">
                <strong className="block text-2xl">500+</strong>
                <span className="body-copy text-sm">Моделей в каталоге</span>
              </div>
              <div className="soft-panel panel-lg p-4">
                <strong className="block text-2xl">24/7</strong>
                <span className="body-copy text-sm">Круглосуточная поддержка</span>
              </div>
              <div className="soft-panel panel-lg p-4">
                <strong className="block text-2xl">100%</strong>
                <span className="body-copy text-sm">Гарантия качества</span>
              </div>
            </div>
          </div>

          <div className="grid gap-5">
            <div className="glass-panel panel-xl editorial-stage relative min-h-[430px] overflow-hidden">
              <img 
                src="/main.png" 
                alt="Perseus" 
                className="absolute inset-0 h-full w-full object-cover"
              />
            </div>
            <div className="glass-panel panel-xl grid gap-4 p-5 md:grid-cols-[1.1fr_.9fr]">
              <div className="soft-panel panel-lg p-5">
                <span className="pill-label">Наша миссия</span>
                <p className="display-font mt-4 text-3xl font-bold leading-none text-stone-950">
                  Качество и комфорт в каждом шаге
                </p>
              </div>
              <div className="soft-panel panel-lg p-5">
                <strong className="block text-sm uppercase tracking-[0.16em] text-stone-500">Почему выбирают нас</strong>
                <p className="body-copy mt-3 text-sm">
                  Мы тщательно отбираем каждую модель, проверяем качество материалов и следим за актуальностью 
                  коллекции. Наша цель — помочь вам найти идеальную обувь для любой активности.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="app-section">
        <div className="story-split">
          <article className="glass-panel panel-xl p-6 md:p-8">
            <span className="pill-label">Категории</span>
            <h2 className="section-heading mt-4">Обувь для любой активности</h2>
            <p className="body-copy mt-4 max-w-xl">
              Выберите категорию, которая соответствует вашему стилю жизни: беговые кроссовки для марафонов, 
              кроссовки для зала, повседневные модели для города или специализированная обувь для трейлраннинга.
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              {isLoadingCategories ? (
                <span className="chip">Загрузка...</span>
              ) : (
                categories.slice(0, 6).map((category) => (
                  <Link key={category.id} to={`/catalog?category=${category.id}`} className="chip">
                    {category.name}
                  </Link>
                ))
              )}
            </div>
          </article>

          <article className="glass-panel panel-xl p-6 md:p-8">
            <span className="pill-label">Удобство покупок</span>
            <h2 className="section-heading mt-4">Простой и понятный процесс заказа</h2>
            <p className="body-copy mt-4">
              Интуитивный каталог с удобными фильтрами, подробные карточки товаров с фотографиями, 
              быстрое оформление заказа и отслеживание доставки — всё для вашего комфорта.
            </p>
          </article>
        </div>
      </section>

      <section className="app-section">
        <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <span className="pill-label">Популярные модели</span>
            <h2 className="section-heading mt-4">Выбор покупателей</h2>
            <p className="body-copy mt-3 max-w-2xl">
              Самые популярные модели из нашего каталога. Эти кроссовки выбирают чаще всего благодаря 
              отличному сочетанию качества, комфорта и стиля.
            </p>
          </div>
          <Link to="/catalog" className="secondary-btn w-fit">Смотреть все</Link>
        </div>

        {error && <div className="soft-panel panel-lg mb-6 px-5 py-4 text-red-700">{error}</div>}

        {isLoadingProducts ? (
          <LoadingOverlay message="Загрузка товаров..." />
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featuredProducts.map((product) => <ProductCard key={product.id} product={product} />)}
          </div>
        )}
      </section>

      <section className="app-section">
        <div className="glass-panel panel-xl grid gap-6 p-6 md:grid-cols-[1.05fr_.95fr] md:p-8">
          <div>
            <span className="pill-label">Преимущества</span>
            <h2 className="section-heading mt-4">Почему стоит выбрать Perseus</h2>
            <p className="body-copy mt-4 max-w-xl">
              Мы предлагаем не просто обувь, а комплексный сервис: от консультации при выборе 
              до быстрой доставки и гарантийного обслуживания.
            </p>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="soft-panel panel-lg p-5">
              <strong className="block text-lg font-bold text-stone-950 mb-2">Быстрая доставка</strong>
              <p className="text-sm text-stone-700">По Москве — 1-2 дня, по России — 3-7 дней</p>
            </div>
            <div className="soft-panel panel-lg p-5">
              <strong className="block text-lg font-bold text-stone-950 mb-2">Гарантия возврата</strong>
              <p className="text-sm text-stone-700">14 дней на возврат без объяснения причин</p>
            </div>
            <div className="soft-panel panel-lg p-5">
              <strong className="block text-lg font-bold text-stone-950 mb-2">Оригинальная продукция</strong>
              <p className="text-sm text-stone-700">100% оригинальные товары с гарантией</p>
            </div>
            <div className="soft-panel panel-lg p-5">
              <strong className="block text-lg font-bold text-stone-950 mb-2">Поддержка 24/7</strong>
              <p className="text-sm text-stone-700">Всегда готовы помочь с выбором</p>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default CuratedHomePage;
