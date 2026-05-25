import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import Layout from '../components/Layout';
import Input from '../components/Input';
import Button from '../components/Button';
import { useAuth } from '../context/AuthContext';

const phonePattern = /^(\+7|8)?[\s-]?\(?\d{3}\)?[\s-]?\d{3}[\s-]?\d{2}[\s-]?\d{2}$/;

const EditProfilePage = () => {
  const navigate = useNavigate();
  const { user, updateProfile } = useAuth();
  const [message, setMessage] = useState('');
  const [apiError, setApiError] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = useForm({
    defaultValues: {
      firstName: user?.firstName || '',
      lastName: user?.lastName || '',
      phone: user?.phone || '',
      address: user?.address || ''
    }
  });

  const onSubmit = async (data) => {
    setMessage('');
    setApiError('');
    try {
      await updateProfile(data);
      setMessage('Профиль обновлен успешно');
    } catch (error) {
      setApiError(error.response?.data?.error?.message || 'Не удалось обновить профиль');
    }
  };

  return (
    <Layout>
      <section className="mx-auto max-w-3xl py-8">
        <div className="soft-panel panel-xl p-6 md:p-8">
          <h1 className="display-font text-4xl font-bold text-stone-950">Редактирование профиля.</h1>
          <p className="mt-3 text-stone-600">Email остаётся неизменяемым, остальные контактные данные можно обновить в любой момент.</p>

          {message && <div className="mt-6 rounded-2xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{message}</div>}
          {apiError && <div className="mt-6 rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700">{apiError}</div>}

          <form onSubmit={handleSubmit(onSubmit)} className="mt-6">
            <Input label="Email" name="email" value={user?.email || ''} disabled />
            <Input label="Имя" name="firstName" error={errors.firstName?.message} {...register('firstName', { required: 'Имя и фамилия обязательны для заполнения' })} />
            <Input label="Фамилия" name="lastName" error={errors.lastName?.message} {...register('lastName', { required: 'Имя и фамилия обязательны для заполнения' })} />
            <Input
              label="Телефон"
              name="phone"
              placeholder="+7 (999) 123-45-67"
              error={errors.phone?.message}
              {...register('phone', {
                required: 'Некорректный формат телефона',
                pattern: {
                  value: phonePattern,
                  message: 'Некорректный формат телефона'
                }
              })}
            />
            <Input
              label="Адрес"
              name="address"
              placeholder="Город, улица, дом, квартира"
              error={errors.address?.message}
              {...register('address', {
                required: 'Адрес обязателен',
                minLength: {
                  value: 10,
                  message: 'Адрес должен содержать минимум 10 символов'
                }
              })}
            />
            <div className="mt-6 flex flex-wrap gap-3">
              <Button type="submit" variant="primary" disabled={isSubmitting}>{isSubmitting ? 'Сохранение...' : 'Сохранить'}</Button>
              <Button type="button" variant="outline" onClick={() => navigate('/profile')}>Отмена</Button>
            </div>
          </form>
        </div>
      </section>
    </Layout>
  );
};

export default EditProfilePage;
