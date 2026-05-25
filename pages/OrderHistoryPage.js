import { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import Button from '../components/Button';
import { getProfileOrders } from '../api/authApi';
import { translateOrderStatus } from '../utils/orderStatus';

const formatPrice = (value) => new Intl.NumberFormat('ru-RU', {
  style: 'currency',
  currency: 'RUB'
}).format(Number(value));

const OrderHistoryPage = () => {
  const [page, setPage] = useState(1);
  const [data, setData] = useState({ orders: [], totalPages: 1 });

  useEffect(() => {
    const loadOrders = async () => {
      const response = await getProfileOrders({ page, limit: 10 });
      setData(response);
    };

    loadOrders();
  }, [page]);

  return (
    <Layout>
      <section className="space-y-6 py-4">
        <div className="soft-panel panel-xl p-6 md:p-8">
          <h1 className="display-font text-4xl font-bold text-stone-950">История заказов.</h1>
          <p className="mt-3 text-stone-600">Заказы отсортированы от новых к старым.</p>
        </div>

        {!data.orders?.length ? (
          <div className="soft-panel panel-xl p-8 text-center text-stone-600">У вас пока нет заказов</div>
        ) : (
          <div className="grid gap-4">
            {data.orders.map((order) => (
              <div key={order.id} className="soft-panel panel-xl p-6">
                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                  <div>
                    <p className="text-xs uppercase tracking-[0.18em] text-stone-500">Заказ #{order.id}</p>
                    <h2 className="mt-1 text-2xl font-bold text-stone-950">{new Date(order.createdAt).toLocaleDateString('ru-RU')}</h2>
                  </div>
                  <div className="flex flex-wrap gap-4 text-sm text-stone-700">
                    <span className="rounded-full bg-white/80 px-4 py-2 font-semibold">
                      {translateOrderStatus(order.status)}
                    </span>
                    <span className="rounded-full bg-white/80 px-4 py-2 font-semibold">{formatPrice(order.totalAmount)}</span>
                  </div>
                </div>
                <div className="mt-5 grid gap-3">
                  {order.items.map((item) => (
                    <div key={item.id} className="rounded-[24px] bg-white/70 px-4 py-3">
                      <div className="flex flex-col gap-1 md:flex-row md:items-center md:justify-between">
                        <span className="font-semibold text-stone-950">{item.productName}</span>
                        <span className="text-sm text-stone-600">Размер {item.sizeValue}, {item.quantity} шт.</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}

            <div className="flex items-center justify-center gap-3">
              <Button type="button" variant="outline" disabled={page <= 1} onClick={() => setPage((current) => current - 1)}>Назад</Button>
              <span className="text-sm text-stone-600">Страница {page} из {data.totalPages || 1}</span>
              <Button type="button" variant="outline" disabled={page >= (data.totalPages || 1)} onClick={() => setPage((current) => current + 1)}>Вперёд</Button>
            </div>
          </div>
        )}
      </section>
    </Layout>
  );
};

export default OrderHistoryPage;
