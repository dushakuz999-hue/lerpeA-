import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import DataTable from '../../components/admin/DataTable';
import Button from '../../components/Button';
import ConfirmDialog from '../../components/admin/ConfirmDialog';
import { useToast } from '../../context/ToastContext';
import { getAdminCategories, deleteCategory } from '../../api/categories';

const CategoryListPage = () => {
  const navigate = useNavigate();
  const { showSuccess, showError } = useToast();
  const [categories, setCategories] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    setIsLoading(true);
    setError('');
    
    try {
      const data = await getAdminCategories();
      setCategories(data.categories || data || []);
    } catch (err) {
      console.error('Error loading categories:', err);
      setError('Ошибка загрузки категорий. Попробуйте обновить страницу.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleEdit = (category) => {
    navigate(`/admin/categories/${category.id}/edit`);
  };

  const handleDeleteClick = (category) => {
    setDeleteConfirm(category);
  };

  const handleDeleteConfirm = async () => {
    if (!deleteConfirm) return;

    try {
      await deleteCategory(deleteConfirm.id);
      
      setCategories(categories.filter(c => c.id !== deleteConfirm.id));
      
      showSuccess(`Категория "${deleteConfirm.name}" успешно удалена`);
      
      setDeleteConfirm(null);
    } catch (err) {
      console.error('Error deleting category:', err);
      showError('Ошибка при удалении категории. Попробуйте снова.');
    }
  };

  const handleDeleteCancel = () => {
    setDeleteConfirm(null);
  };

  const handleAddCategory = () => {
    navigate('/admin/categories/new');
  };

  const columns = [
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
      key: 'slug',
      label: 'Slug',
      sortable: true
    },
    {
      key: 'createdAt',
      label: 'Дата создания',
      sortable: true,
      render: (value) => {
        if (!value) return '-';
        const date = new Date(value);
        return date.toLocaleDateString('ru-RU');
      }
    }
  ];

  return (
    <div className="space-y-6">
      <div className="glass-panel panel-xl p-6 md:p-8">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
          <div>
            <span className="pill-label">Управление</span>
            <h1 className="section-heading mt-4">Категории</h1>
            <p className="body-copy mt-3">
              Управление категориями товаров
            </p>
          </div>
          <button
            onClick={handleAddCategory}
            className="primary-btn"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Добавить категорию
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        <div className="soft-panel panel-lg p-4">
          <div className="text-xs font-semibold uppercase tracking-wider text-stone-500 mb-2">Всего категорий</div>
          <div className="display-font text-3xl font-bold text-stone-950">{categories.length}</div>
        </div>
        <div className="soft-panel panel-lg p-4">
          <div className="text-xs font-semibold uppercase tracking-wider text-stone-500 mb-2">Активные</div>
          <div className="display-font text-3xl font-bold text-green-700">{categories.length}</div>
        </div>
        <div className="soft-panel panel-lg p-4">
          <div className="text-xs font-semibold uppercase tracking-wider text-stone-500 mb-2">Последнее обновление</div>
          <div className="text-sm font-semibold text-stone-950">
            {categories.length > 0 ? new Date(Math.max(...categories.map(c => new Date(c.createdAt || 0)))).toLocaleDateString('ru-RU') : '-'}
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
              ) : categories.length === 0 ? (
                <tr>
                  <td colSpan={columns.length + 1} className="px-6 py-12 text-center body-copy">
                    Нет категорий. Добавьте первую категорию.
                  </td>
                </tr>
              ) : (
                categories.map((category) => (
                  <tr
                    key={category.id}
                    className="border-b border-[rgba(23,21,19,0.06)] hover:bg-white/60 transition-all"
                  >
                    {columns.map((column) => (
                      <td key={column.key} className="px-6 py-4 whitespace-nowrap text-sm text-stone-900 font-medium">
                        {column.render ? column.render(category[column.key], category) : category[column.key]}
                      </td>
                    ))}
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleEdit(category)}
                          className="inline-flex items-center gap-1.5 rounded-full border border-[rgba(23,21,19,0.08)] bg-white/80 px-3 py-1.5 text-xs font-semibold text-stone-900 transition-all hover:bg-stone-950 hover:text-white"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                          </svg>
                          Изменить
                        </button>
                        <button
                          onClick={() => handleDeleteClick(category)}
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

      <ConfirmDialog
        isOpen={deleteConfirm !== null}
        title="Подтверждение удаления"
        message={`Вы уверены, что хотите удалить категорию "${deleteConfirm?.name}"? Это действие нельзя отменить.`}
        onConfirm={handleDeleteConfirm}
        onCancel={handleDeleteCancel}
        confirmLabel="Удалить"
        cancelLabel="Отмена"
        confirmVariant="danger"
      />
    </div>
  );
};

export default CategoryListPage;
