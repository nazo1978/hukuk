import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [stats, setStats] = useState({
    users: { total: 0, active: 0, lawyers: 0, assistants: 0 },
    clients: { total: 0, individual: 0, corporate: 0, active: 0 },
    cases: { total: 0, active: 0, hukuk: 0, ceza: 0, idari: 0 },
    executions: { total: 0, active: 0, pending: 0, completed: 0 },
    consultations: { total: 0, pending: 0, inProgress: 0, completed: 0 },
    tasks: { total: 0, pending: 0, overdue: 0, completed: 0 },
    notifications: { total: 0, pending: 0, delivered: 0, overdue: 0 },
    cashFlow: { totalIncome: 0, totalExpense: 0, balance: 0, pendingPayments: 0 },
    documents: { total: 0, templates: 0, active: 0, published: 0 },
    calendar: { total: 0, upcoming: 0, today: 0, thisWeek: 0 },
    calculations: { total: 0, templates: 0, recent: 0, popular: 0 },
    archive: { total: 0, recent: 0, size: 0, categories: 0 },
    forum: { total: 0, active: 0, answered: 0, participants: 0 },
    knowledge: { total: 0, published: 0, popular: 0, recent: 0 }
  });
  const [recentActivities, setRecentActivities] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user?.role !== 'manager') {
      navigate('/dashboard');
      return;
    }
    fetchAdminStats();
  }, [user, navigate]);

  const fetchAdminStats = async () => {
    try {
      setLoading(true);
      
      // Paralel olarak tüm istatistikleri al
      const [usersRes, clientsRes, casesRes, executionsRes, consultationsRes, tasksRes, notificationsRes, cashRes, documentsRes, calendarRes, calculationsRes, archiveRes, forumRes, knowledgeRes] = await Promise.all([
        axios.get('/users'),
        axios.get('/clients'),
        axios.get('/cases'),
        axios.get('/executions/stats/overview').catch(() => ({ data: { data: {} } })),
        axios.get('/consultations/stats/overview').catch(() => ({ data: { data: {} } })),
        axios.get('/tasks/stats/overview').catch(() => ({ data: { data: {} } })),
        axios.get('/notifications/stats/overview').catch(() => ({ data: { data: {} } })),
        axios.get('/cash-transactions/stats/overview').catch(() => ({ data: { data: {} } })),
        axios.get('/document-templates/stats/overview').catch(() => ({ data: { data: {} } })),
        axios.get('/calendar-events/stats/overview').catch(() => ({ data: { data: {} } })),
        axios.get('/calculations/stats/overview').catch(() => ({ data: { data: {} } })),
        axios.get('/archive-entries/stats/overview').catch(() => ({ data: { data: {} } })),
        axios.get('/forum-topics/stats/overview').catch(() => ({ data: { data: {} } })),
        axios.get('/knowledge-entries/stats/overview').catch(() => ({ data: { data: {} } }))
      ]);

      // Kullanıcı istatistikleri
      const users = usersRes.data.data || [];
      const userStats = {
        total: users.length,
        active: users.filter(u => u.isActive).length,
        lawyers: users.filter(u => u.role === 'lawyer').length,
        assistants: users.filter(u => u.role === 'assistant').length
      };

      // Müvekkil istatistikleri
      const clients = clientsRes.data.data || [];
      const clientStats = {
        total: clients.length,
        individual: clients.filter(c => c.type === 'individual').length,
        corporate: clients.filter(c => c.type === 'corporate').length,
        active: clients.filter(c => c.clientStatus === 'active').length
      };

      // Dava istatistikleri
      const cases = casesRes.data.data || [];
      const caseStats = {
        total: cases.length,
        active: cases.filter(c => c.status === 'active').length,
        hukuk: cases.filter(c => c.caseType?.legalType === 'hukuk').length,
        ceza: cases.filter(c => c.caseType?.legalType === 'ceza').length,
        idari: cases.filter(c => c.caseType?.legalType === 'idari').length
      };

      // İcra istatistikleri
      const executionData = executionsRes.data.data || {};
      const executionStats = {
        total: executionData.totalExecutions || 0,
        active: executionData.activeExecutions || 0,
        pending: executionData.pendingExecutions || 0,
        completed: executionData.completedExecutions || 0
      };

      // Danışmanlık istatistikleri
      const consultationData = consultationsRes.data.data || {};
      const consultationStats = {
        total: consultationData.totalConsultations || 0,
        pending: consultationData.pendingConsultations || 0,
        inProgress: consultationData.inProgressConsultations || 0,
        completed: consultationData.completedConsultations || 0
      };

      // Görev istatistikleri
      const taskData = tasksRes.data.data || {};
      const taskStats = {
        total: taskData.totalTasks || 0,
        pending: taskData.pendingTasks || 0,
        overdue: taskData.overdueTasks || 0,
        completed: taskData.completedTasks || 0
      };

      // Tebligat istatistikleri
      const notificationData = notificationsRes.data.data || {};
      const notificationStats = {
        total: notificationData.totalNotifications || 0,
        pending: notificationData.pendingNotifications || 0,
        delivered: notificationData.deliveredNotifications || 0,
        overdue: notificationData.overdueNotifications || 0
      };

      // Kasa istatistikleri
      const cashData = cashRes.data.data || {};
      const cashStats = {
        totalIncome: cashData.totalIncome || 0,
        totalExpense: cashData.totalExpense || 0,
        balance: cashData.balance || 0,
        pendingPayments: cashData.pendingPayments || 0
      };

      // Belge şablonu istatistikleri
      const documentData = documentsRes.data.data || {};
      const documentStats = {
        total: documentData.totalDocuments || 0,
        templates: documentData.totalTemplates || 0,
        active: documentData.activeDocuments || 0,
        published: documentData.publishedDocuments || 0
      };

      // Ajanda istatistikleri
      const calendarData = calendarRes.data.data || {};
      const calendarStats = {
        total: calendarData.totalEvents || 0,
        upcoming: calendarData.upcomingEvents || 0,
        today: calendarData.todayEvents || 0,
        thisWeek: calendarData.thisWeekEvents || 0
      };

      // Hesaplama istatistikleri
      const calculationData = calculationsRes.data.data || {};
      const calculationStats = {
        total: calculationData.totalCalculations || 0,
        templates: calculationData.totalTemplates || 0,
        recent: calculationData.recentCalculations || 0,
        popular: calculationData.popularCalculations || 0
      };

      // Arşiv istatistikleri
      const archiveData = archiveRes.data.data || {};
      const archiveStats = {
        total: archiveData.totalEntries || 0,
        recent: archiveData.recentEntries || 0,
        size: archiveData.totalSize || 0,
        categories: archiveData.totalCategories || 0
      };

      // Forum istatistikleri
      const forumData = forumRes.data.data || {};
      const forumStats = {
        total: forumData.totalTopics || 0,
        active: forumData.activeTopics || 0,
        answered: forumData.answeredTopics || 0,
        participants: forumData.totalParticipants || 0
      };

      // Bilgi havuzu istatistikleri
      const knowledgeData = knowledgeRes.data.data || {};
      const knowledgeStats = {
        total: knowledgeData.totalEntries || 0,
        published: knowledgeData.publishedEntries || 0,
        popular: knowledgeData.popularEntries || 0,
        recent: knowledgeData.recentEntries || 0
      };

      setStats({
        users: userStats,
        clients: clientStats,
        cases: caseStats,
        executions: executionStats,
        consultations: consultationStats,
        tasks: taskStats,
        notifications: notificationStats,
        cashFlow: cashStats,
        documents: documentStats,
        calendar: calendarStats,
        calculations: calculationStats,
        archive: archiveStats,
        forum: forumStats,
        knowledge: knowledgeStats
      });

      // Son aktiviteler (basit bir örnek)
      const activities = [
        { type: 'user', action: 'Yeni kullanıcı kaydı', user: 'Sistem', time: new Date() },
        { type: 'client', action: 'Yeni müvekkil eklendi', user: user?.firstName, time: new Date() },
        { type: 'case', action: 'Yeni dava oluşturuldu', user: user?.firstName, time: new Date() },
        { type: 'execution', action: 'İcra takibi başlatıldı', user: user?.firstName, time: new Date() },
        { type: 'task', action: 'Yeni görev atandı', user: user?.firstName, time: new Date() }
      ];
      setRecentActivities(activities);

    } catch (error) {
      console.error('İstatistik alınamadı:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center">
              <button
                onClick={() => navigate('/dashboard')}
                className="mr-4 text-gray-600 hover:text-gray-900"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </button>
              <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
            </div>
            
            <div className="flex space-x-3">
              <button
                onClick={() => navigate('/admin/users')}
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md font-medium"
              >
                Kullanıcı Yönetimi
              </button>
              <button
                onClick={() => navigate('/admin/settings')}
                className="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-md font-medium"
              >
                Ayarlar
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Overview Stats - Enhanced with all modules */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {/* Kullanıcı İstatistikleri */}
          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                    <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
                    </svg>
                  </div>
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">Kullanıcılar</dt>
                    <dd className="text-lg font-medium text-gray-900">{stats.users.total}</dd>
                  </dl>
                </div>
              </div>
              <div className="mt-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Aktif:</span>
                  <span className="font-medium text-green-600">{stats.users.active}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Avukatlar:</span>
                  <span className="font-medium">{stats.users.lawyers}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Müvekkil İstatistikleri */}
          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
                    <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M13 6a3 3 0 11-6 0 3 3 0 016 0zM18 8a2 2 0 11-4 0 2 2 0 014 0zM14 15a4 4 0 00-8 0v3h8v-3z" />
                    </svg>
                  </div>
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">Müvekkiller</dt>
                    <dd className="text-lg font-medium text-gray-900">{stats.clients.total}</dd>
                  </dl>
                </div>
              </div>
              <div className="mt-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Aktif:</span>
                  <span className="font-medium text-green-600">{stats.clients.active}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Bireysel:</span>
                  <span className="font-medium">{stats.clients.individual}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Dava İstatistikleri */}
          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 bg-purple-500 rounded-full flex items-center justify-center">
                    <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M6 6V5a3 3 0 013-3h2a3 3 0 013 3v1h2a2 2 0 012 2v6a2 2 0 01-2 2H4a2 2 0 01-2-2V8a2 2 0 012-2h2zm4-1a1 1 0 00-1 1v1h2V6a1 1 0 00-1-1z" clipRule="evenodd" />
                    </svg>
                  </div>
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">Davalar</dt>
                    <dd className="text-lg font-medium text-gray-900">{stats.cases.total}</dd>
                  </dl>
                </div>
              </div>
              <div className="mt-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Aktif:</span>
                  <span className="font-medium text-green-600">{stats.cases.active}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Hukuk:</span>
                  <span className="font-medium text-green-600">{stats.cases.hukuk}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Kasa İstatistikleri */}
          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 bg-yellow-500 rounded-full flex items-center justify-center">
                    <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M8.433 7.418c.155-.103.346-.196.567-.267v1.698a2.305 2.305 0 01-.567-.267C8.07 8.34 8 8.114 8 8c0-.114.07-.34.433-.582zM11 12.849v-1.698c.22.071.412.164.567.267.364.243.433.468.433.582 0 .114-.07.34-.433.582a2.305 2.305 0 01-.567.267z" />
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-13a1 1 0 10-2 0v.092a4.535 4.535 0 00-1.676.662C6.602 6.234 6 7.009 6 8c0 .99.602 1.765 1.324 2.246.48.32 1.054.545 1.676.662v1.941c-.391-.127-.68-.317-.843-.504a1 1 0 10-1.51 1.31c.562.649 1.413 1.076 2.353 1.253V15a1 1 0 102 0v-.092a4.535 4.535 0 001.676-.662C13.398 13.766 14 12.991 14 12c0-.99-.602-1.765-1.324-2.246A4.535 4.535 0 0011 9.092V7.151c.391.127.68.317.843.504a1 1 0 101.51-1.31c-.562-.649-1.413-1.076-2.353-1.253V5z" clipRule="evenodd" />
                    </svg>
                  </div>
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">Kasa Bakiye</dt>
                    <dd className="text-lg font-medium text-gray-900">{stats.cashFlow.balance.toLocaleString('tr-TR')} ₺</dd>
                  </dl>
                </div>
              </div>
              <div className="mt-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Gelir:</span>
                  <span className="font-medium text-green-600">{stats.cashFlow.totalIncome.toLocaleString('tr-TR')} ₺</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Gider:</span>
                  <span className="font-medium text-red-600">{stats.cashFlow.totalExpense.toLocaleString('tr-TR')} ₺</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Secondary Stats Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {/* İcra İstatistikleri */}
          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 bg-red-500 rounded-full flex items-center justify-center">
                    <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M3 4a1 1 0 011-1h12a1 1 0 011 1v2a1 1 0 01-1 1H4a1 1 0 01-1-1V4zm0 4a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H4a1 1 0 01-1-1V8zm8 0a1 1 0 011-1h4a1 1 0 011 1v2a1 1 0 01-1 1h-4a1 1 0 01-1-1V8z" clipRule="evenodd" />
                    </svg>
                  </div>
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">İcralar</dt>
                    <dd className="text-lg font-medium text-gray-900">{stats.executions.total}</dd>
                  </dl>
                </div>
              </div>
              <div className="mt-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Aktif:</span>
                  <span className="font-medium text-green-600">{stats.executions.active}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Bekleyen:</span>
                  <span className="font-medium text-yellow-600">{stats.executions.pending}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Danışmanlık İstatistikleri */}
          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 bg-indigo-500 rounded-full flex items-center justify-center">
                    <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-8-3a1 1 0 00-.867.5 1 1 0 11-1.731-1A3 3 0 0113 8a3.001 3.001 0 01-2 2.83V11a1 1 0 11-2 0v-1a1 1 0 011-1 1 1 0 100-2zm0 8a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
                    </svg>
                  </div>
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">Danışmanlıklar</dt>
                    <dd className="text-lg font-medium text-gray-900">{stats.consultations.total}</dd>
                  </dl>
                </div>
              </div>
              <div className="mt-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Devam Ediyor:</span>
                  <span className="font-medium text-blue-600">{stats.consultations.inProgress}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Tamamlanan:</span>
                  <span className="font-medium text-green-600">{stats.consultations.completed}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Görev İstatistikleri */}
          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 bg-pink-500 rounded-full flex items-center justify-center">
                    <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clipRule="evenodd" />
                    </svg>
                  </div>
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">Görevler</dt>
                    <dd className="text-lg font-medium text-gray-900">{stats.tasks.total}</dd>
                  </dl>
                </div>
              </div>
              <div className="mt-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Bekleyen:</span>
                  <span className="font-medium text-yellow-600">{stats.tasks.pending}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Gecikmiş:</span>
                  <span className="font-medium text-red-600">{stats.tasks.overdue}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Tebligat İstatistikleri */}
          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 bg-teal-500 rounded-full flex items-center justify-center">
                    <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z" />
                      <path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z" />
                    </svg>
                  </div>
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">Tebligatlar</dt>
                    <dd className="text-lg font-medium text-gray-900">{stats.notifications.total}</dd>
                  </dl>
                </div>
              </div>
              <div className="mt-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Teslim Edildi:</span>
                  <span className="font-medium text-green-600">{stats.notifications.delivered}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Süresi Geçmiş:</span>
                  <span className="font-medium text-red-600">{stats.notifications.overdue}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Third Stats Row - Additional Modules */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {/* Document Templates Statistics */}
          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 bg-orange-500 rounded-full flex items-center justify-center">
                    <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z" clipRule="evenodd" />
                    </svg>
                  </div>
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">Yazımlar</dt>
                    <dd className="text-lg font-medium text-gray-900">{stats.documents.total}</dd>
                  </dl>
                </div>
              </div>
              <div className="mt-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Şablonlar:</span>
                  <span className="font-medium text-blue-600">{stats.documents.templates}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Yayınlanan:</span>
                  <span className="font-medium text-green-600">{stats.documents.published}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Calendar Statistics */}
          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 bg-cyan-500 rounded-full flex items-center justify-center">
                    <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clipRule="evenodd" />
                    </svg>
                  </div>
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">Ajanda</dt>
                    <dd className="text-lg font-medium text-gray-900">{stats.calendar.total}</dd>
                  </dl>
                </div>
              </div>
              <div className="mt-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Bugün:</span>
                  <span className="font-medium text-red-600">{stats.calendar.today}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Bu Hafta:</span>
                  <span className="font-medium text-blue-600">{stats.calendar.thisWeek}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Calculations Statistics */}
          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 bg-emerald-500 rounded-full flex items-center justify-center">
                    <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M6 2a2 2 0 00-2 2v12a2 2 0 002 2h8a2 2 0 002-2V4a2 2 0 00-2-2H6zM7 4h6v2H7V4zm0 4h6v1H7V8zm0 2h6v1H7v-1zm0 2h6v1H7v-1z" />
                    </svg>
                  </div>
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">Hesaplamalar</dt>
                    <dd className="text-lg font-medium text-gray-900">{stats.calculations.total}</dd>
                  </dl>
                </div>
              </div>
              <div className="mt-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Şablonlar:</span>
                  <span className="font-medium text-blue-600">{stats.calculations.templates}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Popüler:</span>
                  <span className="font-medium text-green-600">{stats.calculations.popular}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Archive Statistics */}
          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 bg-slate-500 rounded-full flex items-center justify-center">
                    <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M4 3a2 2 0 100 4h12a2 2 0 100-4H4z" />
                      <path fillRule="evenodd" d="M3 8h14v7a2 2 0 01-2 2H5a2 2 0 01-2-2V8zm5 3a1 1 0 011-1h2a1 1 0 110 2H9a1 1 0 01-1-1z" clipRule="evenodd" />
                    </svg>
                  </div>
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">Arşiv</dt>
                    <dd className="text-lg font-medium text-gray-900">{stats.archive.total}</dd>
                  </dl>
                </div>
              </div>
              <div className="mt-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Son Eklenen:</span>
                  <span className="font-medium text-blue-600">{stats.archive.recent}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Kategoriler:</span>
                  <span className="font-medium text-green-600">{stats.archive.categories}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Fourth Stats Row - Final Modules */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {/* Forum Statistics */}
          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 bg-violet-500 rounded-full flex items-center justify-center">
                    <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M18 13V5a2 2 0 00-2-2H4a2 2 0 00-2 2v8a2 2 0 002 2h3l3 3 3-3h3a2 2 0 002-2zM5 7a1 1 0 011-1h8a1 1 0 110 2H6a1 1 0 01-1-1zm1 3a1 1 0 100 2h3a1 1 0 100-2H6z" clipRule="evenodd" />
                    </svg>
                  </div>
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">Forum</dt>
                    <dd className="text-lg font-medium text-gray-900">{stats.forum.total}</dd>
                  </dl>
                </div>
              </div>
              <div className="mt-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Aktif:</span>
                  <span className="font-medium text-green-600">{stats.forum.active}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Cevaplandı:</span>
                  <span className="font-medium text-blue-600">{stats.forum.answered}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Knowledge Base Statistics */}
          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 bg-amber-500 rounded-full flex items-center justify-center">
                    <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M9 4.804A7.968 7.968 0 005.5 4c-1.255 0-2.443.29-3.5.804v10A7.969 7.969 0 015.5 14c1.669 0 3.218.51 4.5 1.385A7.962 7.962 0 0114.5 14c1.255 0 2.443.29 3.5.804v-10A7.968 7.968 0 0014.5 4c-1.255 0-2.443.29-3.5.804V12a1 1 0 11-2 0V4.804z" />
                    </svg>
                  </div>
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">Bilgi Havuzu</dt>
                    <dd className="text-lg font-medium text-gray-900">{stats.knowledge.total}</dd>
                  </dl>
                </div>
              </div>
              <div className="mt-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Yayınlanan:</span>
                  <span className="font-medium text-green-600">{stats.knowledge.published}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Popüler:</span>
                  <span className="font-medium text-blue-600">{stats.knowledge.popular}</span>
                </div>
              </div>
            </div>
          </div>

          {/* System Status */}
          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
                    <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                  </div>
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">Sistem Durumu</dt>
                    <dd className="text-lg font-medium text-gray-900">Çevrimiçi</dd>
                  </dl>
                </div>
              </div>
              <div className="mt-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Çalışma Süresi:</span>
                  <span className="font-medium text-green-600">99.9%</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Son Güncelleme:</span>
                  <span className="font-medium text-blue-600">Bugün</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Module Management - Enhanced */}
          <div className="bg-white shadow rounded-lg">
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-medium text-gray-900">Modül Yönetimi</h3>
              <p className="text-sm text-gray-500 mt-1">Tüm sistem modüllerini yönetin</p>
            </div>
            <div className="p-6">
              <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
                <button
                  onClick={() => navigate('/admin/clients')}
                  className="bg-green-50 hover:bg-green-100 border border-green-200 rounded-lg p-4 text-center transition-colors"
                >
                  <div className="w-8 h-8 bg-green-500 rounded-lg flex items-center justify-center mx-auto mb-2">
                    <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <p className="font-medium text-gray-900">Müvekkil Yönetimi</p>
                </button>

                <button
                  onClick={() => navigate('/admin/cases')}
                  className="bg-purple-50 hover:bg-purple-100 border border-purple-200 rounded-lg p-4 text-center transition-colors"
                >
                  <div className="w-8 h-8 bg-purple-500 rounded-lg flex items-center justify-center mx-auto mb-2">
                    <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M6 6V5a3 3 0 013-3h2a3 3 0 013 3v1h2a2 2 0 012 2v6a2 2 0 01-2 2H4a2 2 0 01-2-2V8a2 2 0 012-2h2zm4-1a1 1 0 00-1 1v1h2V6a1 1 0 00-1-1z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <p className="font-medium text-gray-900">Dava Yönetimi</p>
                </button>

                <button
                  onClick={() => navigate('/admin/executions')}
                  className="bg-red-50 hover:bg-red-100 border border-red-200 rounded-lg p-4 text-center transition-colors"
                >
                  <div className="w-8 h-8 bg-red-500 rounded-lg flex items-center justify-center mx-auto mb-2">
                    <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M3 4a1 1 0 011-1h12a1 1 0 011 1v2a1 1 0 01-1 1H4a1 1 0 01-1-1V4zm0 4a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H4a1 1 0 01-1-1V8zm8 0a1 1 0 011-1h4a1 1 0 011 1v2a1 1 0 01-1 1h-4a1 1 0 01-1-1V8z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <p className="font-medium text-gray-900">İcra Yönetimi</p>
                </button>

                <button
                  onClick={() => navigate('/admin/consultations')}
                  className="bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 rounded-lg p-4 text-center transition-colors"
                >
                  <div className="w-8 h-8 bg-indigo-500 rounded-lg flex items-center justify-center mx-auto mb-2">
                    <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-8-3a1 1 0 00-.867.5 1 1 0 11-1.731-1A3 3 0 0113 8a3.001 3.001 0 01-2 2.83V11a1 1 0 11-2 0v-1a1 1 0 011-1 1 1 0 100-2zm0 8a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <p className="font-medium text-gray-900">Danışmanlık Yönetimi</p>
                </button>

                <button
                  onClick={() => navigate('/admin/tasks')}
                  className="bg-pink-50 hover:bg-pink-100 border border-pink-200 rounded-lg p-4 text-center transition-colors"
                >
                  <div className="w-8 h-8 bg-pink-500 rounded-lg flex items-center justify-center mx-auto mb-2">
                    <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <p className="font-medium text-gray-900">Görev Yönetimi</p>
                </button>

                <button
                  onClick={() => navigate('/admin/notifications')}
                  className="bg-teal-50 hover:bg-teal-100 border border-teal-200 rounded-lg p-4 text-center transition-colors"
                >
                  <div className="w-8 h-8 bg-teal-500 rounded-lg flex items-center justify-center mx-auto mb-2">
                    <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z" />
                      <path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z" />
                    </svg>
                  </div>
                  <p className="font-medium text-gray-900">Tebligat Yönetimi</p>
                </button>

                <button
                  onClick={() => navigate('/admin/cash')}
                  className="bg-yellow-50 hover:bg-yellow-100 border border-yellow-200 rounded-lg p-4 text-center transition-colors"
                >
                  <div className="w-8 h-8 bg-yellow-500 rounded-lg flex items-center justify-center mx-auto mb-2">
                    <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M8.433 7.418c.155-.103.346-.196.567-.267v1.698a2.305 2.305 0 01-.567-.267C8.07 8.34 8 8.114 8 8c0-.114.07-.34.433-.582zM11 12.849v-1.698c.22.071.412.164.567.267.364.243.433.468.433.582 0 .114-.07.34-.433.582a2.305 2.305 0 01-.567.267z" />
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-13a1 1 0 10-2 0v.092a4.535 4.535 0 00-1.676.662C6.602 6.234 6 7.009 6 8c0 .99.602 1.765 1.324 2.246.48.32 1.054.545 1.676.662v1.941c-.391-.127-.68-.317-.843-.504a1 1 0 10-1.51 1.31c.562.649 1.413 1.076 2.353 1.253V15a1 1 0 102 0v-.092a4.535 4.535 0 001.676-.662C13.398 13.766 14 12.991 14 12c0-.99-.602-1.765-1.324-2.246A4.535 4.535 0 0011 9.092V7.151c.391.127.68.317.843.504a1 1 0 101.51-1.31c-.562-.649-1.413-1.076-2.353-1.253V5z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <p className="font-medium text-gray-900">Kasa Yönetimi</p>
                </button>

                <button
                  onClick={() => navigate('/admin/users')}
                  className="bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-lg p-4 text-center transition-colors"
                >
                  <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center mx-auto mb-2">
                    <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M9 6a3 3 0 11-6 0 3 3 0 016 0zM17 6a3 3 0 11-6 0 3 3 0 016 0zM12.93 17c.046-.327.07-.66.07-1a6.97 6.97 0 00-1.5-4.33A5 5 0 0119 16v1h-6.07zM6 11a5 5 0 015 5v1H1v-1a5 5 0 015-5z" />
                    </svg>
                  </div>
                  <p className="font-medium text-gray-900">Kullanıcı Yönetimi</p>
                </button>

                {/* New Module Buttons */}
                <button
                  onClick={() => navigate('/admin/documents')}
                  className="bg-orange-50 hover:bg-orange-100 border border-orange-200 rounded-lg p-4 text-center transition-colors"
                >
                  <div className="w-8 h-8 bg-orange-500 rounded-lg flex items-center justify-center mx-auto mb-2">
                    <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <p className="font-medium text-gray-900">Yazım Yönetimi</p>
                </button>

                <button
                  onClick={() => navigate('/admin/calendar')}
                  className="bg-cyan-50 hover:bg-cyan-100 border border-cyan-200 rounded-lg p-4 text-center transition-colors"
                >
                  <div className="w-8 h-8 bg-cyan-500 rounded-lg flex items-center justify-center mx-auto mb-2">
                    <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <p className="font-medium text-gray-900">Ajanda Yönetimi</p>
                </button>

                <button
                  onClick={() => navigate('/admin/calculations')}
                  className="bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg p-4 text-center transition-colors"
                >
                  <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center mx-auto mb-2">
                    <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M6 2a2 2 0 00-2 2v12a2 2 0 002 2h8a2 2 0 002-2V4a2 2 0 00-2-2H6zM7 4h6v2H7V4zm0 4h6v1H7V8zm0 2h6v1H7v-1zm0 2h6v1H7v-1z" />
                    </svg>
                  </div>
                  <p className="font-medium text-gray-900">Hesaplamalar</p>
                </button>

                <button
                  onClick={() => navigate('/admin/archive')}
                  className="bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg p-4 text-center transition-colors"
                >
                  <div className="w-8 h-8 bg-slate-500 rounded-lg flex items-center justify-center mx-auto mb-2">
                    <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M4 3a2 2 0 100 4h12a2 2 0 100-4H4z" />
                      <path fillRule="evenodd" d="M3 8h14v7a2 2 0 01-2 2H5a2 2 0 01-2-2V8zm5 3a1 1 0 011-1h2a1 1 0 110 2H9a1 1 0 01-1-1z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <p className="font-medium text-gray-900">Arşiv Yönetimi</p>
                </button>

                <button
                  onClick={() => navigate('/admin/forum')}
                  className="bg-violet-50 hover:bg-violet-100 border border-violet-200 rounded-lg p-4 text-center transition-colors"
                >
                  <div className="w-8 h-8 bg-violet-500 rounded-lg flex items-center justify-center mx-auto mb-2">
                    <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M18 13V5a2 2 0 00-2-2H4a2 2 0 00-2 2v8a2 2 0 002 2h3l3 3 3-3h3a2 2 0 002-2zM5 7a1 1 0 011-1h8a1 1 0 110 2H6a1 1 0 01-1-1zm1 3a1 1 0 100 2h3a1 1 0 100-2H6z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <p className="font-medium text-gray-900">Forum Yönetimi</p>
                </button>

                <button
                  onClick={() => navigate('/admin/knowledge')}
                  className="bg-amber-50 hover:bg-amber-100 border border-amber-200 rounded-lg p-4 text-center transition-colors"
                >
                  <div className="w-8 h-8 bg-amber-500 rounded-lg flex items-center justify-center mx-auto mb-2">
                    <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M9 4.804A7.968 7.968 0 005.5 4c-1.255 0-2.443.29-3.5.804v10A7.969 7.969 0 015.5 14c1.669 0 3.218.51 4.5 1.385A7.962 7.962 0 0114.5 14c1.255 0 2.443.29 3.5.804v-10A7.968 7.968 0 0014.5 4c-1.255 0-2.443.29-3.5.804V12a1 1 0 11-2 0V4.804z" />
                    </svg>
                  </div>
                  <p className="font-medium text-gray-900">Bilgi Havuzu</p>
                </button>

                <button
                  onClick={() => navigate('/admin/reports')}
                  className="bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-lg p-4 text-center transition-colors"
                >
                  <div className="w-8 h-8 bg-rose-500 rounded-lg flex items-center justify-center mx-auto mb-2">
                    <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M2 11a1 1 0 011-1h2a1 1 0 011 1v5a1 1 0 01-1 1H3a1 1 0 01-1-1v-5zM8 7a1 1 0 011-1h2a1 1 0 011 1v9a1 1 0 01-1 1H9a1 1 0 01-1-1V7zM14 4a1 1 0 011-1h2a1 1 0 011 1v12a1 1 0 01-1 1h-2a1 1 0 01-1-1V4z" />
                    </svg>
                  </div>
                  <p className="font-medium text-gray-900">Raporlamalar</p>
                </button>
              </div>
            </div>
          </div>

          {/* Recent Activities */}
          <div className="bg-white shadow rounded-lg">
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-medium text-gray-900">Son Aktiviteler</h3>
            </div>
            <div className="p-6">
              <div className="space-y-4">
                {recentActivities.map((activity, index) => (
                  <div key={index} className="flex items-start space-x-3">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                      activity.type === 'user' ? 'bg-blue-100' :
                      activity.type === 'client' ? 'bg-green-100' : 'bg-purple-100'
                    }`}>
                      <svg className={`w-4 h-4 ${
                        activity.type === 'user' ? 'text-blue-600' :
                        activity.type === 'client' ? 'text-green-600' : 'text-purple-600'
                      }`} fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 5a1 1 0 011 1v3h3a1 1 0 110 2h-3v3a1 1 0 11-2 0v-3H6a1 1 0 110-2h3V6a1 1 0 011-1z" clipRule="evenodd" />
                      </svg>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm text-gray-900">{activity.action}</div>
                      <div className="text-xs text-gray-500">
                        {activity.user} • {activity.time.toLocaleTimeString('tr-TR')}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;