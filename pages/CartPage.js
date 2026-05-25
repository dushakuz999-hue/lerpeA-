import { Link, useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import CartItem from '../components/CartItem';
import Button from '../components/Button';
import EmptyState from '../components/EmptyState';
import { useCart } from '../context/CartContext';

const CuratedCartPage = () => {
  const { items, totalAmount, totalItems } = useCart();
  const navigate = useNavigate();

  const formatPrice = (price) =>
    new Intl.NumberFormat('ru-RU', { style: 'currency', currency: 'RUB', minimumFractionDigits: 2 }).format(price);

  if (items.length === 0) {
    return (
      <Layout>
        <div className="mx-auto max-w-4xl py-12">
          <EmptyState
            title="Ваша корзина пуста"
            message="Добавьте товары из каталога, чтобы оформить заказ"
            actionLabel="Перейти в каталог"
            actionLink="/catalog"
          />
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <section className="app-section">
        <span className="pill-label">Корзина</span>
        <h1 className="page-heading mt-4">Что вы решили оставить.</h1>

        <div className="dual-grid mt-8">
          <div className="space-y-4">
            {items.map((item) => <CartItem key={`${item.productId}-${item.sizeId}`} item={item} />)}
          </div>

          <div className="soft-panel panel-xl sticky top-28 h-fit p-6">
            <h2 className="display-font mb-6 text-4xl font-bold text-stone-950">Итого</h2>
            <div className="summary-list mb-6">
              <div className="flex justify-between py-3 text-stone-700"><span>Товаров:</span><span className="font-bold text-stone-950">{totalItems}</span></div>
              <div className="flex justify-between py-3 text-stone-700"><span>Сумма:</span><span className="font-bold text-stone-950">{formatPrice(totalAmount)}</span></div>
              <div className="flex justify-between py-3 text-xl font-bold text-stone-950"><span>Всего:</span><span className="text-[#d86b43]">{formatPrice(totalAmount)}</span></div>
            </div>

            <Button variant="primary" size="lg" fullWidth onClick={() => navigate('/checkout')}>Оформить заказ</Button>

            <div className="mt-6 border-t border-[rgba(23,21,19,0.08)] pt-6">
              <Link to="/catalog" className="flex items-center justify-center font-bold text-stone-800 transition-colors hover:text-stone-950">Продолжить покупки</Link>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default CuratedCartPage;
