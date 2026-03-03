import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';

const CasesPage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [cases, setCases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterLegalType, setFilterLegalType] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    fetchCases();
  }, [currentPage, searchTerm, filterStatus, filterLegalType]);

  const fetchCases = async () => {
    try {
      setLoading(true);
      const params = {
        page: currentPage,
        limit: 10,
        search: searchTerm,
        status: filterStatus !== 'all' ? filterStatus : undefined,
        legalType: filterLegalType !== 'all' ? filterLegalType : undefined
      };

      const response = await axios.get('/cases', { params });
      
      if (response.data.success) {
        setCases(response.data.data);
        setTotalPages(response.data.pagination.totalPages);
      }
    } catch (error) {
      console.error('Dava listesi alınamadı:', error);
      alert('Dava listesi alınırken hata oluştu');
    } finally {
      setLoading(false);
    }
  };

  const getClientDisplayName = (clientInfo) => {
    if (!clientInfo?.clientId) return 'Müvekkil Yok';
    
    const client = clientInfo.clientId;
    if (client.type === 'individual') {
      return `${client.personalInfo?.firstName || ''} ${client.personalInfo?.lastName || ''}`.trim();
    } else {
      return client.corporateInfo?.companyName || 'Şirket Adı Yok';
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Tarih Yok';
    return new Date(dateString).toLocaleDateString('tr-TR');
  };

  const getStatusBadge = (status) => {
    const statusMap = {
      'active': { bg: 'bg-green-100', text: 'text-green-800', label: 'Aktif' },
      'closed': { bg: 'bg-gray-100', text: 'text-gray-800', label: 'Kapalı' },
      'archived': { bg: 'bg-red-100', text: 'text-red-800', label: 'Arşiv' },
      'transferred': { bg: 'bg-yellow-100', text: 'text-yellow-800', label: 'Devredilen' }
    };
    
    const config = statusMap[status] || statusMap['active'];
    return (
      <span className={`px-2 py-1 text-xs font-medium rounded-full ${config.bg} ${config.text}`}>
        {config.label}
      </span>
    );
  };

  const getPriorityBadge = (priority) => {
    const priorityMap = {
      'low': { bg: 'bg-gray-100', text: 'text-gray-800', label: 'Düşük' },
      'medium': { bg: 'bg-blue-100', text: 'text-blue-800', label: 'Orta' },
      'high': { bg: 'bg-orange-100', text: 'text-orange-800', label: 'Yüksek' },
      'urgent': { bg: 'bg-red-100', text: 'text-red-800', label: 'Acil' }
    };
    
    const config = priorityMap[priority] || priorityMap['medium'];
    return (
      <span className={`px-2 py-1 text-xs font-medium rounded-full ${config.bg} ${config.text}`}>
        {config.label}
      </span>
    );
  };

  const getLegalTypeBadge = (legalType) => {
    const typeMap = {
      'hukuk': { bg: 'bg-green-500', text: 'text-white', label: 'Hukuk' },
      'ceza': { bg: 'bg-red-500', text: 'text-white', label: 'Ceza' },
      'idari': { bg: 'bg-blue-900', text: 'text-white', label: 'İdari' }
    };
    
    const config = typeMap[legalType] || typeMap['hukuk'];
    return (
      <span className={`px-2 py-1 text-xs font-medium rounded-full ${config.bg} ${config.text}`}>
        {config.label}
      </span>
    );
  };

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
              <h1 className="text-2xl font-bold text-gray-900">Dava Yönetimi</h1>
            </div>
            
            <button
              onClick={() => navigate('/cases/add')}
              className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-md font-medium"
            >
              + Yeni Dava
            </button>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Arama</label>
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Dava numarası, konu ile arayın..."
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Hukuk Türü</label>
              <select
                value={filterLegalType}
                onChange={(e) => setFilterLegalType(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="all">Tümü</option>
                <option value="hukuk">Hukuk</option>
                <option value="ceza">Ceza</option>
                <option value="idari">İdari</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Durum</label>
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="all">Tümü</option>
                <option value="active">Aktif</option>
                <option value="closed">Kapalı</option>
                <option value="archived">Arşiv</option>
              </select>
            </div>

            <div className="flex items-end">
              <button
                onClick={() => {
                  setSearchTerm('');
                  setFilterStatus('all');
                  setFilterLegalType('all');
                  setCurrentPage(1);
                }}
                className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
              >
                Temizle
              </button>
            </div>
          </div>
        </div>

        {/* Case List */}
        <div className="bg-white shadow rounded-lg">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900">
              Dava Listesi ({cases.length} kayıt)
            </h3>
          </div>
          
          {loading ? (
            <div className="p-6 text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
              <p className="mt-2 text-gray-600">Yükleniyor...</p>
            </div>
          ) : cases.length === 0 ? (
            <div className="p-6 text-center">
              <p className="text-gray-500">Dava bulunamadı</p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Dava
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Müvekkil
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Tür
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Mahkeme
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Durum
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Öncelik
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        İşlemler
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {cases.map((caseItem) => (
                      <tr key={caseItem._id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div>
                            <div className="text-sm font-medium text-gray-900">
                              {caseItem.caseNumber}
                            </div>
                            <div className="text-sm text-gray-500 max-w-xs truncate">
                              {caseItem.caseType?.subject || 'Konu Yok'}
                            </div>
                          </div>
                        </td>
                        
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">
                            {getClientDisplayName(caseItem.clientInfo)}
                          </div>
                          <div className="text-sm text-gray-500">
                            {caseItem.clientInfo?.clientRole || 'Rol belirtilmemiş'}
                          </div>
                        </td>
                        
                        <td className="px-6 py-4 whitespace-nowrap">
                          {getLegalTypeBadge(caseItem.caseType?.legalType)}
                        </td>
                        
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          <div>{caseItem.court?.courtName || 'Mahkeme belirtilmemiş'}</div>
                          <div className="text-gray-500">
                            {caseItem.court?.province && caseItem.court?.district 
                              ? `${caseItem.court.district}/${caseItem.court.province}`
                              : 'Konum belirtilmemiş'
                            }
                          </div>
                        </td>
                        
                        <td className="px-6 py-4 whitespace-nowrap">
                          {getStatusBadge(caseItem.status)}
                        </td>
                        
                        <td className="px-6 py-4 whitespace-nowrap">
                          {getPriorityBadge(caseItem.priority)}
                        </td>
                        
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <div className="flex space-x-2">
                            <button className="text-blue-600 hover:text-blue-900">
                              Görüntüle
                            </button>
                            <button className="text-green-600 hover:text-green-900">
                              Düzenle
                            </button>
                            <button className="text-purple-600 hover:text-purple-900">
                              Duruşma
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="px-6 py-4 border-t border-gray-200">
                  <div className="flex justify-between items-center">
                    <div className="text-sm text-gray-700">
                      Sayfa {currentPage} / {totalPages}
                    </div>
                    <div className="flex space-x-2">
                      <button
                        onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                        disabled={currentPage === 1}
                        className="px-3 py-1 border border-gray-300 rounded text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                      >
                        Önceki
                      </button>
                      <button
                        onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                        disabled={currentPage === totalPages}
                        className="px-3 py-1 border border-gray-300 rounded text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                      >
                        Sonraki
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default CasesPage;