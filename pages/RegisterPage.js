import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import Layout from '../components/Layout';
import Input from '../components/Input';
import Button from '../components/Button';
import { useAuth } from '../context/AuthContext';

const passwordRules = {
  required: 'Заполните все поля',
  minLength: {
    value: 8,
    message: 'Пароль должен содержать минимум 8 символов'
  },
  validate: {
    complex: (value) => (
      (/[A-Za-z]/.test(value) && /\d/.test(value) && /[^A-Za-z0-9]/.test(value))
      || 'Пароль должен содержать буквы, цифры и специальные символы'
    )
  }
};

const getApiError = (error) => error.response?.data?.error?.message || 'Не удалось выполнить регистрацию';

const RegisterPage = () => {
  const navigate = useNavigate();
  const { register: registerClient } = useAuth();
  const [apiError, setApiError] = useState('');
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting }
  } = useForm({
    defaultValues: {
      email: '',
      password: '',
      passwordConfirm: ''
    }
  });

  const password = watch('password');

  const onSubmit = async (data) => {
    setApiError('');

    try {
      await registerClient(data.email, data.password, data.passwordConfirm);
      navigate('/', { replace: true });
    } catch (error) {
      setApiError(getApiError(error));
    }
  };

  return (
    <Layout>
      <section className="mx-auto max-w-xl py-8">
        <div className="soft-panel panel-xl p-6 md:p-8">
          <span className="pill-label">Регистрация</span>
          <h1 className="display-font mt-4 text-4xl font-bold text-stone-950">Создайте аккаунт.</h1>
          <p className="mt-3 text-stone-600">После регистрации профиль сразу станет доступен для истории заказов и автозаполнения.</p>

          {apiError && <div className="mt-6 rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700">{apiError}</div>}

          <form onSubmit={handleSubmit(onSubmit)} className="mt-6">
            <Input
              label="Email"
              name="email"
              type="email"
              placeholder="example@mail.ru"
              error={errors.email?.message}
              {...register('email', {
                required: 'Заполните все поля',
                pattern: {
                  value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                  message: 'Некорректный формат email'
                }
              })}
            />
            <Input
              label="Пароль"
              name="password"
              type="password"
              placeholder="Минимум 8 символов"
              error={errors.password?.message}
              {...register('password', passwordRules)}
            />
            <Input
              label="Подтверждение пароля"
              name="passwordConfirm"
              type="password"
              placeholder="Повторите пароль"
              error={errors.passwordConfirm?.message}
              {...register('passwordConfirm', {
                required: 'Заполните все поля',
                validate: (value) => value === password || 'Пароли не совпадают'
              })}
            />
            <Button type="submit" variant="primary" size="lg" fullWidth disabled={isSubmitting}>
              {isSubmitting ? 'Создание...' : 'Зарегистрироваться'}
            </Button>
          </form>

          <p className="mt-6 text-sm text-stone-600">
            Уже есть аккаунт? <Link to="/login" className="font-semibold text-stone-950 underline-offset-4 hover:underline">Войти</Link>
          </p>
        </div>
      </section>
    </Layout>
  );
};

export default RegisterPage;
