import { useEffect } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import Layout from '../components/Layout';
import Button from '../components/Button';
import { translateOrderStatus, getOrderStatusColor } from '../utils/orderStatus';

const OrderConfirmationPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const order = location.state?.order;
  const success = location.state?.success;

  useEffect(() => {
    if (!order || !success) {
      navigate('/', { replace: true });
    }
  }, [order, success, navigate]);

  if (!order || !success) {
    return null;
  }

  const formatPrice = (price) => {
    return new Intl.NumberFormat('ru-RU', {
      style: 'currency',
      currency: 'RUB',
      minimumFractionDigits: 2
    }).format(price);
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('ru-RU', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date);
  };

  return (
    <Layout>
      <div className="max-w-4xl mx-auto py-12 px-4">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-green-100 rounded-full mb-6">
            <svg 
              className="w-12 h-12 text-green-600" 
              fill="none" 
              stroke="currentColor" 
              viewBox="0 0 24 24"
            >
              <path 
                strokeLinecap="round" 
                strokeLinejoin="round" 
                strokeWidth={2} 
                d="M5 13l4 4L19 7" 
              />
            </svg>
          </div>
          
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            Заказ успешно оформлен!
          </h1>
          
          <p className="text-lg text-gray-600 mb-2">
            Спасибо за покупку в Perseus
          </p>
          
          <p className="text-gray-600">
            Мы отправили подтверждение на вашу электронную почту
          </p>
        </div>

        <div className="bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden mb-8">
          <div className="bg-gray-50 px-6 py-4 border-b border-gray-200">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-xl font-bold text-gray-900 mb-1">
                  Заказ №{order.id}
                </h2>
                <p className="text-sm text-gray-600">
                  {formatDate(order.createdAt)}
                </p>
              </div>
              <div className="mt-3 sm:mt-0">
                <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getOrderStatusColor(order.status)}`}>
                  {translateOrderStatus(order.status)}
                </span>
              </div>
            </div>
          </div>

          <div className="px-6 py-5 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Информация о получателе
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-600 mb-1">Имя</p>
                <p className="text-gray-900 font-medium">{order.customerName}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-1">Телефон</p>
                <p className="text-gray-900 font-medium">{order.phone}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-1">Email</p>
                <p className="text-gray-900 font-medium">{order.email}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-1">Адрес доставки</p>
                <p className="text-gray-900 font-medium">{order.address}</p>
              </div>
              {order.comment && (
                <div className="md:col-span-2">
                  <p className="text-sm text-gray-600 mb-1">Комментарий</p>
                  <p className="text-gray-900">{order.comment}</p>
                </div>
              )}
            </div>
          </div>

          <div className="px-6 py-5 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Состав заказа
            </h3>
            <div className="space-y-4">
              {order.items && order.items.map((item, index) => (
                <div 
                  key={index}
                  className="flex items-start justify-between py-3 border-b border-gray-100 last:border-b-0"
                >
                  <div className="flex-1">
                    <h4 className="text-gray-900 font-medium mb-1">
                      {item.productName}
                    </h4>
                    <p className="text-sm text-gray-600">
                      Размер: {item.sizeValue}
                    </p>
                    <p className="text-sm text-gray-600">
                      Количество: {item.quantity}
                    </p>
                  </div>
                  <div className="text-right ml-4">
                    <p className="text-gray-900 font-semibold">
                      {formatPrice(item.subtotal)}
                    </p>
                    <p className="text-sm text-gray-600">
                      {formatPrice(item.price)} × {item.quantity}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="px-6 py-5 bg-gray-50">
            <div className="flex justify-between items-center">
              <span className="text-lg font-semibold text-gray-900">
                Итого:
              </span>
              <span className="text-2xl font-bold text-gray-900">
                {formatPrice(order.totalAmount)}
              </span>
            </div>
          </div>
        </div>

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-8">
          <h3 className="text-lg font-semibold text-blue-900 mb-3">
            Что дальше?
          </h3>
          <ul className="space-y-2 text-blue-800">
            <li className="flex items-start">
              <svg 
                className="w-5 h-5 mr-2 mt-0.5 flex-shrink-0" 
                fill="currentColor" 
                viewBox="0 0 20 20"
              >
                <path 
                  fillRule="evenodd" 
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" 
                  clipRule="evenodd" 
                />
              </svg>
              <span>Мы получили ваш заказ и начали его обработку</span>
            </li>
            <li className="flex items-start">
              <svg 
                className="w-5 h-5 mr-2 mt-0.5 flex-shrink-0" 
                fill="currentColor" 
                viewBox="0 0 20 20"
              >
                <path 
                  fillRule="evenodd" 
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" 
                  clipRule="evenodd" 
                />
              </svg>
              <span>В ближайшее время с вами свяжется наш менеджер для подтверждения</span>
            </li>
            <li className="flex items-start">
              <svg 
                className="w-5 h-5 mr-2 mt-0.5 flex-shrink-0" 
                fill="currentColor" 
                viewBox="0 0 20 20"
              >
                <path 
                  fillRule="evenodd" 
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" 
                  clipRule="evenodd" 
                />
              </svg>
              <span>После подтверждения заказ будет отправлен в течение 1-3 рабочих дней</span>
            </li>
          </ul>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link to="/">
            <Button variant="primary" size="lg" className="w-full sm:w-auto">
              Вернуться на главную
            </Button>
          </Link>
          <Link to="/catalog">
            <Button variant="secondary" size="lg" className="w-full sm:w-auto">
              Продолжить покупки
            </Button>
          </Link>
        </div>

        <div className="mt-12 text-center text-gray-600">
          <p className="mb-2">
            Если у вас возникли вопросы, свяжитесь с нами:
          </p>
          <p className="font-medium text-gray-900">
            Email: support@perseus.ru | Телефон: +7 (800) 123-45-67
          </p>
        </div>
      </div>
    </Layout>
  );
};

export default OrderConfirmationPage;
