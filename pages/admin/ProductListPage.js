import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import ConfirmDialog from '../../components/admin/ConfirmDialog';
import { useToast } from '../../context/ToastContext';
import { getAdminProducts, deleteProduct } from '../../api/admin';
import { toAssetUrl } from '../../utils/url';

const ProductListPage = () => {
  const navigate = useNavigate();
  const { showSuccess, showError } = useToast();
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [imageErrors, setImageErrors] = useState({});
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0
  });

  const loadProducts = useCallback(async () => {
    setIsLoading(true);
    setError('');
    
    try {
      const data = await getAdminProducts({
        page: pagination.page,
        limit: pagination.limit
      });
      
      setProducts(data.products || data || []);
      
      if (data.pagination) {
        setPagination(prev => ({
          ...prev,
          total: data.pagination.total,
          totalPages: data.pagination.totalPages
        }));
      }
    } catch (err) {
      console.error('Error loading products:', err);
      setError('Ошибка загрузки товаров. Попробуйте обновить страницу.');
    } finally {
      setIsLoading(false);
    }
  }, [pagination.page, pagination.limit]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const handleEdit = (product) => {
    navigate(`/admin/products/${product.id}/edit`);
  };

  const handleDeleteClick = (product) => {
    setDeleteConfirm(product);
  };

  const handleDeleteConfirm = async () => {
    if (!deleteConfirm) return;

    try {
      await deleteProduct(deleteConfirm.id);
      
      setProducts(products.filter(p => p.id !== deleteConfirm.id));
      
      showSuccess(`Товар "${deleteConfirm.name}" успешно удален`);
      
      setDeleteConfirm(null);
    } catch (err) {
      console.error('Error deleting product:', err);
      showError('Ошибка при удалении товара. Попробуйте снова.');
    }
  };

  const handleDeleteCancel = () => {
    setDeleteConfirm(null);
  };

  const handleAddProduct = () => {
    navigate('/admin/products/new');
  };

  const handleSearchChange = (e) => {
    setSearchQuery(e.target.value);
  };

  const getProductImageUrl = (product) => {
    if (!product?.mainImage) {
      return null;
    }

    if (product.mainImage.startsWith('http')) {
      return product.mainImage;
    }

    return toAssetUrl(product.mainImage);
  };

  const handleImageError = (productId) => {
    setImageErrors((prev) => ({
      ...prev,
      [productId]: true
    }));
  };

  const filteredProducts = products.filter(product => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    return (
      product.name?.toLowerCase().includes(query) ||
      product.brand?.name?.toLowerCase().includes(query) ||
      product.category?.name?.toLowerCase().includes(query) ||
      product.id.toString().includes(query)
    );
  });

  const stats = {
    total: products.length,
    active: products.filter(p => p.isActive).length,
    inactive: products.filter(p => !p.isActive).length,
    avgPrice: products.length > 0 
      ? products.reduce((sum, p) => sum + parseFloat(p.price || 0), 0) / products.length 
      : 0
  };

  const columns = [
    {
      key: 'image',
      label: 'Фото',
      sortable: false,
      render: (value, row) => {
        const imageUrl = getProductImageUrl(row);
        const hasImage = imageUrl && !imageErrors[row.id];

        return (
          <div className="flex items-center">
            {hasImage ? (
              <img
                src={imageUrl}
                alt={row.name}
                onError={() => handleImageError(row.id)}
                className="h-12 w-12 rounded-2xl border border-[rgba(23,21,19,0.08)] object-cover shadow-sm"
              />
            ) : (
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-dashed border-[rgba(23,21,19,0.14)] bg-stone-100 text-stone-400">
                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-8h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
            )}
          </div>
        );
      }
    },
    {
      key: 'id',
      label: 'ID',
      sortable: true
    },
    {
      key: 'name',
      label: 'Название',
      sortable: true
    },
    {
      key: 'brand',
      label: 'Бренд',
      sortable: true,
      render: (value, row) => row.brand?.name || '-'
    },
    {
      key: 'category',
      label: 'Категория',
      sortable: true,
      render: (value, row) => row.category?.name || '-'
    },
    {
      key: 'price',
      label: 'Цена',
      sortable: true,
      render: (value) => `${parseFloat(value).toFixed(2)} ₽`
    },
    {
      key: 'isActive',
      label: 'Статус',
      sortable: true,
      render: (value) => (
        <span
          className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${
            value
              ? 'bg-green-100 text-green-800 border border-green-200'
              : 'bg-stone-100 text-stone-600 border border-stone-200'
          }`}
        >
          {value ? 'Активен' : 'Неактивен'}
        </span>
      )
    }
  ];

  return (
    <div className="space-y-6">
      <div className="glass-panel panel-xl p-6 md:p-8">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
          <div>
            <span className="pill-label">Управление</span>
            <h1 className="section-heading mt-4">Товары</h1>
            <p className="body-copy mt-3">
              Управление товарами магазина
            </p>
          </div>
          <button
            onClick={handleAddProduct}
            className="primary-btn"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Добавить товар
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="soft-panel panel-lg p-4">
          <div className="text-xs font-semibold uppercase tracking-wider text-stone-500 mb-2">Всего товаров</div>
          <div className="display-font text-3xl font-bold text-stone-950">{stats.total}</div>
        </div>
        <div className="soft-panel panel-lg p-4">
          <div className="text-xs font-semibold uppercase tracking-wider text-stone-500 mb-2">Активные</div>
          <div className="display-font text-3xl font-bold text-green-700">{stats.active}</div>
        </div>
        <div className="soft-panel panel-lg p-4">
          <div className="text-xs font-semibold uppercase tracking-wider text-stone-500 mb-2">Неактивные</div>
          <div className="display-font text-3xl font-bold text-stone-500">{stats.inactive}</div>
        </div>
        <div className="soft-panel panel-lg p-4">
          <div className="text-xs font-semibold uppercase tracking-wider text-stone-500 mb-2">Средняя цена</div>
          <div className="display-font text-2xl font-bold text-stone-950">{stats.avgPrice.toFixed(0)} ₽</div>
        </div>
      </div>

      <div className="glass-panel panel-xl p-5">
        <label htmlFor="searchQuery" className="block text-sm font-semibold text-stone-700 mb-2">
          Поиск товаров
        </label>
        <div className="relative">
          <input
            id="searchQuery"
            type="text"
            value={searchQuery}
            onChange={handleSearchChange}
            placeholder="Поиск по названию, бренду, категории или ID..."
            className="control-field pl-11"
          />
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
                <th className="px-6 py-4 text-right text-xs font-bold uppercase tracking-wider text-stone-600">
                  Действия
                </th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={columns.length + 1} className="px-6 py-12 text-center">
                    <div className="inline-block animate-spin rounded-full h-10 w-10 border-4 border-stone-200 border-t-stone-950"></div>
                    <p className="mt-3 body-copy">Загрузка...</p>
                  </td>
                </tr>
              ) : filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={columns.length + 1} className="px-6 py-12 text-center body-copy">
                    {searchQuery ? 'Товары не найдены. Попробуйте изменить поисковый запрос.' : 'Нет товаров. Добавьте первый товар.'}
                  </td>
                </tr>
              ) : (
                filteredProducts.map((product) => (
                  <tr
                    key={product.id}
                    className="border-b border-[rgba(23,21,19,0.06)] hover:bg-white/60 transition-all"
                  >
                    {columns.map((column) => (
                      <td key={column.key} className="px-6 py-4 whitespace-nowrap text-sm text-stone-900 font-medium">
                        {column.render ? column.render(product[column.key], product) : product[column.key]}
                      </td>
                    ))}
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleEdit(product)}
                          className="inline-flex items-center gap-1.5 rounded-full border border-[rgba(23,21,19,0.08)] bg-white/80 px-3 py-1.5 text-xs font-semibold text-stone-900 transition-all hover:bg-stone-950 hover:text-white"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                          </svg>
                          Изменить
                        </button>
                        <button
                          onClick={() => handleDeleteClick(product)}
                          className="inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 transition-all hover:bg-red-600 hover:text-white hover:border-red-600"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                          Удалить
                        </button>
                      </div>
                    </td>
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
              Показано {((pagination.page - 1) * pagination.limit) + 1} - {Math.min(pagination.page * pagination.limit, pagination.total)} из {pagination.total} товаров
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

      <ConfirmDialog
        isOpen={deleteConfirm !== null}
        title="Подтверждение удаления"
        message={`Вы уверены, что хотите удалить товар "${deleteConfirm?.name}"? Это действие нельзя отменить.`}
        onConfirm={handleDeleteConfirm}
        onCancel={handleDeleteCancel}
        confirmLabel="Удалить"
        cancelLabel="Отмена"
        confirmVariant="danger"
      />
    </div>
  );
};

export default ProductListPage;
