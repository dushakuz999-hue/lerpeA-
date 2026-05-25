import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getOrders } from '../../api/orders';
import { getAdminProducts } from '../../api/admin';
import StatusBadge from '../../components/admin/StatusBadge';

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    totalOrders: 0,
    newOrders: 0,
    processingOrders: 0,
    totalRevenue: 0,
    totalProducts: 0,
    activeProducts: 0
  });
  const [recentOrders, setRecentOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    setIsLoading(true);
    try {
      const [ordersData, productsData] = await Promise.all([
        getOrders(),
        getAdminProducts()
      ]);

      const orders = ordersData.orders || ordersData || [];
      const products = productsData.products || productsData || [];

      setStats({
        totalOrders: orders.length,
        newOrders: orders.filter(o => o.status === 'New').length,
        processingOrders: orders.filter(o => o.status === 'Processing').length,
        totalRevenue: orders.reduce((sum, o) => sum + parseFloat(o.totalAmount || 0), 0),
        totalProducts: products.length,
        activeProducts: products.filter(p => p.isActive).length
      });

      setRecentOrders(orders.slice(0, 5));
    } catch (err) {
      console.error('Error loading dashboard data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-stone-200 border-t-stone-950"></div>
          <p className="mt-4 body-copy">Загрузка данных...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="glass-panel panel-xl p-6 md:p-8">
        <span className="pill-label">Панель управления</span>
        <h1 className="section-heading mt-4">Добро пожаловать!</h1>
        <p className="body-copy mt-3">
          Обзор ключевых показателей вашего магазина
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="glass-panel panel-xl p-6 hover:shadow-[0_24px_64px_rgba(23,21,19,0.12)] transition-all">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-stone-500 mb-2">Всего заказов</p>
              <p className="display-font text-4xl font-bold text-stone-950">{stats.totalOrders}</p>
            </div>
            <div className="h-14 w-14 rounded-2xl bg-blue-100 flex items-center justify-center">
              <svg className="w-7 h-7 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
            </div>
          </div>
          <Link to="/admin/orders" className="mt-4 inline-flex items-center text-sm font-semibold text-stone-700 hover:text-stone-950 transition-colors">
            Посмотреть все
            <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </Link>
        </div>

        <div className="glass-panel panel-xl p-6 hover:shadow-[0_24px_64px_rgba(23,21,19,0.12)] transition-all">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-stone-500 mb-2">Новые заказы</p>
              <p className="display-font text-4xl font-bold text-blue-600">{stats.newOrders}</p>
            </div>
            <div className="h-14 w-14 rounded-2xl bg-blue-100 flex items-center justify-center">
              <svg className="w-7 h-7 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
            </div>
          </div>
          <Link to="/admin/orders?status=New" className="mt-4 inline-flex items-center text-sm font-semibold text-stone-700 hover:text-stone-950 transition-colors">
            Обработать
            <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </Link>
        </div>

        <div className="glass-panel panel-xl p-6 hover:shadow-[0_24px_64px_rgba(23,21,19,0.12)] transition-all">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-stone-500 mb-2">В обработке</p>
              <p className="display-font text-4xl font-bold text-yellow-600">{stats.processingOrders}</p>
            </div>
            <div className="h-14 w-14 rounded-2xl bg-yellow-100 flex items-center justify-center">
              <svg className="w-7 h-7 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
          <Link to="/admin/orders?status=Processing" className="mt-4 inline-flex items-center text-sm font-semibold text-stone-700 hover:text-stone-950 transition-colors">
            Посмотреть
            <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </Link>
        </div>

        <div className="glass-panel panel-xl p-6 hover:shadow-[0_24px_64px_rgba(23,21,19,0.12)] transition-all">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-stone-500 mb-2">Общая выручка</p>
              <p className="display-font text-3xl font-bold text-green-700">{stats.totalRevenue.toFixed(0)} ₽</p>
            </div>
            <div className="h-14 w-14 rounded-2xl bg-green-100 flex items-center justify-center">
              <svg className="w-7 h-7 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
          <p className="mt-4 text-sm body-copy">
            Средний чек: {stats.totalOrders > 0 ? (stats.totalRevenue / stats.totalOrders).toFixed(0) : 0} ₽
          </p>
        </div>

        <div className="glass-panel panel-xl p-6 hover:shadow-[0_24px_64px_rgba(23,21,19,0.12)] transition-all">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-stone-500 mb-2">Всего товаров</p>
              <p className="display-font text-4xl font-bold text-stone-950">{stats.totalProducts}</p>
            </div>
            <div className="h-14 w-14 rounded-2xl bg-purple-100 flex items-center justify-center">
              <svg className="w-7 h-7 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
              </svg>
            </div>
          </div>
          <Link to="/admin/products" className="mt-4 inline-flex items-center text-sm font-semibold text-stone-700 hover:text-stone-950 transition-colors">
            Управление товарами
            <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </Link>
        </div>

        <div className="glass-panel panel-xl p-6 hover:shadow-[0_24px_64px_rgba(23,21,19,0.12)] transition-all">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-stone-500 mb-2">Активные товары</p>
              <p className="display-font text-4xl font-bold text-green-700">{stats.activeProducts}</p>
            </div>
            <div className="h-14 w-14 rounded-2xl bg-green-100 flex items-center justify-center">
              <svg className="w-7 h-7 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
          <p className="mt-4 text-sm body-copy">
            Неактивных: {stats.totalProducts - stats.activeProducts}
          </p>
        </div>
      </div>

      <div className="glass-panel panel-xl p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-stone-950">Последние заказы</h2>
          <Link to="/admin/orders" className="secondary-btn">
            Все заказы
          </Link>
        </div>

        {recentOrders.length === 0 ? (
          <p className="text-center body-copy py-8">Нет заказов</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead>
                <tr className="border-b border-[rgba(23,21,19,0.08)]">
                  <th className="px-4 py-3 text-left text-xs font-bold uppercase tracking-wider text-stone-600">№</th>
                  <th className="px-4 py-3 text-left text-xs font-bold uppercase tracking-wider text-stone-600">Клиент</th>
                  <th className="px-4 py-3 text-right text-xs font-bold uppercase tracking-wider text-stone-600">Сумма</th>
                  <th className="px-4 py-3 text-left text-xs font-bold uppercase tracking-wider text-stone-600">Статус</th>
                  <th className="px-4 py-3 text-left text-xs font-bold uppercase tracking-wider text-stone-600">Дата</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.map((order) => (
                  <tr 
                    key={order.id}
                    className="border-b border-[rgba(23,21,19,0.06)] hover:bg-white/60 cursor-pointer transition-all"
                    onClick={() => window.location.href = `/admin/orders/${order.id}`}
                  >
                    <td className="px-4 py-4 text-sm font-bold text-stone-950">#{order.id}</td>
                    <td className="px-4 py-4 text-sm font-medium text-stone-950">{order.customerName}</td>
                    <td className="px-4 py-4 text-sm font-bold text-stone-950 text-right">{parseFloat(order.totalAmount).toFixed(2)} ₽</td>
                    <td className="px-4 py-4 text-sm"><StatusBadge status={order.status} /></td>
                    <td className="px-4 py-4 text-sm font-medium text-stone-700">
                      {new Date(order.createdAt).toLocaleDateString('ru-RU', {
                        day: '2-digit',
                        month: '2-digit',
                        year: 'numeric'
                      })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Link to="/admin/products/new" className="glass-panel panel-xl p-6 hover:shadow-[0_24px_64px_rgba(23,21,19,0.12)] transition-all group">
          <div className="flex items-center gap-4">
            <div className="h-12 w-12 rounded-2xl bg-stone-950 flex items-center justify-center group-hover:scale-110 transition-transform">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
            </div>
            <div>
              <h3 className="font-bold text-stone-950">Добавить товар</h3>
              <p className="text-sm body-copy">Создать новый товар</p>
            </div>
          </div>
        </Link>

        <Link to="/admin/categories/new" className="glass-panel panel-xl p-6 hover:shadow-[0_24px_64px_rgba(23,21,19,0.12)] transition-all group">
          <div className="flex items-center gap-4">
            <div className="h-12 w-12 rounded-2xl bg-stone-950 flex items-center justify-center group-hover:scale-110 transition-transform">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
              </svg>
            </div>
            <div>
              <h3 className="font-bold text-stone-950">Добавить категорию</h3>
              <p className="text-sm body-copy">Создать новую категорию</p>
            </div>
          </div>
        </Link>

        <Link to="/admin/brands/new" className="glass-panel panel-xl p-6 hover:shadow-[0_24px_64px_rgba(23,21,19,0.12)] transition-all group">
          <div className="flex items-center gap-4">
            <div className="h-12 w-12 rounded-2xl bg-stone-950 flex items-center justify-center group-hover:scale-110 transition-transform">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <div>
              <h3 className="font-bold text-stone-950">Добавить бренд</h3>
              <p className="text-sm body-copy">Создать новый бренд</p>
            </div>
          </div>
        </Link>
      </div>
    </div>
  );
};

export default AdminDashboard;
