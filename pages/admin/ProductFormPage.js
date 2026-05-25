import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Input from '../../components/Input';
import Select from '../../components/Select';
import Button from '../../components/Button';
import Checkbox from '../../components/Checkbox';
import ImageUploader from '../../components/admin/ImageUploader';
import VariantEditor from '../../components/admin/VariantEditor';
import { createProduct, updateProduct, getAdminProductById } from '../../api/products';
import { getAdminBrands } from '../../api/brands';
import { getAdminCategories } from '../../api/categories';
import { getSizes } from '../../api/admin';

const ProductFormPage = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditMode = Boolean(id);

  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    brandId: '',
    categoryId: '',
    description: '',
    price: '',
    isActive: true
  });

  const [images, setImages] = useState([]);
  const [mainImageIndex, setMainImageIndex] = useState(0);
  const [variants, setVariants] = useState([]);

  const [brands, setBrands] = useState([]);
  const [categories, setCategories] = useState([]);
  const [sizes, setSizes] = useState([]);

  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [errors, setErrors] = useState({});
  const [generalError, setGeneralError] = useState('');

  useEffect(() => {
    loadReferenceData();
  }, []);

  useEffect(() => {
    if (isEditMode && id) {
      loadProductData();
    }
  }, [id, isEditMode]);

  const loadReferenceData = async () => {
    setIsLoading(true);
    try {
      const [brandsData, categoriesData, sizesData] = await Promise.all([
        getAdminBrands(),
        getAdminCategories(),
        getSizes()
      ]);

      setBrands(brandsData.brands || brandsData || []);
      setCategories(categoriesData.categories || categoriesData || []);
      setSizes(sizesData.sizes || sizesData || []);
    } catch (err) {
      console.error('Error loading reference data:', err);
      setGeneralError('Ошибка загрузки данных. Попробуйте обновить страницу.');
    } finally {
      setIsLoading(false);
    }
  };

  const loadProductData = async () => {
    setIsLoading(true);
    try {
      const product = await getAdminProductById(id);

      setFormData({
        name: product.name || '',
        slug: product.slug || '',
        brandId: product.brandId || '',
        categoryId: product.categoryId || '',
        description: product.description || '',
        price: product.price || '',
        isActive: product.isActive !== undefined ? product.isActive : true
      });

      if (product.images && product.images.length > 0) {
        const existingImages = product.images.map((img, index) => ({
          id: img.id,
          imageUrl: img.imageUrl, // Keep original field name for consistency
          url: img.imageUrl, // Also set url for compatibility
          isNew: false,
          file: null
        }));
        setImages(existingImages);

        const mainImageUrl = product.mainImage;
        const mainIndex = product.images.findIndex(img => img.imageUrl === mainImageUrl);
        setMainImageIndex(mainIndex >= 0 ? mainIndex : 0);
      }

      if (product.variants && product.variants.length > 0) {
        const existingVariants = product.variants.map(v => ({
          sizeId: v.sizeId,
          stock: v.stock
        }));
        setVariants(existingVariants);
      }
    } catch (err) {
      console.error('Error loading product:', err);
      setGeneralError('Ошибка загрузки товара. Попробуйте обновить страницу.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));

    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleSelectChange = (e) => {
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

    // Simple slug generation: lowercase, replace spaces with hyphens
    const slug = formData.name
      .toLowerCase()
      .trim()
      .replace(/[^a-zа-яё0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-');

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

    if (!formData.brandId) {
      newErrors.brandId = 'Выберите бренд';
    }

    if (!formData.categoryId) {
      newErrors.categoryId = 'Выберите категорию';
    }

    if (!formData.description.trim()) {
      newErrors.description = 'Описание обязательно';
    }

    if (!formData.price || parseFloat(formData.price) <= 0) {
      newErrors.price = 'Укажите корректную цену';
    }

    if (images.length === 0) {
      newErrors.images = 'Добавьте хотя бы одно изображение';
    }

    if (variants.length === 0) {
      newErrors.variants = 'Добавьте хотя бы один размер';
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
        const hasNewImages = images.some(img => img.isNew && img.file);

        if (hasNewImages) {
          const formDataToSend = new FormData();

          formDataToSend.append('name', formData.name);
          formDataToSend.append('slug', formData.slug);
          formDataToSend.append('brandId', formData.brandId);
          formDataToSend.append('categoryId', formData.categoryId);
          formDataToSend.append('description', formData.description);
          formDataToSend.append('price', formData.price);
          formDataToSend.append('isActive', formData.isActive);

          images.forEach((image) => {
            if (image.isNew && image.file) {
              formDataToSend.append('images', image.file);
            }
          });

          const existingImages = images
            .filter(img => !img.isNew)
            .map((img, index) => ({
              imageUrl: img.url,
              sortOrder: index
            }));
          formDataToSend.append('existingImages', JSON.stringify(existingImages));

          const mainImage = images[mainImageIndex];
          if (mainImage) {
            if (mainImage.isNew) {
              formDataToSend.append('mainImageIndex', mainImageIndex);
            } else {
              formDataToSend.append('mainImage', mainImage.url);
            }
          }

          formDataToSend.append('variants', JSON.stringify(variants));

          await updateProduct(id, formDataToSend);
        } else {
          const updateData = {
            name: formData.name,
            slug: formData.slug,
            brandId: formData.brandId,
            categoryId: formData.categoryId,
            description: formData.description,
            price: formData.price,
            isActive: formData.isActive,
            mainImage: images[mainImageIndex]?.url || null,
            images: images.map((img, index) => ({
              imageUrl: img.url,
              sortOrder: index
            })),
            variants: variants
          };

          await updateProduct(id, updateData);
        }
      } else {
        const formDataToSend = new FormData();

        formDataToSend.append('name', formData.name);
        formDataToSend.append('slug', formData.slug);
        formDataToSend.append('brandId', formData.brandId);
        formDataToSend.append('categoryId', formData.categoryId);
        formDataToSend.append('description', formData.description);
        formDataToSend.append('price', formData.price);
        formDataToSend.append('isActive', formData.isActive);

        images.forEach((image) => {
          if (image.isNew && image.file) {
            formDataToSend.append('images', image.file);
          }
        });

        formDataToSend.append('mainImageIndex', mainImageIndex);

        formDataToSend.append('variants', JSON.stringify(variants));

        await createProduct(formDataToSend);
      }

      navigate('/admin/products');
    } catch (err) {
      console.error('Error saving product:', err);
      
      if (err.response?.data?.error) {
        setGeneralError(err.response.data.error.message || 'Ошибка при сохранении товара');
      } else if (err.response?.data?.message) {
        setGeneralError(err.response.data.message);
      } else {
        setGeneralError('Ошибка при сохранении товара. Попробуйте снова.');
      }
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    navigate('/admin/products');
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-600">Загрузка...</div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">
          {isEditMode ? 'Редактирование товара' : 'Создание товара'}
        </h1>
        <p className="mt-1 text-sm text-gray-600">
          {isEditMode
            ? 'Измените информацию о товаре'
            : 'Заполните информацию о новом товаре'}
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
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            Основная информация
          </h2>

          <Input
            label="Название товара"
            name="name"
            value={formData.name}
            onChange={handleInputChange}
            onBlur={generateSlug}
            placeholder="Например: Nike Air Max 270"
            error={errors.name}
            required
          />

          <Input
            label="Slug (URL)"
            name="slug"
            value={formData.slug}
            onChange={handleInputChange}
            placeholder="nike-air-max-270"
            error={errors.slug}
            required
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Select
              label="Бренд"
              name="brandId"
              value={formData.brandId}
              onChange={handleSelectChange}
              options={brands.map(brand => ({
                value: brand.id,
                label: brand.name
              }))}
              placeholder="Выберите бренд"
              error={errors.brandId}
              required
            />

            <Select
              label="Категория"
              name="categoryId"
              value={formData.categoryId}
              onChange={handleSelectChange}
              options={categories.map(category => ({
                value: category.id,
                label: category.name
              }))}
              placeholder="Выберите категорию"
              error={errors.categoryId}
              required
            />
          </div>

          <div className="mb-4">
            <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
              Описание
              <span className="text-red-500 ml-1">*</span>
            </label>
            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              rows={4}
              placeholder="Подробное описание товара..."
              className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent ${
                errors.description ? 'border-red-500' : 'border-gray-300'
              }`}
            />
            {errors.description && (
              <p className="mt-1 text-sm text-red-500">{errors.description}</p>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Цена (₽)"
              name="price"
              type="number"
              step="0.01"
              min="0"
              value={formData.price}
              onChange={handleInputChange}
              placeholder="0.00"
              error={errors.price}
              required
            />

            <div className="pt-6">
              <Checkbox
                id="isActive"
                checked={formData.isActive}
                onChange={(e) => handleInputChange({ target: { name: 'isActive', value: e.target.checked } })}
                label="Товар активен (отображается в каталоге)"
              />
            </div>
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
          <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <svg className="w-5 h-5 mr-2 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            Изображения
          </h2>

          <ImageUploader
            images={images}
            onImagesChange={setImages}
            mainImageIndex={mainImageIndex}
            onMainImageChange={setMainImageIndex}
            error={errors.images}
          />
        </div>

        <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
          <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <svg className="w-5 h-5 mr-2 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
            </svg>
            Размеры и остатки
          </h2>

          <VariantEditor
            sizes={sizes}
            variants={variants}
            onVariantsChange={setVariants}
            error={errors.variants}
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
                : 'Создать товар'}
          </Button>
        </div>
      </form>
    </div>
  );
};

export default ProductFormPage;
