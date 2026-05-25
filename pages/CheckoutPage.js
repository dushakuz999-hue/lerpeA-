import { useEffect, useMemo, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import Layout from '../components/Layout';
import CheckoutForm from '../components/CheckoutForm';
import EmptyState from '../components/EmptyState';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { createOrder } from '../api/orders';
import { useAuth } from '../context/AuthContext';
import { toAssetUrl } from '../utils/url';

const CuratedCheckoutPage = () => {
  const { items, totalAmount, totalItems, clearCart } = useCart();
  const { showSuccess } = useToast();
  const { isAuthenticated, user, updateProfile } = useAuth();
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [saveProfileChanges, setSaveProfileChanges] = useState(false);

  const initialValues = useMemo(() => ({
    customerName: [user?.firstName, user?.lastName].filter(Boolean).join(' ').trim(),
    phone: user?.phone || '',
    email: user?.email || '',
    address: user?.address || '',
    comment: ''
  }), [user]);

  useEffect(() => {
    if (isAuthenticated) {
      setSaveProfileChanges(false);
    }
  }, [isAuthenticated]);

  const formatPrice = (price) =>
    new Intl.NumberFormat('ru-RU', { style: 'currency', currency: 'RUB', minimumFractionDigits: 2 }).format(price);

  const handleSubmit = async (formData) => {
    setIsSubmitting(true);
    setError(null);

    try {
      if (isAuthenticated && saveProfileChanges) {
        const [firstName = '', ...rest] = formData.customerName.trim().split(' ');
        await updateProfile({
          firstName,
          lastName: rest.join(' ') || user?.lastName || '-',
          phone: formData.phone.trim(),
          address: formData.address.trim()
        });
      }

      const response = await createOrder({
        customerName: formData.customerName.trim(),
        phone: formData.phone.trim(),
        email: formData.email.trim(),
        address: formData.address.trim(),
        comment: formData.comment.trim() || undefined,
        items: items.map((item) => ({
          productId: item.productId,
          sizeId: item.sizeId,
          quantity: item.quantity,
          price: item.price
        }))
      });

      clearCart();
      showSuccess('Заказ успешно оформлен!');
      navigate('/order-confirmation', { state: { order: response.order, success: true } });
    } catch (err) {
      console.error('Order creation error:', err);
      setError(err.response?.data?.error || 'Произошла ошибка при оформлении заказа.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!items.length) {
    return (
      <Layout>
        <div className="mx-auto max-w-4xl py-12">
          <EmptyState
            title="Корзина пуста"
            message="Добавьте товары в корзину, чтобы оформить заказ"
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
        <span className="pill-label">Оформление заказа</span>
        <h1 className="page-heading mt-4">Завершите оформление.</h1>

        {error && <div className="soft-panel panel-lg mb-6 mt-6 p-4 text-red-700">{error}</div>}

        <div className="dual-grid mt-8">
          <div>
            <CheckoutForm
              onSubmit={handleSubmit}
              isSubmitting={isSubmitting}
              totalAmount={totalAmount}
              initialValues={initialValues}
              isAuthenticated={isAuthenticated}
              loginReturnUrl="/checkout"
              showSaveProfileOption={isAuthenticated}
              saveProfileChanges={saveProfileChanges}
              onSaveProfileChange={setSaveProfileChanges}
            />
          </div>

          <div className="soft-panel panel-xl sticky top-28 h-fit p-6">
            <h2 className="display-font mb-6 text-4xl font-bold text-stone-950">Ваш заказ</h2>
            <div className="mb-6 max-h-96 space-y-4 overflow-y-auto">
              {items.map((item) => {
                // Construct proper image URL
                const getItemImageUrl = () => {
                  if (!item.image) return '/logo/black_128x128.png';
                  if (item.image.startsWith('http')) return item.image;
                  return toAssetUrl(item.image);
                };

                return (
                  <div key={`${item.productId}-${item.sizeId}`} className="flex items-start space-x-3 border-b border-[rgba(23,21,19,0.08)] pb-4 last:border-b-0">
                    <img 
                      src={getItemImageUrl()} 
                      alt={item.productName} 
                      className="h-16 w-16 rounded-[18px] object-cover shadow-md"
                      onError={(e) => { e.target.src = '/logo/black_128x128.png'; }}
                    />
                    <div className="min-w-0 flex-1">
                      <h3 className="truncate text-sm font-bold text-stone-950">{item.productName}</h3>
                      <p className="text-sm text-stone-600">Размер: <span className="font-semibold">{item.size}</span></p>
                      <p className="text-sm text-stone-600">Количество: <span className="font-semibold">{item.quantity}</span></p>
                      <p className="mt-1 text-sm font-bold text-[#d86b43]">{formatPrice(item.price * item.quantity)}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="summary-list border-t border-[rgba(23,21,19,0.08)] pt-4">
              <div className="flex justify-between py-3 text-stone-700"><span>Товаров:</span><span className="font-bold text-stone-950">{totalItems}</span></div>
              <div className="flex justify-between py-3 text-stone-700"><span>Сумма:</span><span className="font-bold text-stone-950">{formatPrice(totalAmount)}</span></div>
              <div className="flex justify-between py-3 text-stone-700"><span>Доставка:</span><span className="font-bold">{totalAmount >= 5000 ? 'Бесплатно' : 'По тарифам перевозчика'}</span></div>
              <div className="flex justify-between py-3 text-xl font-bold text-stone-950"><span>Итого:</span><span className="text-[#d86b43]">{formatPrice(totalAmount)}</span></div>
            </div>

            <div className="mt-6 border-t border-[rgba(23,21,19,0.08)] pt-6">
              <Link to="/cart" className="flex items-center justify-center font-bold text-stone-800 transition-colors hover:text-stone-950">Вернуться в корзину</Link>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default CuratedCheckoutPage;
