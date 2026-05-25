import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Input from '../../components/Input';
import Button from '../../components/Button';
import { createBrand, updateBrand, getAdminBrands } from '../../api/brands';

const BrandFormPage = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditMode = Boolean(id);

  const [formData, setFormData] = useState({
    name: '',
    slug: ''
  });

  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [errors, setErrors] = useState({});
  const [generalError, setGeneralError] = useState('');

  useEffect(() => {
    if (isEditMode && id) {
      loadBrandData();
    }
  }, [id, isEditMode]);

  const loadBrandData = async () => {
    setIsLoading(true);
    try {
      const data = await getAdminBrands();
      const brands = data.brands || data || [];
      const brand = brands.find(b => b.id === parseInt(id));

      if (brand) {
        setFormData({
          name: brand.name || '',
          slug: brand.slug || ''
        });
      } else {
        setGeneralError('Бренд не найден');
      }
    } catch (err) {
      console.error('Error loading brand:', err);
      setGeneralError('Ошибка загрузки бренда. Попробуйте обновить страницу.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const generateSlug = () => {
    if (!formData.name) return;

    // Transliteration map for Cyrillic characters
    const translitMap = {
      'а': 'a', 'б': 'b', 'в': 'v', 'г': 'g', 'д': 'd', 'е': 'e', 'ё': 'e',
      'ж': 'zh', 'з': 'z', 'и': 'i', 'й': 'y', 'к': 'k', 'л': 'l', 'м': 'm',
      'н': 'n', 'о': 'o', 'п': 'p', 'р': 'r', 'с': 's', 'т': 't', 'у': 'u',
      'ф': 'f', 'х': 'h', 'ц': 'ts', 'ч': 'ch', 'ш': 'sh', 'щ': 'sch',
      'ъ': '', 'ы': 'y', 'ь': '', 'э': 'e', 'ю': 'yu', 'я': 'ya'
    };

    // Slug generation: lowercase, transliterate, replace spaces with hyphens
    const slug = formData.name
      .toLowerCase()
      .trim()
      .split('')
      .map(char => translitMap[char] || char)
      .join('')
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-+|-+$/g, '');

    setFormData(prev => ({ ...prev, slug }));
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Название обязательно';
    }

    if (!formData.slug.trim()) {
      newErrors.slug = 'Slug обязателен';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setGeneralError('');

    if (!validateForm()) {
      setGeneralError('Пожалуйста, исправьте ошибки в форме');
      return;
    }

    setIsSaving(true);

    try {
      if (isEditMode) {
        await updateBrand(id, formData);
      } else {
        await createBrand(formData);
      }

      navigate('/admin/brands');
    } catch (err) {
      console.error('Error saving brand:', err);
      
      if (err.response?.data?.error) {
        setGeneralError(err.response.data.error.message || 'Ошибка при сохранении бренда');
      } else if (err.response?.data?.message) {
        setGeneralError(err.response.data.message);
      } else {
        setGeneralError('Ошибка при сохранении бренда. Попробуйте снова.');
      }
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    navigate('/admin/brands');
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-600">Загрузка...</div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">
          {isEditMode ? 'Редактирование бренда' : 'Создание бренда'}
        </h1>
        <p className="mt-1 text-sm text-gray-600">
          {isEditMode
            ? 'Измените информацию о бренде'
            : 'Заполните информацию о новом бренде'}
        </p>
      </div>

      {generalError && (
        <div className="mb-6 bg-red-50 border-l-4 border-red-500 text-red-700 px-4 py-3 rounded-lg shadow-sm">
          <div className="flex items-center">
            <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
            </svg>
            <p className="text-sm font-medium">{generalError}</p>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
          <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <svg className="w-5 h-5 mr-2 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            Информация о бренде
          </h2>

          <Input
            label="Название бренда"
            name="name"
            value={formData.name}
            onChange={handleInputChange}
            onBlur={generateSlug}
            placeholder="Например: Nike"
            error={errors.name}
            required
          />

          <Input
            label="Slug (URL)"
            name="slug"
            value={formData.slug}
            onChange={handleInputChange}
            placeholder="nike"
            error={errors.slug}
            required
          />
        </div>

        <div className="flex items-center justify-end space-x-4 pt-4">
          <Button
            type="button"
            onClick={handleCancel}
            variant="secondary"
            disabled={isSaving}
          >
            Отмена
          </Button>
          <Button
            type="submit"
            variant="primary"
            disabled={isSaving}
          >
            {isSaving 
              ? 'Сохранение...' 
              : isEditMode 
                ? 'Сохранить изменения' 
                : 'Создать бренд'}
          </Button>
        </div>
      </form>
    </div>
  );
};

export default BrandFormPage;
