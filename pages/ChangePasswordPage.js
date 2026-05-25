import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import Layout from '../components/Layout';
import Input from '../components/Input';
import Button from '../components/Button';
import { useAuth } from '../context/AuthContext';

const ChangePasswordPage = () => {
  const navigate = useNavigate();
  const { changePassword } = useAuth();
  const [message, setMessage] = useState('');
  const [apiError, setApiError] = useState('');
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting }
  } = useForm();

  const newPassword = watch('newPassword');

  const onSubmit = async (data) => {
    setMessage('');
    setApiError('');

    try {
      const response = await changePassword(data.currentPassword, data.newPassword, data.newPasswordConfirm);
      setMessage(response.message || 'Пароль изменен успешно');
    } catch (error) {
      setApiError(error.response?.data?.error?.message || 'Не удалось изменить пароль');
    }
  };

  return (
    <Layout>
      <section className="mx-auto max-w-3xl py-8">
        <div className="soft-panel panel-xl p-6 md:p-8">
          <h1 className="display-font text-4xl font-bold text-stone-950">Смена пароля.</h1>

          {message && <div className="mt-6 rounded-2xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{message}</div>}
          {apiError && <div className="mt-6 rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700">{apiError}</div>}

          <form onSubmit={handleSubmit(onSubmit)} className="mt-6">
            <Input label="Текущий пароль" name="currentPassword" type="password" error={errors.currentPassword?.message} {...register('currentPassword', { required: 'Введите текущий пароль' })} />
            <Input
              label="Новый пароль"
              name="newPassword"
              type="password"
              error={errors.newPassword?.message}
              {...register('newPassword', {
                required: 'Введите новый пароль',
                minLength: {
                  value: 8,
                  message: 'Пароль должен содержать минимум 8 символов'
                },
                validate: (value) => (
                  (/[A-Za-z]/.test(value) && /\d/.test(value) && /[^A-Za-z0-9]/.test(value))
                  || 'Пароль должен содержать буквы, цифры и специальные символы'
                )
              })}
            />
            <Input
              label="Подтверждение нового пароля"
              name="newPasswordConfirm"
              type="password"
              error={errors.newPasswordConfirm?.message}
              {...register('newPasswordConfirm', {
                required: 'Подтвердите новый пароль',
                validate: (value) => value === newPassword || 'Пароли не совпадают'
              })}
            />
            <div className="mt-6 flex flex-wrap gap-3">
              <Button type="submit" variant="primary" disabled={isSubmitting}>{isSubmitting ? 'Сохранение...' : 'Сменить пароль'}</Button>
              <Button type="button" variant="outline" onClick={() => navigate('/profile')}>Назад</Button>
            </div>
          </form>
        </div>
      </section>
    </Layout>
  );
};

export default ChangePasswordPage;
