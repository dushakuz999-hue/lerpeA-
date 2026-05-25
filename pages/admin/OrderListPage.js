import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import StatusBadge from '../../components/admin/StatusBadge';
import { getOrders } from '../../api/orders';

const OrderListPage = () => {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0
  });

  const loadOrders = useCallback(async () => {
    setIsLoading(true);
    setError('');
    
    try {
      const params = {
        page: pagination.page,
        limit: pagination.limit
      };
      if (statusFilter) {
        params.status = statusFilter;
      }
      
      const data = await getOrders(params);
      setOrders(data.orders || data || []);
      
      if (data.pagination) {
        setPagination(prev => ({
          ...prev,
          total: data.pagination.total,
          totalPages: data.pagination.totalPages
        }));
      }
    } catch (err) {
      console.error('Error loading orders:', err);
      setError('Ошибка загрузки заказов. Попробуйте обновить страницу.');
    } finally {
      setIsLoading(false);
    }
  }, [statusFilter, pagination.page, pagination.limit]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const handleRowClick = (order) => {
    navigate(`/admin/orders/${order.id}`);
  };

  const handleStatusFilterChange = (e) => {
    setStatusFilter(e.target.value);
  };

  const handleSearchChange = (e) => {
    setSearchQuery(e.target.value);
  };

  const filteredOrders = orders.filter(order => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    return (
      order.id.toString().includes(query) ||
      order.customerName?.toLowerCase().includes(query) ||
      order.customerEmail?.toLowerCase().includes(query)
    );
  });

  const stats = {
    total: orders.length,
    new: orders.filter(o => o.status === 'New').length,
    processing: orders.filter(o => o.status === 'Processing').length,
    shipped: orders.filter(o => o.status === 'Shipped').length,
    delivered: orders.filter(o => o.status === 'Delivered').length,
    totalRevenue: orders.reduce((sum, o) => sum + parseFloat(o.totalAmount || 0), 0)
  };

  const columns = [
    {
      key: 'id',
      label: '№ Заказа',
      sortable: true
    },
    {
      key: 'customerName',
      label: 'Клиент',
      sortable: true
    },
    {
      key: 'totalAmount',
      label: 'Сумма',
      sortable: true,
      render: (value) => `${parseFloat(value).toFixed(2)} ₽`
    },
    {
      key: 'status',
      label: 'Статус',
      sortable: true,
      render: (value) => <StatusBadge status={value} />
    },
    {
      key: 'createdAt',
      label: 'Дата создания',
      sortable: true,
      render: (value) => new Date(value).toLocaleString('ru-RU', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
      })
    }
  ];

  return (
    <div className="space-y-6">
      <div className="glass-panel panel-xl p-6 md:p-8">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
          <div>
            <span className="pill-label">Управление</span>
            <h1 className="section-heading mt-4">Заказы</h1>
            <p className="body-copy mt-3">
              Управление заказами клиентов
            </p>
          </div>
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <div className="soft-panel panel-lg p-4">
          <div className="text-xs font-semibold uppercase tracking-wider text-stone-500 mb-2">Всего</div>
          <div className="display-font text-3xl font-bold text-stone-950">{stats.total}</div>
        </div>
        <div className="soft-panel panel-lg p-4">
          <div className="text-xs font-semibold uppercase tracking-wider text-stone-500 mb-2">Новые</div>
          <div className="display-font text-3xl font-bold text-stone-950">{stats.new}</div>
        </div>
        <div className="soft-panel panel-lg p-4">
          <div className="text-xs font-semibold uppercase tracking-wider text-stone-500 mb-2">В работе</div>
          <div className="display-font text-3xl font-bold text-stone-950">{stats.processing}</div>
        </div>
        <div className="soft-panel panel-lg p-4">
          <div className="text-xs font-semibold uppercase tracking-wider text-stone-500 mb-2">Отправлено</div>
          <div className="display-font text-3xl font-bold text-stone-950">{stats.shipped}</div>
        </div>
        <div className="soft-panel panel-lg p-4">
          <div className="text-xs font-semibold uppercase tracking-wider text-stone-500 mb-2">Доставлено</div>
          <div className="display-font text-3xl font-bold text-stone-950">{stats.delivered}</div>
        </div>
        <div className="soft-panel panel-lg p-4">
          <div className="text-xs font-semibold uppercase tracking-wider text-stone-500 mb-2">Выручка</div>
          <div className="display-font text-2xl font-bold text-stone-950">{stats.totalRevenue.toFixed(0)} ₽</div>
        </div>
      </div>

      <div className="glass-panel panel-xl p-5">
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label htmlFor="searchQuery" className="block text-sm font-semibold text-stone-700 mb-2">
              Поиск по номеру заказа или клиенту
            </label>
            <div className="relative">
              <input
                id="searchQuery"
                type="text"
                value={searchQuery}
                onChange={handleSearchChange}
                placeholder="Введите номер заказа или имя клиента..."
                className="control-field pl-11"
              />
            </div>
          </div>

          <div>
            <label htmlFor="statusFilter" className="block text-sm font-semibold text-stone-700 mb-2">
              Фильтр по статусу
            </label>
            <select
              id="statusFilter"
              value={statusFilter}
              onChange={handleStatusFilterChange}
              className="control-field"
            >
              <option value="">Все заказы</option>
              <option value="New">Новый</option>
              <option value="Processing">В обработке</option>
              <option value="Shipped">Отправлен</option>
              <option value="Delivered">Доставлен</option>
              <option value="Cancelled">Отменен</option>
            </select>
          </div>
        </div>
      </div>

      {error && (
        <div className="soft-panel panel-lg px-5 py-4 border-l-4 border-red-500">
          <div className="flex items-center gap-3">
            <svg className="w-5 h-5 text-red-600" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
            </svg>
            <p className="text-sm font-semibold text-red-700">{error}</p>
          </div>
        </div>
      )}

      <div className="glass-panel panel-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead>
              <tr className="border-b border-[rgba(23,21,19,0.08)]">
                {columns.map((column) => (
                  <th
                    key={column.key}
                    className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider text-stone-600"
                  >
                    {column.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={columns.length} className="px-6 py-12 text-center">
                    <div className="inline-block animate-spin rounded-full h-10 w-10 border-4 border-stone-200 border-t-stone-950"></div>
                    <p className="mt-3 body-copy">Загрузка...</p>
                  </td>
                </tr>
              ) : filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={columns.length} className="px-6 py-12 text-center body-copy">
                    {searchQuery ? 'Заказы не найдены. Попробуйте изменить поисковый запрос.' : 'Нет заказов.'}
                  </td>
                </tr>
              ) : (
                filteredOrders.map((order) => (
                  <tr
                    key={order.id}
                    onClick={() => handleRowClick(order)}
                    className="border-b border-[rgba(23,21,19,0.06)] hover:bg-white/60 cursor-pointer transition-all"
                  >
                    {columns.map((column) => (
                      <td key={column.key} className="px-6 py-4 whitespace-nowrap text-sm text-stone-900 font-medium">
                        {column.render ? column.render(order[column.key], order) : order[column.key]}
                      </td>
                    ))}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {pagination.totalPages > 1 && (
        <div className="glass-panel panel-xl p-5">
          <div className="flex items-center justify-between">
            <div className="text-sm text-stone-600">
              Показано {((pagination.page - 1) * pagination.limit) + 1} - {Math.min(pagination.page * pagination.limit, pagination.total)} из {pagination.total} заказов
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setPagination(prev => ({ ...prev, page: prev.page - 1 }))}
                disabled={pagination.page === 1}
                className="inline-flex items-center gap-1.5 rounded-full border border-[rgba(23,21,19,0.08)] bg-white/80 px-4 py-2 text-sm font-semibold text-stone-900 transition-all hover:bg-stone-950 hover:text-white disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-white/80 disabled:hover:text-stone-900"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
                Назад
              </button>
              
              <div className="flex items-center gap-1">
                {[...Array(pagination.totalPages)].map((_, index) => {
                  const pageNum = index + 1;
                  // Show first page, last page, current page, and pages around current
                  if (
                    pageNum === 1 ||
                    pageNum === pagination.totalPages ||
                    (pageNum >= pagination.page - 1 && pageNum <= pagination.page + 1)
                  ) {
                    return (
                      <button
                        key={pageNum}
                        onClick={() => setPagination(prev => ({ ...prev, page: pageNum }))}
                        className={`inline-flex items-center justify-center w-10 h-10 rounded-full text-sm font-semibold transition-all ${
                          pagination.page === pageNum
                            ? 'bg-stone-950 text-white'
                            : 'border border-[rgba(23,21,19,0.08)] bg-white/80 text-stone-900 hover:bg-stone-950 hover:text-white'
                        }`}
                      >
                        {pageNum}
                      </button>
                    );
                  } else if (
                    pageNum === pagination.page - 2 ||
                    pageNum === pagination.page + 2
                  ) {
                    return <span key={pageNum} className="px-2 text-stone-400">...</span>;
                  }
                  return null;
                })}
              </div>

              <button
                onClick={() => setPagination(prev => ({ ...prev, page: prev.page + 1 }))}
                disabled={pagination.page === pagination.totalPages}
                className="inline-flex items-center gap-1.5 rounded-full border border-[rgba(23,21,19,0.08)] bg-white/80 px-4 py-2 text-sm font-semibold text-stone-900 transition-all hover:bg-stone-950 hover:text-white disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-white/80 disabled:hover:text-stone-900"
              >
                Вперёд
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OrderListPage;
