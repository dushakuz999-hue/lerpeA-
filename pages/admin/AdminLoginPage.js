import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { adminLogin } from '../../api/admin';
import { useAdminAuth } from '../../context/AdminAuthContext';

const AdminLoginPage = () => {
  const navigate = useNavigate();
  const { login, isAuthenticated } = useAdminAuth();
  const [formData, setFormData] = useState({
    login: '',
    password: ''
  });
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [loginError, setLoginError] = useState('');

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/admin');
    }
  }, [isAuthenticated, navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
    if (loginError) {
      setLoginError('');
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.login.trim()) {
      newErrors.login = 'Логин обязателен';
    }
    
    if (!formData.password) {
      newErrors.password = 'Пароль обязателен';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    setLoginError('');
    
    if (!validateForm()) {
      return;
    }
    
    setIsLoading(true);
    
    try {
      const response = await adminLogin({
        login: formData.login,
        password: formData.password
      });
      
      if (response.token) {
        const adminData = response.admin || { login: formData.login };
        const success = login(response.token, adminData);
        
        if (success) {
          navigate('/admin');
        } else {
          setLoginError('Ошибка сохранения данных входа');
        }
      } else {
        setLoginError('Ошибка входа: токен не получен');
      }
    } catch (error) {
      if (error.response) {
        const status = error.response.status;
        const message = error.response.data?.error?.message || error.response.data?.message;
        
        if (status === 401) {
          setLoginError('Неверный логин или пароль');
        } else if (status === 400) {
          setLoginError(message || 'Некорректные данные');
        } else {
          setLoginError('Ошибка сервера. Попробуйте позже');
        }
      } else if (error.request) {
        setLoginError('Ошибка соединения с сервером');
      } else {
        setLoginError('Произошла ошибка. Попробуйте снова');
      }
      
      console.error('Login error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="app-shell min-h-screen flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <div className="mx-auto w-20 h-20 bg-stone-950 rounded-3xl flex items-center justify-center shadow-[0_20px_40px_rgba(23,21,19,0.18)] mb-6">
            <img 
              src="/logo/white_64x64.png" 
              alt="Perseus Logo" 
              className="h-full w-full object-contain p-3"
            />
          </div>
          <h1 className="display-font text-4xl font-bold text-stone-950">
            Perseus
          </h1>
          <p className="mt-2 text-xs font-semibold uppercase tracking-[0.28em] text-stone-500">
            Admin Panel
          </p>
          <h2 className="mt-6 text-xl font-bold text-stone-950">
            Административная панель
          </h2>
          <p className="mt-2 text-sm body-copy">
            Войдите для управления магазином
          </p>
        </div>

        <div className="glass-panel panel-xl p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            {loginError && (
              <div className="soft-panel panel-lg px-5 py-4 border-l-4 border-red-500">
                <div className="flex items-center gap-3">
                  <svg className="w-5 h-5 text-red-600" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                  </svg>
                  <p className="text-sm font-semibold text-red-700">{loginError}</p>
                </div>
              </div>
            )}

            <div>
              <label htmlFor="login" className="block text-sm font-semibold text-stone-700 mb-2">
                Логин
              </label>
              <input
                id="login"
                name="login"
                type="text"
                value={formData.login}
                onChange={handleChange}
                placeholder="Введите логин"
                disabled={isLoading}
                className="control-field"
                required
              />
              {errors.login && (
                <p className="mt-2 text-sm text-red-600 font-medium">{errors.login}</p>
              )}
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-semibold text-stone-700 mb-2">
                Пароль
              </label>
              <input
                id="password"
                name="password"
                type="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Введите пароль"
                disabled={isLoading}
                className="control-field"
                required
              />
              {errors.password && (
                <p className="mt-2 text-sm text-red-600 font-medium">{errors.password}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="primary-btn w-full disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <span className="flex items-center justify-center gap-3">
                  <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Вход...
                </span>
              ) : (
                'Войти'
              )}
            </button>
          </form>
        </div>

        <p className="text-center text-xs font-semibold uppercase tracking-wider text-stone-500">
          Доступ только для администраторов
        </p>
      </div>
    </div>
  );
};

export default AdminLoginPage;
