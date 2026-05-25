import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import Layout from '../components/Layout';
import Input from '../components/Input';
import Button from '../components/Button';
import { useAuth } from '../context/AuthContext';

const getApiError = (error) => error.response?.data?.error?.message || 'Не удалось выполнить вход';

const LoginPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const [apiError, setApiError] = useState('');

  const returnUrl = new URLSearchParams(location.search).get('returnUrl') || '/';
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = useForm({
    defaultValues: {
      email: '',
      password: ''
    }
  });

  const onSubmit = async (data) => {
    setApiError('');

    try {
      await login(data.email, data.password);
      navigate(returnUrl, { replace: true });
    } catch (error) {
      setApiError(getApiError(error));
    }
  };

  return (
    <Layout>
      <section className="mx-auto max-w-xl py-8">
        <div className="soft-panel panel-xl p-6 md:p-8">
          <span className="pill-label">Вход в систему</span>
          <h1 className="display-font mt-4 text-4xl font-bold text-stone-950">Вход в личный кабинет.</h1>
          <p className="mt-3 text-stone-600">Авторизуйтесь, чтобы управлять профилем, историей заказов и автозаполнением при заказе.</p>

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
              placeholder="Введите пароль"
              error={errors.password?.message}
              {...register('password', {
                required: 'Заполните все поля'
              })}
            />
            <Button type="submit" variant="primary" size="lg" fullWidth disabled={isSubmitting}>
              {isSubmitting ? 'Вход...' : 'Войти'}
            </Button>
          </form>

          <p className="mt-6 text-sm text-stone-600">
            Нет аккаунта? <Link to="/register" className="font-semibold text-stone-950 underline-offset-4 hover:underline">Зарегистрироваться</Link>
          </p>
        </div>
      </section>
    </Layout>
  );
};

export default LoginPage;
