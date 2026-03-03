import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const Dashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalCases: 0,
    activeCases: 0,
    totalClients: 0,
    upcomingHearings: 0,
    pendingTasks: 0,
    recentCases: []
  });
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');

      // Dava istatistikleri çek
      const caseStatsRes = await axios.get('/cases/stats/overview', {
        headers: { Authorization: `Bearer ${token}` }
      });

      // Müvekkil istatistikleri çek
      const clientStatsRes = await axios.get('/clients/stats/overview', {
        headers: { Authorization: `Bearer ${token}` }
      });

      setStats({
        totalCases: caseStatsRes.data.data.totalCases || 0,
        activeCases: caseStatsRes.data.data.activeCases || 0,
        totalClients: clientStatsRes.data.data.totalClients || 0,
        upcomingHearings: caseStatsRes.data.data.upcomingHearings || 0,
        pendingTasks: 5, // Sabit değer şimdilik
        recentCases: caseStatsRes.data.data.recentCases || []
      });

      // Bildirimler oluştur (role-based)
      generateNotifications();

    } catch (error) {
      console.error('Dashboard verileri alınırken hata:', error);
    } finally {
      setLoading(false);
    }
  };

  const generateNotifications = () => {
    const notifs = [];

    if (user?.role === 'manager') {
      notifs.push({
        id: 1,
        type: 'warning',
        title: 'Bekleyen Onaylar',
        message: '3 yeni müvekkil onay bekliyor',
        time: '2 saat önce'
      });
      notifs.push({
        id: 2,
        type: 'info',
        title: 'Aylık Rapor',
        message: 'Aylık faaliyet raporu hazırlandı',
        time: '1 gün önce'
      });
    }

    if (user?.role === 'lawyer') {
      notifs.push({
        id: 3,
        type: 'urgent',
        title: 'Duruşma Hatırlatması',
        message: 'Yarın saat 14:00 duruşmanız var',
        time: '1 saat önce'
      });
      notifs.push({
        id: 4,
        type: 'info',
        title: 'Yeni Görev',
        message: 'Size yeni bir dava atandı',
        time: '3 saat önce'
      });
    }

    if (user?.role === 'assistant') {
      notifs.push({
        id: 5,
        type: 'info',
        title: 'Belge Hazırlanacak',
        message: '2 davada belge hazırlığı gerekli',
        time: '30 dk önce'
      });
    }

    setNotifications(notifs);
  };

  const handleLogout = () => {
    logout();
  };

  const getRoleDisplayName = (role) => {
    const roleNames = {
      'manager': 'Müdür',
      'lawyer': 'Avukat',
      'assistant': 'Asistan',
      'secretary': 'Sekreter',
      'accountant': 'Muhasebeci',
      'intern': 'Stajyer'
    };
    return roleNames[role] || role;
  };

  const getNotificationIcon = (type) => {
    switch (type) {
      case 'urgent':
        return (
          <div className="w-8 h-8 bg-red-500 rounded-full flex items-center justify-center">
            <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
          </div>
        );
      case 'warning':
        return (
          <div className="w-8 h-8 bg-yellow-500 rounded-full flex items-center justify-center">
            <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
            </svg>
          </div>
        );
      default:
        return (
          <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
            <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
            </svg>
          </div>
        );
    }
  };

  const getRoleBasedActions = () => {
    const baseActions = [
      {
        title: 'Yeni Müvekkil',
        description: 'Müvekkil kaydı oluştur',
        icon: 'user-add',
        onClick: () => navigate('/clients/add'),
        color: 'blue',
        roles: ['manager', 'lawyer', 'assistant']
      },
      {
        title: 'Yeni Dava',
        description: 'Dava dosyası aç',
        icon: 'document-add',
        onClick: () => navigate('/cases/add'),
        color: 'green',
        roles: ['manager', 'lawyer']
      },
      {
        title: 'Müvekkil Listesi',
        description: 'Tüm müvekkillleri görüntüle',
        icon: 'users',
        onClick: () => navigate('/clients'),
        color: 'purple',
        roles: ['manager', 'lawyer', 'assistant', 'secretary']
      },
      {
        title: 'Dava Listesi',
        description: 'Aktif davaları incele',
        icon: 'briefcase',
        onClick: () => navigate('/cases'),
        color: 'indigo',
        roles: ['manager', 'lawyer', 'assistant', 'secretary']
      },
      {
        title: 'Mali Rapor',
        description: 'Gelir-gider analizi',
        icon: 'chart',
        onClick: () => alert('Mali rapor özelliği yakında...'),
        color: 'yellow',
        roles: ['manager', 'accountant']
      },
      {
        title: 'Kullanıcı Yönetimi',
        description: 'Personel ve yetki yönetimi',
        icon: 'cog',
        onClick: () => navigate('/admin'),
        color: 'red',
        roles: ['manager']
      },
      {
        title: 'Yargıtay Karar Arama',
        description: 'Emsal karar araştırması yap',
        icon: 'search-justice',
        onClick: () => navigate('/yargitay'),
        color: 'indigo',
        roles: ['manager', 'lawyer', 'assistant']
      }
    ];

    return baseActions.filter(action => action.roles.includes(user?.role));
  };

  const getActionIcon = (iconName, color) => {
    const iconClass = `w-5 h-5 text-white`;
    const bgColor = {
      blue: 'bg-blue-500',
      green: 'bg-green-500',
      purple: 'bg-purple-500',
      indigo: 'bg-indigo-500',
      yellow: 'bg-yellow-500',
      red: 'bg-red-500'
    }[color];

    const icons = {
      'user-add': <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />,
      'document-add': <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z" clipRule="evenodd" />,
      'users': <path d="M9 6a3 3 0 11-6 0 3 3 0 016 0zM17 6a3 3 0 11-6 0 3 3 0 016 0zM12.93 17c.046-.327.07-.66.07-1a6.97 6.97 0 00-1.5-4.33A5 5 0 0119 16v1h-6.07zM6 11a5 5 0 015 5v1H1v-1a5 5 0 015-5z" />,
      'briefcase': <path fillRule="evenodd" d="M6 6V5a3 3 0 013-3h2a3 3 0 013 3v1h2a2 2 0 012 2v6a2 2 0 01-2 2H4a2 2 0 01-2-2V8a2 2 0 012-2h2zm4-1a1 1 0 00-1 1v1h2V6a1 1 0 00-1-1z" clipRule="evenodd" />,
      'chart': <path d="M2 11a1 1 0 011-1h2a1 1 0 011 1v5a1 1 0 01-1 1H3a1 1 0 01-1-1v-5zM8 7a1 1 0 011-1h2a1 1 0 011 1v9a1 1 0 01-1 1H9a1 1 0 01-1-1V7zM14 4a1 1 0 011-1h2a1 1 0 011 1v12a1 1 0 01-1 1h-2a1 1 0 01-1-1V4z" />,
      'cog': <path fillRule="evenodd" d="M11.49 3.17c-.38-1.56-2.6-1.56-2.98 0a1.532 1.532 0 01-2.286.948c-1.372-.836-2.942.734-2.106 2.106.54.886.061 2.042-.947 2.287-1.561.379-1.561 2.6 0 2.978a1.532 1.532 0 01.947 2.287c-.836 1.372.734 2.942 2.106 2.106a1.532 1.532 0 012.287.947c.379 1.561 2.6 1.561 2.978 0a1.533 1.533 0 012.287-.947c1.372.836 2.942-.734 2.106-2.106a1.533 1.533 0 01.947-2.287c1.561-.379 1.561-2.6 0-2.978a1.532 1.532 0 01-.947-2.287c.836-1.372-.734-2.942-2.106-2.106a1.532 1.532 0 01-2.287-.947zM10 13a3 3 0 100-6 3 3 0 000 6z" clipRule="evenodd" />,
      'search-justice': <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
    };

    return (
      <div className={`w-8 h-8 ${bgColor} rounded-lg flex items-center justify-center mr-3`}>
        <svg className={iconClass} fill="currentColor" viewBox="0 0 20 20">
          {icons[iconName]}
        </svg>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center mr-3">
                <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 2L3 7v11c0 1.1.9 2 2 2h10c1.1 0 2-.9 2-2V7l-7-5zM8 15v-3h4v3H8z" clipRule="evenodd" />
                </svg>
              </div>
              <h1 className="text-2xl font-bold text-gray-900">Hukuk Bürosu</h1>
            </div>

            <div className="flex items-center space-x-4">
              <div className="text-right">
                <p className="text-sm font-medium text-gray-900">
                  {user?.firstName} {user?.lastName}
                </p>
                <p className="text-xs text-gray-500">
                  {getRoleDisplayName(user?.role)}
                </p>
              </div>

              {user?.role === 'manager' && (
                <button
                  onClick={() => navigate('/admin')}
                  className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-md text-sm font-medium"
                >
                  Admin Panel
                </button>
              )}

              <button
                onClick={handleLogout}
                className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-md text-sm font-medium"
              >
                Çıkış
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          {loading ? (
            <div className="flex justify-center items-center h-64">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
          ) : (
            <>
              {/* Welcome Section with Notifications */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
                {/* Welcome Card */}
                <div className="lg:col-span-2 bg-white overflow-hidden shadow rounded-lg">
                  <div className="px-4 py-5 sm:p-6">
                    <h2 className="text-lg font-medium text-gray-900 mb-2">
                      Hoş geldiniz, {user?.firstName} {user?.lastName}
                    </h2>
                    <p className="text-gray-600 mb-4">
                      Hukuk Bürosu Yönetim Sistemi'ne başarıyla giriş yaptınız.
                    </p>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="text-center p-3 bg-blue-50 rounded-lg">
                        <div className="text-2xl font-bold text-blue-600">{stats.activeCases}</div>
                        <div className="text-sm text-gray-600">Aktif Dava</div>
                      </div>
                      <div className="text-center p-3 bg-green-50 rounded-lg">
                        <div className="text-2xl font-bold text-green-600">{stats.totalClients}</div>
                        <div className="text-sm text-gray-600">Toplam Müvekkil</div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Notifications Card */}
                <div className="bg-white overflow-hidden shadow rounded-lg">
                  <div className="px-4 py-5 sm:p-6">
                    <h3 className="text-lg font-medium text-gray-900 mb-4">Bildirimler</h3>
                    <div className="space-y-3 max-h-48 overflow-y-auto">
                      {notifications.length > 0 ? (
                        notifications.map((notification) => (
                          <div key={notification.id} className="flex items-start space-x-3 p-2 hover:bg-gray-50 rounded-lg cursor-pointer">
                            {getNotificationIcon(notification.type)}
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium text-gray-900 truncate">
                                {notification.title}
                              </p>
                              <p className="text-xs text-gray-500 truncate">
                                {notification.message}
                              </p>
                              <p className="text-xs text-gray-400">
                                {notification.time}
                              </p>
                            </div>
                          </div>
                        ))
                      ) : (
                        <p className="text-sm text-gray-500 text-center py-4">
                          Yeni bildirim yok
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Enhanced Quick Stats */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
                <button
                  onClick={() => navigate('/cases')}
                  className="bg-white overflow-hidden shadow rounded-lg hover:shadow-md transition-shadow cursor-pointer group"
                >
                  <div className="p-5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center">
                        <div className="flex-shrink-0">
                          <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center group-hover:bg-blue-600 transition-colors">
                            <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M6 6V5a3 3 0 013-3h2a3 3 0 013 3v1h2a2 2 0 012 2v6a2 2 0 01-2 2H4a2 2 0 01-2-2V8a2 2 0 012-2h2zm4-1a1 1 0 00-1 1v1h2V6a1 1 0 00-1-1z" clipRule="evenodd" />
                            </svg>
                          </div>
                        </div>
                        <div className="ml-4">
                          <div className="text-2xl font-bold text-gray-900">{stats.activeCases}</div>
                          <div className="text-sm font-medium text-gray-500">Aktif Davalar</div>
                        </div>
                      </div>
                      <div className="text-xs text-green-600 font-medium">
                        +{stats.totalCases - stats.activeCases} Kapalı
                      </div>
                    </div>
                  </div>
                </button>

                <button
                  onClick={() => navigate('/clients')}
                  className="bg-white overflow-hidden shadow rounded-lg hover:shadow-md transition-shadow cursor-pointer group"
                >
                  <div className="p-5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center">
                        <div className="flex-shrink-0">
                          <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center group-hover:bg-green-600 transition-colors">
                            <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
                            </svg>
                          </div>
                        </div>
                        <div className="ml-4">
                          <div className="text-2xl font-bold text-gray-900">{stats.totalClients}</div>
                          <div className="text-sm font-medium text-gray-500">Müvekkiller</div>
                        </div>
                      </div>
                      <div className="text-xs text-blue-600 font-medium">
                        +2 Bu Ay
                      </div>
                    </div>
                  </div>
                </button>

                <div className="bg-white overflow-hidden shadow rounded-lg">
                  <div className="p-5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center">
                        <div className="flex-shrink-0">
                          <div className="w-10 h-10 bg-yellow-500 rounded-full flex items-center justify-center">
                            <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clipRule="evenodd" />
                            </svg>
                          </div>
                        </div>
                        <div className="ml-4">
                          <div className="text-2xl font-bold text-gray-900">{stats.upcomingHearings}</div>
                          <div className="text-sm font-medium text-gray-500">Bu Hafta Duruşma</div>
                        </div>
                      </div>
                      <div className="text-xs text-yellow-600 font-medium">
                        2 Yarın
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-white overflow-hidden shadow rounded-lg">
                  <div className="p-5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center">
                        <div className="flex-shrink-0">
                          <div className="w-10 h-10 bg-red-500 rounded-full flex items-center justify-center">
                            <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                            </svg>
                          </div>
                        </div>
                        <div className="ml-4">
                          <div className="text-2xl font-bold text-gray-900">{stats.pendingTasks}</div>
                          <div className="text-sm font-medium text-gray-500">Bekleyen Görevler</div>
                        </div>
                      </div>
                      <div className="text-xs text-red-600 font-medium">
                        3 Acil
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Quick Actions - Role Based */}
              <div className="bg-white shadow rounded-lg mb-6">
                <div className="px-4 py-5 sm:p-6">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Hızlı İşlemler</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {getRoleBasedActions().map((action, index) => (
                      <button
                        key={index}
                        onClick={action.onClick}
                        className={`bg-${action.color}-50 hover:bg-${action.color}-100 border border-${action.color}-200 rounded-lg p-4 text-left transition-colors group`}
                      >
                        <div className="flex items-center">
                          {getActionIcon(action.icon, action.color)}
                          <div>
                            <p className="font-medium text-gray-900 group-hover:text-gray-700">{action.title}</p>
                            <p className="text-sm text-gray-600">{action.description}</p>
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Recent Activity and Quick Lists */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Recent Cases */}
                <div className="bg-white shadow rounded-lg">
                  <div className="px-4 py-5 sm:p-6">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-lg font-medium text-gray-900">Son Davalar</h3>
                      <button
                        onClick={() => navigate('/cases')}
                        className="text-sm text-blue-600 hover:text-blue-500 font-medium"
                      >
                        Tümünü Gör
                      </button>
                    </div>
                    <div className="space-y-3">
                      {stats.recentCases.length > 0 ? (
                        stats.recentCases.slice(0, 5).map((caseItem, index) => (
                          <div key={index} className="flex items-center justify-between p-3 hover:bg-gray-50 rounded-lg cursor-pointer">
                            <div className="flex items-center space-x-3">
                              <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                                <svg className="w-5 h-5 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                                  <path fillRule="evenodd" d="M6 6V5a3 3 0 013-3h2a3 3 0 013 3v1h2a2 2 0 012 2v6a2 2 0 01-2 2H4a2 2 0 01-2-2V8a2 2 0 012-2h2zm4-1a1 1 0 00-1 1v1h2V6a1 1 0 00-1-1z" clipRule="evenodd" />
                                </svg>
                              </div>
                              <div>
                                <p className="text-sm font-medium text-gray-900">{caseItem.title || 'Dava Başlığı'}</p>
                                <p className="text-xs text-gray-500">{caseItem.caseNumber || 'Dosya No'}</p>
                              </div>
                            </div>
                            <div className="text-right">
                              <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${caseItem.status === 'active' ? 'bg-green-100 text-green-800' :
                                caseItem.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                                  'bg-gray-100 text-gray-800'
                                }`}>
                                {caseItem.status === 'active' ? 'Aktif' :
                                  caseItem.status === 'pending' ? 'Bekliyor' : 'Kapalı'}
                              </span>
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="text-center py-8">
                          <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                          </svg>
                          <p className="mt-2 text-sm text-gray-500">Henüz dava kaydı yok</p>
                          <button
                            onClick={() => navigate('/cases/add')}
                            className="mt-2 text-blue-600 hover:text-blue-500 text-sm font-medium"
                          >
                            İlk davayı oluştur
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Upcoming Tasks/Events */}
                <div className="bg-white shadow rounded-lg">
                  <div className="px-4 py-5 sm:p-6">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-lg font-medium text-gray-900">Yaklaşan Etkinlikler</h3>
                      <button className="text-sm text-blue-600 hover:text-blue-500 font-medium">
                        Takvimi Gör
                      </button>
                    </div>
                    <div className="space-y-3">
                      {/* Sample upcoming events */}
                      <div className="flex items-center justify-between p-3 hover:bg-gray-50 rounded-lg">
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 bg-yellow-100 rounded-full flex items-center justify-center">
                            <svg className="w-5 h-5 text-yellow-600" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clipRule="evenodd" />
                            </svg>
                          </div>
                          <div>
                            <p className="text-sm font-medium text-gray-900">Duruşma - İcra Takibi</p>
                            <p className="text-xs text-gray-500">Yarın 14:00</p>
                          </div>
                        </div>
                        <span className="inline-flex px-2 py-1 text-xs font-medium rounded-full bg-yellow-100 text-yellow-800">
                          Yarın
                        </span>
                      </div>

                      <div className="flex items-center justify-between p-3 hover:bg-gray-50 rounded-lg">
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                            <svg className="w-5 h-5 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M18 3a1 1 0 00-1.447-.894L8.763 6H5a3 3 0 000 6h.28l1.771 5.316A1 1 0 008 18h1a1 1 0 001-1v-4.382l6.553 3.276A1 1 0 0018 15V3z" clipRule="evenodd" />
                            </svg>
                          </div>
                          <div>
                            <p className="text-sm font-medium text-gray-900">Müvekkil Görüşmesi</p>
                            <p className="text-xs text-gray-500">Cumartesi 10:00</p>
                          </div>
                        </div>
                        <span className="inline-flex px-2 py-1 text-xs font-medium rounded-full bg-blue-100 text-blue-800">
                          Bu Hafta
                        </span>
                      </div>

                      <div className="flex items-center justify-between p-3 hover:bg-gray-50 rounded-lg">
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                            <svg className="w-5 h-5 text-red-600" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                            </svg>
                          </div>
                          <div>
                            <p className="text-sm font-medium text-gray-900">Ödeme Takibi</p>
                            <p className="text-xs text-gray-500">Gelecek Hafta Son</p>
                          </div>
                        </div>
                        <span className="inline-flex px-2 py-1 text-xs font-medium rounded-full bg-red-100 text-red-800">
                          Acil
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
};

export default Dashboard;