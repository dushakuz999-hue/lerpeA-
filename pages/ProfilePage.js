import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import Button from '../components/Button';
import AvatarUpload from '../components/AvatarUpload';
import { useAuth } from '../context/AuthContext';
import { getProfile } from '../api/authApi';

const ProfilePage = () => {
  const navigate = useNavigate();
  const { user, logout, uploadAvatar, deleteAvatar } = useAuth();
  const [profile, setProfile] = useState(user);
  const [ordersCount, setOrdersCount] = useState(0);
  const [isAvatarLoading, setIsAvatarLoading] = useState(false);

  useEffect(() => {
    const loadProfile = async () => {
      const response = await getProfile();
      setProfile(response.user);
      setOrdersCount(response.ordersCount);
    };

    loadProfile();
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const handleAvatarUpload = async (file) => {
    setIsAvatarLoading(true);
    try {
      const response = await uploadAvatar(file);
      setProfile(response.user);
    } finally {
      setIsAvatarLoading(false);
    }
  };

  const handleAvatarDelete = async () => {
    setIsAvatarLoading(true);
    try {
      const response = await deleteAvatar();
      setProfile(response.user);
    } finally {
      setIsAvatarLoading(false);
    }
  };

  return (
    <Layout>
      <section className="space-y-6 py-4">
        <div className="soft-panel panel-xl p-6 md:p-8">
          <span className="pill-label">Профиль</span>
          <div className="mt-4 flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
            <div>
              <h1 className="display-font text-4xl font-bold text-stone-950">Личный кабинет.</h1>
              <p className="mt-3 text-stone-600">Управляйте контактными данными и отслеживайте связанные заказы.</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Button type="button" variant="outline" onClick={() => navigate('/profile/edit')}>Редактировать профиль</Button>
              <Button type="button" variant="outline" onClick={() => navigate('/profile/change-password')}>Сменить пароль</Button>
              <Button type="button" variant="primary" onClick={handleLogout}>Выйти</Button>
            </div>
          </div>
        </div>

        <AvatarUpload user={profile} onUpload={handleAvatarUpload} onDelete={handleAvatarDelete} isLoading={isAvatarLoading} />

        <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="soft-panel panel-xl p-6">
            <h2 className="text-2xl font-bold text-stone-950">Контактные данные</h2>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div><p className="text-xs uppercase tracking-[0.18em] text-stone-500">Имя</p><p className="mt-1 text-lg text-stone-950">{profile?.firstName || 'Не указано'}</p></div>
              <div><p className="text-xs uppercase tracking-[0.18em] text-stone-500">Фамилия</p><p className="mt-1 text-lg text-stone-950">{profile?.lastName || 'Не указано'}</p></div>
              <div><p className="text-xs uppercase tracking-[0.18em] text-stone-500">Email</p><p className="mt-1 text-lg text-stone-950 break-all">{profile?.email}</p></div>
              <div><p className="text-xs uppercase tracking-[0.18em] text-stone-500">Телефон</p><p className="mt-1 text-lg text-stone-950">{profile?.phone || 'Не указано'}</p></div>
              <div className="sm:col-span-2"><p className="text-xs uppercase tracking-[0.18em] text-stone-500">Адрес</p><p className="mt-1 text-lg text-stone-950">{profile?.address || 'Не указан'}</p></div>
            </div>
          </div>

          <div className="soft-panel panel-xl p-6">
            <h2 className="text-2xl font-bold text-stone-950">Заказы</h2>
            <p className="mt-3 text-stone-600">В профиле хранится ваша история покупок и можно быстро вернуться к деталям.</p>
            <div className="mt-6 rounded-[28px] bg-white/70 p-5">
              <p className="text-xs uppercase tracking-[0.18em] text-stone-500">Количество заказов</p>
              <p className="mt-2 text-5xl font-extrabold tracking-[-0.05em] text-stone-950">{ordersCount}</p>
            </div>
            <Link to="/profile/orders" className="mt-6 inline-flex min-h-[44px] items-center font-semibold text-stone-950 underline-offset-4 hover:underline">
              Смотреть историю заказов
            </Link>
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default ProfilePage;
