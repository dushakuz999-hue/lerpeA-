export const translateOrderStatus = (status) => {
  const statusMap = {
    'New': 'Новый',
    'Processing': 'Обрабатывается',
    'Shipped': 'Отправлен',
    'Delivered': 'Доставлен',
    'Cancelled': 'Отменён'
  };

  return statusMap[status] || status;
};

export const getOrderStatusColor = (status) => {
  const colorMap = {
    'New': 'bg-blue-100 text-blue-800',
    'Processing': 'bg-yellow-100 text-yellow-800',
    'Shipped': 'bg-purple-100 text-purple-800',
    'Delivered': 'bg-green-100 text-green-800',
    'Cancelled': 'bg-red-100 text-red-800'
  };

  return colorMap[status] || 'bg-gray-100 text-gray-800';
};
